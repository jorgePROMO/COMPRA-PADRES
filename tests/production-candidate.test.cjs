"use strict";
// Pure configuration and hard-gate tests: no network or production credentials.
const test=require("node:test");
const assert=require("node:assert/strict");
const crypto=require("node:crypto");
const {readFileSync}=require("node:fs");
const {runInNewContext}=require("node:vm");
const R=require("../lib/runtime-context.cjs");
const D=require("../lib/domain.cjs");
const P=require("../lib/push-policy.cjs");
const C=require("../lib/push-context.cjs");
const E=require("../lib/minimum-role-evidence.cjs");
const {productionVariableNames:names,resolveProductionCandidate}=require("../lib/production-configuration.cjs");
const matrix=require("../db/16-matriz-rol-minimo.json");
const NS="compra_padres_g2_0123456789abcdef0123";
function uri(user){const value=new URL("mongodb+srv://fixture.example.mongodb.net/");value.username=user;value.password="fixture-only";return value.href;}
function pair(){const ec=crypto.createECDH("prime256v1");ec.generateKeys();let p=ec.getPrivateKey();if(p.length<32)p=Buffer.concat([Buffer.alloc(32-p.length),p]);return {pub:ec.getPublicKey().toString("base64url"),priv:p.toString("base64url")};}
const preview=()=>({VERCEL_ENV:"preview",MONGODB_DB:NS,APP_ORIGIN:R.TEST_ORIGIN,MONGODB_URI:uri("compra_padres_vercel_test"),PUSH_TEST_ENABLED:"true",VAPID_PUBLIC_KEY:"fixture",VAPID_PRIVATE_KEY:"fixture",VAPID_SUBJECT:"https://example.com",PUSH_ENCRYPTION_KEY:Buffer.alloc(32,7).toString("base64url")});
function real(){const k=pair();return {VERCEL_ENV:"production",MONGODB_DB:R.REAL,APP_ORIGIN:R.REAL_ORIGIN,CP_REAL_RUNTIME:"PREPARED_REAL_RUNTIME",CP_REAL_MONGODB_URI:uri("compra_padres_vercel_real"),[names.pushFlag]:"true",[names.publicKey]:k.pub,[names.privateKey]:k.priv,[names.subject]:"https://example.com",[names.encryption]:crypto.randomBytes(32).toString("base64url"),[names.cron]:crypto.randomBytes(32).toString("base64url")};}
test("exact Preview and real identity expectations are distinct",()=>{
  assert.deepEqual(R.minimumRoleIdentity(R.resolveRuntime(preview())),{namespace:NS,user:"compra_padres_vercel_test",role:"compra_padres_minimo_test"});
  assert.deepEqual(R.minimumRoleIdentity(R.resolveRuntime(real())),{namespace:"compra_padres",user:"compra_padres_vercel_real",role:"compra_padres_minimo_real"});
  assert.throws(()=>R.minimumRoleIdentity({mode:"test",name:"compra_padres"}),{status:503});
  assert.throws(()=>R.minimumRoleIdentity({mode:"real",name:NS}),{status:503});
});
test("complete candidate produces immutable, explicitly inactive configuration",()=>{
  const e=real(),c=resolveProductionCandidate(e);
  assert.equal(c.mode,"real-candidate");assert.equal(c.active,false);assert.equal(c.push.active,false);assert.equal(c.reminder.active,false);
  assert.equal(c.databaseIdentity.role,"compra_padres_minimo_real");
  assert.ok([c,c.databaseIdentity,c.push,c.push.vapidDetails,c.reminder].every(Object.isFrozen));
  assert.equal(c.push.vapidDetails.publicKey,e[names.publicKey]);assert.equal(c.reminder.secret,e[names.cron]);
  e[names.publicKey]="changed";assert.notEqual(c.push.vapidDetails.publicKey,e[names.publicKey]);
});
test("every missing candidate variable fails closed",()=>{
  const e=real();for(const name of Object.values(names))assert.equal(resolveProductionCandidate({...e,[name]:undefined}),null,name);
});
test("mixed legacy Preview push and cron variables are denied by runtime and candidate",()=>{
  const e=real();
  for(const name of ["VAPID_PUBLIC_KEY","VAPID_PRIVATE_KEY","VAPID_SUBJECT","PUSH_ENCRYPTION_KEY","CRON_SECRET","PUSH_TEST_ENABLED","TICKET_TEST_UPLOADS","MONGODB_URI","BLOB_READ_WRITE_TOKEN"]){
    const mixed={...e,[name]:"fixture"};
    assert.throws(()=>R.resolveRuntime(mixed),{status:503});assert.equal(resolveProductionCandidate(mixed),null);
  }
  assert.equal(resolveProductionCandidate(preview()),null);
  const mixedPreview={...preview(),CP_REAL_PUSH_ENABLED:"true"};assert.equal(C.resolvePushContext(mixedPreview),null);
});
test("candidate only accepts intended base, origin and restricted user",()=>{
  const e=real();
  for(const change of [{MONGODB_DB:NS},{APP_ORIGIN:R.TEST_ORIGIN},{CP_REAL_MONGODB_URI:uri("compra_padres_vercel_test")},{CP_REAL_RUNTIME:"UNAPPROVED"},{VERCEL_ENV:"preview"}]){
    assert.equal(resolveProductionCandidate({...e,...change}),null);
  }
});
test("candidate refuses malformed/noncanonical keys, subject and mismatched VAPID pair",()=>{
  const e=real();
  for(const change of [{[names.publicKey]:"fixture"},{[names.privateKey]:pair().priv},{[names.encryption]:e[names.encryption]+"="},{[names.cron]:"short"},{[names.subject]:"http://example.com"},{[names.subject]:"mailto:"},{[names.pushFlag]:"false"}]){
    assert.equal(resolveProductionCandidate({...e,...change}),null);
  }
  assert.ok(resolveProductionCandidate({...e,[names.subject]:"mailto:fixture@example.com"}));
});
test("candidate refuses reuse between independent private, encryption and cron secrets",()=>{
  const e=real();for(const change of [{[names.encryption]:e[names.privateKey]},{[names.cron]:e[names.privateKey]},{[names.cron]:e[names.encryption]}]){
    assert.equal(resolveProductionCandidate({...e,...change}),null);
  }
});
test("existing verifier checks real candidate matrix exactly without granting anything",()=>{
  const expected=resolveProductionCandidate(real()).databaseIdentity;
  const report={authInfo:{authenticatedUsers:[{user:expected.user,db:"admin"}],authenticatedUserRoles:[{role:expected.role,db:"admin"}],authenticatedUserPrivileges:Object.entries(matrix).map(([collection,actions])=>({resource:{db:expected.namespace,collection},actions:[...actions]}))}};
  assert.equal(E.assertMinimumRoleEvidence(report,expected),true);
  const wrong=structuredClone(report);wrong.authInfo.authenticatedUserRoles[0].role="compra_padres_minimo_test";assert.throws(()=>E.assertMinimumRoleEvidence(wrong,expected),{status:503});
  const excess=structuredClone(report);excess.authInfo.authenticatedUserPrivileges[0].actions.push("remove");assert.throws(()=>E.assertMinimumRoleEvidence(excess,expected),{status:503});
});
test("fully configured real candidate still cannot construct a MongoClient",async()=>{
  const e=real();let constructed=0;const mod={exports:{}};
  const imports={"mongodb":{MongoClient:class{constructor(){constructed++;throw Error("unexpected constructor");}}},"./domain.cjs":D,"./runtime-context.cjs":{resolveRuntime:()=>R.resolveRuntime(e),minimumRoleIdentity:R.minimumRoleIdentity},"./minimum-role-evidence.cjs":E,"./production-configuration.cjs":{resolveProductionActivation:()=>require("../lib/production-configuration.cjs").resolveProductionActivation(e)}};
  runInNewContext(readFileSync(require.resolve("../lib/db.cjs"),"utf8"),{module:mod,require:id=>{assert.ok(Object.hasOwn(imports,id));return imports[id];}});
  assert.ok(resolveProductionCandidate(e));await assert.rejects(mod.exports.database(),{status:503,message:"Producción desactivada"});assert.equal(constructed,0);
});
test("fully configured real candidate has no active push or cron path",async()=>{
  const e=real(),mod={exports:{}};let accesses=0,provider=0;
  const imports={"node:crypto":crypto,"mongodb":{Binary:class{},Int32:class{}},"./push-policy.cjs":P,"./auth.cjs":{},"./domain.cjs":D,"./runtime-context.cjs":R,"./push-context.cjs":C};
  runInNewContext(readFileSync(require.resolve("../lib/push.cjs"),"utf8"),{
    module:mod,Buffer,URL,process:{env:e},console,require(id){if(id==="web-push"){provider++;throw Error("unexpected provider");}assert.ok(Object.hasOwn(imports,id));return imports[id];}
  });
  const db={databaseName:"compra_padres",collection(){accesses++;throw Error("unexpected collection");}},p=mod.exports;
  assert.equal(C.resolvePushContext(e,"compra_padres"),null);assert.equal(p.enabled(db),false);
  await assert.rejects(p.settings(db,{}),{status:503});await p.enqueue(db,"COMPRA_FINALIZADA","fixture");
  assert.equal(await p.drain(db),0);assert.equal(await p.runDailyReminder(db),0);
  assert.equal(p.cronAuthorized({headers:{authorization:"Bearer "+e[names.cron]}}),false);
  assert.equal(accesses,0);assert.equal(provider,0);
});
test("Preview selector still returns enabled context; real config not accepted in Preview",()=>{
  const e=preview();assert.equal(C.resolvePushContext(e,NS).enabled,true);
  assert.equal(C.resolvePushContext({...e,CP_REAL_CRON_SECRET:"fixture"},NS),null);
});
test("configuration still registers no scheduler and disables main deployment",()=>{
  const v=JSON.parse(readFileSync(require.resolve("../vercel.json"),"utf8"));
  assert.equal(v.crons,undefined);assert.equal(v.schedules,undefined);assert.equal(v.git.deploymentEnabled.main,false);
});
