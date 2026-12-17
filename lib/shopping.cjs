"use strict";
const {randomUUID}=require("node:crypto");
const {Decimal128,Int32}=require("mongodb");
const D=require("./domain.cjs");
const {hash,device,guardWrite}=require("./auth.cjs");
const Catalog=require("./catalog.cjs");
const Tickets=require("./tickets.cjs");
const Push=require("./push.cjs");
const dec=(n,p)=>Decimal128.fromString(D.format(n,p));
const money=n=>n===null?null:dec(n,2);
const qdec=n=>dec(n,3);
const num=v=>v==null?null:v.toString();
const coll=(db,n)=>db.collection(n);
async function getOpen(db,session){
  const c=await coll(db,"compras").findOne({estado:"ABIERTA"},{session});
  if(!c)D.fail(409,"No hay una compra abierta. Falta inicializar la lista.");
  return c;
}
function productData(l,p){
  const catalogBase=p?.base_precio??"DESCONOCIDA";
  const base=catalogBase!=="DESCONOCIDA"?catalogBase:l.base_precio??"DESCONOCIDA";
  const ref=catalogBase!=="DESCONOCIDA"&&p?.precio_actual!=null?D.tariff(num(p.precio_actual)):null;
  const prov=l.precio_provisional!=null&&(!l.base_precio||l.base_precio===base)?D.tariff(num(l.precio_provisional)):null;
  const cartTotal=l.importe_provisional!=null&&l.base_precio===base&&base==="EUR_PAQUETE_ESTIMADO"?D.fixed(num(l.importe_provisional),2,100000000):null;
  const grams=p?.peso_medio_pieza_kg!=null?D.fixed(num(p.peso_medio_pieza_kg),3):null;
  return {base,ref,prov,grams,cartTotal,rate:prov??ref};
}
function viewLine(l,p){
  const c=D.counts(l),v=productData(l,p);
  return {id:l.linea_id,productId:l.producto_id??null,referenceId:l.producto_id??l.provisional_id,name:p?.nombre_visible??p?.nombre_ticket??l.nombre_libre??"Producto sin nombre",destination:l.destino,mode:l.modalidad,version:Number(l.version),
    pending:D.format(c.pending,3),cart:D.format(c.cart,3),base:v.base,reference:v.ref===null?null:D.format(v.ref,6),provisional:v.prov===null?null:D.format(v.prov,6),
    cartTotal:v.cartTotal===null?null:D.format(v.cartTotal,2),samplePackages:p?.muestra_paquetes==null?null:Number(p.muestra_paquetes),
    pendingCents:D.cents(c.pending,l.modalidad,v.base,v.rate,v.grams),cartCents:D.packageCartCents(c.cart,v.base,v.cartTotal,D.cents(c.cart,l.modalidad,v.base,v.rate,v.grams))};
}
async function snapshot(db,session){
  const purchase=await getOpen(db,session);
  const lines=await coll(db,"lista_activa").find({compra_id:purchase.compra_id},{session}).limit(1501).toArray();
  if(lines.length>1500)D.fail(409,"La lista supera el límite de esta versión");
  const productIds=[...new Set(lines.map(l=>l.producto_id).filter(Boolean))];
  const products=await coll(db,"productos").find({producto_id:{$in:productIds}},{session}).toArray();
  const map=new Map(products.map(p=>[p.producto_id,p]));
  const views=lines.map(l=>viewLine(l,map.get(l.producto_id)));
  const totals={CASA:0,ABUELA:0,pending:0,cart:0,unknown:0};
  for(const l of views)for(const k of ["pending","cart"]){if(!Number(l[k]))continue;const n=l[k+"Cents"];if(n===null)totals.unknown++;else{totals[k]+=n;totals[l.destination]+=n;}}
  const alerts=await coll(db,"avisos").countDocuments({estado:"PENDIENTE"},{session});
  return {purchaseId:purchase.compra_id,version:Number(purchase.version),lines:views,totals,alertCount:alerts};
}
function publicProduct(p){return {id:p.producto_id,name:p.nombre_visible??p.nombre_ticket??"Producto",modes:D.allowedModes(p),base:p.base_precio??"DESCONOCIDA",price:num(p.precio_actual)};}
async function search(db,q){
  const term=D.normalized(D.text(q,80));
  const escaped=term.replace(/[.*+?^\x24{}()|[\]\\]/g,"\\$&");
  const rx=new RegExp(escaped,"i");
  const aliases=await coll(db,"equivalencias").find({estado:"VALIDADA",alias_normalizado:rx},{projection:{producto_id:1}}).limit(50).toArray();
  const products=await coll(db,"productos").find({estado:{$ne:"INACTIVO"},$or:[{nombre_visible:rx},{nombre_ticket:rx},{producto_id:{$in:aliases.map(a=>a.producto_id)}}]}).limit(30).toArray();
  return products.map(publicProduct);
}
async function history(db){
  const docs=await coll(db,"compras").find({estado:"CERRADA"}).sort({fecha_cierre:-1}).limit(60).toArray();
  return docs.map(c=>({id:c.compra_id,date:c.fecha_cierre,estimated:num(c.estimado_cierre_total),casa:num(c.estimado_cierre_casa),abuela:num(c.estimado_cierre_abuela),partial:!!c.estimacion_parcial,real:num(c.total_ticket),realCasa:num(c.real_casa),realAbuela:num(c.real_abuela),unassigned:num(c.importe_no_asignado),conciliation:c.estado_conciliacion??null}));
}
async function historyDetail(db,id){
  D.id(id);
  const c=await coll(db,"compras").findOne({compra_id:id,estado:"CERRADA"});
  if(!c)D.fail(404,"Compra no encontrada");
  const rows=await coll(db,"detalle_compras").find({compra_id:id}).limit(1500).toArray();
  return rows.map(l=>({name:l.nombre_visible,destination:l.destino,mode:l.modalidad,quantity:num(l.cantidad_recogida),estimated:num(l.importe_estimado_cierre),real:num(l.importe_real_asignado)}));
}
async function bump(db,c,session){
  const r=await coll(db,"compras").updateOne({compra_id:c.compra_id,estado:"ABIERTA",version:c.version},{$inc:{version:new Int32(1)}},{session});
  if(r.matchedCount!==1)D.fail(409,"La compra ha cambiado");
}
function fields(c){return {cantidad_prevista:qdec(c.pending+c.cart+c.discarded),cantidad_pendiente:qdec(c.pending),cantidad_recogida:qdec(c.cart),cantidad_descartada:qdec(c.discarded),actualizado_en:new Date()};}
async function saveLine(db,l,c,session,extra={}){
  // A total for a specific set of packages must never silently apply to changed quantities.
  if(D.counts(l).cart!==c.cart&&l.importe_provisional!=null)extra={importe_provisional:null,...extra};
  const r=await coll(db,"lista_activa").updateOne({linea_id:l.linea_id,version:l.version},{$set:{...fields(c),...extra},$inc:{version:new Int32(1)}},{session});
  if(r.matchedCount!==1)D.fail(409,"El producto ha cambiado");
}
function referenceFilter(l){return l.producto_id?{producto_id:l.producto_id}:{provisional_id:l.provisional_id};}
async function pricePeers(db,purchase,reference,mode,session){
  return coll(db,"lista_activa").find({compra_id:purchase.compra_id,...reference,modalidad:{$in:D.priceModes(mode)}},{session}).toArray();
}
function inheritedPrice(peers,mode,catalogBase){
  const valid=peers.filter(l=>l.precio_provisional!=null&&l.base_precio!=="DESCONOCIDA"&&D.priceBaseCompatible(l.base_precio,mode)&&(catalogBase==="DESCONOCIDA"||catalogBase===l.base_precio));
  if(!valid.length)return {};
  const first=valid[0];
  if(valid.some(l=>l.base_precio!==first.base_precio||D.tariff(num(l.precio_provisional))!==D.tariff(num(first.precio_provisional))))D.fail(409,"Hay precios provisionales distintos. Guarda un precio común antes de añadir.");
  return {precio_provisional:first.precio_provisional,base_precio:first.base_precio};
}
async function pickAll(db,purchase,body,session){
  if(body.purchaseVersion!==Number(purchase.version))D.fail(409,"La compra ha cambiado. Revisa las cantidades.");
  const anchor=await coll(db,"lista_activa").findOne({compra_id:purchase.compra_id,linea_id:D.id(body.lineId)},{session});
  if(!anchor)D.fail(409,"El producto ya no está en esta compra");
  const rows=(await coll(db,"lista_activa").find({compra_id:purchase.compra_id,...referenceFilter(anchor),modalidad:anchor.modalidad},{session}).toArray()).filter(l=>D.counts(l).pending>0);
  for(const {line,next} of D.groupPickup(rows,body.lines))await saveLine(db,line,next,session);
}
async function add(db,purchase,body,session){
  const mode=body.mode,dest=D.destination(body.destination),n=D.qty(body.quantity,mode);
  const where=body.where??"pending";if(!["pending","cart"].includes(where))D.fail(400,"Estado de lista inválido");
  const pid=body.productId==null?null:D.id(body.productId);
  let p=null,name=null,provisional=null;
  if(pid){
    p=await coll(db,"productos").findOne({producto_id:pid,estado:{$ne:"INACTIVO"}},{session});
    if(!p||!D.allowedModes(p).includes(mode))D.fail(400,"Producto o modalidad no disponible");
  }else{name=D.text(body.name);provisional="libre_"+hash(D.normalized(name)).slice(0,40);}
  const filter={compra_id:purchase.compra_id,destino:dest,modalidad:mode,...(pid?{producto_id:pid}:{provisional_id:provisional})};
  const old=await coll(db,"lista_activa").findOne(filter,{session});
  const shared=inheritedPrice(await pricePeers(db,purchase,pid?{producto_id:pid}:{provisional_id:provisional},mode,session),mode,p?.base_precio??"DESCONOCIDA");
  if(old){await saveLine(db,old,D.changeCounts(D.counts(old),where==="cart"?"extra":"add",n,false),session,shared);return;}
  if(await coll(db,"lista_activa").countDocuments({compra_id:purchase.compra_id},{session})>=1500)D.fail(409,"Lista demasiado extensa");
  await coll(db,"lista_activa").insertOne({...filter,linea_id:randomUUID(),nombre_libre:name,version:new Int32(1),base_precio:p?.base_precio??"DESCONOCIDA",...shared,...fields({pending:where==="pending"?n:0,cart:where==="cart"?n:0,discarded:0})},{session});
}
async function edit(db,purchase,body,session){
  const l=await coll(db,"lista_activa").findOne({compra_id:purchase.compra_id,linea_id:D.id(body.lineId)},{session});
  if(!l)D.fail(409,"El producto ya no está en esta compra");
  if(!Number.isInteger(body.version)||body.version!==Number(l.version))D.fail(409,"El producto ha cambiado. Revisa las cantidades.");
  const c=D.counts(l);
  if(body.action==="cartTotal"){
    const p=l.producto_id?await coll(db,"productos").findOne({producto_id:l.producto_id},{session}):null;
    if(p?.base_precio!=="EUR_PAQUETE_ESTIMADO"||l.modalidad!=="UD"||!c.cart)D.fail(400,"Solo para paquetes variables que están en el carro");
    const value=body.total===null?null:money(D.fixed(body.total,2,100000000));
    await saveLine(db,l,c,session,{importe_provisional:value,base_precio:p.base_precio});return;
  }
  if(body.action==="price"){
    if(body.purchaseVersion!==Number(purchase.version))D.fail(409,"La compra ha cambiado. Revisa el precio.");
    const p=l.producto_id?await coll(db,"productos").findOne({producto_id:l.producto_id},{session}):null;
    const catalogBase=p?.base_precio??"DESCONOCIDA";
    const peers=await pricePeers(db,purchase,referenceFilter(l),l.modalidad,session);
    let base=catalogBase!=="DESCONOCIDA"?catalogBase:l.base_precio??"DESCONOCIDA";
    if(body.price!==null&&base==="DESCONOCIDA"){
      if(l.modalidad==="PIEZAS_ESTIMADAS")D.fail(400,"Introduce primero un peso medio fiable");
      base=l.modalidad==="KG"?"EUR_KG":"EUR_UD";
    }
    if(!D.priceBaseCompatible(base,l.modalidad))D.fail(409,"Base de precio incompatible");
    const rate=body.price===null?null:dec(D.tariff(body.price),6);
    for(const peer of peers){
      const peerBase=body.price===null?(catalogBase!=="DESCONOCIDA"?catalogBase:peer.base_precio??"DESCONOCIDA"):base;
      if(!D.priceBaseCompatible(peerBase,peer.modalidad))D.fail(409,"Base de precio incompatible");
      // A sum of actual variable-package labels is destination-specific, not a shared tariff.
      await saveLine(db,peer,D.counts(peer),session,{precio_provisional:rate,base_precio:peerBase,...(peerBase!==peer.base_precio?{importe_provisional:null}:{})});
    }
    return;
  }
  if(body.action==="transfer"){await transfer(db,purchase,l,c,body,session);return;}
  if(body.action==="extra"){await saveLine(db,l,D.changeCounts(c,"extra",D.qty(body.quantity,l.modalidad),false),session);return;}
  if(typeof body.discard!=="boolean")D.fail(400,"Indica qué hacer con la diferencia");
  const n=D.qty(body.quantity,l.modalidad,body.action==="pick");
  await saveLine(db,l,D.changeCounts(c,body.action,n,body.discard),session);
}
async function transfer(db,purchase,l,source,body,session){
  const to=D.destination(body.destination),where=body.where,n=D.qty(body.quantity,l.modalidad);
  if(to===l.destino||!["pending","cart"].includes(where))D.fail(400,"Selecciona otro destino");
  const filter={compra_id:purchase.compra_id,destino:to,modalidad:l.modalidad,...(l.producto_id?{producto_id:l.producto_id}:{provisional_id:l.provisional_id})};
  const target=await coll(db,"lista_activa").findOne(filter,{session});
  if(target?(body.targetVersion!==Number(target.version)):(body.targetVersion!==null))D.fail(409,"El otro destino ha cambiado. Revisa las cantidades.");
  const zero={pending:0,cart:0,discarded:0},targetCounts=target?D.counts(target):zero;
  if(where==="cart"&&(l.importe_provisional!=null||target?.importe_provisional!=null))D.fail(409,"Restablece primero el importe provisional del carro para cambiar el destino");
  if(targetCounts.pending+targetCounts.cart>0){
    const same=(x,y)=>x==null?y==null:y!=null&&D.tariff(num(x))===D.tariff(num(y));
    if(!same(l.precio_provisional,target.precio_provisional)||((l.precio_provisional!=null||target.precio_provisional!=null)&&l.base_precio!==target.base_precio))D.fail(409,"Los destinos tienen precios provisionales distintos. Revísalos antes de trasladar cantidades.");
  }
  const {from,to:next}=D.transferCounts(source,targetCounts,where,n);
  await saveLine(db,l,from,session);
  if(target)await saveLine(db,target,next,session,targetCounts.pending+targetCounts.cart===0?{precio_provisional:l.precio_provisional??null,base_precio:l.base_precio??"DESCONOCIDA"}:{});
  else await coll(db,"lista_activa").insertOne({...filter,linea_id:randomUUID(),nombre_libre:l.nombre_libre??null,base_precio:l.base_precio??"DESCONOCIDA",precio_provisional:l.precio_provisional??null,version:new Int32(1),...fields(next)},{session});
}
async function close(db,purchase,body,session,actorId){
  if(typeof body.keep!=="boolean"||body.version!==Number(purchase.version))D.fail(409,"La compra ha cambiado; revisa el cierre");
  const rows=await coll(db,"lista_activa").find({compra_id:purchase.compra_id},{session}).toArray();
  const next=randomUUID(),date=new Date(),totals={CASA:0,ABUELA:0};let partial=false;
  const picked=rows.filter(l=>D.counts(l).cart>0);
  // An empty cart is not a purchase and never creates a fictional expense.
  if(!picked.length){
    if(!body.keep)await coll(db,"lista_activa").deleteMany({compra_id:purchase.compra_id},{session});
    return;
  }
  for(const l of picked){
    const p=l.producto_id?await coll(db,"productos").findOne({producto_id:l.producto_id},{session}):null;
    const v=viewLine(l,p),pd=productData(l,p),c=D.counts(l);
    if(v.cartCents===null)partial=true;else totals[l.destino]+=v.cartCents;
    await coll(db,"detalle_compras").insertOne({detalle_id:randomUUID(),compra_id:purchase.compra_id,producto_id:l.producto_id??null,provisional_id:l.provisional_id??null,nombre_visible:v.name,destino:l.destino,modalidad:l.modalidad,cantidad_recogida:qdec(c.cart),base_precio:pd.base,precio_referencia:pd.ref===null?null:dec(pd.ref,6),precio_provisional:pd.prov===null?null:dec(pd.prov,6),peso_medio_pieza_kg:pd.grams==null?null:dec(pd.grams,3),importe_provisional:money(pd.cartTotal),importe_estimado_cierre:money(v.cartCents),estimacion_parcial:v.cartCents===null,importe_real_asignado:null,estado_conciliacion:"PENDIENTE"},{session});
  }
  await coll(db,"compras").updateOne({compra_id:purchase.compra_id,estado:"ABIERTA"},{$set:{estado:"CERRADA",fecha_cierre:date,estimado_cierre_casa:money(totals.CASA),estimado_cierre_abuela:money(totals.ABUELA),estimado_cierre_total:money(totals.CASA+totals.ABUELA),estimacion_parcial:partial,estado_ticket:"PENDIENTE",decision_pendientes:body.keep?"CONSERVAR":"DESCARTAR",compra_siguiente_id:next}},{session});
  await coll(db,"compras").insertOne({compra_id:next,estado:"ABIERTA",version:new Int32(1),fecha_apertura:date},{session});
  if(body.keep)for(const l of rows){
    const c=D.counts(l);if(!c.pending)continue;
    await coll(db,"lista_activa").insertOne({linea_id:randomUUID(),compra_id:next,producto_id:l.producto_id??null,provisional_id:l.provisional_id??null,nombre_libre:l.nombre_libre??null,destino:l.destino,modalidad:l.modalidad,base_precio:l.base_precio??"DESCONOCIDA",version:new Int32(1),...fields({pending:c.pending,cart:0,discarded:0})},{session});
  }
  await coll(db,"lista_activa").deleteMany({compra_id:purchase.compra_id},{session});
  await Push.enqueue(db,"COMPRA_FINALIZADA","close_"+purchase.compra_id,session,actorId);
}
async function mutate(client,db,req,body){
  if(body.action==="acceptPriceBatch")return acceptPriceBatch(client,db,req,body);
  const op=D.id(body.operationId),purchaseId=D.id(body.purchaseId),fingerprint=hash(D.canonical(body));
  const session=client.startSession();
  try{return await session.withTransaction(async()=>{
    const actor=await device(db,req,session);
    const previous=await coll(db,"operaciones_idempotentes").findOne({operacion_id:op},{session});
    if(previous){
      if(previous.dispositivo_id!==actor.dispositivo_id||previous.huella_solicitud!==fingerprint)D.fail(409,"Operación ya utilizada");
      return {ok:true,replayed:true};
    }
    await guardWrite(db,req,session);
    const purchase=await getOpen(db,session);
    if(purchase.compra_id!==purchaseId)D.fail(409,"Esta compra ya se ha cerrado");
    // All list mutations serialize on the same purchase; increments retry using latest state.
    await bump(db,purchase,session);
    if(body.action==="linkTicket")await Tickets.link(db,body,session);
    else if(body.action==="confirmAlias")await Tickets.confirmAlias(db,body,session);
    else if(body.action==="confirmPieces")await Tickets.confirmPieces(db,body,session);
    else if(body.action==="reviewAlert"){
      const linked=await Catalog.reviewAccept(db,body,session);
      for(const id of linked)await Tickets.reconcilePurchase(db,id,session);
    }
    else if(body.action==="acceptAlert"||body.action==="acceptPriceOnly"){
      if(body.action==="acceptPriceOnly"&&!await coll(db,"avisos").findOne({aviso_id:D.id(body.alertId),tipo:"CAMBIO_PRECIO"},{session}))D.fail(409,"No es un aviso de precio");
      await Catalog.accept(db,body,session);
      const resolved=await coll(db,"avisos").findOne({aviso_id:body.alertId},{session});
      if(resolved?.ticket_id){const linked=await coll(db,"tickets").findOne({ticket_id:resolved.ticket_id},{session});if(linked?.compra_id)await Tickets.reconcilePurchase(db,linked.compra_id,session);}
    }
    else if(body.action==="add")await add(db,purchase,body,session);
    else if(body.action==="pickAll")await pickAll(db,purchase,body,session);
    else if(body.action==="close")await close(db,purchase,body,session,actor.dispositivo_id);
    else if(["pick","return","reduce","price","extra","transfer","cartTotal"].includes(body.action))await edit(db,purchase,body,session);
    else D.fail(400,"Acción desconocida");
    await coll(db,"operaciones_idempotentes").insertOne({operacion_id:op,dispositivo_id:actor.dispositivo_id,huella_solicitud:fingerprint,compra_id:purchaseId,version_resultado:new Int32(Number(purchase.version)+1),resultado:{ok:true},confirmado_en:new Date()},{session});
    return {ok:true,replayed:false};
  },{readConcern:{level:"snapshot"},writeConcern:{w:"majority"},maxCommitTimeMS:5000});}finally{await session.endSession();}
}
async function acceptPriceBatch(client,db,req,body){
  const batch=D.id(body.operationId),purchaseId=D.id(body.purchaseId);
  if(batch.length>90||!Array.isArray(body.alerts)||!body.alerts.length||body.alerts.length>30)D.fail(400,"Selecciona de 1 a 30 cambios de precio");
  const ids=new Set();
  for(const a of body.alerts){D.id(a.id);if(ids.has(a.id)||!Number.isInteger(a.version)||a.version<1)D.fail(400,"Aviso inválido");ids.add(a.id);}
  await device(db,req);
  const results=[];
  // Each price has its own committed operation; one stale alert cannot roll back the others.
  for(let i=0;i<body.alerts.length;i++){
    const a=body.alerts[i];
    try{
      const r=await mutate(client,db,req,{action:"acceptPriceOnly",operationId:batch+"_"+i,purchaseId,alertId:a.id,alertVersion:a.version});
      results.push({id:a.id,ok:true,replayed:r.replayed});
    }catch(e){
      if(!(e instanceof D.Problem)||e.status===401||e.status>=500)throw e;
      results.push({id:a.id,ok:false,error:e.message});
    }
  }
  return {ok:true,results};
}
module.exports={snapshot,search,history,historyDetail,mutate};
