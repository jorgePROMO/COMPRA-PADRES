"use strict";
// Entirely synthetic release-gate tests: the driver and provider are spies.
const test=require("node:test"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const {readFileSync}=require("node:fs"),{runInNewContext}=require("node:vm");
const R=require("../lib/runtime-context.cjs"),D=require("../lib/domain.cjs"),P=require("../lib/push-policy.cjs");
const E=require("../lib/minimum-role-evidence.cjs"),C=require("../lib/push-context.cjs"),A=require("../lib/production-configuration.cjs");
const matrix=require("../db/16-matriz-rol-minimo.json");
const NS=R.REAL,ID="fixture-device",DAY="2026-07-02",MS=Date.parse("2026-07-01T22:30:00Z");
const url=(host="cluster0.3mw6oe2.mongodb.net",user="compra_padres_vercel_real")=>{const u=new URL("mongodb+srv://"+host+"/");u.username=user;u.password="fixture-only";return u.href;};
function candidate(){
  const p=crypto.createECDH("prime256v1");p.generateKeys();let key=p.getPrivateKey();if(key.length<32)key=Buffer.concat([Buffer.alloc(32-key.length),key]);
  return {VERCEL_ENV:"production",MONGODB_DB:NS,APP_ORIGIN:R.REAL_ORIGIN,CP_REAL_RUNTIME:"PREPARED_REAL_RUNTIME",CP_REAL_MONGODB_URI:url(),CP_REAL_PUSH_ENABLED:"true",
    CP_REAL_VAPID_PUBLIC_KEY:p.getPublicKey().toString("base64url"),CP_REAL_VAPID_PRIVATE_KEY:key.toString("base64url"),CP_REAL_VAPID_SUBJECT:R.REAL_ORIGIN,
    CP_REAL_PUSH_ENCRYPTION_KEY:crypto.randomBytes(32).toString("base64url"),CP_REAL_CRON_SECRET:crypto.randomBytes(32).toString("base64url")};
}
const released=(reminder=false)=>{
  const e={...candidate(),CP_REAL_ACTIVATION:"AUTHORIZED_REAL_RUNTIME"};
  if(reminder){e.CP_REAL_REMINDER_ENABLED="true";e.CRON_SECRET=e.CP_REAL_CRON_SECRET;}
  return e;
};
function load(path,env,imports,extras={}){
  const module={exports:{}};
  runInNewContext(readFileSync(require.resolve(path),"utf8"),{module,process:{env},Buffer,URL,console,...extras,require:id=>{if(!Object.hasOwn(imports,id))throw Error("Unexpected module: "+id);return imports[id];}});
  return module.exports;
}
function evidence(){return {authInfo:{authenticatedUsers:[{user:"compra_padres_vercel_real",db:"admin"}],authenticatedUserRoles:[{role:"compra_padres_minimo_real",db:"admin"}],authenticatedUserPrivileges:Object.entries(matrix).map(([collection,actions])=>({resource:{db:NS,collection},actions:[...actions]}))}};}
function dbHarness(env,report=evidence()){
  const calls=[],db={databaseName:NS,admin:()=>({command:async q=>{assert.equal(q.connectionStatus,1);assert.equal(q.showPrivileges,true);calls.push("evidence");return report;}})};
  class MongoClient{
    constructor(uri,opts){assert.equal(uri,env.CP_REAL_MONGODB_URI);assert.equal(opts.tls,true);assert.equal(opts.tlsAllowInvalidCertificates,false);assert.equal(opts.tlsAllowInvalidHostnames,false);calls.push("construct");}
    async connect(){calls.push("connect");}
    db(n){assert.equal(n,NS);calls.push("db");return db;}
    async close(){calls.push("close");}
  }
  return {calls,db,...load("../lib/db.cjs",env,{"mongodb":{MongoClient},"./domain.cjs":D,"./runtime-context.cjs":{resolveRuntime:()=>R.resolveRuntime(env),minimumRoleIdentity:R.minimumRoleIdentity},"./minimum-role-evidence.cjs":E,"./production-configuration.cjs":{resolveProductionActivation:()=>A.resolveProductionActivation(env)}})};
}
test("candidate, wrong release flag and mixed environments cannot activate real services",async()=>{
  for(const env of [candidate(),{...candidate(),CP_REAL_ACTIVATION:"true"},{...released(),CP_REAL_VAPID_PRIVATE_KEY:"bad"},{...released(),CRON_SECRET:"legacy"}]){
    assert.equal(A.resolveProductionActivation(env),null);assert.equal(C.resolvePushContext(env),null);assert.equal(C.resolveCronSecret(env),null);
    const h=dbHarness(env);await assert.rejects(h.database(),{status:503});assert.deepEqual(h.calls,[]);
  }
});
test("activation pins the chosen Atlas cluster, exact namespace, user and production contact",()=>{
  const e=released();
  for(const changes of [{CP_REAL_MONGODB_URI:url("other.mongodb.net")},{CP_REAL_MONGODB_URI:url(undefined,"compra_padres_vercel_test")},{APP_ORIGIN:R.TEST_ORIGIN},{MONGODB_DB:"compra_padres_g2_0123456789abcdef0123"},{CP_REAL_VAPID_SUBJECT:R.TEST_ORIGIN},{PUSH_TEST_ENABLED:"true"}]){
    assert.equal(A.resolveProductionActivation({...e,...changes}),null);assert.equal(C.resolvePushContext({...e,...changes}),null);
  }
  const a=A.resolveProductionActivation(e);assert.equal(a.active,true);assert.equal(a.reminder.active,false);assert.ok(Object.isFrozen(a)&&Object.isFrozen(a.push)&&Object.isFrozen(a.reminder));
  assert.equal(A.resolveProductionCandidate(e).active,false);
});
test("real DB connection is returned only after exact privileges and stays cached",async()=>{
  const h=dbHarness(released());assert.equal((await h.database()).db,h.db);
  assert.deepEqual(h.calls,["construct","connect","db","evidence","db"]);
  await h.database();assert.deepEqual(h.calls,["construct","connect","db","evidence","db","db"]);
});
test("wrong or excessive effective roles close the real connection without releasing it",async()=>{
  for(const edit of [r=>r.authInfo.authenticatedUserRoles[0].role="compra_padres_minimo_test",r=>r.authInfo.authenticatedUserPrivileges[0].actions.push("remove"),r=>delete r.authInfo.authenticatedUserPrivileges]){
    const report=evidence();edit(report);const h=dbHarness(released(),report);
    await assert.rejects(h.database(),{status:503});assert.deepEqual(h.calls,["construct","connect","db","evidence","close"]);
  }
});
test("removing explicit authorization denies even a cached real connection",async()=>{
  const env=released(),h=dbHarness(env);await h.database();delete env.CP_REAL_ACTIVATION;
  await assert.rejects(h.database(),{status:503,message:"Producción desactivada"});assert.equal(h.calls.filter(x=>x==="construct").length,1);
});
class Binary{constructor(b){this.b=b;}value(){return this.b;}}
class Int32{constructor(n){this.n=n;}valueOf(){return this.n;}}
class FixedDate extends Date{constructor(...a){super(...(a.length?a:[MS]));}static now(){return MS;}}
function subscription(){const p=crypto.createECDH("prime256v1");p.generateKeys();return {endpoint:"https://web.push.apple.com/synthetic-fixture",keys:{p256dh:p.getPublicKey().toString("base64url"),auth:crypto.randomBytes(16).toString("base64url")}};}
function pushHarness(env){
  const calls=[],sent=[],rows=[],prefs=Object.fromEntries(P.keys.map(k=>[k,true]));
  const device={dispositivo_id:ID,estado:"ACTIVO",preferencias_push:prefs};
  const add=(type,id)=>{const r={_id:"row-"+rows.length,evento_id:id,dispositivo_id:ID,tipo:type,estado:"PENDIENTE",intentos:0,creado_en:new Date(MS-1000),proximo_intento_en:new Date(MS)};rows.push(r);return r;};
  const queue={
    async updateOne(f,u){
      if(u.$setOnInsert){if(!rows.some(r=>r.evento_id===f.evento_id&&r.dispositivo_id===f.dispositivo_id))Object.assign(add(u.$setOnInsert.tipo,f.evento_id),u.$setOnInsert);}
      else{const r=rows.find(x=>x._id===f._id&&x.lease_id===f.lease_id);assert.ok(r);Object.assign(r,u.$set);for(const k of Object.keys(u.$unset||{}))delete r[k];}
      return {matchedCount:1};
    },
    async findOneAndUpdate(f,u){
      calls.push(["claim",f.tipo]);
      const r=rows.find(x=>x.estado==="PENDIENTE"&&(!f.evento_id||x.evento_id===f.evento_id)&&(!f.dispositivo_id||x.dispositivo_id===f.dispositivo_id)&&(!f.tipo||(typeof f.tipo==="string"?x.tipo===f.tipo:x.tipo!==f.tipo.$ne)));
      if(!r)return null;Object.assign(r,u.$set);r.intentos=Number(r.intentos)+1;return r;
    }
  };
  const db={databaseName:NS,collection(n){
    calls.push(n);
    if(n==="dispositivos")return {findOne:async()=>device,find:()=>({toArray:async()=>[device]}),updateOne:async(_f,u)=>{Object.assign(device,u.$set);return {matchedCount:1};}};
    if(n==="entregas_push")return queue;
    if(n==="compras")return {findOne:async(f)=>{assert.equal(f.estado,"CERRADA");assert.equal(f.ticket_id,null);assert.equal(Number(f.fecha_cierre.$gte),Date.parse("2026-06-30T22:00:00Z"));assert.equal(Number(f.fecha_cierre.$lt),Date.parse("2026-07-01T22:00:00Z"));return {_id:"fixture-eligible"};}};
    if(n==="avisos")return {findOne:async(f)=>{assert.ok(["CAMBIO_PRECIO","ALTA_PRODUCTO"].includes(f.tipo));assert.equal(f.estado,"PENDIENTE");return {_id:"fixture-alert"};}};
    throw Error("Unexpected collection "+n);
  }};
  const push=load("../lib/push.cjs",env,{"node:crypto":crypto,"mongodb":{Binary,Int32},"./push-policy.cjs":P,"./auth.cjs":{device:async()=>device,activeFilter:()=>({estado:"ACTIVO"}),sessionFilter:()=>({estado:"ACTIVO"})},"./domain.cjs":D,"./push-context.cjs":C,"./role-audit.cjs":{enabled:()=>false},"web-push":{sendNotification:async(sub,body,options)=>{sent.push({sub,body:JSON.parse(body),options});return {statusCode:201};}}},{Date:FixedDate,console:{warn(){calls.push("warn");},error(){calls.push("error");}}});
  return {push,db,rows,add,calls,sent,device,prefs};
}
test("candidate without release cannot access push collections or provider",async()=>{
  const h=pushHarness(candidate());
  await assert.rejects(h.push.settings(h.db,{}),{status:503});await h.push.enqueue(h.db,"COMPRA_FINALIZADA","fixture");assert.equal(await h.push.drain(h.db),0);assert.equal(await h.push.runDailyReminder(h.db),0);assert.deepEqual(h.calls,[]);assert.deepEqual(h.sent,[]);
});
test("activated real subscription and three event types use only the real VAPID pair, not the daily queue",async()=>{
  const env=released(),h=pushHarness(env);
  const settings=await h.push.save(h.db,{}, {preferences:h.prefs,subscription:subscription()});
  assert.equal(settings.enabled,true);assert.equal(settings.reminderTest,false);assert.equal(settings.publicKey,env.CP_REAL_VAPID_PUBLIC_KEY);assert.ok(h.device.suscripcion_cifrada instanceof Binary);
  const reminder=h.add("TICKET_PENDIENTE","reminder_"+DAY);
  for(const [type,id] of [["COMPRA_FINALIZADA","close_fixture"],["CAMBIO_PRECIO","price_fixture"],["ALTA_PRODUCTO","new_fixture"]])await h.push.enqueue(h.db,type,id);
  assert.equal(await h.push.drain(h.db,4),3);assert.equal(h.sent.length,3);assert.equal(reminder.estado,"PENDIENTE");
  assert.deepEqual(h.sent.map(x=>x.body.page),["history","alerts","alerts"]);
  for(const s of h.sent){assert.equal(s.options.vapidDetails.publicKey,env.CP_REAL_VAPID_PUBLIC_KEY);assert.equal(s.options.vapidDetails.privateKey,env.CP_REAL_VAPID_PRIVATE_KEY);}
});
test("real reminder is independently disabled, including direct enqueue and scoped drain",async()=>{
  const h=pushHarness(released());assert.equal(await h.push.runDailyReminder(h.db),0);await h.push.enqueue(h.db,"TICKET_PENDIENTE","reminder_"+DAY);assert.equal(await h.push.drain(h.db,1,{type:"TICKET_PENDIENTE"}),0);assert.deepEqual(h.calls,[]);assert.deepEqual(h.sent,[]);
});
test("real manual reminder test is unavailable even when real daily release is enabled",async()=>{
  const h=pushHarness(released(true));assert.equal(h.push.reminderTestEnabled(h.db),false);await assert.rejects(h.push.testReminder(h.db,{}),{status:404});assert.deepEqual(h.calls,[]);
});
test("real daily gate enables only current Madrid-day reminder and never duplicate dispatch",async()=>{
  const h=pushHarness(released(true));await h.push.save(h.db,{}, {preferences:h.prefs,subscription:subscription()});
  const other=h.add("COMPRA_FINALIZADA","close_fixture");
  const old=h.add("TICKET_PENDIENTE","reminder_2026-07-01");
  const collision=h.add("ALTA_PRODUCTO","reminder_"+DAY);collision.dispositivo_id="different-fixture";
  assert.equal(await h.push.runDailyReminder(h.db),1);assert.equal(await h.push.runDailyReminder(h.db),0);
  assert.equal(h.sent.length,1);assert.equal(h.sent[0].body.page,"ticket");
  assert.deepEqual([other,old,collision].map(r=>r.estado),["PENDIENTE","PENDIENTE","PENDIENTE"]);
});
test("native cron alias must exactly match the canonical dedicated secret and cannot release anything",async()=>{
  const e=released(true),valid=e.CP_REAL_CRON_SECRET;
  assert.equal(C.resolveCronSecret(e),valid);
  for(const alias of ["","legacy",valid+" ",valid.slice(0,-1)+"=",e.CP_REAL_PUSH_ENCRYPTION_KEY]){
    const mixed={...e,CRON_SECRET:alias};assert.equal(A.resolveProductionActivation(mixed),null);
    assert.equal(C.resolveCronSecret(mixed),null);
  }
  const missing={...e};delete missing.CRON_SECRET;
  assert.equal(A.resolveProductionActivation(missing).active,true);
  assert.equal(A.resolveProductionActivation(missing).reminder.active,false);
  assert.equal(C.resolveCronSecret(missing),null);
  const h=pushHarness(missing);assert.equal(await h.push.runDailyReminder(h.db),0);assert.deepEqual(h.calls,[]);
  const locked={...e};delete locked.CP_REAL_ACTIVATION;
  assert.equal(A.resolveProductionCandidate(locked).active,false);assert.equal(C.resolveCronSecret(locked),null);
  const disabled={...e};delete disabled.CP_REAL_REMINDER_ENABLED;
  assert.equal(C.resolveCronSecret(disabled),null);
});
test("daily API rejects wrong header or method before DB; accepts only dedicated real secret",async()=>{
  const env=released(true),h=pushHarness(env);let connections=0;
  const handler=load("../api/push.js",env,{"../lib/db.cjs":{database:async()=>{connections++;return {db:h.db};}},"../lib/auth.cjs":{},"../lib/push.cjs":h.push,"../lib/domain.cjs":D});
  const call=async(method,authorization)=>{const res={setHeader(){},end(s){this.body=JSON.parse(s);}};await handler({method,url:"/api/push?route=daily",headers:{authorization}},res);return res;};
  assert.equal((await call("POST","Bearer "+env.CP_REAL_CRON_SECRET)).statusCode,401);
  assert.equal((await call("GET","Bearer preview-placeholder")).statusCode,401);
  assert.equal((await call("GET",["Bearer "+env.CP_REAL_CRON_SECRET])).statusCode,401);assert.equal(connections,0);
  delete env.CP_REAL_REMINDER_ENABLED;assert.equal((await call("GET","Bearer "+env.CP_REAL_CRON_SECRET)).statusCode,401);assert.equal(connections,0);
  env.CP_REAL_REMINDER_ENABLED="true";assert.equal((await call("GET","Bearer "+env.CP_REAL_CRON_SECRET)).statusCode,200);assert.equal(connections,1);
});
test("no scheduler registration, no main automatic deployment and Preview secret stays separate",()=>{
  const v=JSON.parse(readFileSync(require.resolve("../vercel.json"),"utf8"));
  assert.equal(v.crons,undefined);assert.equal(v.schedules,undefined);assert.equal(v.git.deploymentEnabled.main,false);
  const preview={VERCEL_ENV:"preview",MONGODB_DB:"compra_padres_g2_0123456789abcdef0123",APP_ORIGIN:R.TEST_ORIGIN,MONGODB_URI:url(undefined,"compra_padres_vercel_test"),PUSH_TEST_ENABLED:"true",VAPID_PUBLIC_KEY:"fixture",VAPID_PRIVATE_KEY:"fixture",VAPID_SUBJECT:R.TEST_ORIGIN,PUSH_ENCRYPTION_KEY:crypto.randomBytes(32).toString("base64url"),CRON_SECRET:"fixture-".repeat(4)};
  assert.equal(C.resolveCronSecret(preview),preview.CRON_SECRET);assert.equal(C.resolveCronSecret({...preview,CP_REAL_CRON_SECRET:released().CP_REAL_CRON_SECRET}),null);
});
