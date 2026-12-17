"use strict";
const {randomUUID,createHash}=require("node:crypto");
const {Decimal128,Int32}=require("mongodb");
const D=require("./domain.cjs");
const F=require("./finance.cjs");
const col=(db,name)=>db.collection(name);
const num=v=>v==null?null:v.toString();
const dec=(n,p)=>Decimal128.fromString(D.format(n,p));
const rate=v=>D.tariff(num(v));
function saleType(base){
  if(base==="EUR_UD")return "UNIDAD";
  if(base==="EUR_KG")return "KG";
  if(base==="EUR_PAQUETE_ESTIMADO")return "PAQUETE_VARIABLE";
  D.fail(400,"Confirma el tipo de venta");
}
function checkObservation(a,o,t){
  if(!o||!t||t.estado_lectura!=="VALIDADO"||o.tipo_linea!=="PRODUCTO"||o.es_promocion===true||o.ticket_id!==a.ticket_id)D.fail(409,"La observación no es válida para publicar un precio");
  if(!t.fecha_compra||!(t.fecha_compra instanceof Date)||!Number.isFinite(t.fecha_compra.getTime()))D.fail(409,"Fecha de compra no verificada");
}
function assertPrice(a,p){
  if(!p||p.base_precio!==a.base_precio||!["EUR_UD","EUR_KG"].includes(a.base_precio)||p.precio_actual==null||a.precio_anterior==null||a.precio_nuevo==null)D.fail(409,"La referencia de precio no es comparable");
  if(rate(p.precio_actual)!==rate(a.precio_anterior))D.fail(409,"El precio de referencia ha cambiado");
  if(p.fecha_precio&&p.fecha_precio>=a.fecha_observacion)D.fail(409,"Hay una observación más reciente");
  if(rate(a.precio_nuevo)===rate(a.precio_anterior))D.fail(409,"El precio ya coincide");
}
async function list(db){
  const rows=await col(db,"avisos").find({estado:{$in:["PENDIENTE","REVISAR"]}}).sort({fecha_observacion:-1}).limit(150).toArray();
  return rows.map(a=>({id:a.aviso_id,type:a.tipo,status:a.estado,name:a.nombre_familiar_candidato??a.nombre_ticket??"Producto",literal:a.nombre_ticket??null,old:num(a.precio_anterior),next:num(a.precio_nuevo),base:a.base_precio??"DESCONOCIDA",version:Number(a.version??0),date:a.fecha_observacion??null,reason:a.observacion??null}));
}
async function alias(db,pid,name,session){
  const normalized=D.normalized(name);
  const existing=await col(db,"equivalencias").find({alias_normalizado:normalized,estado:"VALIDADA"},{session}).toArray();
  if(existing.some(e=>e.producto_id!==pid))D.fail(409,"Ese nombre ya identifica otro producto");
  const same=await col(db,"equivalencias").findOne({producto_id:pid,alias_normalizado:normalized},{session});
  if(same)await col(db,"equivalencias").updateOne({_id:same._id},{$set:{estado:"VALIDADA",alias_original:name,actualizado_en:new Date()},$inc:{version:new Int32(1)}},{session});
  else await col(db,"equivalencias").insertOne({equivalencia_id:randomUUID(),producto_id:pid,alias_original:name,alias_normalizado:normalized,estado:"VALIDADA",version:new Int32(1),actualizado_en:new Date()},{session});
}
async function accept(db,body,session){
  const a=await col(db,"avisos").findOne({aviso_id:D.id(body.alertId),estado:"PENDIENTE"},{session});
  if(!a||Number(a.version)!==body.alertVersion)D.fail(409,"El aviso ha cambiado. Actualiza la pantalla.");
  const t=await col(db,"tickets").findOne({ticket_id:a.ticket_id},{session});
  const o=await col(db,"detalle_tickets").findOne({ticket_id:a.ticket_id,linea_id:a.linea_id},{session});
  checkObservation(a,o,t);
  let pid=a.producto_id;
  if(a.tipo==="CAMBIO_PRECIO"){
    const p=await col(db,"productos").findOne({producto_id:pid},{session});
    assertPrice(a,p);
    if(o.producto_id!==pid||o.base_precio!==a.base_precio||o.precio_unitario_observado==null||rate(o.precio_unitario_observado)!==rate(a.precio_nuevo)||a.fecha_observacion?.getTime()!==t.fecha_compra.getTime())D.fail(409,"El precio no coincide con la observación validada");
    const newer=await col(db,"historico_precios").findOne({producto_id:pid,base_precio:a.base_precio,fecha:{$gt:a.fecha_observacion},estado:"VALIDADA",es_promocion:{$ne:true}},{session});
    if(newer)D.fail(409,"Existe un precio observado más reciente");
    await col(db,"productos").updateOne({_id:p._id},{$set:{precio_actual:a.precio_nuevo,fecha_precio:a.fecha_observacion,observacion_precio_id:a.observacion_id??null,actualizado_en:new Date()},$inc:{version:new Int32(1)}},{session});
  }else if(a.tipo==="ALTA_PRODUCTO"){
    const name=D.text(body.name);
    const literal=D.text(o.descripcion_literal,180);
    const base=body.base;
    if(!["EUR_UD","EUR_KG","EUR_PAQUETE_ESTIMADO","DESCONOCIDA"].includes(base))D.fail(400,"Selecciona el tipo de precio");
    if(o.base_precio==="EUR_KG"&&base!=="EUR_KG")D.fail(400,"La línea indica venta por peso");
    if(base==="EUR_KG"&&o.base_precio!=="EUR_KG")D.fail(400,"El ticket no acredita una tarifa por kg");
    if(base!=="DESCONOCIDA"&&base!=="EUR_KG"&&o.cantidad_ticket==null)D.fail(400,"No consta cantidad de paquetes");
    const sameName=await col(db,"productos").find({estado:{$ne:"INACTIVO"}},{projection:{nombre_visible:1,nombre_ticket:1},session}).toArray();
    if(sameName.some(p=>[p.nombre_visible,p.nombre_ticket].some(n=>typeof n==="string"&&D.normalized(n)===D.normalized(name))))D.fail(409,"Ese nombre ya existe. Identifica la referencia existente antes de darla de alta.");
    const sameLiteral=await col(db,"productos").findOne({nombre_ticket:literal,estado:{$ne:"INACTIVO"}},{session});
    if(sameLiteral)D.fail(409,"Ya existe una referencia con este literal. Revisa la variante.");
    pid=randomUUID();
    let price=null;
    if(base==="EUR_KG"||base==="EUR_UD"){
      if(o.precio_unitario_observado==null)D.fail(400,"El precio unitario no está verificado");
      price=dec(rate(o.precio_unitario_observado),6);
    }else if(base==="EUR_PAQUETE_ESTIMADO"){
      const estimate=F.packageAverage([o]);
      price=estimate?dec(estimate.cents,2):null;
    }
    await col(db,"productos").insertOne({producto_id:pid,nombre_ticket:literal,nombre_visible:name,tipo_venta:base==="DESCONOCIDA"?"PENDIENTE":saleType(base),base_precio:base,precio_actual:price,fecha_precio:price===null?null:t.fecha_compra,estado:"ACTIVO",version:new Int32(1),actualizado_en:new Date(),...(base==="EUR_PAQUETE_ESTIMADO"?{muestra_paquetes:new Int32(Number(o.cantidad_ticket.toString()))}:{})},{session});
    await alias(db,pid,name,session);
    // Link the verified observation without assigning a destination or altering old snapshots.
    await col(db,"detalle_tickets").updateOne({_id:o._id},{$set:{producto_id:pid,estado_identificacion:"VALIDADA",base_precio:base}},{session});
    await col(db,"historico_precios").insertOne({observacion_id:randomUUID(),producto_id:pid,ticket_id:t.ticket_id,linea_id:o.linea_id,fecha:t.fecha_compra,descripcion_literal:literal,cantidad_ticket:o.cantidad_ticket??null,peso_kg:o.peso_kg??null,precio_unitario_observado:o.precio_unitario_observado??null,base_precio:base,importe_linea:o.importe_linea,es_promocion:o.es_promocion??null,estado:"VALIDADA"},{session});
    if(base==="EUR_PAQUETE_ESTIMADO")await refreshPackageMean(db,pid,session);
  }else if(a.tipo==="VINCULAR_ALIAS"){
    const p=await col(db,"productos").findOne({producto_id:pid,estado:{$ne:"INACTIVO"}},{session});
    if(!p||!t.compra_id||o.producto_id!==pid)D.fail(409,"La equivalencia necesita una compra vinculada y una referencia confirmada");
    const name=D.text(body.name??a.nombre_familiar_candidato);
    await alias(db,pid,name,session);
  }else D.fail(400,"Tipo de aviso desconocido");
  const updated=await col(db,"avisos").updateOne({_id:a._id,estado:"PENDIENTE",version:a.version},{$set:{estado:"ACEPTADO",producto_id:pid,fecha_resolucion:new Date()},$inc:{version:new Int32(1)}},{session});
  if(updated.matchedCount!==1)D.fail(409,"El aviso ya se resolvió");
}
// Only a responsible user can confirm that identical receipt literals are one reference.
const AMBIGUOUS_REASON="Referencias o importes ambiguos; revisar todas las observaciones";
const MAX_REVIEW_ROWS=100;
function reviewReason(matches,siblings,item,already){
  if(matches.length)return "Posible referencia existente o base no comparable";
  const changed=!!already&&(already.base_precio!==item.base||(already.precio_nuevo==null?item.unitCents!==null:item.unitCents===null||rate(already.precio_nuevo)!==item.unitCents*10000));
  return changed||siblings.some(i=>i.kind==="PRODUCTO"&&(i.base!==item.base||i.unitCents!==item.unitCents))?AMBIGUOUS_REASON:null;
}

