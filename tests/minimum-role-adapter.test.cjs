"use strict";
// Test only the adapter orchestration. The MongoClient below never uses a network.
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const matrix=require("../db/16-matriz-rol-minimo.json");
const runtime=require("../lib/runtime-context.cjs");
const source=fs.readFileSync(path.join(__dirname,"../lib/db.cjs"),"utf8");
const name="compra_padres_g2_0123456789abcdef0123";
const fakeUri=user=>"mongodb+srv://"+user+":fixture-only@fixture.mongodb.net/?authSource=admin";
const preview=()=>({VERCEL_ENV:"preview",MONGODB_DB:name,APP_ORIGIN:runtime.TEST_ORIGIN,MONGODB_URI:fakeUri("compra_padres_vercel_test")});
const real=()=>({VERCEL_ENV:"production",MONGODB_DB:runtime.REAL,APP_ORIGIN:runtime.REAL_ORIGIN,CP_REAL_RUNTIME:"PREPARED_REAL_RUNTIME",CP_REAL_MONGODB_URI:fakeUri("compra_padres_vercel_real")});
const evidence=()=>({authInfo:{authenticatedUsers:[{user:"compra_padres_vercel_test",db:"admin"}],authenticatedUserRoles:[{role:"compra_padres_minimo_test",db:"admin"}],authenticatedUserPrivileges:Object.entries(matrix).map(([collection,actions])=>({resource:{db:name,collection},actions:[...actions]}))}});
const denied=e=>e.status===503&&!e.message.includes("fixture-only");
function fixture(env=preview()){
  const state={env,constructed:0,connected:0,checked:0,closed:0,report:evidence(),metadataError:false,closeError:false,connectError:false,wait:null};
  class MongoClient {
    constructor(_uri,opts){state.constructed++;assert.equal(opts.tls,true);assert.equal(opts.tlsAllowInvalidCertificates,false);assert.equal(opts.tlsAllowInvalidHostnames,false);}
    async connect(){state.connected++;if(state.connectError)throw new Error("offline fixture");return this;}
    db(namespace){return {databaseName:namespace,admin:()=>({command:async q=>{
      state.checked++;assert.equal(q.connectionStatus,1);assert.equal(q.showPrivileges,true);assert.equal(Object.keys(q).length,2);
      if(state.wait)await state.wait;
      if(state.metadataError)throw new Error("fixture metadata unavailable");return state.report;
    }})};}
    async close(){state.closed++;if(state.closeError)throw new Error("fixture close failure");}
  }
  const module={exports:{}};
  const imports={mongodb:{MongoClient},"./runtime-context.cjs":{resolveRuntime:()=>runtime.resolveRuntime(state.env),minimumRoleIdentity:runtime.minimumRoleIdentity},"./domain.cjs":require("../lib/domain.cjs"),"./minimum-role-evidence.cjs":require("../lib/minimum-role-evidence.cjs"),"./production-configuration.cjs":{resolveProductionActivation:()=>require("../lib/production-configuration.cjs").resolveProductionActivation(state.env)}};
  vm.runInNewContext(source,{module,require:key=>{assert.ok(Object.hasOwn(imports,key));return imports[key];}});
  return {state,database:module.exports.database};
}
test("concurrent requests wait for one verified connection",async()=>{
  const {state,database}=fixture();let release;state.wait=new Promise(resolve=>{release=resolve;});
  let returned=0;const a=database().then(r=>{returned++;return r;}),b=database().then(r=>{returned++;return r;});
  await new Promise(resolve=>setImmediate(resolve));assert.equal(state.checked,1);assert.equal(returned,0);release();
  const [x,y]=await Promise.all([a,b]);assert.equal(x.client,y.client);assert.equal(x.db.databaseName,name);assert.equal(state.constructed,1);assert.equal(state.closed,0);
  await database();assert.equal(state.checked,1);
});
test("unexpected privileges deny all waiters, close and permit a clean retry",async()=>{
  const {state,database}=fixture();state.report.authInfo.authenticatedUserPrivileges[0].actions.push("remove");
  await Promise.all([assert.rejects(database(),denied),assert.rejects(database(),denied)]);
  assert.equal(state.closed,1);assert.equal(state.checked,1);state.report=evidence();await database();assert.equal(state.constructed,2);assert.equal(state.checked,2);
});
test("unavailable evidence fails closed even when close fails",async()=>{
  const {state,database}=fixture();state.metadataError=true;state.closeError=true;await assert.rejects(database(),denied);assert.equal(state.closed,1);
  state.metadataError=false;state.closeError=false;await database();assert.equal(state.constructed,2);
});
test("connection failure is not cached",async()=>{
  const {state,database}=fixture();state.connectError=true;await assert.rejects(database(),/offline fixture/);assert.equal(state.closed,1);assert.equal(state.checked,0);
  state.connectError=false;await database();assert.equal(state.checked,1);
});
test("candidate real context is denied before constructing a client",async()=>{
  const {state,database}=fixture(real());await assert.rejects(database(),e=>denied(e)&&e.message==="Producción desactivada");assert.equal(state.constructed,0);assert.equal(state.checked,0);
});
test("mixed context is denied before constructing a client",async()=>{
  const {state,database}=fixture({...preview(),CP_REAL_RUNTIME:"PREPARED_REAL_RUNTIME"});await assert.rejects(database(),denied);assert.equal(state.constructed,0);
});
test("changed connection identity never reuses a verified client",async()=>{
  const {state,database}=fixture();await database();state.env={...state.env,MONGODB_URI:state.env.MONGODB_URI.replace("fixture-only","other-fixture")};
  await assert.rejects(database(),denied);assert.equal(state.constructed,1);assert.equal(state.checked,1);
});
