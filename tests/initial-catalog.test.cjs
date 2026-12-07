"use strict";
const assert=require("node:assert/strict"),{MongoClient}=require("mongodb"),C=require("../scripts/initial-catalog.cjs");
if(process.env.GITHUB_ACTIONS!=="true"||process.env.CP_LOCAL_G2!=="true")throw Error("Disposable CI only");
(async()=>{
 const client=new MongoClient("mongodb://127.0.0.1:27017/?replicaSet=rs0&directConnection=true",{serverSelectionTimeoutMS:10000});
 try{await client.connect();const db=client.db("compra_padres");
  const input={version:1,entries:[{literal:"BOTE FICTICIO",name:"Bote",category:"Fixture",base:"EUR_UD",expectedLines:7,expectedPrice:"1.20"},{literal:"FRUTA FICTICIA",name:"Fruta",category:"Fixture",base:"EUR_KG",expectedLines:7,expectedPrice:"2.00"}]};
  const orig=await db.collection("tickets").find({}).sort({_id:1}).toArray();
  const p=await C.check(client,db,input);assert.equal(p.products,2);assert.equal(p.observations,14);assert.equal(p.remaining,0);
  await assert.rejects(C.check(client,db,{...input,entries:input.entries.map(e=>({...e,expectedPrice:"9.99"}))}));
  await assert.rejects(C.check(client,db,{...input,entries:input.entries.map(e=>({...e,base:"EUR_UD"}))}));
  await assert.rejects(C.check(client,db,{...input,entries:[input.entries[0],input.entries[0]]}));
  await assert.rejects(C.apply(client,db,input,"0".repeat(64)));assert.equal(await db.collection("productos").countDocuments({}),0);
  const s=await C.apply(client,db,input,p.digest);assert.deepEqual(s,{products:2,observations:14,remaining:0});
  assert.equal(await db.collection("historico_precios").countDocuments({}),14);
  assert.equal(await db.collection("equivalencias").countDocuments({}),2);
  assert.equal(await db.collection("detalle_tickets").countDocuments({estado_identificacion:"VALIDADA",tipo_linea:"PRODUCTO"}),14);
  assert.equal(await db.collection("avisos").countDocuments({estado:"ACEPTADO"}),2);
  assert.deepEqual(await db.collection("tickets").find({}).sort({_id:1}).toArray(),orig);
  for(const n of ["dispositivos","entregas_push","lista_activa","detalle_compras"])assert.equal(await db.collection(n).countDocuments({}),0);
  assert.equal((await db.collection("configuracion").findOne({clave:"ingesta_habilitada"})).valor,false);
  await assert.rejects(C.apply(client,db,input,p.digest));assert.equal(await db.collection("productos").countDocuments({}),2);
  console.log("INITIAL CATALOG: approved digest, invalid selection rejection, atomic full history linkage, unchanged receipts, disconnected state and replay rejection");
 }finally{await client.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
