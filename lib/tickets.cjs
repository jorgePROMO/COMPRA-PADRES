"use strict";
const {randomUUID,createHash}=require("node:crypto");
const {Decimal128,Int32}=require("mongodb");
const D=require("./domain.cjs");
const P=require("./ticket-parser.cjs");
const PDF=require("./pdf-text.cjs");
const A=require("./auth.cjs");
const F=require("./finance.cjs");
const Catalog=require("./catalog.cjs");
const Push=require("./push.cjs");
const col=(db,n)=>db.collection(n);
const dec=(n,p)=>n==null?null:Decimal128.fromString(D.format(n,p));
const money=n=>dec(n,2);
const digest=b=>createHash("sha256").update(b).digest("hex");
const serial=v=>v==null?null:v.toString();
const testUploads=()=>process.env.TICKET_TEST_UPLOADS==="enabled";
function summary(t){return {id:t.ticket_id,date:t.fecha_compra??null,total:serial(t.total_ticket),calculated:serial(t.total_calculado),status:t.estado_lectura,upload:t.estado_subida,purchaseId:t.compra_id??null,reason:t.observacion??null,version:Number(t.version??0)};}
async function list(db){
  const docs=await col(db,"tickets").find({},{projection:{archivo_privado_id:0,huella_sha256:0,clave_factura:0}}).sort({fecha_recepcion:-1}).limit(100).toArray();
  return {enabled:testUploads(),tickets:docs.map(summary)};
}
async function detail(db,id){
  const t=await col(db,"tickets").findOne({ticket_id:D.id(id)});
  if(!t)D.fail(404,"Ticket no encontrado");
  const rows=await col(db,"detalle_tickets").find({ticket_id:id}).sort({orden:1}).limit(400).toArray();
  const purchases=await col(db,"compras").find({estado:"CERRADA",ticket_id:null}).sort({fecha_cierre:-1}).limit(60).toArray();
  return {ticket:summary(t),items:rows.map(l=>({name:l.descripcion_literal,kind:l.tipo_linea,units:serial(l.cantidad_ticket),weight:serial(l.peso_kg),rate:serial(l.precio_unitario_observado),amount:serial(l.importe_linea)})),purchases:purchases.map(p=>({id:p.compra_id,date:p.fecha_cierre,estimated:serial(p.estimado_cierre_total),partial:!!p.estimacion_parcial}))};
}
async function mark(db,t,session,fields){
  await col(db,"tickets").updateOne({_id:t._id},{$set:fields,$inc:{version:new Int32(1)}},{session});
}
async function alert(db,base,session){
  const fields={...base,estado:"PENDIENTE",version:new Int32(1),aviso_id:randomUUID()};
  await col(db,"avisos").insertOne(fields,{session});
}
async function ingestLines(db,t,parsed,session){
  // Serialize catalog events with shopping mutations via the open purchase version.
  const open=await col(db,"compras").findOne({estado:"ABIERTA"},{session});
  if(!open)D.fail(409,"Falta inicializar la lista");
  await col(db,"compras").updateOne({_id:open._id},{$inc:{version:new Int32(1)}},{session});
  const date=new Date(parsed.purchasedAt);
  const known=await col(db,"productos").find({estado:{$ne:"INACTIVO"}},{session}).toArray();
  const names=new Map();
  for(const p of known){if(!p.nombre_ticket)continue;const key=D.normalized(p.nombre_ticket);if(!names.has(key))names.set(key,[]);names.get(key).push(p);}
  const byName=new Map();
  for(const item of parsed.items){
    const key=D.normalized(item.literal);
    if(!byName.has(key))byName.set(key,[]);
    byName.get(key).push(item);
  }
  for(const item of parsed.items){
    const key=D.normalized(item.literal),matches=names.get(key)||[];
    const p=matches.length===1?matches[0]:null;
    const comparable=p&&item.kind==="PRODUCTO"&&((p.base_precio==="EUR_KG"&&item.base==="EUR_KG")||(p.base_precio==="EUR_UD"&&item.base==="DESCONOCIDA"&&item.unitCents!==null));
    const variable=p&&p.base_precio==="EUR_PAQUETE_ESTIMADO"&&item.units!==null&&item.base==="DESCONOCIDA";
    const lineId=randomUUID();
    await col(db,"detalle_tickets").insertOne({linea_id:lineId,ticket_id:t.ticket_id,orden:new Int32(item.order),tipo_linea:item.kind,descripcion_literal:item.literal,cantidad_ticket:dec(item.units,0),peso_kg:dec(item.grams,3),precio_unitario_observado:money(item.unitCents),base_precio:comparable||variable?p.base_precio:item.base,importe_linea:money(item.cents),producto_id:comparable||variable?p.producto_id:null,estado_identificacion:item.kind==="SERVICIO"?"NO_APLICA":comparable||variable?"VALIDADA":"PENDIENTE",es_promocion:null},{session});
    if(item.kind!=="PRODUCTO")continue;
    const siblings=byName.get(key);
    if(comparable||variable){
      const oid=randomUUID();
      await col(db,"historico_precios").insertOne({observacion_id:oid,producto_id:p.producto_id,ticket_id:t.ticket_id,linea_id:lineId,fecha:date,descripcion_literal:item.literal,cantidad_ticket:dec(item.units,0),peso_kg:dec(item.grams,3),precio_unitario_observado:money(item.unitCents),base_precio:p.base_precio,importe_linea:money(item.cents),es_promocion:null,estado:"VALIDADA"},{session});
      if(variable)await Catalog.refreshPackageMean(db,p.producto_id,session);
      // Different tariffs in one receipt cannot be interpreted as a fixed price change.
      if(comparable&&p.precio_actual!=null&&(!p.fecha_precio||date>p.fecha_precio)&&siblings.every(i=>i.unitCents===item.unitCents)&&siblings[0]===item){
        const newer=await col(db,"historico_precios").findOne({producto_id:p.producto_id,base_precio:p.base_precio,estado:"VALIDADA",fecha:{$gt:date}},{session});
        if(newer)continue;
        const prior=await col(db,"avisos").findOne({producto_id:p.producto_id,tipo:"CAMBIO_PRECIO",estado:"PENDIENTE",fecha_observacion:{$gte:date}},{session});
        if(prior)continue;
        await col(db,"avisos").updateMany({producto_id:p.producto_id,tipo:"CAMBIO_PRECIO",estado:"PENDIENTE",fecha_observacion:{$lt:date}},{$set:{estado:"SUSTITUIDO",fecha_resolucion:new Date()},$inc:{version:new Int32(1)}},{session});
        if(D.tariff(serial(p.precio_actual))!==item.unitCents*10000)await alert(db,{tipo:"CAMBIO_PRECIO",producto_id:p.producto_id,ticket_id:t.ticket_id,linea_id:lineId,observacion_id:oid,nombre_ticket:item.literal,nombre_familiar_candidato:p.nombre_visible,base_precio:p.base_precio,precio_anterior:p.precio_actual,precio_nuevo:money(item.unitCents),fecha_observacion:date},session);
      }
    }else if(siblings[0]===item){
      const already=await col(db,"avisos").findOne({tipo:"ALTA_PRODUCTO",nombre_ticket:item.literal,estado:{$in:["PENDIENTE","REVISAR"]}},{session});
      if(!already){
        const a={tipo:"ALTA_PRODUCTO",ticket_id:t.ticket_id,linea_id:lineId,nombre_ticket:item.literal,nombre_familiar_candidato:item.literal,base_precio:item.base,precio_nuevo:money(item.unitCents),fecha_observacion:date};
        if(matches.length)await col(db,"avisos").insertOne({...a,aviso_id:randomUUID(),estado:"REVISAR",version:new Int32(1),observacion:"Posible referencia existente o base no comparable"},{session});
        else await alert(db,a,session);
      }
    }
  }
}
async function upload(client,db,req,bytes){
  if(!testUploads())D.fail(403,"La subida está desactivada hasta las pruebas de integración");
  if((await col(db,"configuracion").findOne({clave:"ingesta_habilitada"}))?.valor!==false)D.fail(409,"Entorno de pruebas incorrecto");
  if(!Buffer.isBuffer(bytes)||bytes.length<5||bytes.length>4*1024*1024||bytes.subarray(0,5).toString()!=="%PDF-")D.fail(400,"Selecciona un PDF de hasta 4 MB");
  const sha=digest(bytes);
  const initial={ticket_id:randomUUID(),huella_sha256:sha,estado_subida:"RECIBIENDO",estado_lectura:"PENDIENTE",estado_vinculacion:"SIN_VINCULAR",estado_conciliacion:"PENDIENTE",origen:"APP",fecha_recepcion:new Date(),version:new Int32(1)};
  let t;
  try{t=await col(db,"tickets").findOneAndUpdate({huella_sha256:sha},{$setOnInsert:initial},{upsert:true,returnDocument:"after"});}
  catch(e){if(Number(e.code)!==11000)throw e;t=await col(db,"tickets").findOne({huella_sha256:sha});}
  if(!t)D.fail(503,"No se pudo reservar el ticket");
  if(t.estado_subida==="GUARDADO"&&["VALIDADO","REVISAR","DUPLICADO"].includes(t.estado_lectura))return summary(t);
  if(!process.env.BLOB_READ_WRITE_TOKEN)D.fail(503,"Almacenamiento privado sin configurar");
  const {put}=await import("@vercel/blob");
  // Content-addressed path: retry can only overwrite identical bytes in this test namespace.
  const blob=await put("g2/"+db.databaseName+"/"+sha+".pdf",bytes,{access:"private",addRandomSuffix:false,allowOverwrite:true,contentType:"application/pdf"});
  if(!new URL(blob.url).hostname.endsWith(".private.blob.vercel-storage.com"))D.fail(503,"El almacenamiento no es privado");
  let parsed;
  try{parsed=P.parse(await PDF.extract(bytes));}
  catch{parsed={status:"REVISAR",items:[],totalCents:null,calculatedCents:null,differenceCents:null,issues:["No se pudo leer el PDF digital"]};}
  const session=client.startSession();
  try{
    await session.withTransaction(async()=>{
      await A.device(db,req,session);
      const current=await col(db,"tickets").findOne({_id:t._id},{session});
      if(current.estado_subida==="GUARDADO"&&["VALIDADO","REVISAR","DUPLICADO"].includes(current.estado_lectura))return;
      const fields={archivo_privado_id:blob.pathname,estado_subida:"GUARDADO",estado_lectura:parsed.status,fecha_compra:parsed.purchasedAt?new Date(parsed.purchasedAt):null,total_ticket:money(parsed.totalCents),total_calculado:money(parsed.calculatedCents),diferencia:parsed.differenceCents==null?null:Decimal128.fromString((parsed.differenceCents/100).toFixed(2)),observacion:parsed.issues.join("; ")||null};
      if(parsed.status!=="VALIDADO"){
        // Unverified total may be shown as review evidence, not used as a real purchase total.
        await mark(db,current,session,fields);return;
      }
      const invoice=digest("mercadona:"+parsed.invoice);
      const duplicate=await col(db,"tickets").findOne({clave_factura:invoice,_id:{$ne:current._id}},{session});
      if(duplicate){await mark(db,current,session,{...fields,estado_lectura:"DUPLICADO",observacion:"Factura ya registrada"});return;}
      await mark(db,current,session,{...fields,clave_factura:invoice});
      await ingestLines(db,current,parsed,session);
      if(await col(db,"avisos").findOne({ticket_id:current.ticket_id,tipo:"CAMBIO_PRECIO",estado:"PENDIENTE"},{session}))await Push.enqueue(db,"CAMBIO_PRECIO","price_"+current.ticket_id,session);
      if(await col(db,"avisos").findOne({ticket_id:current.ticket_id,tipo:"ALTA_PRODUCTO",estado:"PENDIENTE"},{session}))await Push.enqueue(db,"ALTA_PRODUCTO","new_"+current.ticket_id,session);
    },{readConcern:{level:"snapshot"},writeConcern:{w:"majority"},maxCommitTimeMS:5000});
  }finally{await session.endSession();}
  return summary(await col(db,"tickets").findOne({_id:t._id}));
}
async function link(db,body,session){
  const t=await col(db,"tickets").findOne({ticket_id:D.id(body.ticketId)},{session});
  if(!t||t.estado_lectura!=="VALIDADO"||Number(t.version)!==body.ticketVersion||t.compra_id)D.fail(409,"El ticket no está disponible para vincular");
  const purchase=await col(db,"compras").findOne({compra_id:D.id(body.closedPurchaseId),estado:"CERRADA",ticket_id:null},{session});
  if(!purchase)D.fail(409,"La compra ya tiene ticket o no está cerrada");
  if(await col(db,"tickets").findOne({compra_id:purchase.compra_id},{session}))D.fail(409,"La compra ya tiene ticket");
  const result=await col(db,"compras").updateOne({_id:purchase._id,ticket_id:null},{$set:{ticket_id:t.ticket_id,total_ticket:t.total_ticket,estado_ticket:"VINCULADO",estado_conciliacion:"PENDIENTE",importe_no_asignado:t.total_ticket},$inc:{version:new Int32(1)}},{session});
  if(result.matchedCount!==1)D.fail(409,"La compra ya tiene ticket");
  await mark(db,t,session,{compra_id:purchase.compra_id,estado_vinculacion:"VINCULADO",estado_conciliacion:"PENDIENTE"});
  await reconcilePurchase(db,purchase.compra_id,session);
}
async function reconcilePurchase(db,purchaseId,session){
  const p=await col(db,"compras").findOne({compra_id:purchaseId,estado:"CERRADA"},{session});
  if(!p?.ticket_id)return;
  const t=await col(db,"tickets").findOne({ticket_id:p.ticket_id,estado_lectura:"VALIDADO",compra_id:purchaseId},{session});
  if(!t||t.total_ticket==null)return;
  const rows=await col(db,"detalle_tickets").find({ticket_id:t.ticket_id},{session}).toArray();
  const picked=await col(db,"detalle_compras").find({compra_id:purchaseId},{session}).toArray();
  const result=F.reconcile(rows,picked,D.fixed(serial(t.total_ticket),2,100000000));
  for(const line of picked){
    const amount=result.allocations.get(line.detalle_id);
    await col(db,"detalle_compras").updateOne({_id:line._id},{$set:{importe_real_asignado:amount===undefined?null:money(amount),estado_conciliacion:amount===undefined?"PENDIENTE":"CONCILIADA"}},{session});
  }
  await col(db,"compras").updateOne({_id:p._id},{$set:{real_casa:money(result.totals.CASA),real_abuela:money(result.totals.ABUELA),importe_no_asignado:money(result.unassigned),estado_conciliacion:result.complete?"CONCILIADA":"PENDIENTE"}},{session});
  await col(db,"tickets").updateOne({_id:t._id},{$set:{estado_conciliacion:result.complete?"CONCILIADA":"PENDIENTE"}},{session});
}
module.exports={list,detail,upload,link,reconcilePurchase};
