"use strict";
const {URL}=require("node:url");
const {createHash}=require("node:crypto");
const {fail}=require("./domain.cjs");
const {isG2,REAL,resolveRuntime}=require("./runtime-context.cjs");
const MAX=4*1024*1024;
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
const isSha=value=>typeof value==="string"&&/^[a-f0-9]{64}$/.test(value);
const storePattern=/^[A-Za-z0-9]{5,64}$/;
function tokenMatches(token,id){
  return typeof token==="string"&&storePattern.test(id)&&token.startsWith("vercel_blob_rw_"+id+"_")&&token.length>id.length+20&&!/\s/.test(token);
}
async function scope(db,requireToken=true,env=process.env){
  const name=db.databaseName;
  if(isG2(name)){
    if(env.VERCEL_ENV==="production"||Object.keys(env).some(k=>k.startsWith("CP_REAL_")&&env[k]))fail(503,"Entorno de almacenamiento incorrecto");
    const token=env.BLOB_READ_WRITE_TOKEN;
    const id=typeof token==="string"?/^vercel_blob_rw_([A-Za-z0-9]{5,64})_/.exec(token)?.[1]:null;
    if((token||requireToken)&&!tokenMatches(token,id||""))fail(503,"Almacenamiento privado sin configurar");
    return {mode:"test",name,token,storeId:id||null};
  }
  if(name!==REAL)fail(409,"Referencia de archivo no válida");
  const ctx=resolveRuntime(env);
  if(ctx.mode!=="real"||env.BLOB_READ_WRITE_TOKEN)fail(503,"Entorno de almacenamiento incorrecto");
  const storeId=env.CP_REAL_BLOB_STORE_ID,token=env.CP_REAL_BLOB_TOKEN;
  if(!tokenMatches(token,storeId||""))fail(503,"Almacenamiento privado sin configurar");
  const config=db.collection("configuracion");
  const [stored,imported]=await Promise.all([config.findOne({clave:"almacen_referencias_id"},{projection:{valor:1}}),config.findOne({clave:"ingesta_referencia_estado"},{projection:{valor:1}})]);
  if(stored?.valor!==storeId||imported?.valor!=="IMPORTADA")fail(503,"Almacenamiento real no validado");
  return {mode:"real",name,token,storeId};
}
function pathFor(ctx,sha){
  if(!isSha(sha)||!(ctx.mode==="test"&&isG2(ctx.name)||ctx.mode==="real"&&ctx.name===REAL))fail(409,"Referencia de archivo no válida");
  return (ctx.mode==="test"?"g2":"real")+"/"+ctx.name+"/"+sha+".pdf";
}
function privateUrl(blob,path,ctx){
  try{
    const u=new URL(blob?.url);
    const hostOk=ctx.storeId?u.hostname===ctx.storeId.toLowerCase()+".private.blob.vercel-storage.com":ctx.mode==="test"&&/^[a-z0-9-]+\.private\.blob\.vercel-storage\.com$/.test(u.hostname);
    if(blob.pathname===path&&u.protocol==="https:"&&hostOk&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&u.pathname==="/"+path)return u.href;
  }catch{}
  fail(503,"Almacenamiento de archivo no válido");
}
async function getBlob(path,options){
  if(!options.token)fail(503,"Almacenamiento privado sin configurar");
  const {get}=await import("@vercel/blob");return get(path,options);
}
async function putBlob(path,bytes,options){
  if(!options.token)fail(503,"Almacenamiento privado sin configurar");
  const {put}=await import("@vercel/blob");return put(path,bytes,options);
}
const readOptions=ctx=>({access:"private",token:ctx.token,useCache:false});
async function verifyRead(result,path,ctx,sha){
  if(!result||result.statusCode!==200||!result.stream)fail(503,"No se pudo recuperar el PDF original");
  const chunks=[];let size=0;
  try{
    privateUrl(result.blob,path,ctx);
    for await(const chunk of result.stream){
      size+=chunk.byteLength;
      if(size>MAX)fail(409,"El PDF original supera el límite");
      chunks.push(Buffer.from(chunk));
    }
  }finally{if(!result.stream.locked&&typeof result.stream.cancel==="function")await result.stream.cancel().catch(()=>{});}
  const bytes=Buffer.concat(chunks,size);
  if(bytes.length<5||bytes.subarray(0,5).toString()!=="%PDF-"||hash(bytes)!==sha)fail(409,"El PDF original no coincide con su huella");
  return bytes;
}
function transient(e){
  return [408,429,500,502,503,504].includes(e?.statusCode??e?.status??e?.response?.status)||["TimeoutError","AbortError","BlobServiceNotAvailable","BlobServiceRateLimited"].includes(e?.name)||["ECONNRESET","ETIMEDOUT","EAI_AGAIN","UND_ERR_CONNECT_TIMEOUT","UND_ERR_SOCKET","UND_ERR_HEADERS_TIMEOUT"].includes(e?.cause?.code??e?.code);
}
async function retryRead(read,retryMissing,pause){
  for(let i=0;i<4;i++){
    try{const r=await read();if(r||!retryMissing||i===3)return r;}
    catch(e){if(!transient(e)||i===3)throw e;}
    await pause(500*2**i);
  }
}
// Existing real objects are verified and reused, never overwritten. Only reads
// can retry. If PUT has an ambiguous result, the next request must look it up.
async function ensureRealOriginal(ctx,sha,bytes,store=putBlob,load=getBlob,pause=ms=>new Promise(r=>setTimeout(r,ms))){
  if(ctx.mode!=="real"||!tokenMatches(ctx.token,ctx.storeId||"")||!Buffer.isBuffer(bytes)||bytes.length>MAX||bytes.length<5||bytes.subarray(0,5).toString()!=="%PDF-"||hash(bytes)!==sha)fail(409,"Referencia de archivo no válida");
  const path=pathFor(ctx,sha),read=()=>load(path,readOptions(ctx));
  let result=await retryRead(read,false,pause);
  if(!result){
    const uploaded=await store(path,bytes,{access:"private",token:ctx.token,addRandomSuffix:false,allowOverwrite:false,contentType:"application/pdf"});
    privateUrl(uploaded,path,ctx);
    result=await retryRead(read,true,pause);
  }
  const recovered=await verifyRead(result,path,ctx,sha);
  if(!recovered.equals(bytes))fail(409,"El PDF original no coincide con su huella");
  return path;
}
module.exports={scope,pathFor,privateUrl,getBlob,putBlob,readOptions,verifyRead,ensureRealOriginal};
