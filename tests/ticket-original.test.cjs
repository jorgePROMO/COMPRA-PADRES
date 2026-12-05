"use strict";
const assert=require("node:assert/strict");
const {createHash}=require("node:crypto");
const {readOriginal,auditOriginals}=require("../lib/tickets.cjs");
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
 const auditDb=(rows=[record],enabled=false)=>({databaseName,collection:n=>n==="configuracion"?{findOne:async()=>({valor:enabled})}:{findOne:async()=>record,find:()=>({sort(){return this;},limit(){return this;},toArray:async()=>rows})}});
 const prev=process.env.VERCEL_ENV,flag=process.env.TICKET_TEST_UPLOADS;
 try{
  process.env.VERCEL_ENV="production";process.env.TICKET_TEST_UPLOADS="enabled";
  await fails(()=>auditOriginals(auditDb(),async()=>assert.fail("no storage read")),404);
  process.env.VERCEL_ENV="preview";
  await fails(()=>auditOriginals(auditDb([record],true),async()=>assert.fail("no storage read")),409);
  await fails(()=>auditOriginals(auditDb([])),409);
  await fails(()=>auditOriginals(auditDb(Array(9).fill(record))),409);
  let asked=0;
  const anonymous=async(url,options)=>{
   asked++;assert.equal(url,"https://fixture.private.blob.vercel-storage.com/"+pathname);
   assert.equal(options.credentials,"omit");assert.equal(options.redirect,"manual");
   assert.equal(options.method,"GET");assert.deepEqual(options.headers,{Accept:"application/pdf"});
   return new Response(null,{status:403});
  };
  let report=await auditOriginals(auditDb(),async()=>response(),anonymous);
  assert.equal(asked,1);assert.equal(report.superada,true);assert.equal(report.acceso_anonimo_bloqueado,1);
  assert.equal(JSON.stringify(report).includes(pathname),false);
  report=await auditOriginals(auditDb(),async()=>response(),async()=>new Response(null,{status:200}));
  assert.equal(report.superada,false);assert.equal(report.acceso_anonimo_permitido,1);
  report=await auditOriginals(auditDb(),async()=>response(),async()=>new Response(null,{status:404}));
  assert.equal(report.superada,false);assert.equal(report.acceso_anonimo_bloqueado,0);
  report=await auditOriginals(auditDb(),async()=>response(),async()=>{throw Error("network");});
  assert.equal(report.superada,false);assert.equal(report.integridad_correcta,1);
  report=await auditOriginals(auditDb(),async()=>response([Buffer.from("%PDF-altered")]),async()=>assert.fail("no anonymous request for corrupt PDF"));
  assert.equal(report.integridad_correcta,0);assert.equal(report.superada,false);
  report=await auditOriginals(auditDb(),async()=>response([pdf],{blob:{pathname,url:"https://fixture.private.blob.vercel-storage.com/"+pathname+"?token=secret"}}),async()=>assert.fail("no signed URL request"));
  assert.equal(report.integridad_correcta,0);assert.equal(report.superada,false);
  console.log("OK privacy audit: preview guard, bounds, integrity, URL restrictions, anonymous denial and inconclusive outcomes");
 }finally{
  if(prev===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=prev;
  if(flag===undefined)delete process.env.TICKET_TEST_UPLOADS;else process.env.TICKET_TEST_UPLOADS=flag;
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
