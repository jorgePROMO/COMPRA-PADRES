"use strict";
// Local operator only. Never used by Vercel handlers. No document text, keys, invoice numbers or filenames in logs.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {createHash,randomUUID}=require("node:crypto");
const {MongoClient,Decimal128,Int32}=require("mongodb");
const P=require("../lib/ticket-parser.cjs"),PDF=require("../lib/pdf-text.cjs"),D=require("../lib/domain.cjs");
const NAME="compra_padres",N=7,MAX=4*1024*1024,names=["avisos","compras","configuracion","detalle_compras","detalle_tickets","dispositivos","entregas_push","equivalencias","historico_precios","lista_activa","operaciones_idempotentes","productos","tickets"];
const hash=b=>createHash("sha256").update(b).digest("hex"),dec=(n,p)=>n==null?null:Decimal128.fromString(D.format(n,p)),money=n=>dec(n,2),col=(db,n)=>db.collection(n);
let stage="arguments";
async function prepare(files){
 assert.equal(files.length,N,"Exactly seven reference PDFs required");
 const rows=[];
 for(const bytes of files){
  assert.ok(Buffer.isBuffer(bytes)&&bytes.length>=5&&bytes.length<=MAX&&bytes.subarray(0,5).toString()==="%PDF-");
  const parsed=P.parse(await PDF.extract(bytes));
  assert.ok(parsed.status==="VALIDADO"&&parsed.differenceCents===0&&parsed.totalCents===parsed.calculatedCents&&parsed.items.length&&parsed.invoice&&parsed.purchasedAt);
  const sha=hash(bytes),invoice=hash("mercadona:"+parsed.invoice);
  rows.push({bytes,sha,invoice,parsed,id:randomUUID(),pathname:"real/"+NAME+"/"+sha+".pdf"});
 }
 assert.equal(new Set(rows.map(r=>r.sha)).size,N);
 assert.equal(new Set(rows.map(r=>r.invoice)).size,N);
 return rows.sort((a,b)=>a.parsed.purchasedAt.localeCompare(b.parsed.purchasedAt)||a.sha.localeCompare(b.sha));
}
function report(rows){
 let total=0,lines=0,products=0,kg=0;
 for(const [i,r] of rows.entries()){total+=r.parsed.totalCents;lines+=r.parsed.items.length;products+=r.parsed.items.filter(x=>x.kind==="PRODUCTO").length;kg+=r.parsed.items.filter(x=>x.base==="EUR_KG").length;console.log("OK PDF",i+1, r.parsed.purchasedAt.slice(0,10),D.format(r.parsed.totalCents,2),"EUR;",r.parsed.items.length,"lines");}
 console.log("REFERENCE PREFLIGHT VERIFIED:",rows.length,"PDFs;",D.format(total,2),"EUR;",lines,"lines;",products,"product lines;",kg,"weight lines; distinct hashes and invoices");
}
function fromFolder(dir){
 assert.ok(dir&&fs.statSync(dir).isDirectory());
 const files=fs.readdirSync(dir).filter(x=>x.toLowerCase().endsWith(".pdf"));
 assert.equal(files.length,N);
 return files.map(n=>{const f=path.join(dir,n),s=fs.lstatSync(f);assert.ok(s.isFile()&&!s.isSymbolicLink()&&s.size<=MAX);return fs.readFileSync(f);});
}
function privateUrl(value,pathname,storeId){
 const u=new URL(value);assert.ok(u.protocol==="https:"&&u.hostname===storeId.toLowerCase()+".private.blob.vercel-storage.com"&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&u.pathname==="/"+pathname);return u.href;
}
// Retry reads only. Never retry PUT blindly, never accept a wrong object or HTTP 200 without auth.
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function httpStatus(e){
 const n=e?.statusCode??e?.status??e?.response?.status;
 return Number.isInteger(n)&&n>=100&&n<=599?n:null;
}
function transient(e){
 return [408,429,500,502,503,504].includes(httpStatus(e))||
 ["TimeoutError","AbortError","BlobServiceNotAvailable","BlobServiceRateLimited"].includes(e?.name)||
 ["ECONNRESET","ETIMEDOUT","EAI_AGAIN","UND_ERR_CONNECT_TIMEOUT","UND_ERR_SOCKET","UND_ERR_HEADERS_TIMEOUT"].includes(e?.cause?.code??e?.code);
}
function safeError(e){
 const name=["AssertionError","TypeError","Error","TimeoutError","AbortError","BlobAccessError","BlobNotFoundError","BlobServiceNotAvailable","BlobServiceRateLimited","BlobError"].includes(e?.name)?e.name:"OtherError";
 const status=httpStatus(e);
 const code=e?.cause?.code??e?.code;
 const network=["ECONNRESET","ETIMEDOUT","EAI_AGAIN","UND_ERR_CONNECT_TIMEOUT","UND_ERR_SOCKET","UND_ERR_HEADERS_TIMEOUT"].includes(code)?code:null;
 return name+(status?" HTTP "+status:"")+(network?" "+network:"");
}
async function retryRead(label,fn,shouldRetry,pause){
 for(let attempt=1;attempt<=4;attempt++){
  stage=label+" attempt "+attempt+"/4";
  try{
   const result=await fn();
   if(!shouldRetry(result)||attempt===4)return result;
  }catch(e){if(!transient(e)||attempt===4)throw e;}
  console.log("RETRY READ:",label,"attempt",attempt+1,"/4");
  await pause(500*2**(attempt-1));
 }
}
async function storeAll(rows,sdk,request,token,storeId,pause=wait){
 for(const [i,r] of rows.entries()){
  const label="PDF "+(i+1);
  const read=()=>sdk.get(r.pathname,{access:"private",token,useCache:false});
  let o=await retryRead(label+" lookup existing",read,()=>false,pause);
  if(!o){
   stage=label+" upload once (no overwrite)";
   const p=await sdk.put(r.pathname,r.bytes,{access:"private",token,addRandomSuffix:false,allowOverwrite:false,contentType:"application/pdf"});
   stage=label+" validate upload response";
   assert.equal(p.pathname,r.pathname);privateUrl(p.url,r.pathname,storeId);
   console.log(label+": uploaded; verifying");
   o=await retryRead(label+" read after upload",read,x=>!x,pause);
  }else console.log(label+": existing object; verifying without overwrite");
  stage=label+" validate authenticated response";
  assert.ok(o&&o.statusCode===200&&o.stream&&o.blob?.pathname===r.pathname);
  stage=label+" validate private hostname and path";
  const url=privateUrl(o.blob.url,r.pathname,storeId),chunks=[];let size=0;
  stage=label+" read authenticated bytes";
  try{for await(const chunk of o.stream){size+=chunk.byteLength;assert.ok(size<=MAX);chunks.push(Buffer.from(chunk));}}finally{if(!o.stream.locked&&typeof o.stream.cancel==="function")await o.stream.cancel().catch(()=>{});}
  stage=label+" compare original bytes";
  assert.deepEqual(Buffer.concat(chunks,size),r.bytes);
  const status=await retryRead(label+" anonymous access probe",async()=>{
   const a=await request(url,{method:"GET",credentials:"omit",redirect:"manual",cache:"no-store",signal:AbortSignal.timeout(15000)});
   if(a.body)await a.body.cancel().catch(()=>{});
   return a.status;
  },v=>[408,429,500,502,503,504].includes(v),pause);
  stage=label+" require anonymous HTTP 401/403";
  console.log(label+": anonymous HTTP",status);
  assert.ok([401,403].includes(status));
  console.log("OK PRIVATE PDF",i+1,"SHA-256 verified; anonymous HTTP",status);
 }
}
function documents(rows){
 const tickets=[],detail=[],groups=new Map();
 for(const r of rows){
  const p=r.parsed,date=new Date(p.purchasedAt);
  tickets.push({ticket_id:r.id,archivo_privado_id:r.pathname,huella_sha256:r.sha,clave_factura:r.invoice,fecha_compra:date,total_ticket:money(p.totalCents),total_calculado:money(p.calculatedCents),diferencia:money(0),estado_subida:"GUARDADO",estado_lectura:"VALIDADO",estado_vinculacion:"SIN_VINCULAR",estado_conciliacion:"PENDIENTE",origen:"REFERENCIA",fecha_recepcion:new Date(),version:new Int32(1)});
  for(const x of p.items){
   const line={linea_id:randomUUID(),ticket_id:r.id,orden:new Int32(x.order),tipo_linea:x.kind,descripcion_literal:x.literal,cantidad_ticket:dec(x.units,0),peso_kg:dec(x.grams,3),precio_unitario_observado:money(x.unitCents),base_precio:x.base,importe_linea:money(x.cents),producto_id:null,estado_identificacion:x.kind==="SERVICIO"?"NO_APLICA":"PENDIENTE",es_promocion:null};
   detail.push(line);
   if(x.kind==="PRODUCTO"){const key=x.literal;if(!groups.has(key))groups.set(key,[]);groups.get(key).push({line,date,rate:x.unitCents,base:x.base});}
  }
 }
 const alerts=[];
 for(const [literal,g] of groups){
  const last=g[g.length-1],latest=g.filter(x=>x.date.getTime()===last.date.getTime());
  const ambiguous=new Set(g.map(x=>x.base)).size>1||new Set(latest.map(x=>x.rate)).size>1;
  alerts.push({aviso_id:randomUUID(),tipo:"ALTA_PRODUCTO",estado:ambiguous?"REVISAR":"PENDIENTE",ticket_id:last.line.ticket_id,linea_id:last.line.linea_id,nombre_ticket:literal,nombre_familiar_candidato:literal,base_precio:last.base,precio_nuevo:ambiguous?null:last.line.precio_unitario_observado,fecha_observacion:last.date,version:new Int32(1),observacion:ambiguous?"Referencias o importes ambiguos; revisar todas las observaciones":"Importacion inicial: validar base, nombre y observaciones historicas antes de publicar precio"});
 }
 return {tickets,detail,alerts};
}
async function guard(db,session,expectedStore){
 assert.equal(db.databaseName,NAME);const o=session?{session}:{};
 assert.deepEqual((await db.listCollections({}, {nameOnly:true}).toArray()).map(x=>x.name).sort(),names);
 assert.equal((await col(db,"configuracion").findOne({clave:"ingesta_habilitada"},o))?.valor,false);
 const state=(await col(db,"configuracion").findOne({clave:"ingesta_referencia_estado"},o))?.valor;
 assert.ok(["PREPARADA","IMPORTADA"].includes(state));
 for(const name of ["dispositivos","entregas_push","lista_activa","detalle_compras","operaciones_idempotentes","productos","equivalencias","historico_precios"])assert.equal(await col(db,name).countDocuments({},o),0);
 assert.equal(await col(db,"compras").countDocuments({},o),1);
 assert.equal(await col(db,"compras").countDocuments({estado:"ABIERTA"},o),1);
 const existing=(await col(db,"configuracion").findOne({clave:"almacen_referencias_id"},o))?.valor;
 if(state==="PREPARADA"){assert.equal(existing,undefined);for(const n of ["tickets","detalle_tickets","avisos"])assert.equal(await col(db,n).countDocuments({},o),0);}
 else assert.equal(existing,expectedStore);
 return state;
}
async function verify(db,rows,expectedStore){
 assert.equal(await guard(db,undefined,expectedStore),"IMPORTADA");
 assert.equal(await col(db,"tickets").countDocuments({}),N);
 let count=0,cents=0;const literals=new Set();
 for(const r of rows){
  const t=await col(db,"tickets").findOne({huella_sha256:r.sha,clave_factura:r.invoice,archivo_privado_id:r.pathname,estado_subida:"GUARDADO",estado_lectura:"VALIDADO",origen:"REFERENCIA",estado_vinculacion:"SIN_VINCULAR",compra_id:null});
  assert.ok(t);assert.equal(t.total_ticket.toString(),D.format(r.parsed.totalCents,2));assert.equal(t.diferencia.toString(),"0.00");
  const d=await col(db,"detalle_tickets").find({ticket_id:t.ticket_id}).sort({orden:1}).toArray();assert.equal(d.length,r.parsed.items.length);
  d.forEach((v,i)=>{const x=r.parsed.items[i];assert.equal(v.descripcion_literal,x.literal);assert.equal(v.tipo_linea,x.kind);assert.equal(v.importe_linea.toString(),D.format(x.cents,2));assert.equal(v.base_precio,x.base);assert.equal(v.cantidad_ticket?.toString()??null,x.units==null?null:D.format(x.units,0));assert.equal(v.peso_kg?.toString()??null,x.grams==null?null:D.format(x.grams,3));assert.equal(v.precio_unitario_observado?.toString()??null,x.unitCents==null?null:D.format(x.unitCents,2));assert.equal(v.producto_id,null);if(x.kind==="PRODUCTO")literals.add(x.literal);cents+=x.cents;count++;});
 }
 assert.equal(await col(db,"detalle_tickets").countDocuments({}),count);
 assert.equal(await col(db,"avisos").countDocuments({}),literals.size);
 for(const literal of literals)assert.equal(await col(db,"avisos").countDocuments({tipo:"ALTA_PRODUCTO",nombre_ticket:literal,estado:{$in:["PENDIENTE","REVISAR"]}}),1);
 console.log("REFERENCE IMPORT VERIFIED:",N,"tickets;",count,"lines;",D.format(cents,2),"EUR;",literals.size,"catalog candidates; no devices, products, destinations or push");
}
async function commit(client,db,rows,storeId){
 const docs=documents(rows),session=client.startSession();
 try{await session.withTransaction(async()=>{
  const state=await guard(db,session,storeId);if(state==="IMPORTADA")return;
  await col(db,"tickets").insertMany(docs.tickets,{session});
  await col(db,"detalle_tickets").insertMany(docs.detail,{session});
  if(docs.alerts.length)await col(db,"avisos").insertMany(docs.alerts,{session});
  await col(db,"configuracion").insertOne({clave:"almacen_referencias_id",valor:storeId,tipo:"texto",unidad:null,descripcion:"Almacen privado de originales separado de pruebas"},{session});
  const u=await col(db,"configuracion").updateOne({clave:"ingesta_referencia_estado",valor:"PREPARADA"},{$set:{valor:"IMPORTADA"}},{session});assert.equal(u.modifiedCount,1);
 },{readConcern:{level:"snapshot"},writeConcern:{w:"majority"},maxCommitTimeMS:10000});}finally{await session.endSession();}
 await verify(db,rows,storeId);
}
function inputSecrets(){
 assert.ok(!process.stdin.isTTY);
 const raw=fs.readFileSync(0);try{assert.ok(raw.length<=8192);const lines=raw.toString("ascii").trimEnd().split(/\r?\n/);assert.equal(lines.length,2);return lines.map(x=>{assert.ok(/^[A-Za-z0-9+/]+={0,2}$/.test(x));const b=Buffer.from(x,"base64");try{assert.equal(b.toString("base64"),x);return b.toString("utf8");}finally{b.fill(0);}});}finally{raw.fill(0);}
}
async function main(){
 const [mode,dir,storeId,excludedStore,...rest]=process.argv.slice(2);
 assert.ok(rest.length===0&&["preflight","apply"].includes(mode));
 stage="parse exactly seven PDFs";const rows=await prepare(fromFolder(dir));report(rows);
 if(mode==="preflight"){assert.ok(!storeId&&!excludedStore);return;}
 stage="explicit operator guards";
 assert.equal(process.env.COMPRA_PADRES_IMPORT_REAL,"IMPORT_SEVEN_APPROVED_REFERENCES");
 assert.ok(/^[a-zA-Z0-9_]{5,64}$/.test(storeId??"")&&/^[a-zA-Z0-9_]{5,64}$/.test(excludedStore??"")&&storeId.toLowerCase()!==excludedStore.toLowerCase());
 const [uri,token]=inputSecrets();
 const u=new URL(uri);assert.ok(u.protocol==="mongodb+srv:"&&u.username&&u.password&&(u.pathname==="/"||u.pathname==="")&&u.searchParams.get("authSource")==="admin"&&[...u.searchParams.keys()].every(k=>k==="authSource"));
 assert.ok(token.startsWith("vercel_blob_rw_"+storeId+"_")&&token.length>storeId.length+20&&!/[\s]/.test(token));
 delete process.env.VERCEL_OIDC_TOKEN;delete process.env.BLOB_STORE_ID;delete process.env.BLOB_READ_WRITE_TOKEN;
 const client=new MongoClient(uri,{tls:true,tlsAllowInvalidCertificates:false,tlsAllowInvalidHostnames:false,maxPoolSize:2,serverSelectionTimeoutMS:8000,connectTimeoutMS:8000});
 try{
  stage="connect and check disconnected real namespace";await client.connect();const db=client.db(NAME);
  const state=await guard(db,undefined,storeId);
  if(state==="IMPORTADA"){stage="existing import verification";await verify(db,rows,storeId);}
  stage="private separate store verification";const sdk=await import("@vercel/blob");await storeAll(rows,sdk,fetch,token,storeId);
  stage="atomic initial reference import";await commit(client,db,rows,storeId);
 }finally{await client.close();}
}
if(require.main===module)main().catch(e=>{console.error("IMPORT STOPPED AT: "+stage+"; "+safeError(e)+". No complete import claimed. Preserve originals; retry only after reviewing state.");process.exitCode=1;});
module.exports={prepare,documents,storeAll,guard,commit,verify};
