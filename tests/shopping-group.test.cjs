"use strict";
const assert=require("node:assert/strict");
const {Decimal128,Int32}=require("mongodb");
const {hash}=require("../lib/auth.cjs");
const {mutate,snapshot}=require("../lib/shopping.cjs");
const D=require("../lib/domain.cjs");
const dec=n=>Decimal128.fromString(String(n)),int=n=>new Int32(n);
const token="a".repeat(43),req={headers:{cookie:"__Host-cp_session="+token}};
const row=(id,dest,pending,cart,ref="milk",mode="UD",base="DESCONOCIDA")=>({linea_id:id,compra_id:"buy",provisional_id:ref,nombre_libre:"Leche",destino:dest,modalidad:mode,base_precio:base,version:int(1),cantidad_pendiente:dec(pending),cantidad_recogida:dec(cart),cantidad_descartada:dec(0)});
const data={compras:[{compra_id:"buy",estado:"ABIERTA",version:int(1)}],dispositivos:[{dispositivo_id:"d",estado:"ACTIVO",creado_en:new Date(),version:int(1),sesion_hash:hash(token)}],lista_activa:[row("c","CASA",2,1),row("a","ABUELA",1,0),row("other","CASA",1,0,"other"),row("kg","CASA",1,0,"milk","KG","EUR_KG")],operaciones_idempotentes:[],productos:[],avisos:[]};
const matches=(doc,filter)=>Object.entries(filter).every(([k,v])=>v&&typeof v==="object"&&"$in" in v?v.$in.includes(doc[k]):v&&typeof v==="object"&&"$gt" in v&&"$lte" in v?doc[k]>v.$gt&&doc[k]<=v.$lte:String(doc[k])===String(v));
const db={collection(name){const rows=data[name];assert.ok(rows,name);return {
 async findOne(filter){const doc=rows.find(x=>matches(x,filter));return doc?{...doc}:null;},
 find(filter){const a=rows.filter(x=>matches(x,filter));return {limit(){return this;},async toArray(){return a.map(x=>({...x}));}};},
 async countDocuments(filter){return rows.filter(x=>matches(x,filter)).length;},
 async updateOne(filter,update){const x=rows.find(y=>matches(y,filter));if(!x)return {matchedCount:0};Object.assign(x,update.$set);for(const [k,v] of Object.entries(update.$inc??{}))x[k]=int(Number(x[k])+Number(v));return {matchedCount:1};},
 async findOneAndUpdate(filter,update){const x=rows.find(y=>matches(y,filter));if(!x)return null;Object.assign(x,update.$set);for(const [k,v] of Object.entries(update.$inc??{}))x[k]=int(Number(x[k])+Number(v));return {...x};},
 async insertOne(doc){rows.push(doc);return {insertedId:doc.linea_id};}
};}};
const client={startSession(){return {inTransaction(){return true;},async withTransaction(fn){const prior=Object.fromEntries(Object.entries(data).map(([k,rows])=>[k,rows.map(r=>({...r}))]));try{return await fn();}catch(e){for(const k of Object.keys(prior))data[k]=prior[k];throw e;}},async endSession(){}};}};
let n=0;const run=body=>mutate(client,db,req,{purchaseId:"buy",operationId:"op"+(++n),...body});
const get=id=>data.lista_activa.find(l=>l.linea_id===id);
(async()=>{
 await run({action:"price",purchaseVersion:1,lineId:"c",version:1,price:"1,20"});
 assert.equal(String(get("c").precio_provisional),"1.200000");assert.equal(String(get("a").precio_provisional),"1.200000");
 assert.equal(get("other").precio_provisional,undefined);assert.equal(get("kg").precio_provisional,undefined);
 let snap=await snapshot(db,{});assert.equal(snap.lines.find(l=>l.id==="c").cartCents,120);assert.equal(snap.lines.find(l=>l.id==="a").pendingCents,120);
 await assert.rejects(run({action:"pickAll",purchaseVersion:2,lineId:"c",lines:[{lineId:"c",version:2},{lineId:"a",version:1}]}),e=>e.status===409);
 assert.equal(Number(data.compras[0].version),2);assert.equal(D.counts(get("c")).pending,2000);
 await run({action:"pickAll",purchaseVersion:2,lineId:"c",lines:[{lineId:"c",version:2},{lineId:"a",version:2}]});
 assert.deepEqual(D.counts(get("c")),{pending:0,cart:3000,discarded:0});assert.deepEqual(D.counts(get("a")),{pending:0,cart:1000,discarded:0});
 assert.equal(D.counts(get("other")).pending,1000);assert.equal(D.counts(get("kg")).pending,1000);
 // A newly added destination inherits an already saved tariff (separate product fixture).
 data.lista_activa.push(row("newc","CASA",1,0,"libre_"+hash(D.normalized("Pan")).slice(0,40)));
 await run({action:"price",purchaseVersion:3,lineId:"newc",version:1,price:"0,80"});
 await run({action:"add",productId:null,name:"Pan",destination:"ABUELA",mode:"UD",quantity:"2"});
 const peer=data.lista_activa.find(l=>l.provisional_id===get("newc").provisional_id&&l.destino==="ABUELA");
 assert.equal(String(peer.precio_provisional),"0.800000");
 await run({action:"price",purchaseVersion:5,lineId:"c",version:3,price:null});
 assert.equal(get("c").precio_provisional,null);assert.equal(get("a").precio_provisional,null);assert.equal(String(peer.precio_provisional),"0.800000");
 console.log("OK shopping: actual mutation handler with mock MongoDB, shared tariff, new destination, stale rollback, whole pickup and restore");
})().catch(e=>{console.error(e);process.exitCode=1;});
