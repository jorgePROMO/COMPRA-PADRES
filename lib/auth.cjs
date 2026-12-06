"use strict";
const {randomBytes,createHash}=require("node:crypto");
const {Int32}=require("mongodb");
const {fail}=require("./domain.cjs");
const COOKIE="__Host-cp_session";
const SESSION_SECONDS=365*24*60*60;
const token=()=>randomBytes(32).toString("base64url");
const hash=v=>createHash("sha256").update(v,"utf8").digest("hex");
const isToken=v=>typeof v==="string"&&/^[A-Za-z0-9_-]{43}$/.test(v);
function readCookie(req){
  const found=(typeof req.headers.cookie==="string"?req.headers.cookie:"").split(";").map(v=>v.trim()).filter(v=>v.startsWith(COOKIE+"="));
  const value=found.length===1?found[0].slice(COOKIE.length+1):null;
  return isToken(value)?value:null;
}
// Absolute lifetime measured from provisioning, not last activity. No new schema
// fields or runtime privileges. A fresh enrollment is required to rotate credentials.
function activeFilter(now=new Date()){
  return {estado:"ACTIVO",creado_en:{$gt:new Date(now.getTime()-SESSION_SECONDS*1000),$lte:now}};
}
function requireCookie(req){
  const value=readCookie(req);
  if(!value)fail(401,"Autoriza este teléfono");
  return value;
}
function sessionFilter(req,now=new Date()){
  return {...activeFilter(now),sesion_hash:hash(requireCookie(req))};
}
const projection={dispositivo_id:1,preferencias_push:1,_id:0};
async function device(db,req,session){
  const d=await db.collection("dispositivos").findOne(sessionFilter(req),{session,projection});
  if(!d)fail(401,"Acceso no autorizado o caducado");
  return d;
}
// A transactional write on the same document as administrative revocation makes
// a stale snapshot conflict and retry, instead of authorizing a new mutation.
async function guardWrite(db,req,session){
  if(!session?.inTransaction())throw Error("Write authorization requires a transaction");
  const d=await db.collection("dispositivos").findOneAndUpdate(sessionFilter(req),{$inc:{version:new Int32(1)}},{session,returnDocument:"after",projection});
  if(!d)fail(401,"Acceso no autorizado o caducado");
  return d;
}
function checkOrigin(req){
  const origin=process.env.APP_ORIGIN;
  if(!origin||!origin.startsWith("https://")||req.headers.origin!==origin)fail(403,"Origen no autorizado");
}
async function enroll(db,code){
  if(!isToken(code))fail(401,"Código incorrecto o caducado");
  const value=token();
  const now=new Date();
  const d=await db.collection("dispositivos").findOneAndUpdate({estado:"PENDIENTE",alta_hash:hash(code),alta_expira_en:{$gt:now},creado_en:activeFilter(now).creado_en},
    {$set:{estado:"ACTIVO",sesion_hash:hash(value)},$unset:{alta_hash:"",alta_expira_en:""},$inc:{version:new Int32(1)}},{returnDocument:"after",projection:{_id:0,dispositivo_id:1}});
  if(!d)fail(401,"Código incorrecto o caducado");
  return COOKIE+"="+value+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age="+SESSION_SECONDS;
}
module.exports={hash,token,device,guardWrite,activeFilter,sessionFilter,requireCookie,isToken,checkOrigin,enroll,SESSION_SECONDS};
