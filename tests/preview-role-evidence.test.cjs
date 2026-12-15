"use strict";
// Offline test of the existing G2 diagnostic, not a MongoDB authorization test.
// All database methods below are inert fakes; no server or credentials are used.
const assert = require("node:assert/strict");
const {test} = require("node:test");
const matrix = require("../db/16-matriz-rol-minimo.json");
const Role = require("../lib/role-audit.cjs");
const namespace = "compra_padres_g2_0123456789abcdef0123";
const accepted = r => r.correctas === r.total && r.identidad_correcta === true && r.privilegios_exactos === true;
function fixture({metadata="exact", failure=false, ingestion=false, databaseName=namespace}={}) {
  const probes=[];
  const privileges=Object.entries(matrix).map(([collection,actions])=>({resource:{db:namespace,collection},actions:[...actions]}));
  const roles=[{role:"compra_padres_minimo_test",db:"admin"}];
  if(metadata==="extra") privileges[0].actions.push("remove");
  if(metadata==="missing") privileges[0].actions.pop();
  if(metadata==="extra-role") roles.push({role:"readWrite",db:"fixture_other"});
  function probe(name,action,filter,options) {
    assert.deepEqual(filter,{_id:{$exists:false}});
    if(action==="update") assert.equal(options.upsert,false);
    probes.push([name,action]);
    if(failure&&name==="productos"&&action==="find") throw new Error("fixture timeout");
    if(!matrix[name].includes(action)) throw Object.assign(new Error("fixture denied"),{code:13});
  }
  return {probes,db:{databaseName,
    admin:()=>({command:async()=>{
      if(metadata==="unknown") throw new Error("fixture metadata unavailable");
      return {authInfo:{authenticatedUsers:[{user:"compra_padres_vercel_test"}],authenticatedUserRoles:roles,authenticatedUserPrivileges:privileges}};
    }}),
    collection:name=>({
      findOne:async(filter,options)=>{
        if(name==="configuracion"&&filter.clave==="ingesta_habilitada") return {valor:ingestion};
        probe(name,"find",filter,options);return null;
      },
      updateOne:async(filter,_update,options)=>{
        probe(name,"update",filter,options);return {acknowledged:true,matchedCount:0,modifiedCount:0,upsertedCount:0};
      },
      deleteOne:async(filter,options)=>{
        probe(name,"remove",filter,options);return {acknowledged:true,deletedCount:0};
      }
    })
  }};
}
async function preview(fn) {
  const env={VERCEL_ENV:process.env.VERCEL_ENV,TICKET_TEST_UPLOADS:process.env.TICKET_TEST_UPLOADS};
  process.env.VERCEL_ENV="preview";process.env.TICKET_TEST_UPLOADS="enabled";
  try {return await fn();} finally {
    for(const [k,v] of Object.entries(env)) if(v===undefined) delete process.env[k]; else process.env[k]=v;
  }
}
test("exact synthetic metadata and non-matching probes",()=>preview(async()=>{
  const f=fixture(),r=await Role.audit(f.db);
  assert.equal(r.total,39);assert.equal(r.correctas,39);assert.equal(f.probes.length,39);assert.equal(accepted(r),true);
}));
for(const metadata of ["extra","missing","extra-role","unknown"]) {
  test("incomplete or nonexact evidence: "+metadata,()=>preview(async()=>{
    const r=await Role.audit(fixture({metadata}).db);
    assert.equal(r.correctas,39);assert.equal(accepted(r),false);
    if(metadata==="unknown") {
      assert.equal(r.identidad_correcta,null);assert.equal(r.privilegios_exactos,null);
      console.log("EVIDENCE: unavailable metadata; existing superada =",r.superada,"; exact proof =",accepted(r));
    } else assert.equal(r.superada,false);
  }));
}
test("unexpected error is inconclusive, not authorization denial",()=>preview(async()=>{
  const r=await Role.audit(fixture({failure:true}).db);
  assert.equal(r.correctas,38);assert.equal(r.superada,false);assert.equal(r.fallos[0].resultado,"INCONCLUSO");
}));
test("non-fixture namespace refused before probes",()=>preview(async()=>{
  const f=fixture({databaseName:"fixture_other"});await assert.rejects(Role.audit(f.db),e=>e.status===404);assert.equal(f.probes.length,0);
}));
test("ingestion-enabled fixture refused before probes",()=>preview(async()=>{
  const f=fixture({ingestion:true});await assert.rejects(Role.audit(f.db),e=>e.status===409);assert.equal(f.probes.length,0);
}));
