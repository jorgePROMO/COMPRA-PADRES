"use strict";
const {randomBytes,randomUUID,createHash,createCipheriv,createDecipheriv,timingSafeEqual}=require("node:crypto");
const {Binary,Int32}=require("mongodb");
const P=require("./push-policy.cjs");
const {device,activeFilter,sessionFilter}=require("./auth.cjs");
const {fail}=require("./domain.cjs");
const {previewPushAllowed,resolveRuntime}=require("./runtime-context.cjs");
const col=(db,n)=>db.collection(n);
function enabled(){return previewPushAllowed()&&process.env.PUSH_TEST_ENABLED==="true"&&!!process.env.VAPID_PUBLIC_KEY&&!!process.env.VAPID_PRIVATE_KEY&&!!process.env.VAPID_SUBJECT&&!!process.env.PUSH_ENCRYPTION_KEY;}
function key(){
  const raw=process.env.PUSH_ENCRYPTION_KEY||"";
  if(!/^[A-Za-z0-9_-]{43}$/.test(raw))fail(503,"Configuración de notificaciones incompleta");
  const k=Buffer.from(raw,"base64url");if(k.length!==32)fail(503,"Configuración de notificaciones incompleta");return k;
}
function clean(s){
  if(!s||!P.endpointAllowed(s.endpoint)||typeof s.keys?.p256dh!=="string"||typeof s.keys?.auth!=="string")fail(400,"Suscripción no admitida");
  const p=s.keys.p256dh,a=s.keys.auth,u=new URL(s.endpoint);
  if(u.protocol!=="https:"||u.port||u.username||u.password||u.hash||!P.endpointAllowed(u.href))fail(400,"Suscripción inválida");
  if(!/^[A-Za-z0-9_-]{87}$/.test(p)||!/^[A-Za-z0-9_-]{22}$/.test(a)||Buffer.from(p,"base64url").length!==65||Buffer.from(p,"base64url")[0]!==4||Buffer.from(a,"base64url").length!==16)fail(400,"Claves de suscripción inválidas");
  return {endpoint:u.href,keys:{p256dh:p,auth:a}};
}
function seal(s,id){
  const iv=randomBytes(12),cipher=createCipheriv("aes-256-gcm",key(),iv);
  cipher.setAAD(Buffer.from(id));
  const body=Buffer.concat([cipher.update(JSON.stringify(s),"utf8"),cipher.final()]);
  return new Binary(Buffer.concat([iv,cipher.getAuthTag(),body]));
}
function unseal(binary,id){
  const b=Buffer.from(binary.value());
  const cipher=createDecipheriv("aes-256-gcm",key(),b.subarray(0,12));
  cipher.setAAD(Buffer.from(id));cipher.setAuthTag(b.subarray(12,28));
  return clean(JSON.parse(Buffer.concat([cipher.update(b.subarray(28)),cipher.final()]).toString("utf8")));
}
async function settings(db,req){
  const actor=await device(db,req);
  const d=await col(db,"dispositivos").findOne({dispositivo_id:actor.dispositivo_id,...activeFilter()},{projection:{preferencias_push:1,suscripcion_cifrada:1}});
  if(!d)fail(401,"Acceso revocado");
  return {preferences:d.preferencias_push,subscribed:!!d.suscripcion_cifrada,enabled:enabled(),reminderTest:reminderTestEnabled(),roleAudit:require("./role-audit.cjs").enabled(db.databaseName),publicKey:enabled()?process.env.VAPID_PUBLIC_KEY:null};
}
async function save(db,req,body){
  const actor=await device(db,req),p=P.prefs(body.preferences);
  const update={$set:{preferencias_push:p},$inc:{version:new Int32(1)}};
  if(body.subscription!==undefined){
    if(body.subscription===null)update.$unset={suscripcion_cifrada:""};
    else{
      if(!enabled())fail(503,"Notificaciones aún no configuradas");
      update.$set.suscripcion_cifrada=seal(clean(body.subscription),actor.dispositivo_id);
    }
  }
  if(p.general&&!enabled())fail(503,"Notificaciones aún no configuradas");
  const result=await col(db,"dispositivos").updateOne({dispositivo_id:actor.dispositivo_id,...sessionFilter(req)},update);
  if(!result.matchedCount)fail(401,"Acceso revocado");
  return settings(db,req);
}
async function enqueue(db,type,eventId,session,exclude=null){
  if(!enabled())return;
  const devices=await col(db,"dispositivos").find({...activeFilter(),"preferencias_push.general":true,["preferencias_push."+P.types[type]]:true,suscripcion_cifrada:{$exists:true}},{session,projection:{dispositivo_id:1}}).toArray();
  for(const d of devices){
    if(d.dispositivo_id===exclude)continue;
    const queue=col(db,"entregas_push"),filter={evento_id:eventId,dispositivo_id:d.dispositivo_id};
    try{await queue.updateOne(filter,{$setOnInsert:{tipo:type,estado:"PENDIENTE",intentos:new Int32(0),creado_en:new Date(),proximo_intento_en:new Date()}},{session,upsert:true});}
    catch(e){
      // A concurrent non-transactional daily upsert can lose the unique-index race.
      // Never swallow a transaction abort or an unrelated duplicate constraint.
      if(session||Number(e.code)!==11000||!await queue.findOne(filter,{projection:{_id:1}}))throw e;
    }
  }
}
function reminderFilter(now=new Date(),minimumAge=86400000){
  return {estado:"CERRADA",ticket_id:null,fecha_cierre:{$lte:new Date(now.getTime()-minimumAge)}};
}
async function pendingReceipt(db,minimumAge=86400000){return !!await col(db,"compras").findOne(reminderFilter(new Date(),minimumAge));}
function reminderTestEnabled(){return enabled()&&process.env.VERCEL_ENV==="preview"&&/^compra_padres_g2_[0-9a-f]{20}$/.test(process.env.MONGODB_DB||"");}
async function testReminder(db,req){
  if(!reminderTestEnabled())fail(404,"Prueba no disponible");
  const actor=await device(db,req);
  const d=await col(db,"dispositivos").findOne({dispositivo_id:actor.dispositivo_id,...activeFilter()});
  if(!P.permitted(d,"TICKET_PENDIENTE"))fail(409,"Activa las notificaciones de ticket pendiente");
  if(!await pendingReceipt(db,0))fail(409,"No hay compras cerradas sin ticket");
  const eventId="reminder_test_"+P.madridDay(new Date());
  const queue=col(db,"entregas_push");
  const filter={evento_id:eventId,dispositivo_id:actor.dispositivo_id};
  try{await queue.updateOne(filter,{$setOnInsert:{tipo:"TICKET_PENDIENTE",estado:"PENDIENTE",intentos:new Int32(0),creado_en:new Date(),proximo_intento_en:new Date()}},{upsert:true});}
  catch(e){if(Number(e.code)!==11000)throw e;}
  const reports=[];
  const sent=await drain(db,1,{deviceId:actor.dispositivo_id,eventId,reports});
  const row=await queue.findOne(filter,{projection:{estado:1,intentos:1}});
  return {sent,reports,status:row?.estado??null};
}
async function daily(db){if(enabled()&&await pendingReceipt(db))await enqueue(db,"TICKET_PENDIENTE","reminder_"+P.madridDay(new Date()));}
async function relevant(db,row){
  if(row.tipo==="TICKET_PENDIENTE"){
    const day=P.madridDay(new Date());
    if(row.evento_id==="reminder_test_"+day)return reminderTestEnabled()&&await pendingReceipt(db,0);
    return row.evento_id==="reminder_"+day&&await pendingReceipt(db);
  }
  if(row.tipo==="COMPRA_FINALIZADA")return true;
  return !!await col(db,"avisos").findOne({ticket_id:row.evento_id.slice(row.tipo==="CAMBIO_PRECIO"?6:4),tipo:row.tipo,estado:"PENDIENTE"});
}
// Apple can reject otherwise valid topic strings whose length is not divisible by four.
function topicFor(type){
  if(!Object.hasOwn(P.types,type))fail(400,"Tipo de aviso inválido");
  return createHash("sha256").update("mi-compra:"+type).digest().subarray(0,24).toString("base64url");
}
function deliveryOptions(type){
  return {TTL:3600,timeout:4000,urgency:"normal",topic:topicFor(type),vapidDetails:{subject:process.env.VAPID_SUBJECT,publicKey:process.env.VAPID_PUBLIC_KEY,privateKey:process.env.VAPID_PRIVATE_KEY}};
}
// Never log the endpoint, subscription, JWT, raw response body or exception message.
function diagnostic(error,stage){
  const n=Number(error?.statusCode);
  const status=Number.isInteger(n)&&n>=100&&n<=599?n:null;
  let reason=null;
  try{
    const code=JSON.parse(String(error?.body??"")).reason;
    if(["BadJwtToken","BadAuthorizationHeader","BadVapidPublicKey","VapidPkHashMismatch","BadTtl","BadTopic","BadWebPushTopic","BadUrgency","BadWebPushRequest","BadEncryption","BadDeviceToken","Unregistered","ExpiredToken","Forbidden","PayloadTooLarge","TooManyRequests","InternalServerError","ServiceUnavailable","Shutdown"].includes(code))reason=code;
  }catch{}
  const code=["ETIMEDOUT","ECONNRESET","ECONNREFUSED","ENOTFOUND","EAI_AGAIN","ERR_OSSL_BAD_DECRYPT","ERR_CRYPTO_INVALID_AUTH_TAG"].includes(error?.code)?error.code:null;
  return {stage,status,reason,code};
}
async function retryOwn(db,req){
  if(!enabled())fail(503,"Notificaciones aún no configuradas");
  const actor=await device(db,req);
  if(!actor.preferencias_push?.general||!Object.values(P.types).some(k=>actor.preferencias_push[k]))fail(409,"Activa al menos una categoría de notificación");
  const reports=[];
  const sent=await drain(db,1,{deviceId:actor.dispositivo_id,reports});
  return {sent,reports};
}
async function drain(db,limit=4,options={}){
  if(!enabled())return 0;
  const webPush=require("web-push");let count=0;const queue=col(db,"entregas_push");
  for(let i=0;i<limit;i++){
    const now=new Date(),lease=randomUUID();
    const row=await queue.findOneAndUpdate({...(options.deviceId?{dispositivo_id:options.deviceId}:{}),...(options.eventId?{evento_id:options.eventId}:{}),$or:[{estado:{$in:["PENDIENTE","REINTENTAR"]},proximo_intento_en:{$lte:now}},{estado:"PROCESANDO",lease_hasta:{$lte:now}}]},{$set:{estado:"PROCESANDO",lease_id:lease,lease_hasta:new Date(now.getTime()+60000)},$inc:{intentos:new Int32(1)}},{sort:{creado_en:1},returnDocument:"after"});
    if(!row)break;
    const finish=async(estado,extra={})=>queue.updateOne({_id:row._id,lease_id:lease},{$set:{estado,...extra},$unset:{lease_id:"",lease_hasta:""}});
    let stage="eligibility";
    try{
      const d=await col(db,"dispositivos").findOne({dispositivo_id:row.dispositivo_id,...activeFilter()});
      if(!P.permitted(d,row.tipo)||!await relevant(db,row)){await finish("CANCELADO");continue;}
      if(Number(row.intentos)>3||Date.now()-row.creado_en.getTime()>2*86400000){await finish("FALLIDO");continue;}
      stage="decrypt";const sub=unseal(d.suscripcion_cifrada,d.dispositivo_id);
      stage="provider";
      await webPush.sendNotification(sub,JSON.stringify(P.payload(row.tipo)),deliveryOptions(row.tipo));
      stage="record";await finish("ENVIADO",{enviado_en:new Date()});count++;
    }catch(e){
      const report=diagnostic(e,stage);console.warn("Push delivery failed",JSON.stringify(report));options.reports?.push(report);
      if([404,410].includes(Number(e.statusCode))||Number(row.intentos)>=3)await finish("FALLIDO");
      else await finish("REINTENTAR",{proximo_intento_en:new Date(Date.now()+300000*Number(row.intentos))});
    }
  }
  return count;
}
async function bestEffort(db){try{await drain(db,2);}catch(e){console.error("Push dispatch failed",e.name);}}
function cronAuthorized(req){
  // Retain the manually authenticated preview check validated in G2.
  // No Vercel cron is scheduled, and the real daily route stays locked.
  try{if(resolveRuntime().mode!=="test"||!enabled())return false;}catch{return false;}
  const secret=process.env.CRON_SECRET;
  if(!secret||secret.length<32)return false;
  const a=Buffer.from(req.headers.authorization||""),b=Buffer.from("Bearer "+secret);
  return a.length===b.length&&timingSafeEqual(a,b);
}
module.exports={settings,save,enqueue,daily,drain,bestEffort,cronAuthorized,enabled,retryOwn,diagnostic,topicFor,deliveryOptions,testReminder,reminderFilter,reminderTestEnabled};
