"use strict";
const {database}=require("../lib/db.cjs");
const A=require("../lib/auth.cjs");
const Push=require("../lib/push.cjs");
const {Problem,fail}=require("../lib/domain.cjs");
module.exports=async(req,res)=>{
  res.setHeader("Cache-Control","private, no-store");res.setHeader("Content-Type","application/json; charset=utf-8");
  const send=(status,value)=>{res.statusCode=status;res.end(JSON.stringify(value));};
  try{
    if(!["GET","POST"].includes(req.method))fail(405,"Método no permitido");
    const route=new URL(req.url,"http://internal").searchParams.get("route");
    if(route==="daily"){
      if(req.method!=="GET"||!Push.cronAuthorized(req))fail(401,"No autorizado");
      const {db}=await database();await Push.daily(db);return send(200,{sent:await Push.drain(db,6)});
    }
    if(req.method==="POST")A.checkOrigin(req);
    A.requireCookie(req);
    const {db}=await database();
    if(req.method==="GET")return send(200,await Push.settings(db,req));
    if(route==="retry")return send(200,await Push.retryOwn(db,req));
    if(route==="testReminder")return send(200,await Push.testReminder(db,req));
    let body=req.body;
    if(typeof body==="string"){if(Buffer.byteLength(body)>8192)fail(413,"Petición demasiado grande");try{body=JSON.parse(body);}catch{fail(400,"JSON inválido");}}
    if(!body||typeof body!=="object"||Array.isArray(body)||Buffer.byteLength(JSON.stringify(body))>8192)fail(400,"Preferencias inválidas");
    return send(200,await Push.save(db,req,body));
  }catch(e){if(e instanceof Problem)return send(e.status,{error:e.message});console.error("Push API error",e.name,e.code??"");return send(503,{error:"No se pudieron guardar las notificaciones"});}
};
