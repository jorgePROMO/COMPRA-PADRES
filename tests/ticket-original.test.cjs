"use strict";
const assert=require("node:assert/strict");
const {createHash}=require("node:crypto");
const {readOriginal}=require("../lib/tickets.cjs");
const databaseName="compra_padres_g2_0123456789abcdef0123",pdf=Buffer.from("%PDF-1.7\nSynthetic fixture\n%%EOF");
const sha=createHash("sha256").update(pdf).digest("hex"),pathname="g2/"+databaseName+"/"+sha+".pdf";
const record={ticket_id:"fixture",estado_subida:"GUARDADO",archivo_privado_id:pathname,huella_sha256:sha};
function db(row=record){return {databaseName,collection:n=>({findOne:async filter=>{assert.equal(n,"tickets");assert.deepEqual(filter,{ticket_id:"fixture"});return row;}})};}
const response=(chunks=[pdf],overrides={})=>({statusCode:200,blob:{pathname,url:"https://fixture.private.blob.vercel-storage.com/"+pathname},stream:new ReadableStream({start(c){for(const x of chunks)c.enqueue(x);c.close();}}),...overrides});
const fails=(fn,status)=>assert.rejects(fn,e=>e.status===status);
(async()=>{
 assert.deepEqual(await readOriginal(db(),"fixture",async path=>{assert.equal(path,pathname);return response([pdf.subarray(0,4),pdf.subarray(4)]);}),pdf);
 await fails(()=>readOriginal(db(null),"fixture",async()=>assert.fail("no storage read")),404);
 await fails(()=>readOriginal(db({...record,archivo_privado_id:"other/file.pdf"}),"fixture",async()=>assert.fail("no storage read")),409);
 await fails(()=>readOriginal(db({...record,estado_subida:"RECIBIENDO"}),"fixture",async()=>assert.fail("no storage read")),404);
 await fails(()=>readOriginal(db(),"fixture",async()=>null),503);
 await fails(()=>readOriginal(db(),"fixture",async()=>response([Buffer.from("%PDF-1.7 altered") ])),409);
 await fails(()=>readOriginal(db(),"fixture",async()=>response([Buffer.alloc(4*1024*1024+1)])),409);
 await fails(()=>readOriginal(db(),"fixture",async()=>response([pdf],{blob:{pathname,url:"https://fixture.public.blob.vercel-storage.com/"+pathname}})),503);
 await fails(()=>readOriginal(db(),"fixture",async()=>response([pdf],{blob:{pathname:"other",url:"https://fixture.private.blob.vercel-storage.com/"+pathname}})),503);
 await fails(()=>readOriginal(db(),"https://attacker.invalid/",async()=>assert.fail("no storage read")),400);
 console.log("OK original PDF: 10 bounded retrieval and integrity checks (mock Blob)");
})().catch(e=>{console.error(e);process.exitCode=1;});
