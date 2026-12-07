"use strict";
const assert=require("node:assert/strict"),{MongoClient}=require("mongodb"),{pdf}=require("./fixtures/pdf.cjs"),I=require("../scripts/importar-referencias.cjs");
if(process.env.GITHUB_ACTIONS!=="true"||process.env.CP_LOCAL_G2!=="true")throw Error("Disposable CI only");
(async()=>{
 const inputs=Array.from({length:7},(_,i)=>pdf({invoice:"0000-000-"+String(i).padStart(6,"0")}));
 const rows=await I.prepare(inputs);assert.equal(rows.length,7);
 await assert.rejects(I.prepare(inputs.slice(1)));await assert.rejects(I.prepare(Array(7).fill(inputs[0])));await assert.rejects(I.prepare([...inputs.slice(1),pdf({invoice:"0000-000-999999",total:"6,11"})]));
 const docs=I.documents(rows);assert.equal(docs.detail.length,14);assert.equal(docs.alerts.length,2);assert.ok(docs.detail.every(x=>x.producto_id===null));
 const client=new MongoClient("mongodb://127.0.0.1:27017/?replicaSet=rs0&directConnection=true",{serverSelectionTimeoutMS:10000});
 const objects=new Map(),id="fixturestore",url=p=>"https://"+id+".private.blob.vercel-storage.com/"+p;let puts=0;
 const sdk={get:async p=>objects.has(p)?{statusCode:200,blob:{pathname:p,url:url(p)},stream:new ReadableStream({start(c){c.enqueue(objects.get(p));c.close();}})}:null,put:async(p,b,o)=>{assert.equal(o.access,"private");assert.equal(o.allowOverwrite,false);assert.ok(!objects.has(p));objects.set(p,b);puts++;return {pathname:p,url:url(p)};}};
 try{await client.connect();const db=client.db("compra_padres");assert.equal(await I.guard(db,undefined,id),"PREPARADA");
  await assert.rejects(I.storeAll(rows,sdk,async()=>({status:200}),"fixture",id));assert.equal(await db.collection("tickets").countDocuments({}),0);
  await I.storeAll(rows,sdk,async()=>({status:403}),"fixture",id);await I.storeAll(rows,sdk,async()=>({status:403}),"fixture",id);assert.equal(puts,7);
  // A fresh object can be temporarily unreadable; only reads are repeated, never PUT.
  const row=rows[0];let written=false,writeCount=0,readCount=0;
  const delayed={get:async(p,o)=>{assert.equal(o.useCache,false);readCount++;if(!written||readCount===2)return null;return sdk.get(p);},put:async(p,b,o)=>{assert.equal(o.allowOverwrite,false);written=true;writeCount++;return {pathname:p,url:url(p)};}};
  let probes=0;
  await I.storeAll([row],delayed,async()=>({status:++probes===1?503:403}),"fixture",id,async()=>{});
  assert.equal(writeCount,1);assert.equal(readCount,3);assert.equal(probes,2);
  let deniedProbes=0;
  await assert.rejects(I.storeAll([row],sdk,async()=>{deniedProbes++;return {status:200};},"fixture",id,async()=>{}));
  assert.equal(deniedProbes,1);assert.equal(puts,7);
  const corrupt={get:async p=>({statusCode:200,blob:{pathname:p,url:url(p)},stream:new ReadableStream({start(c){c.enqueue(Buffer.from("wrong"));c.close();}})})};
  await assert.rejects(I.storeAll([row],corrupt,async()=>{throw Error("unexpected anonymous probe");},"fixture",id,async()=>{}));
  console.log("PRIVATE STORAGE RESUME: bounded read retry, no repeated PUT, corrupt data and anonymous 200 rejected");
  await I.commit(client,db,rows,id);await I.commit(client,db,rows,id);await assert.rejects(I.guard(db,undefined,"anotherstore"));
  assert.equal(await db.collection("tickets").countDocuments({}),7);assert.equal(await db.collection("detalle_tickets").countDocuments({}),14);
  assert.equal(await db.collection("avisos").countDocuments({}),2);assert.equal(await db.collection("historico_precios").countDocuments({}),0);
  console.log("INITIAL REFERENCE IMPORT: fixture validation, anonymous denial, atomic commit, idempotent retry and disconnected state verified");
 }finally{await client.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
