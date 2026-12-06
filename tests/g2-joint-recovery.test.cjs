"use strict";
// Local CI only: actual PDF parser, business transactions, real BSON dump and restore.
// Simulated private object store; no external credentials, no family data.
const assert=require("node:assert/strict");
const {MongoClient,Int32,Decimal128}=require("mongodb");
const {randomBytes,randomUUID,createHash,createCipheriv,createDecipheriv}=require("node:crypto");
const {spawnSync}=require("node:child_process");
const S=require("../lib/shopping.cjs"),T=require("../lib/tickets.cjs"),A=require("../lib/auth.cjs");
const {pdf}=require("./fixtures/pdf.cjs");
const source="compra_padres_g2_22222222222222222222",target="compra_padres_g2_33333333333333333333";
if(process.env.GITHUB_ACTIONS!=="true"||process.env.CP_LOCAL_G2!=="true")throw Error("CI only");
const client=new MongoClient("mongodb://127.0.0.1:27017/?replicaSet=rs0&directConnection=true",{serverSelectionTimeoutMS:10000});
const db=client.db(source),restored=client.db(target);
const token=randomBytes(32).toString("base64url"),req={headers:{cookie:"__Host-cp_session="+token}};
const hash=b=>createHash("sha256").update(b).digest("hex");
const prefs={general:false,cambios_precio:false,nuevos_productos:false,ticket_pendiente:false,compra_finalizada:false};
const dec=Decimal128.fromString,objects=new Map(),restoredObjects=new Map();
let n=0;
const check=(label,condition)=>{assert.ok(condition,label);n++;console.log("OK G2 JOINT:",label);};
const blob=pathname=>({pathname,url:"https://ci-fixture.private.blob.vercel-storage.com/"+pathname});
const load=map=>async pathname=>map.has(pathname)?{statusCode:200,blob:blob(pathname),stream:new ReadableStream({start(c){c.enqueue(map.get(pathname));c.close();}})}:null;
const store=async(path,bytes,options)=>{assert.equal(options.access,"private");assert.equal(options.addRandomSuffix,false);objects.set(path,Buffer.from(bytes));return blob(path);};
const doc=(db,c,id)=>db.collection(c).findOne(id);
const snapshot=async(database=db)=>{const session=client.startSession();try{return await session.withTransaction(()=>S.snapshot(database,session),{readConcern:{level:"snapshot"}});}finally{await session.endSession();}};
const mutate=async(action,fields)=>S.mutate(client,db,req,{operationId:randomUUID(),purchaseId:(await snapshot()).purchaseId,action,...fields});
const add=(productId,destination,mode,quantity)=>mutate("add",{productId,destination,mode,quantity,where:"cart"});
const close=async()=>{const v=await snapshot();await mutate("close",{version:v.version,keep:true});return v.purchaseId;};
const link=(t,id)=>mutate("linkTicket",{ticketId:t.id,ticketVersion:t.version,closedPurchaseId:id});
const amount=v=>v?.toString();
function docker(args,input){const result=spawnSync("docker",["exec",...(input?["-i"]:[]),"cp-g2",...args],{input,maxBuffer:32*1024*1024,timeout:60000});if(result.error||result.status!==0)throw Error("Local backup command failed: "+args[0]);return result.stdout;}
function encrypt(bytes,key){const iv=randomBytes(12),cipher=createCipheriv("aes-256-gcm",key,iv);cipher.setAAD(Buffer.from("CP-G2-JOINT-V1"));const data=Buffer.concat([cipher.update(bytes),cipher.final()]);return {iv,tag:cipher.getAuthTag(),data};}
function decrypt(box,key){const decipher=createDecipheriv("aes-256-gcm",key,box.iv);decipher.setAAD(Buffer.from("CP-G2-JOINT-V1"));decipher.setAuthTag(box.tag);return Buffer.concat([decipher.update(box.data),decipher.final()]);}
async function main(){
 try{
  await client.connect();const hello=await db.admin().command({hello:1});assert.equal(hello.me,"127.0.0.1:27017");assert.equal(hello.setName,"rs0");
  assert.equal((await doc(db,"configuracion",{clave:"ingesta_habilitada"})).valor,false);
  assert.equal((await db.listCollections().toArray()).length,13);assert.equal((await restored.listCollections().toArray()).length,0);
  process.env.TICKET_TEST_UPLOADS="enabled";delete process.env.PUSH_TEST_ENABLED;delete process.env.BLOB_READ_WRITE_TOKEN;
  await db.collection("dispositivos").insertOne({dispositivo_id:"ci_joint",estado:"ACTIVO",creado_en:new Date(),version:new Int32(1),preferencias_push:prefs,sesion_hash:hash(token)});
  const date=new Date("2026-01-01T10:00:00Z");
  await db.collection("productos").insertMany([
   {producto_id:"joint-bote",nombre_ticket:"BOTE FICTICIO",nombre_visible:"Bote",tipo_venta:"UNIDAD",base_precio:"EUR_UD",precio_actual:dec("1.20"),fecha_precio:date,estado:"ACTIVO",version:new Int32(1),actualizado_en:date},
   {producto_id:"joint-fruta",nombre_ticket:"FRUTA FICTICIA",nombre_visible:"Fruta",tipo_venta:"KG",base_precio:"EUR_KG",precio_actual:dec("2.00"),fecha_precio:date,estado:"ACTIVO",version:new Int32(1),actualizado_en:date}
  ]);
  await add("joint-bote","CASA","UD","2");await add("joint-bote","ABUELA","UD","1");
  await add("joint-fruta","CASA","KG","0.500");await add("joint-fruta","ABUELA","KG","0.750");
  const first=await close(),original=pdf({invoice:"0000-000-000201"});
  const one=await T.upload(client,db,req,original,store);
  check("actual mixed unit/kg PDF validated",one.status==="VALIDADO"&&one.total==="6.10");
  await link(one,first);
  let p=await doc(db,"compras",{compra_id:first});
  check("exact shared units and kg allocated to both destinations",amount(p.real_casa)==="3.40"&&amount(p.real_abuela)==="2.70"&&amount(p.importe_no_asignado)==="0.00"&&p.estado_conciliacion==="CONCILIADA");
  check("original estimated split stays immutable",amount(p.estimado_cierre_casa)==="3.40"&&amount(p.estimado_cierre_abuela)==="2.70");
  check("all four closed details reconciled",await db.collection("detalle_compras").countDocuments({compra_id:first,estado_conciliacion:"CONCILIADA"})===4);
  const old=await snapshot();await assert.rejects(link(one,first),e=>e.status===409);check("repeated stale link rolls back", (await snapshot()).version===old.version);
  await add("joint-bote","CASA","UD","2");await add("joint-fruta","ABUELA","PIEZAS_ESTIMADAS","2");
  const second=await close(),bytes2=pdf({invoice:"0000-000-000202"});
  const two=await T.upload(client,db,req,bytes2,store);assert.equal(two.status,"VALIDADO");
  await link(two,second);
  p=await doc(db,"compras",{compra_id:second});
  check("mismatched units and unconfirmed pieces stay unassigned",amount(p.importe_no_asignado)==="6.10"&&p.estado_conciliacion==="PENDIENTE");
  const detail=await T.detail(db,two.id),fruit=detail.items.find(x=>x.productId==="joint-fruta");
  assert.ok(fruit);
  await mutate("confirmPieces",{ticketId:two.id,ticketVersion:detail.ticket.version,ticketLineId:fruit.id,pieces:2,confirmed:true});
  p=await doc(db,"compras",{compra_id:second});
  check("confirmed pieces assign actual weight only to known destination",amount(p.real_casa)==="0.00"&&amount(p.real_abuela)==="2.50"&&amount(p.importe_no_asignado)==="3.60"&&p.estado_conciliacion==="PENDIENTE");
  check("insufficient sample does not invent a mean weight",(await doc(db,"productos",{producto_id:"joint-fruta"})).peso_medio_pieza_kg==null);
  const linked=await doc(db,"tickets",{ticket_id:two.id});
  check("linked ticket and history agree on partial reconciliation",linked.estado_vinculacion==="VINCULADO"&&linked.estado_conciliacion==="PENDIENTE");
  // Quiescent, isolated fixture. Export every saved original by the application's integrity checker.
  const tickets=await db.collection("tickets").find({estado_subida:"GUARDADO"}).sort({ticket_id:1}).toArray();
  assert.equal(tickets.length,2);
  const files=[];
  for(const t of tickets){const b=await T.readOriginal(db,t.ticket_id,load(objects));assert.equal(hash(b),t.huella_sha256);files.push({id:t.ticket_id,sha:t.huella_sha256,bytes:b.toString("base64")});}
  const archive=docker(["mongodump","--host","127.0.0.1:27017","--db",source,"--archive","--gzip"]);
  check("real compressed BSON archive and two verified PDF originals",archive.length>100&&files.length===2);
  const key=randomBytes(32),envelope=encrypt(Buffer.from(JSON.stringify({version:1,database:source,archive:archive.toString("base64"),archiveSha:hash(archive),files})),key);
  assert.throws(()=>decrypt(envelope,randomBytes(32)));
  const altered=Buffer.from(envelope.data);altered[0]^=1;assert.throws(()=>decrypt({...envelope,data:altered},key));
  check("encrypted joint backup rejects wrong key and corruption",true);
  const bundle=JSON.parse(decrypt(envelope,key));assert.equal(bundle.database,source);assert.equal(bundle.version,1);const restoredArchive=Buffer.from(bundle.archive,"base64");assert.equal(hash(restoredArchive),bundle.archiveSha);
  docker(["mongorestore","--host","127.0.0.1:27017","--archive","--gzip","--nsFrom="+source+".*","--nsTo="+target+".*","--stopOnError"],restoredArchive);
  const collections=(await db.listCollections().toArray()).map(x=>x.name).sort();
  check("all thirteen collections restored",JSON.stringify(collections)===JSON.stringify((await restored.listCollections().toArray()).map(x=>x.name).sort()));
  for(const name of collections){
   const from=await db.collection(name).find({}).sort({_id:1}).toArray(),to=await restored.collection(name).find({}).sort({_id:1}).toArray();assert.deepEqual(to,from,name);
   const indexes=async database=>(await database.collection(name).indexes()).map(index=>({...index,key:Object.entries(index.key)})).sort((a,b)=>a.name.localeCompare(b.name));
   assert.deepEqual(await indexes(restored),await indexes(db),name+" indexes");
   const [f]=await db.listCollections({name}).toArray(),[t]=await restored.listCollections({name}).toArray();assert.deepEqual(t.options,f.options,name+" validators");
  }
  check("BSON contents, indexes and validators match every collection",true);
  await assert.rejects(T.readOriginal(restored,one.id,load(restoredObjects)),e=>e.status===409);
  check("original from another namespace rejected before remapping",true);
  for(const file of bundle.files){
   const b=Buffer.from(file.bytes,"base64");assert.equal(hash(b),file.sha);
   const path="g2/"+target+"/"+file.sha+".pdf";
   restoredObjects.set(path,b);
   const updated=await restored.collection("tickets").updateOne({ticket_id:file.id,huella_sha256:file.sha,archivo_privado_id:"g2/"+source+"/"+file.sha+".pdf"},{$set:{archivo_privado_id:path}});
   assert.equal(updated.matchedCount,1);
   assert.deepEqual(await T.readOriginal(restored,file.id,load(restoredObjects)),b);
  }
  check("all original PDFs recovered with exact SHA-256 in restored namespace",restoredObjects.size===2);
  // A restored copy must not resurrect access or send notifications to old subscriptions.
  await restored.collection("dispositivos").updateMany({estado:{$in:["ACTIVO","PENDIENTE"]}},{$set:{estado:"REVOCADO",revocado_en:new Date()},$unset:{sesion_hash:"",alta_hash:"",alta_expira_en:"",suscripcion_cifrada:""},$inc:{version:new Int32(1)}});
  await assert.rejects(A.device(restored,req),e=>e.status===401);assert.equal((await A.device(db,req)).dispositivo_id,"ci_joint");
  check("restored copy rejects old device session while source stays intact",true);
  check("restored historical totals and pending allocation preserved",amount((await doc(restored,"compras",{compra_id:first})).real_casa)==="3.40"&&amount((await doc(restored,"compras",{compra_id:second})).importe_no_asignado)==="3.60");
  check("source PDF paths and ingestion guard unchanged", (await doc(db,"tickets",{ticket_id:one.id})).archivo_privado_id.startsWith("g2/"+source+"/")&&(await doc(restored,"configuracion",{clave:"ingesta_habilitada"})).valor===false);
  key.fill(0);
  console.log("G2 joint recovery and complex reconciliation checks passed:",n);
 }finally{await client.close();}
}
main().catch(e=>{console.error("G2 JOINT FAIL:",e.message);process.exitCode=1;});
