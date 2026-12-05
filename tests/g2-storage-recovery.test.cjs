"use strict";
// Real parser, auth, MongoDB and transactions; only object storage is simulated.
// Runs after the full backup test on a disposable local replica. No external credentials.
const assert=require("node:assert/strict");
const {MongoClient,Int32}=require("mongodb");
const {randomBytes,createHash}=require("node:crypto");
const T=require("../lib/tickets.cjs");
const {pdf}=require("./fixtures/pdf.cjs");
if(process.env.GITHUB_ACTIONS!=="true"||process.env.CP_LOCAL_G2!=="true")throw Error("CI only");
const client=new MongoClient("mongodb://127.0.0.1:27017/?replicaSet=rs0&directConnection=true",{serverSelectionTimeoutMS:10000});
const db=client.db("compra_padres_g2_0123456789abcdef0123");
const hash=x=>createHash("sha256").update(x).digest("hex");
const token=randomBytes(32).toString("base64url"),req={headers:{cookie:"__Host-cp_session="+token}};
const prefs={general:false,cambios_precio:false,nuevos_productos:false,ticket_pendiente:false,compra_finalizada:false};
const objects=new Map();
let n=0,writes=0,mode="before";
const check=(label,condition)=>{assert.ok(condition,label);n++;console.log("OK G2 STORAGE:",label);};
const blob=path=>({pathname:path,url:"https://ci-fixture.private.blob.vercel-storage.com/"+path});
const put=async(path,bytes,opts)=>{
 assert.equal(opts.access,"private");assert.equal(opts.addRandomSuffix,false);assert.equal(opts.allowOverwrite,true);
 writes++;
 if(mode==="before")throw Error("fixture unavailable");
 if(objects.has(path))assert.deepEqual(objects.get(path),bytes);
 objects.set(path,Buffer.from(bytes));
 if(mode==="after")throw Error("fixture response lost");
 return blob(path);
};
const load=async path=>objects.has(path)?{statusCode:200,blob:blob(path),stream:new ReadableStream({start(c){c.enqueue(objects.get(path));c.close();}})}:null;
const count=(c,f)=>db.collection(c).countDocuments(f);
const row=bytes=>db.collection("tickets").findOne({huella_sha256:hash(bytes)});
const upload=bytes=>T.upload(client,db,req,bytes,put);
const detailCount=id=>count("detalle_tickets",{ticket_id:id});
async function main(){
 try{
  await client.connect();
  const hello=await db.admin().command({hello:1});assert.equal(hello.me,"127.0.0.1:27017");assert.equal(hello.setName,"rs0");
  assert.equal((await db.collection("configuracion").findOne({clave:"ingesta_habilitada"})).valor,false);
  process.env.TICKET_TEST_UPLOADS="enabled";delete process.env.PUSH_TEST_ENABLED;delete process.env.BLOB_READ_WRITE_TOKEN;
  await db.collection("dispositivos").insertOne({dispositivo_id:"ci_storage",estado:"ACTIVO",creado_en:new Date(),version:new Int32(1),preferencias_push:prefs,sesion_hash:hash(token)});
  const bytes=pdf(),originalHash=hash(bytes);
  const initial=await db.collection("compras").findOne({estado:"ABIERTA"});
  await assert.rejects(upload(bytes),/fixture unavailable/);
  let t=await row(bytes),id=t.ticket_id;
  check("failed object write reserves exactly one ticket",t.estado_subida==="RECIBIENDO"&&await count("tickets",{huella_sha256:originalHash})===1);
  check("failed object write creates no details or alerts",await detailCount(id)===0&&await count("avisos",{ticket_id:id})===0&&objects.size===0);
  mode="after";await assert.rejects(upload(bytes),/fixture response lost/);
  t=await row(bytes);
  check("lost object response leaves same recoverable reservation",t.ticket_id===id&&t.estado_subida==="RECIBIENDO"&&objects.size===1);
  check("failed writes preserve open purchase version",Number((await db.collection("compras").findOne({estado:"ABIERTA"})).version)===Number(initial.version));
  mode="ok";
  // A session revoked between the object write and the transaction must not publish metadata.
  const revoked={headers:{cookie:"__Host-cp_session="+randomBytes(32).toString("base64url")}};
  await assert.rejects(T.upload(client,db,revoked,bytes,put),e=>e.status===401);
  t=await row(bytes);check("failed authorization after object write leaves no published lines",t.estado_subida==="RECIBIENDO"&&await detailCount(id)===0);
  const saved=await upload(bytes);
  check("retry validates actual PDF and reuses ticket",saved.id===id&&saved.status==="VALIDADO"&&saved.total==="6.10");
  check("only two details and two new-product alerts",await detailCount(id)===2&&await count("avisos",{ticket_id:id,tipo:"ALTA_PRODUCTO"})===2);
  check("recover original bytes and validate digest",hash(await T.readOriginal(db,id,load))===originalHash);
  const before=writes,again=await upload(bytes);
  check("identical completed PDF is idempotent without storage write",again.id===id&&writes===before&&await detailCount(id)===2);
  const variant=Buffer.concat([bytes,Buffer.from("\n% same invoice, different bytes\n")]);
  assert.notEqual(hash(variant),originalHash);
  const duplicate=await upload(variant);
  check("same invoice different file detected as duplicate",duplicate.id!==id&&duplicate.status==="DUPLICADO"&&await detailCount(duplicate.id)===0&&await count("avisos",{ticket_id:duplicate.id})===0);
  check("one validated invoice only",await count("tickets",{clave_factura:(await row(bytes)).clave_factura})===1);
  const path=(await row(bytes)).archivo_privado_id,backup=Buffer.from(objects.get(path));
  objects.delete(path);
  await assert.rejects(T.readOriginal(db,id,load),e=>e.status===503);
  check("missing object fails closed without changing ticket",(await row(bytes)).estado_lectura==="VALIDADO");
  objects.set(path,Buffer.concat([backup,Buffer.from("altered")]));
  await assert.rejects(T.readOriginal(db,id,load),e=>e.status===409);
  check("corrupted object fails closed",(await row(bytes)).estado_lectura==="VALIDADO");
  objects.set(path,backup);
  check("restored original matches bytes",Buffer.compare(await T.readOriginal(db,id,load),bytes)===0);
  check("no duplicate alerts after retries",await count("avisos",{ticket_id:id})===2);
  console.log("G2 storage failure/recovery checks passed:",n);
 }finally{await client.close();}
}
main().catch(e=>{console.error("G2 STORAGE FAIL:",e.message);process.exitCode=1;});
