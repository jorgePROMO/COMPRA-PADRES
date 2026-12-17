"use strict";
// Real MongoDB queue and validators, simulated provider; no external credentials.
const assert=require("node:assert/strict");
const {MongoClient,Int32}=require("mongodb");
const {randomBytes,createECDH}=require("node:crypto");
const Push=require("../lib/push.cjs"),P=require("../lib/push-policy.cjs"),A=require("../lib/auth.cjs");
const webPush=require("web-push");
if(process.env.GITHUB_ACTIONS!=="true"||process.env.CP_LOCAL_G2!=="true")throw Error("CI only");
const client=new MongoClient("mongodb://127.0.0.1:27017/?replicaSet=rs0&directConnection=true",{serverSelectionTimeoutMS:10000});
const db=client.db("compra_padres_g2_44444444444444444444");
const q=db.collection("entregas_push"),d=db.collection("dispositivos"),c=db.collection("compras");
const all={general:true,cambios_precio:true,nuevos_productos:true,ticket_pendiente:true,compra_finalizada:true};
let checks=0,calls=[],providerError=null;
const check=(label,value)=>{assert.ok(value,label);checks++;console.log("OK G2 PUSH:",label);};
const originalSend=webPush.sendNotification;
const day=()=>P.madridDay(new Date());
const event=()=> "reminder_"+day();
const row=(id,device="ci_push_a")=>q.findOne({evento_id:id,dispositivo_id:device});
async function device(id,prefs=all,age=0){
 const token=A.token(),req={headers:{cookie:"__Host-cp_session="+token}};
 await d.insertOne({dispositivo_id:id,estado:"ACTIVO",creado_en:new Date(Date.now()-age),version:new Int32(1),preferencias_push:prefs,sesion_hash:A.hash(token)});
 const ecdh=createECDH("prime256v1");ecdh.generateKeys();
 if(age===0)await Push.save(db,req,{preferences:prefs,subscription:{endpoint:"https://web.push.apple.com/"+id,keys:{p256dh:ecdh.getPublicKey().toString("base64url"),auth:randomBytes(16).toString("base64url")}}});
 return req;
}
async function seed(id,device="ci_push_a",overrides={}){
 await q.insertOne({evento_id:id,dispositivo_id:device,tipo:"COMPRA_FINALIZADA",estado:"PENDIENTE",intentos:new Int32(0),creado_en:new Date(),proximo_intento_en:new Date(0),...overrides});
}
async function main(){
 try{
  await client.connect();const hello=await db.admin().command({hello:1});
  assert.equal(hello.me,"127.0.0.1:27017");assert.equal(hello.setName,"rs0");
  assert.equal((await db.collection("configuracion").findOne({clave:"ingesta_habilitada"})).valor,false);
  assert.equal(await q.countDocuments({}),0);
  assert.equal(await d.countDocuments({}),0);
  assert.equal(await c.countDocuments({estado:"CERRADA"}),0);
  Object.assign(process.env,require("./fixtures/push-runtime-env.cjs").previewRuntimeEnv(db.databaseName),{PUSH_TEST_ENABLED:"true",VAPID_PUBLIC_KEY:"fixture",VAPID_PRIVATE_KEY:"fixture",VAPID_SUBJECT:"https://example.com",PUSH_ENCRYPTION_KEY:randomBytes(32).toString("base64url")});
  webPush.sendNotification=async(sub,body,options)=>{calls.push({device:sub.endpoint.split("/").pop(),body:JSON.parse(body),options});if(providerError)throw providerError;return {statusCode:201};};
  const req=await device("ci_push_a");
  await device("ci_push_b",{...all,ticket_pendiente:false});
  await device("ci_push_c",{...all,general:false});
  await device("ci_push_expired",all,366*86400000);
  await c.insertOne({compra_id:"ci_recent",estado:"CERRADA",version:new Int32(1),ticket_id:null,fecha_cierre:new Date()});
  await Push.daily(db);check("no daily reminder for purchase closed today",await q.countDocuments({})===0);
  await c.updateOne({compra_id:"ci_recent"},{$set:{fecha_cierre:new Date(P.madridPreviousDayWindow(new Date()).end.getTime()-1)}});
  await Promise.all([Push.daily(db),Push.daily(db),Push.daily(db)]);
  check("concurrent daily scheduling deduplicates and honors preferences",await q.countDocuments({evento_id:event()})===1&&!!await row(event()));
  const counts=await Promise.all([Push.drain(db,1,{eventId:event()}),Push.drain(db,1,{eventId:event()})]);
  check("two workers claim a single delivery",counts.reduce((a,b)=>a+b,0)===1&&calls.length===1);
  check("provider acceptance recorded once",(await row(event())).estado==="ENVIADO"&&Number((await row(event())).intentos)===1);
  check("generic payload and expected destination",calls[0].device==="ci_push_a"&&calls[0].body.page==="ticket"&&Object.keys(calls[0].body).length===3);
  await Push.daily(db);await Push.drain(db,1,{eventId:event()});
  check("daily replay does not resend",calls.length===1&&await q.countDocuments({evento_id:event()})===1);
  const a=await Push.testReminder(db,req),b=await Push.testReminder(db,req);
  check("manual test idempotent on same device/day",a.sent===1&&b.sent===0&&b.status==="ENVIADO"&&calls.length===2);
  await seed("ci_retry");providerError=Object.assign(Error("simulated provider unavailable"),{statusCode:503});
  await Push.drain(db,1,{eventId:"ci_retry"});
  const retry=await row("ci_retry");
  check("transient error persists backoff",retry.estado==="REINTENTAR"&&Number(retry.intentos)===1&&retry.proximo_intento_en>new Date()&&!retry.lease_id);
  const before=calls.length;await Push.drain(db,1,{eventId:"ci_retry"});
  check("backoff prevents early send",calls.length===before);
  await q.updateOne({_id:retry._id},{$set:{proximo_intento_en:new Date(0)}});providerError=null;
  await Push.drain(db,1,{eventId:"ci_retry"});
  check("retry succeeds after due date",(await row("ci_retry")).estado==="ENVIADO"&&Number((await row("ci_retry")).intentos)===2);
  await seed("ci_exhausted","ci_push_a",{intentos:new Int32(2)});providerError=Object.assign(Error("simulated"),{statusCode:503});
  await Push.drain(db,1,{eventId:"ci_exhausted"});check("third failed attempt terminal",(await row("ci_exhausted")).estado==="FALLIDO");
  await seed("ci_gone");providerError=Object.assign(Error("simulated"),{statusCode:410});
  await Push.drain(db,1,{eventId:"ci_gone"});check("expired provider subscription terminal",(await row("ci_gone")).estado==="FALLIDO"&&Number((await row("ci_gone")).intentos)===1);providerError=null;
  await seed("ci_lease","ci_push_a",{estado:"PROCESANDO",intentos:new Int32(1),lease_id:"old-lease",lease_hasta:new Date(0)});
  await Push.drain(db,1,{eventId:"ci_lease"});check("expired lease reclaimed",(await row("ci_lease")).estado==="ENVIADO"&&Number((await row("ci_lease")).intentos)===2);
  await seed("ci_live_lease","ci_push_a",{estado:"PROCESANDO",intentos:new Int32(1),lease_id:"live",lease_hasta:new Date(Date.now()+60000)});
  check("live lease not stolen",await Push.drain(db,1,{eventId:"ci_live_lease"})===0&&(await row("ci_live_lease")).lease_id==="live");
  await seed("ci_disabled","ci_push_c");await seed("ci_expired","ci_push_expired");
  await Push.drain(db,1,{eventId:"ci_disabled"});await Push.drain(db,1,{eventId:"ci_expired"});
  check("disabled and expired recipients canceled",(await row("ci_disabled","ci_push_c")).estado==="CANCELADO"&&(await row("ci_expired","ci_push_expired")).estado==="CANCELADO");
  await seed("ci_revoked");await d.updateOne({dispositivo_id:"ci_push_a"},{$set:{estado:"REVOCADO",revocado_en:new Date()},$unset:{sesion_hash:"",suscripcion_cifrada:""}});
  await Push.drain(db,1,{eventId:"ci_revoked"});check("revoked recipient canceled",(await row("ci_revoked")).estado==="CANCELADO");
  await c.updateOne({compra_id:"ci_recent"},{$set:{ticket_id:"ci_linked"}});
  await seed("reminder_test_"+day(),"ci_push_b",{tipo:"TICKET_PENDIENTE"});
  await d.updateOne({dispositivo_id:"ci_push_b"},{$set:{"preferencias_push.ticket_pendiente":true}});
  await Push.drain(db,1,{deviceId:"ci_push_b",eventId:"reminder_test_"+day()});
  check("linked receipt cancels stale reminder",(await row("reminder_test_"+day(),"ci_push_b")).estado==="CANCELADO");
  console.log("G2 push queue checks passed:",checks);
 }finally{webPush.sendNotification=originalSend;await client.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
