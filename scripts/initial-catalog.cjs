"use strict";
// First approved batch, offline operator only. Never called by the PWA.
// No private data, prices, filenames, keys or document identifiers in stdout.
const assert=require("node:assert/strict"),fs=require("node:fs");
const {createHash,randomUUID}=require("node:crypto");
const {MongoClient,Decimal128,Int32}=require("mongodb");
const D=require("../lib/domain.cjs");
const NAME="compra_padres",names=["avisos","compras","configuracion","detalle_compras","detalle_tickets","dispositivos","entregas_push","equivalencias","historico_precios","lista_activa","operaciones_idempotentes","productos","tickets"];
const str=x=>x==null?null:x.toString(),money=n=>Decimal128.fromString(D.format(n,6)),hash=x=>createHash("sha256").update(D.canonical(x)).digest("hex");
const lineEvidence=l=>({id:l.linea_id,ticket:l.ticket_id,literal:l.descripcion_literal,order:Number(l.orden),base:l.base_precio,qty:str(l.cantidad_ticket),kg:str(l.peso_kg),rate:str(l.precio_unitario_observado),amount:str(l.importe_linea),promo:l.es_promocion??null,identified:l.estado_identificacion,product:l.producto_id??null,note:l.observacion??null});
const ticketEvidence=t=>({id:t.ticket_id,date:t.fecha_compra.toISOString(),origin:t.origen,reading:t.estado_lectura,stored:t.estado_subida,link:t.estado_vinculacion,purchase:t.compra_id??null,total:str(t.total_ticket),calculated:str(t.total_calculado),difference:str(t.diferencia),version:Number(t.version)});
const alertEvidence=a=>({id:a.aviso_id,literal:a.nombre_ticket,line:a.linea_id,ticket:a.ticket_id,type:a.tipo,status:a.estado,version:Number(a.version),base:a.base_precio,date:a.fecha_observacion?.toISOString()??null,price:str(a.precio_nuevo)});
let stage="arguments";
function selections(input){
 assert.equal(input.version,1);assert.ok(Array.isArray(input.entries)&&input.entries.length>0&&input.entries.length<=256);
 const list=input.entries.map(x=>{
  assert.deepEqual(Object.keys(x).sort(),["base","category","expectedLines","expectedPrice","literal","name"]);
  const literal=D.text(x.literal,180),name=D.text(x.name),category=D.text(x.category,100);
  assert.equal(literal,x.literal);assert.ok(["EUR_UD","EUR_KG"].includes(x.base));
  assert.ok(Number.isInteger(x.expectedLines)&&x.expectedLines>0&&x.expectedLines<=10000);
  assert.ok(typeof x.expectedPrice==="string"&&/^\d+\.\d{2}$/.test(x.expectedPrice));
  const price=D.tariff(x.expectedPrice);assert.ok(price>0);
  return {literal,name,category,base:x.base,expectedLines:x.expectedLines,expectedPrice:x.expectedPrice};
 }).sort((a,b)=>a.literal.localeCompare(b.literal));
 assert.equal(new Set(list.map(x=>x.literal)).size,list.length);
 assert.equal(new Set(list.map(x=>D.normalized(x.name))).size,list.length);
 return list;
}
async function snapshot(db,session){
 assert.equal(db.databaseName,NAME);const o=session?{session}:{};
 const read=async n=>{const rows=await db.collection(n).find({},o).limit(10001).toArray();assert.ok(rows.length<=10000);return rows;};
 for(const n of ["productos","equivalencias","historico_precios","lista_activa","detalle_compras","dispositivos","entregas_push","operaciones_idempotentes"])assert.equal(await db.collection(n).countDocuments({},o),0);
 const config=await read("configuracion"),v=k=>config.find(x=>x.clave===k)?.valor;
 assert.equal(v("ingesta_habilitada"),false);assert.equal(v("ingesta_referencia_estado"),"IMPORTADA");
 const purchases=await read("compras");assert.equal(purchases.length,1);assert.equal(purchases[0].estado,"ABIERTA");assert.equal(Number(purchases[0].version),1);
 return {tickets:await read("tickets"),lines:await read("detalle_tickets"),alerts:await read("avisos")};
}
function plan(input,s){
 const entries=selections(input),ts=new Map(s.tickets.map(t=>[t.ticket_id,t]));
 assert.ok(ts.size>0&&ts.size===s.tickets.length);
 const total=new Map(),groups=new Map(),alerts=new Map();
 for(const t of s.tickets){assert.ok(t.origen==="REFERENCIA"&&t.estado_subida==="GUARDADO"&&t.estado_lectura==="VALIDADO"&&t.estado_vinculacion==="SIN_VINCULAR"&&t.compra_id==null&&t.fecha_compra instanceof Date&&Number.isFinite(t.fecha_compra.getTime()));assert.equal(D.fixed(str(t.diferencia),2),0);assert.equal(D.fixed(str(t.total_ticket),2),D.fixed(str(t.total_calculado),2));total.set(t.ticket_id,0);}
 assert.equal(new Set(s.lines.map(l=>l.linea_id)).size,s.lines.length);
 for(const l of s.lines){assert.ok(ts.has(l.ticket_id));total.set(l.ticket_id,total.get(l.ticket_id)+D.fixed(str(l.importe_linea),2));assert.equal(l.producto_id??null,null);if(l.tipo_linea==="SERVICIO")continue;assert.equal(l.tipo_linea,"PRODUCTO");assert.equal(l.estado_identificacion,"PENDIENTE");if(!groups.has(l.descripcion_literal))groups.set(l.descripcion_literal,[]);groups.get(l.descripcion_literal).push(l);}
 for(const t of s.tickets)assert.equal(total.get(t.ticket_id),D.fixed(str(t.total_ticket),2));
 for(const a of s.alerts){assert.ok(a.tipo==="ALTA_PRODUCTO"&&["PENDIENTE","REVISAR"].includes(a.estado)&&a.producto_id==null&&groups.has(a.nombre_ticket)&&!alerts.has(a.nombre_ticket));assert.ok(groups.get(a.nombre_ticket).some(l=>l.linea_id===a.linea_id&&l.ticket_id===a.ticket_id));alerts.set(a.nombre_ticket,a);}
 assert.equal(alerts.size,groups.size);
 const normalizedLiterals=new Map();for(const k of groups.keys()){const n=D.normalized(k);if(!normalizedLiterals.has(n))normalizedLiterals.set(n,[]);normalizedLiterals.get(n).push(k);}
 const batches=entries.map(e=>{
  const matching=normalizedLiterals.get(D.normalized(e.name))??[];assert.ok(matching.every(l=>l===e.literal),"Proposed name overlaps another literal");
  const lines=groups.get(e.literal),a=alerts.get(e.literal);assert.ok(lines&&a&&a.estado==="PENDIENTE");assert.equal(lines.length,e.expectedLines);
  const rate=D.tariff(e.expectedPrice);
  for(const l of lines){
   assert.ok(l.es_promocion!==true);assert.equal(D.tariff(str(l.precio_unitario_observado)),rate);
   let q,mode;
   if(e.base==="EUR_KG"){assert.equal(l.base_precio,"EUR_KG");assert.equal(l.cantidad_ticket??null,null);q=D.qty(str(l.peso_kg),"KG");mode="KG";}
   else{assert.equal(l.base_precio,"DESCONOCIDA");assert.equal(l.peso_kg??null,null);q=D.qty(str(l.cantidad_ticket),"UD");mode="UD";}
   assert.equal(D.cents(q,mode,e.base,rate,null),D.fixed(str(l.importe_linea),2));
  }
  const sorted=[...lines].sort((a,b)=>ts.get(b.ticket_id).fecha_compra-ts.get(a.ticket_id).fecha_compra||a.ticket_id.localeCompare(b.ticket_id)||Number(a.orden)-Number(b.orden));
  assert.equal(a.fecha_observacion.getTime(),ts.get(sorted[0].ticket_id).fecha_compra.getTime());
  return {e,lines:sorted,a,latest:ts.get(sorted[0].ticket_id)};
 });
 const evidence={entries,tickets:s.tickets.map(ticketEvidence).sort((a,b)=>a.id.localeCompare(b.id)),lines:s.lines.map(lineEvidence).sort((a,b)=>a.id.localeCompare(b.id)),alerts:s.alerts.map(alertEvidence).sort((a,b)=>a.id.localeCompare(b.id))};
 return {batches,digest:hash(evidence),products:batches.length,observations:batches.reduce((n,x)=>n+x.lines.length,0),remaining:groups.size-batches.length,tickets:ts};
}
async function check(client,db,input){
 assert.deepEqual((await db.listCollections({}, {nameOnly:true}).toArray()).map(x=>x.name).sort(),names);
 return plan(input,await snapshot(db));
}
async function apply(client,db,input,expectedDigest){
 assert.ok(/^[0-9a-f]{64}$/.test(expectedDigest));
 assert.deepEqual((await db.listCollections({}, {nameOnly:true}).toArray()).map(x=>x.name).sort(),names);
 const session=client.startSession();let summary;
 try{await session.withTransaction(async()=>{
  stage="recheck approved snapshot in transaction";
  const p=plan(input,await snapshot(db,session));assert.equal(p.digest,expectedDigest);
  const products=[],aliases=[],history=[],details=[],alerts=[],now=new Date();
  for(const {e,lines,a,latest} of p.batches){
   const pid=randomUUID(),price=money(D.tariff(e.expectedPrice)),oid=randomUUID();
   products.push({producto_id:pid,nombre_ticket:e.literal,nombre_visible:e.name,categoria:e.category,tipo_venta:e.base==="EUR_KG"?"KG":"UNIDAD",base_precio:e.base,precio_actual:price,fecha_precio:latest.fecha_compra,observacion_precio_id:oid,estado:"ACTIVO",version:new Int32(1),actualizado_en:now});
   aliases.push({equivalencia_id:randomUUID(),producto_id:pid,alias_original:e.name,alias_normalizado:D.normalized(e.name),estado:"VALIDADA",fuente_ticket_id:lines[0].ticket_id,fuente_linea_id:lines[0].linea_id,actualizado_en:now,version:new Int32(1)});
   lines.forEach((l,i)=>{
    const observation={observacion_id:i===0?oid:randomUUID(),producto_id:pid,ticket_id:l.ticket_id,linea_id:l.linea_id,fecha:p.tickets.get(l.ticket_id).fecha_compra,descripcion_literal:l.descripcion_literal,cantidad_ticket:l.cantidad_ticket??null,peso_kg:l.peso_kg??null,precio_unitario_observado:l.precio_unitario_observado,base_precio:e.base,importe_linea:l.importe_linea,es_promocion:l.es_promocion??null,estado:"VALIDADA"};
    history.push(observation);
    details.push({updateOne:{filter:{_id:l._id,producto_id:null,estado_identificacion:"PENDIENTE",base_precio:l.base_precio},update:{$set:{producto_id:pid,estado_identificacion:"VALIDADA",base_precio:e.base,observacion:(l.observacion?l.observacion+"; ":"")+"Base original: "+l.base_precio+". Clasificacion inicial confirmada."}}}});
   });
   alerts.push({updateOne:{filter:{_id:a._id,estado:"PENDIENTE",version:a.version},update:{$set:{estado:"ACEPTADO",producto_id:pid,base_precio:e.base,nombre_familiar_candidato:e.name,precio_nuevo:price,observacion_id:oid,fecha_resolucion:now},$inc:{version:new Int32(1)}}}});
  }
  stage="atomic insert products aliases and history";
  for(const [name,docs] of [["productos",products],["equivalencias",aliases],["historico_precios",history]])assert.equal((await db.collection(name).insertMany(docs,{session})).insertedCount,docs.length);
  stage="atomic link original observations and alerts";
  assert.equal((await db.collection("detalle_tickets").bulkWrite(details,{session})).matchedCount,details.length);
  assert.equal((await db.collection("avisos").bulkWrite(alerts,{session})).matchedCount,alerts.length);
  stage="verify exact linked observation and product counts";
  assert.equal(await db.collection("productos").countDocuments({}, {session}),p.products);
  assert.equal(await db.collection("equivalencias").countDocuments({}, {session}),p.products);
  assert.equal(await db.collection("historico_precios").countDocuments({}, {session}),p.observations);
  assert.equal(await db.collection("detalle_tickets").countDocuments({estado_identificacion:"VALIDADA",tipo_linea:"PRODUCTO"},{session}),p.observations);
  assert.equal(await db.collection("avisos").countDocuments({estado:"ACEPTADO"},{session}),p.products);
  assert.equal(await db.collection("avisos").countDocuments({estado:{$in:["PENDIENTE","REVISAR"]}},{session}),p.remaining);
  summary={products:p.products,observations:p.observations,remaining:p.remaining};
 },{readConcern:{level:"snapshot"},writeConcern:{w:"majority"},maxCommitTimeMS:10000});}finally{await session.endSession();}
 return summary;
}
function privateUri(){
 assert.ok(!process.stdin.isTTY);const raw=fs.readFileSync(0);try{
  assert.ok(raw.length<=4096);const line=raw.toString("ascii").trim();assert.ok(/^[A-Za-z0-9+/]+={0,2}$/.test(line));
  const b=Buffer.from(line,"base64");try{assert.equal(b.toString("base64"),line);const uri=b.toString("utf8"),u=new URL(uri);assert.ok(u.protocol==="mongodb+srv:"&&u.username==="compra_padres_setup"&&u.password&&(u.pathname==="/"||u.pathname==="")&&u.searchParams.get("authSource")==="admin"&&[...u.searchParams.keys()].every(k=>k==="authSource"));return uri;}finally{b.fill(0);}
 }finally{raw.fill(0);}
}
async function main(){
 const [mode,file,digest,...extra]=process.argv.slice(2);assert.ok(["preflight","apply"].includes(mode)&&file&&!extra.length&&(mode==="preflight"?!digest:/^[0-9a-f]{64}$/.test(digest)));
 if(mode==="apply")assert.equal(process.env.COMPRA_PADRES_CATALOG_REAL,"APPLY_EXPLICITLY_APPROVED_FIXED_REFERENCE_BATCH");
 const st=fs.lstatSync(file);assert.ok(st.isFile()&&!st.isSymbolicLink()&&st.size<=1024*1024);
 const input=JSON.parse(fs.readFileSync(file,"utf8").replace(/^\uFEFF/,""));selections(input);
 const client=new MongoClient(privateUri(),{tls:true,tlsAllowInvalidCertificates:false,tlsAllowInvalidHostnames:false,maxPoolSize:2,serverSelectionTimeoutMS:8000});
 try{stage="connect and check disconnected reference namespace";await client.connect();const db=client.db(NAME);
  if(mode==="preflight"){const p=await check(client,db,input);console.log("CATALOG PREFLIGHT:",p.products,"products;",p.observations,"observations;",p.remaining,"unresolved; digest",p.digest);return;}
  const s=await apply(client,db,input,digest);console.log("CATALOG COMMITTED:",s.products,"products;",s.observations,"observations;",s.remaining,"unresolved");
 }finally{await client.close();}
}
if(require.main===module)main().catch(()=>{console.error("CATALOG STOPPED AT: "+stage+". No successful commit claimed; inspect before retry.");process.exitCode=1;});
module.exports={plan,check,apply};
