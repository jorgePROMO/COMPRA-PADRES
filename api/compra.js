"use strict";
const {database}=require("../lib/db.cjs");
const A=require("../lib/auth.cjs");
const S=require("../lib/shopping.cjs");
const Catalog=require("../lib/catalog.cjs");
const Push=require("../lib/push.cjs");
const RoleAudit=require("../lib/role-audit.cjs");
const {Problem,fail}=require("../lib/domain.cjs");
async function body(req){
  if(!String(req.headers["content-type"]||"").startsWith("application/json"))fail(415,"Formato no válido");
  if(Number(req.headers["content-length"]||0)>4096)fail(413,"Petición demasiado grande");
  let v=req.body;
  if(v===undefined){const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>4096)fail(413,"Petición demasiado grande");chunks.push(chunk);}v=Buffer.concat(chunks).toString();}
  if(typeof v==="string"){if(Buffer.byteLength(v)>4096)fail(413,"Petición demasiado grande");try{v=JSON.parse(v);}catch{fail(400,"Petición inválida");}}
  if(!v||typeof v!=="object"||Array.isArray(v)||Buffer.byteLength(JSON.stringify(v))>4096)fail(400,"Petición inválida");
  return v;
}
module.exports=async(req,res)=>{
  res.setHeader("Cache-Control","private, no-store");res.setHeader("Content-Type","application/json; charset=utf-8");res.setHeader("X-Content-Type-Options","nosniff");
  const send=(status,value)=>{res.statusCode=status;res.end(JSON.stringify(value));};
  try{
    if(!["GET","POST"].includes(req.method))fail(405,"Método no permitido");
    if(req.method==="POST")A.checkOrigin(req);
    const url=new URL(req.url,"http://internal");
    const route=url.searchParams.get("route")||"state";
    // Deny missing/malformed credentials before acquiring any database connection.
    const enrollment=req.method==="POST"&&route==="enroll";
    if(!enrollment)A.requireCookie(req);
    const data=req.method==="POST"?await body(req):undefined;
    if(enrollment&&!A.isToken(data.token))fail(401,"Código incorrecto o caducado");
    const {client,db}=await database();
    if(req.method==="POST"){
      if(enrollment){res.setHeader("Set-Cookie",await A.enroll(db,data.token));return send(200,{ok:true});}
      if(route==="auditRole"){await A.device(db,req);const report=await RoleAudit.audit(db);await A.device(db,req);return send(200,report);}
      if(route!=="mutate")fail(404,"Ruta no encontrada");
      const result=await S.mutate(client,db,req,data);
      await Push.bestEffort(db);return send(200,result);
    }
    if(route==="state"){
      const session=client.startSession();
      try{return send(200,await session.withTransaction(async()=>{await A.device(db,req,session);return S.snapshot(db,session);},{readConcern:{level:"snapshot"}}));}
      finally{await session.endSession();}
    }
    await A.device(db,req);
    if(route==="search")return send(200,{products:await S.search(db,url.searchParams.get("q"))});
    if(route==="history")return send(200,{purchases:await S.history(db)});
    if(route==="historyDetail")return send(200,{items:await S.historyDetail(db,url.searchParams.get("id"))});
    if(route==="alerts")return send(200,{alerts:await Catalog.list(db)});
    if(route==="reviewAlert")return send(200,await Catalog.reviewDetail(db,url.searchParams.get("id")));
    if(route==="habitual")return send(200,{products:await Catalog.habitual(db)});
    fail(404,"Ruta no encontrada");
  }catch(e){if(e instanceof Problem)return send(e.status,{error:e.message});if(Number(e.code)===11000)return send(409,{error:"Operación concurrente. Reintenta la misma operación."});console.error("API error",e.name,e.code??"");return send(503,{error:"No se ha podido confirmar la operación. Reintenta cuando haya conexión."});}
};
