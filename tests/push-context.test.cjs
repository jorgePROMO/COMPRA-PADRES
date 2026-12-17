"use strict";
// Only local synthetic inputs. The real push implementation runs with an
// in-memory DB and a provider spy; no MongoClient or web-push network calls.
const assert=require("node:assert/strict");
const test=require("node:test");
const {readFileSync}=require("node:fs");
const {runInNewContext}=require("node:vm");
const crypto=require("node:crypto");
const {previewRuntimeEnv}=require("./fixtures/push-runtime-env.cjs");
const {resolvePushContext}=require("../lib/push-context.cjs");
const {resolveRuntime}=require("../lib/runtime-context.cjs");
const P=require("../lib/push-policy.cjs");
const ns="compra_padres_g2_0123456789abcdef0123";
const other="compra_padres_g2_aaaaaaaaaaaaaaaaaaaa";
const fixture=()=>({...previewRuntimeEnv(ns),PUSH_TEST_ENABLED:"true",VAPID_PUBLIC_KEY:"fixture-public",VAPID_PRIVATE_KEY:"fixture-private",VAPID_SUBJECT:"https://example.com",PUSH_ENCRYPTION_KEY:Buffer.alloc(32,7).toString("base64url"),CRON_SECRET:"fixture-".repeat(4)});
const realCandidate=()=>{const uri=new URL("mongodb+srv://fixture.example.mongodb.net/");uri.username="compra_padres_vercel_real";uri.password="fixture-only";return {VERCEL_ENV:"production",MONGODB_DB:"compra_padres",APP_ORIGIN:"https://micompra.casa",CP_REAL_RUNTIME:"PREPARED_REAL_RUNTIME",CP_REAL_MONGODB_URI:uri.href};};
const all=Object.fromEntries(P.keys.map(k=>[k,true]));
const off=Object.fromEntries(P.keys.map(k=>[k,false]));
const subscription=()=>{const receiver=crypto.createECDH("prime256v1");receiver.generateKeys();return {endpoint:"https://web.push.apple.com/fixture-not-real",keys:{p256dh:receiver.getPublicKey().toString("base64url"),auth:Buffer.alloc(16,8).toString("base64url")}};};
class Binary{constructor(bytes){this.bytes=bytes;}value(){return this.bytes;}}
class Int32{constructor(n){this.n=n;}valueOf(){return this.n;}}
function harness(env=fixture(),name=ns){
  const calls=[],sent=[];
  const row={dispositivo_id:"fixture",estado:"ACTIVO",preferencias_push:all};
  const deviceCollection={
    async findOne(){calls.push("device:read");return row;},
    find(){calls.push("device:find");return {toArray:async()=>[row]};},
    async updateOne(filter,update){calls.push("device:update");Object.assign(row,update.$set);for(const k of Object.keys(update.$unset||{}))delete row[k];return {matchedCount:1};}
  };
  let queued=null;
  const queue={
    async updateOne(filter,update){calls.push("queue:update");if(update.$setOnInsert)queued={...filter,...update.$setOnInsert,_id:"fixture-row"};if(update.$set&&queued)Object.assign(queued,update.$set);return {matchedCount:1};},
    async findOneAndUpdate(filter,update){calls.push("queue:claim");if(!queued||queued.estado!=="PENDIENTE")return null;Object.assign(queued,update.$set);queued.intentos=Number(queued.intentos)+1;return queued;}
  };
  const db={databaseName:name,collection(n){calls.push("collection:"+n);if(n==="dispositivos")return deviceCollection;if(n==="entregas_push")return queue;throw Error("Unexpected collection "+n);}};
  const auth={device:async()=>{calls.push("auth");return row;},activeFilter:()=>({estado:"ACTIVO"}),sessionFilter:()=>({estado:"ACTIVO"})};
  const mod={exports:{}};
  const actualModules={"node:crypto":crypto,"./push-policy.cjs":P,"./domain.cjs":require("../lib/domain.cjs"),"./runtime-context.cjs":require("../lib/runtime-context.cjs"),"./push-context.cjs":require("../lib/push-context.cjs")};
  runInNewContext(readFileSync(require.resolve("../lib/push.cjs"),"utf8"),{
    module:mod,Buffer,URL,process:{env},console:{warn(){calls.push("warn");},error(){calls.push("error");}},
    require(id){
      if(Object.hasOwn(actualModules,id))return actualModules[id];
      if(id==="mongodb")return {Binary,Int32};
      if(id==="./auth.cjs")return auth;
      if(id==="./role-audit.cjs")return {enabled:()=>false};
      if(id==="web-push"){calls.push("provider:load");return {sendNotification:async(sub,body,options)=>{sent.push({sub,body:JSON.parse(body),options});return {statusCode:201};}};}
      throw Error("Unexpected module "+id);
    }
  });
  return {push:mod.exports,db,row,calls,sent,env,get queued(){return queued;}};
}
test("exact Preview namespace and immutable configuration snapshot",()=>{
  const env=fixture(),c=resolvePushContext(env,ns);
  assert.equal(c.mode,"test");assert.equal(c.namespace,ns);assert.equal(c.enabled,true);
  assert.ok(Object.isFrozen(c));assert.ok(Object.isFrozen(c.vapidDetails));
  env.VAPID_PUBLIC_KEY="changed";env.PUSH_ENCRYPTION_KEY="changed";
  assert.equal(c.vapidDetails.publicKey,"fixture-public");assert.equal(c.encryptionKey,fixture().PUSH_ENCRYPTION_KEY);
});
test("wrong or missing origin, URI, restricted user or namespace denied",()=>{
  const env=fixture(),wrongUser=new URL(env.MONGODB_URI);wrongUser.username="fixture-admin";
  for(const override of [{APP_ORIGIN:undefined},{APP_ORIGIN:"https://micompra.casa"},{MONGODB_URI:undefined},{MONGODB_URI:wrongUser.href},{MONGODB_DB:"compra_padres"},{VERCEL_ENV:"development"}])assert.equal(resolvePushContext({...env,...override},ns),null);
  assert.equal(resolvePushContext(env,other),null);
  assert.equal(resolvePushContext({}),null);
});
test("mixed Preview and future real settings denied",()=>{
  assert.equal(resolvePushContext({...fixture(),CP_REAL_RUNTIME:"PREPARED_REAL_RUNTIME"},ns),null);
});
test("even a policy-valid real candidate has no push context",()=>{
  const env=realCandidate();assert.equal(resolveRuntime(env).mode,"real");
  assert.equal(resolvePushContext(env,"compra_padres"),null);
});
test("disabled or malformed encryption and incomplete VAPID fail closed",()=>{
  for(const override of [{PUSH_TEST_ENABLED:"false"},{PUSH_TEST_ENABLED:undefined},{PUSH_ENCRYPTION_KEY:"invalid"},{VAPID_PUBLIC_KEY:""},{VAPID_PRIVATE_KEY:undefined},{VAPID_SUBJECT:" "}]) {
    const c=resolvePushContext({...fixture(),...override},ns);assert.equal(c.enabled,false);assert.equal(c.vapidDetails,undefined);assert.equal(c.encryptionKey,undefined);
  }
});
for(const [label,env,name] of [["different namespace",fixture(),other],["mixed settings",{...fixture(),CP_REAL_RUNTIME:"PREPARED_REAL_RUNTIME"},ns],["real candidate",realCandidate(),"compra_padres"]]){
  test(label+" cannot access preferences, queue, reminders or provider",async()=>{
    const h=harness(env,name),p=h.push;
    await assert.rejects(p.settings(h.db,{}),{status:503});
    await assert.rejects(p.save(h.db,{}, {preferences:off,subscription:null}),{status:503});
    await assert.rejects(p.retryOwn(h.db,{}),{status:503});
    await assert.rejects(p.testReminder(h.db,{}),{status:404});
    await p.enqueue(h.db,"COMPRA_FINALIZADA","fixture");await p.daily(h.db);
    assert.equal(await p.drain(h.db),0);await p.bestEffort(h.db);
    assert.deepEqual(h.calls,[]);assert.deepEqual(h.sent,[]);
  });
}
test("malformed encryption never touches queue or provider",async()=>{
  const h=harness({...fixture(),PUSH_ENCRYPTION_KEY:"invalid"});
  await h.push.enqueue(h.db,"COMPRA_FINALIZADA","fixture");await h.push.daily(h.db);
  assert.equal(await h.push.drain(h.db),0);assert.deepEqual(h.calls,[]);
});
test("disabled Preview permits disabling preferences and unsubscribing, not enrollment",async()=>{
  const h=harness({...fixture(),PUSH_TEST_ENABLED:"false"});h.row.suscripcion_cifrada={};
  const settings=await h.push.settings(h.db,{});
  assert.equal(settings.enabled,false);assert.equal(settings.publicKey,null);assert.equal(settings.subscribed,true);
  await assert.rejects(h.push.save(h.db,{}, {preferences:all,subscription:subscription()}),{status:503});
  assert.ok(!h.calls.includes("device:update"));
  const saved=await h.push.save(h.db,{}, {preferences:off,subscription:null});
  assert.equal(saved.preferences.general,false);assert.equal(saved.subscribed,false);assert.deepEqual(h.sent,[]);
});
test("Preview saves encrypted subscription and dispatches through synthetic provider with Preview context",async()=>{
  const h=harness(),sub=subscription();
  const saved=await h.push.save(h.db,{}, {preferences:all,subscription:sub});
  assert.equal(saved.publicKey,"fixture-public");assert.equal(saved.subscribed,true);
  assert.ok(h.row.suscripcion_cifrada instanceof Binary);
  assert.ok(!h.row.suscripcion_cifrada.value().includes(Buffer.from(sub.endpoint)));
  await h.push.enqueue(h.db,"COMPRA_FINALIZADA","fixture-event");
  assert.equal(h.queued.estado,"PENDIENTE");
  assert.equal(await h.push.drain(h.db,1),1);assert.equal(h.queued.estado,"ENVIADO");
  assert.equal(h.sent.length,1);const sent=h.sent[0];
  assert.equal(sent.sub.endpoint,sub.endpoint);assert.equal(sent.sub.keys.p256dh,sub.keys.p256dh);
  assert.equal(sent.options.vapidDetails.publicKey,"fixture-public");assert.equal(sent.options.vapidDetails.privateKey,"fixture-private");
  assert.equal(sent.body.page,"history");assert.equal(sent.options.topic,h.push.topicFor("COMPRA_FINALIZADA"));
});
test("existing manual daily authorization remains Preview-only",()=>{
  const env=fixture(),p=harness(env).push;
  assert.equal(p.cronAuthorized({headers:{authorization:"Bearer "+env.CRON_SECRET}}),true);
  assert.equal(p.cronAuthorized({headers:{authorization:"Bearer invalid"}}),false);
  assert.equal(p.cronAuthorized({headers:{}}),false);
  assert.equal(harness({...realCandidate(),CRON_SECRET:env.CRON_SECRET},"compra_padres").push.cronAuthorized({headers:{authorization:"Bearer "+env.CRON_SECRET}}),false);
  assert.equal(harness({...env,PUSH_ENCRYPTION_KEY:"invalid"}).push.cronAuthorized({headers:{authorization:"Bearer "+env.CRON_SECRET}}),false);
});