async function reviewData(db,id,session){
  const opts={session};
  const a=await col(db,"avisos").findOne({aviso_id:D.id(id),tipo:"ALTA_PRODUCTO",estado:"REVISAR"},opts);
  if(!a)D.fail(409,"El aviso ya no está disponible para revisar");
  const literal=D.text(a.nombre_ticket,180);
  const rows=await col(db,"detalle_tickets").find({descripcion_literal:a.nombre_ticket,tipo_linea:"PRODUCTO",estado_identificacion:"PENDIENTE",producto_id:null},opts).limit(MAX_REVIEW_ROWS+1).toArray();
  if(rows.length>MAX_REVIEW_ROWS)D.fail(409,"Hay demasiadas observaciones para revisarlas juntas. No se ha modificado nada.");
  const tickets=await col(db,"tickets").find({ticket_id:{$in:[...new Set(rows.map(r=>r.ticket_id))]}},opts).toArray();
  const byId=new Map(tickets.map(t=>[t.ticket_id,t]));
  const observations=rows.map(row=>({row,ticket:byId.get(row.ticket_id)}));
  const millis=t=>t?.fecha_compra instanceof Date?t.fecha_compra.getTime():0;
  observations.sort((x,y)=>millis(y.ticket)-millis(x.ticket)||String(y.row.ticket_id).localeCompare(String(x.row.ticket_id))||String(y.row.linea_id).localeCompare(String(x.row.linea_id)));
  const existing=await col(db,"productos").find({estado:{$ne:"INACTIVO"}},{...opts,projection:{nombre_visible:1,nombre_ticket:1}}).toArray();
  const collision=existing.some(p=>[p.nombre_ticket,p.nombre_visible].some(n=>typeof n==="string"&&D.normalized(n)===D.normalized(literal)));
  let reason=collision?"Ya existe una referencia con este nombre. No se puede crear otra automáticamente.":null;
  if(!observations.length||!observations.some(x=>x.row.ticket_id===a.ticket_id&&x.row.linea_id===a.linea_id))reason="No se ha podido reunir la observación original.";
  for(const {row,ticket} of observations){
    try{
      checkObservation({ticket_id:row.ticket_id},row,ticket);
      if(row.base_precio!=="DESCONOCIDA"||row.peso_kg!=null||row.cantidad_ticket==null||row.importe_linea==null||row.precio_unitario_observado==null)D.fail(409,"Base incompatible");
      D.qty(num(row.cantidad_ticket),"UD");
      D.fixed(num(row.importe_linea),2,100000000);
      rate(row.precio_unitario_observado);
    }catch(e){if(!(e instanceof D.Problem))throw e;reason="Hay observaciones no verificadas o de distinta base de precio. No se pueden agrupar.";}
  }
  const estimate=reason?null:F.packageAverage(observations.map(x=>x.row));
  if(!estimate&&!reason)reason="No hay una muestra válida de paquetes.";
  // The token binds the exact review shown to the user to the transaction.
  const snapshot=observations.map(({row,ticket})=>({ticket:row.ticket_id,line:row.linea_id,date:millis(ticket),status:ticket?.estado_lectura??null,base:row.base_precio??null,quantity:num(row.cantidad_ticket),amount:num(row.importe_linea),rate:num(row.precio_unitario_observado),weight:num(row.peso_kg),promotion:row.es_promocion??null}));
  const evidence=createHash("sha256").update(D.canonical({id:a.aviso_id,version:Number(a.version),literal,snapshot})).digest("hex");
  return {a,literal,observations,estimate,reason,evidence,existing};
}
async function reviewDetail(db,id){
  const r=await reviewData(db,id);
  return {version:Number(r.a.version),literal:r.literal,name:r.a.nombre_familiar_candidato??r.literal,evidence:r.evidence,canConfirm:!r.reason,reason:r.reason,
    estimate:r.estimate?{units:r.estimate.units,price:D.format(r.estimate.cents,2)}:null,
    observations:r.observations.map(({row,ticket})=>({date:ticket?.fecha_compra??null,quantity:num(row.cantidad_ticket),amount:num(row.importe_linea),weight:num(row.peso_kg),base:row.base_precio??"DESCONOCIDA"}))};
}
async function reviewAccept(db,body,session){
  if(body.confirmed!==true||!["EUR_PAQUETE_ESTIMADO","DESCONOCIDA"].includes(body.base))D.fail(400,"Confirma que todas las observaciones corresponden al mismo producto");
  const r=await reviewData(db,body.alertId,session),a=r.a;
  if(Number(a.version)!==body.alertVersion||typeof body.evidence!=="string"||body.evidence!==r.evidence)D.fail(409,"Las observaciones han cambiado. Vuelve a revisar el producto.");
  if(r.reason)D.fail(409,r.reason);
  const name=D.text(body.name),base=body.base,pid=randomUUID(),variable=base==="EUR_PAQUETE_ESTIMADO";
  if(r.existing.some(p=>[p.nombre_ticket,p.nombre_visible].some(n=>typeof n==="string"&&D.normalized(n)===D.normalized(name))))D.fail(409,"Ese nombre ya identifica otro producto");
  const date=r.observations[0].ticket.fecha_compra,now=new Date();
  await col(db,"productos").insertOne({producto_id:pid,nombre_ticket:r.literal,nombre_visible:name,tipo_venta:variable?"PAQUETE_VARIABLE":"PENDIENTE",base_precio:base,precio_actual:variable?dec(r.estimate.cents,2):null,fecha_precio:variable?date:null,estado:"ACTIVO",version:new Int32(1),actualizado_en:now,...(variable?{muestra_paquetes:new Int32(r.estimate.units)}:{})},{session});
  await alias(db,pid,name,session);
  for(const {row,ticket} of r.observations){
    const changed=await col(db,"detalle_tickets").updateOne({_id:row._id,producto_id:null,estado_identificacion:"PENDIENTE",base_precio:"DESCONOCIDA"},{$set:{producto_id:pid,estado_identificacion:"VALIDADA",base_precio:base}},{session});
    if(changed.matchedCount!==1)D.fail(409,"La identificación de una observación ha cambiado");
    await col(db,"historico_precios").insertOne({observacion_id:randomUUID(),producto_id:pid,ticket_id:ticket.ticket_id,linea_id:row.linea_id,fecha:ticket.fecha_compra,descripcion_literal:row.descripcion_literal,cantidad_ticket:row.cantidad_ticket,peso_kg:row.peso_kg??null,precio_unitario_observado:row.precio_unitario_observado,base_precio:base,importe_linea:row.importe_linea,es_promocion:row.es_promocion??null,estado:"VALIDADA"},{session});
  }
  const updated=await col(db,"avisos").updateOne({_id:a._id,estado:"REVISAR",version:a.version},{$set:{estado:"ACEPTADO",producto_id:pid,base_precio:base,precio_nuevo:variable?dec(r.estimate.cents,2):null,fecha_resolucion:now},$inc:{version:new Int32(1)}},{session});
  if(updated.matchedCount!==1)D.fail(409,"El aviso ya se resolvió");
  await col(db,"avisos").updateMany({aviso_id:{$ne:a.aviso_id},tipo:"ALTA_PRODUCTO",nombre_ticket:a.nombre_ticket,estado:{$in:["PENDIENTE","REVISAR"]},linea_id:{$in:r.observations.map(x=>x.row.linea_id)}},{$set:{estado:"SUSTITUIDO",producto_id:pid,fecha_resolucion:now},$inc:{version:new Int32(1)}},{session});
  return [...new Set(r.observations.map(x=>x.ticket.compra_id).filter(Boolean))];
}
async function habitual(db){
  const since=new Date(Date.now()-90*86400000);
  const closed=await col(db,"compras").find({estado:"CERRADA",fecha_cierre:{$gte:since}},{projection:{compra_id:1,fecha_cierre:1}}).toArray();
  const valid=await col(db,"tickets").find({estado_lectura:"VALIDADO",fecha_compra:{$gte:since}},{projection:{ticket_id:1,compra_id:1,fecha_compra:1}}).toArray();
  const dates=new Map(closed.map(p=>[p.compra_id,p.fecha_cierre]));
  const stats=new Map();
  function count(pid,key,date){
    if(!pid||!date)return;
    if(!stats.has(pid))stats.set(pid,{keys:new Set(),date:0});
    const v=stats.get(pid);v.keys.add(key);v.date=Math.max(v.date,date.getTime());
  }
  const lines=await col(db,"detalle_compras").find({compra_id:{$in:[...dates.keys()]},$or:[{producto_id:{$type:"string"}},{producto_conciliado_id:{$type:"string"}}]},{projection:{producto_id:1,producto_conciliado_id:1,compra_id:1}}).toArray();
  for(const l of lines)count(l.producto_conciliado_id??l.producto_id,"c:"+l.compra_id,dates.get(l.compra_id));
  const tickets=new Map(valid.map(t=>[t.ticket_id,t]));
  const detail=await col(db,"detalle_tickets").find({ticket_id:{$in:[...tickets.keys()]},tipo_linea:"PRODUCTO",producto_id:{$type:"string"},estado_identificacion:"VALIDADA"},{projection:{producto_id:1,ticket_id:1}}).toArray();
  for(const l of detail){const t=tickets.get(l.ticket_id);count(l.producto_id,t.compra_id?"c:"+t.compra_id:"t:"+t.ticket_id,t.fecha_compra);}
  const ranked=[...stats].sort((a,b)=>b[1].keys.size-a[1].keys.size||b[1].date-a[1].date||a[0].localeCompare(b[0]));
  const products=await col(db,"productos").find({producto_id:{$in:ranked.map(x=>x[0])},estado:{$ne:"INACTIVO"}}).toArray();
  const map=new Map(products.map(p=>[p.producto_id,p]));
  return ranked.filter(([id])=>map.has(id)).slice(0,20).map(([id,s])=>{const p=map.get(id);return {id,name:p.nombre_visible??p.nombre_ticket,modes:D.allowedModes(p),base:p.base_precio??"DESCONOCIDA",price:num(p.precio_actual),frequency:s.keys.size};});
}
async function refreshPackageMean(db,pid,session){
  const rows=await col(db,"historico_precios").find({producto_id:pid,estado:"VALIDADA",base_precio:"EUR_PAQUETE_ESTIMADO",es_promocion:{$ne:true}},{session}).sort({fecha:-1,ticket_id:-1,linea_id:-1}).limit(100).toArray();
  const estimate=F.packageAverage(rows);
  if(!estimate)return;
  await col(db,"productos").updateOne({producto_id:pid,base_precio:"EUR_PAQUETE_ESTIMADO"},{$set:{precio_actual:dec(estimate.cents,2),muestra_paquetes:new Int32(estimate.units),fecha_precio:rows[0].fecha,actualizado_en:new Date()},$inc:{version:new Int32(1)}},{session});
}
module.exports={list,accept,reviewDetail,reviewAccept,reviewReason,AMBIGUOUS_REASON,habitual,assertPrice,checkObservation,saleType,refreshPackageMean,alias};
