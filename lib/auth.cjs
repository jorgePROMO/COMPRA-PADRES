"use strict";
const {randomBytes,createHash}=require("node:crypto");
const {Int32}=require("mongodb");
const {fail}=require("./domain.cjs");
const COOKIE="__Host-cp_session";
const token=()=>randomBytes(32).toString("base64url");
const hash=v=>createHash("sha256").update(v,"utf8").digest("hex");
const isToken=v=>typeof v==="string"&&/^[A-Za-z0-9_-]{43}$/.test(v);
function readCookie(req){
  const found=(req.headers.cookie||"").split(";").map(v=>v.trim()).filter(v=>v.startsWith(COOKIE+"="));
  const value=found.length===1?found[0].slice(COOKIE.length+1):null;
  return isToken(value)?value:null;
}
async function device(db,req,session){
  const value=readCookie(req);
  if(!value)fail(401,"Autoriza este teléfono");
  const d=await db.collection("dispositivos").findOne({estado:"ACTIVO",sesion_hash:hash(value)},{session,projection:{dispositivo_id:1,preferencias_push:1,_id:0}});
  if(!d)fail(401,"Acceso no autorizado");
  return d;
}
function checkOrigin(req){
  const origin=process.env.APP_ORIGIN;
  if(!origin||!origin.startsWith("https://")||req.headers.origin!==origin)fail(403,"Origen no autorizado");
}
async function enroll(db,code){
  if(!isToken(code))fail(401,"Código incorrecto o caducado");
  const value=token();
  const d=await db.collection("dispositivos").findOneAndUpdate({estado:"PENDIENTE",alta_hash:hash(code),alta_expira_en:{$gt:new Date()}},
    {$set:{estado:"ACTIVO",sesion_hash:hash(value)},$unset:{alta_hash:"",alta_expira_en:""},$inc:{version:new Int32(1)}},{returnDocument:"after",projection:{_id:0,dispositivo_id:1}});
  if(!d)fail(401,"Código incorrecto o caducado");
  return COOKIE+"="+value+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=31536000";
}
module.exports={hash,token,device,checkOrigin,enroll};
