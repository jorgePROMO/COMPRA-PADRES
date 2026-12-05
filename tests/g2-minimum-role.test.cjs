"use strict";
// Authorization enforcement after restarting the disposable replica with keyfile auth.
const assert=require("node:assert/strict");
const {MongoClient}=require("mongodb");
const {randomUUID}=require("node:crypto");
const matrix=require("../db/16-matriz-rol-minimo.json");
const A=require("../lib/auth.cjs"),S=require("../lib/shopping.cjs"),T=require("../lib/tickets.cjs");
const {pdf}=require("./fixtures/pdf.cjs");
if(process.env.GITHUB_ACTIONS!=="true"||process.env.CP_LOCAL_G2!=="true")throw Error("CI only");
const name="compra_padres_g2_0123456789abcdef0123";
const client=new MongoClient("mongodb://ci_runtime:ci-fixture-runtime-only@127.0.0.1:27017/?authSource=admin&replicaSet=rs0&directConnection=true",{serverSelectionTimeoutMS:10000});
const db=client.db(name);let n=0;
function check(label,condition){assert.ok(condition,label);n++;console.log("OK G2 MINIMUM:",label);}
async function denied(label,fn){await assert.rejects(fn,e=>e.code===13,label);check(label,true);}
async function snapshot(){const session=client.startSession();try{return await session.withTransaction(()=>S.snapshot(db,session),{readConcern:{level:"snapshot"}});}finally{await session.endSession();}}
async function main(){
 try{
  await client.connect();
  const status=await db.admin().command({connectionStatus:1,showPrivileges:true});
  check("authenticated as runtime only",status.authInfo.authenticatedUsers.length===1&&status.authInfo.authenticatedUsers[0].user==="ci_runtime");
  const actual=status.authInfo.authenticatedUserPrivileges;
  check("no privileges outside exact collection matrix",actual.length===13&&actual.every(p=>p.resource.db===name&&Object.hasOwn(matrix,p.resource.collection)&&JSON.stringify([...p.actions].sort())===JSON.stringify([...matrix[p.resource.collection]].sort())));
  const bad=new MongoClient("mongodb://ci_runtime:incorrect-fixture-password@127.0.0.1:27017/?authSource=admin&directConnection=true",{serverSelectionTimeoutMS:3000});
  try{await assert.rejects(bad.connect(),e=>e.code===18||e.cause?.code===18||/authentication failed/i.test(e.message));check("wrong credential rejected",true);}finally{await bad.close();}
  for(const [collection,actions] of Object.entries(matrix)){
   const c=db.collection(collection);
   await c.findOne({});check(collection+" read allowed",true);
   const none={_id:"never-matches-ci-fixture"};
   if(actions.includes("update")){await c.updateOne(none,{$set:{ci_probe:true}});check(collection+" update allowed",true);}
   else await denied(collection+" update denied",()=>c.updateOne(none,{$set:{ci_probe:true}}));
   if(actions.includes("remove")){await c.deleteOne(none);check(collection+" remove allowed",true);}
   else await denied(collection+" remove denied",()=>c.deleteOne(none));
   if(!actions.includes("insert"))await denied(collection+" insert denied",()=>c.insertOne({ci_probe:true}));
  }
  await denied("other database read denied",()=>client.db("compra_padres_g2_abcdef0123456789abcd").collection("configuracion").findOne({}));
  await denied("other database write denied",()=>client.db("compra_padres_g2_abcdef0123456789abcd").collection("configuracion").updateOne({_id:"never-matches-ci-fixture"},{$set:{ci_probe:true}}));
  await denied("DDL index creation denied",()=>db.command({createIndexes:"configuracion",indexes:[{key:{clave:1},name:"uq_clave",unique:true}]}));
  await denied("DDL validator change denied",()=>db.command({collMod:"configuracion",validationLevel:"strict"}));
  const cookie=await A.enroll(db,"A".repeat(43)),req={headers:{cookie:cookie.split(";")[0]}};
  check("real enrollment with restricted role",(await A.device(db,req)).dispositivo_id==="ci_minimum_device");
  const current=await snapshot(),purchaseId=current.purchaseId;
  const op=(action,fields)=>({action,operationId:randomUUID(),purchaseId,...fields});
  const mutate=(action,fields)=>S.mutate(client,db,req,op(action,fields));
  process.env.TICKET_TEST_UPLOADS="enabled";delete process.env.PUSH_TEST_ENABLED;
  const bytes=Buffer.from(pdf().toString("ascii").replace("0000-000-000000","0000-000-000010").replace("BOTE FICTICIO","CAFE FICTICIO"),"ascii");
  const stored=new Map(),put=async(path,data)=>{stored.set(path,Buffer.from(data));return {pathname:path,url:"https://ci-fixture.private.blob.vercel-storage.com/"+path};};
  const ticket=await T.upload(client,db,req,bytes,put);
  check("real receipt ingestion with restricted role",ticket.status==="VALIDADO"&&ticket.total==="6.10");
  const alert=await db.collection("avisos").findOne({ticket_id:ticket.id,nombre_ticket:"CAFE FICTICIO",tipo:"ALTA_PRODUCTO"});
  assert.ok(alert);
  await mutate("acceptAlert",{alertId:alert.aviso_id,alertVersion:Number(alert.version),name:"Cafe CI",base:"EUR_UD"});
  const product=await db.collection("productos").findOne({nombre_visible:"Cafe CI"});
  check("catalog, alias and price observation with restricted role",!!product&&!!await db.collection("equivalencias").findOne({producto_id:product.producto_id})&&!!await db.collection("historico_precios").findOne({producto_id:product.producto_id}));
  await mutate("add",{productId:product.producto_id,destination:"CASA",mode:"UD",quantity:"2"});
  const line=(await snapshot()).lines.find(l=>l.productId===product.producto_id);
  check("actual shopping add uses catalog",line.pending==="2.000"&&line.pendingCents===240);
  await mutate("pick",{lineId:line.id,version:line.version,quantity:"1",discard:false});
  const before=await snapshot();
  await mutate("close",{version:before.version,keep:true});
  const after=await snapshot();
  check("actual close, history and rollover with restricted role",after.purchaseId!==purchaseId&&!!await db.collection("detalle_compras").findOne({compra_id:purchaseId,producto_id:product.producto_id})&&after.lines.find(l=>l.productId===product.producto_id).pending==="1.000");
  check("no write to configuration",(await db.collection("configuracion").findOne({clave:"ingesta_habilitada"})).valor===false);
  console.log("G2 minimum privilege checks passed:",n);
  process.env.VERCEL_ENV="preview";
  const report=await require("../lib/role-audit.cjs").audit(db);
  assert.equal(report.total,39);assert.equal(report.correctas,39);assert.equal(report.privilegios_exactos,true);assert.equal(report.identidad_correcta,false);assert.equal(report.superada,false); // local account deliberately has a different identity
  console.log("G2 remote audit probe logic: 39/39; local identity distinguished");
 }finally{await client.close();}
}
main().catch(e=>{console.error("G2 MINIMUM FAIL:",e.message);process.exitCode=1;});
