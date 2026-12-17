"use strict";
const {randomBytes,randomUUID,createHash,createCipheriv,createDecipheriv,timingSafeEqual}=require("node:crypto");
const {Binary,Int32}=require("mongodb");
const P=require("./push-policy.cjs");
const {device,activeFilter,sessionFilter}=require("./auth.cjs");
const {fail}=require("./domain.cjs");
const {resolvePushContext,resolveCronSecret}=require("./push-context.cjs");
const col=(db,n)=>db.collection(n);
function contextForDatabase(db){
  return typeof db?.databaseName==="string"?resolvePushContext(process.env,db.databaseName):null;
}
function requireContext(db){
  const context=contextForDatabase(db);
  if(!context)fail(503,"Entorno de notificaciones no autorizado");
  return context;
}
function enabled(db){return (db===undefined?resolvePushContext(process.env):contextForDatabase(db))?.enabled===true;}
function dailyAllowed(context){return context?.enabled===true&&(context.mode==="test"||(context.mode==="real"&&context.reminderEnabled===true));}
function previewReminder(context){return context?.mode==="test"&&context.enabled===true;}
function key(context){return Buffer.from(context.encryptionKey,"base64url");}
function clean(s){
  if(!s||!P.endpointAllowed(s.endpoint)||typeof s.keys?.p256dh!=="string"||typeof s.keys?.auth!=="string")fail(400,"Suscripción no admitida");
  const p=s.keys.p256dh,a=s.keys.auth,u=new URL(s.endpoint);
  if(u.protocol!=="https:"||u.port||u.username||u.password||u.hash||!P.endpointAllowed(u.href))fail(400,"Suscripción inválida");
  if(!/^[A-Za-z0-9_-]{87}$/.test(p)||!/^[A-Za-z0-9_-]{22}$/.test(a)||Buffer.from(p,"base64url").length!==65||Buffer.from(p,"base64url")[0]!==4||Buffer.from(a,"base64url").length!==16)fail(400,"Claves de suscripción inválidas");
  return {endpoint:u.href,keys:{p256dh:p,auth:a}};
}
function seal(s,id,context){
  const iv=randomBytes(12),cipher=createCipheriv("aes-256-gcm",key(context),iv);
  cipher.setAAD(Buffer.from(id));
  const body=Buffer.concat([cipher.update(JSON.stringify(s),"utf8"),cipher.final()]);
  return new Binary(Buffer.concat([iv,cipher.getAuthTag(),body]));
}
function unseal(binary,id,context){
  const b=Buffer.from(binary.value());
  const cipher=createDecipheriv("aes-256-gcm",key(context),b.subarray(0,12));
  cipher.setAAD(Buffer.from(id));cipher.setAuthTag(b.subarray(12,28));
  return clean(JSON.parse(Buffer.concat([cipher.update(b.subarray(28)),cipher.final()]).toString("utf8")));
}
async function settings(db,req){
  const context=requireContext(db);
  const actor=await device(db,req);
  const d=await col(db,"dispositivos").findOne({dispositivo_id:actor.dispositivo_id,...activeFilter()},{projection:{preferencias_push:1,suscripcion_cifrada:1}});
  if(!d)fail(401,"Acceso revocado");
  return {preferences:d.preferencias_push,subscribed:!!d.suscripcion_cifrada,enabled:context.enabled,reminderTest:previewReminder(context),roleAudit:require("./role-audit.cjs").enabled(db.databaseName),publicKey:context.enabled?context.vapidDetails.publicKey:null};
}
async function save(db,req,body){
  const context=requireContext(db);
  const actor=await device(db,req),p=P.prefs(body.preferences);
  const update={$set:{preferencias_push:p},$inc:{version:new Int32(1)}};
  if(body.subscription!==undefined){
    if(body.subscription===null)update.$unset={suscripcion_cifrada:""};
    else{
      if(!context.enabled)fail(503,"Notificaciones aún no configuradas");
      update.$set.suscripcion_cifrada=seal(clean(body.subscription),actor.dispositivo_id,context);
    }
  }
  if(p.general&&!context.enabled)fail(503,"Notificaciones aún no configuradas");
  const result=await col(db,"dispositivos").updateOne({dispositivo_id:actor.dispositivo_id,...sessionFilter(req)},update);
  if(!result.matchedCount)fail(401,"Acceso revocado");
  return settings(db,req);
}
async function enqueue(db,type,eventId,session,exclude=null){
  const context=contextForDatabase(db);
  if(!context?.enabled||(type==="TICKET_PENDIENTE"&&!dailyAllowed(context)))return;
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
function reminderFilter(now=new Date(),manual=false){
  if(manual===true)return {estado:"CERRADA",ticket_id:null,fecha_cierre:{$lte:now}};
  const {start,end}=P.madridPreviousDayWindow(now);
  return {estado:"CERRADA",ticket_id:null,fecha_cierre:{$gte:start,$lt:end}};
}
async function pendingReceipt(db,now=new Date(),manual=false){return !!await col(db,"compras").findOne(reminderFilter(now,manual),{projection:{_id:1}});}
function reminderTestEnabled(db){return previewReminder(db===undefined?resolvePushContext(process.env):contextForDatabase(db));}
async function testReminder(db,req){
  if(!previewReminder(contextForDatabase(db)))fail(404,"Prueba no disponible");
  const actor=await device(db,req);
  const d=await col(db,"dispositivos").findOne({dispositivo_id:actor.dispositivo_id,...activeFilter()});
  if(!P.permitted(d,"TICKET_PENDIENTE"))fail(409,"Activa las notificaciones de ticket pendiente");
  if(!await pendingReceipt(db,new Date(),true))fail(409,"No hay compras cerradas sin ticket");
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
// One date snapshot selects both the previous calendar day window and the Madrid day key.
async function daily(db,now=new Date()){
  if(!dailyAllowed(contextForDatabase(db))||!await pendingReceipt(db,now))return null;
  const eventId="reminder_"+P.madridDay(now);
  await enqueue(db,"TICKET_PENDIENTE",eventId);
  return eventId;
}
// A scheduled/manual daily invocation must not drain unrelated pending events.
async function runDailyReminder(db){
  const eventId=await daily(db);
  return eventId?drain(db,6,{eventId,type:"TICKET_PENDIENTE"}):0;
}
async function relevant(db,row){
  if(row.tipo==="TICKET_PENDIENTE"){
    const now=new Date(),day=P.madridDay(now);
    const context=contextForDatabase(db);
    if(row.evento_id==="reminder_test_"+day)return previewReminder(context)&&await pendingReceipt(db,now,true);
    return dailyAllowed(context)&&row.evento_id==="reminder_"+day&&await pendingReceipt(db,now);
  }
  if(row.tipo==="COMPRA_FINALIZADA")return true;
  return !!await col(db,"avisos").findOne({ticket_id:row.evento_id.slice(row.tipo==="CAMBIO_PRECIO"?6:4),tipo:row.tipo,estado:"PENDIENTE"});
}
// Apple can reject otherwise valid topic strings whose length is not divisible by four.
function topicFor(type){
  if(!Object.hasOwn(P.types,type))fail(400,"Tipo de aviso inválido");
  return createHash("sha256").update("mi-compra:"+type).digest().subarray(0,24).toString("base64url");
}
function deliveryOptions(type,context){
  return {TTL:3600,timeout:4000,urgency:"normal",topic:topicFor(type),vapidDetails:context?.vapidDetails};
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
  if(!contextForDatabase(db)?.enabled)fail(503,"Notificaciones aún no configuradas");
  const actor=await device(db,req);
  if(!actor.preferencias_push?.general||!Object.values(P.types).some(k=>actor.preferencias_push[k]))fail(409,"Activa al menos una categoría de notificación");
  const reports=[];
  const sent=await drain(db,1,{deviceId:actor.dispositivo_id,reports});
  return {sent,reports};
}
async function drain(db,limit=4,options={}){
  const context=contextForDatabase(db);
  if(!context?.enabled)return 0;
  // Do not take a real reminder off the queue via an unrelated mutation/retry
  // while the scheduler gate is closed; leave it untouched.
  if(options.type==="TICKET_PENDIENTE"&&!dailyAllowed(context))return 0;
  const typeScope=options.type?{tipo:options.type}:context.mode==="real"&&!dailyAllowed(context)?{tipo:{$ne:"TICKET_PENDIENTE"}}:{};
  const webPush=require("web-push");let count=0;const queue=col(db,"entregas_push");
  for(let i=0;i<limit;i++){
    const now=new Date(),lease=randomUUID();
    const row=await queue.findOneAndUpdate({...(options.deviceId?{dispositivo_id:options.deviceId}:{}),...(options.eventId?{evento_id:options.eventId}:{}),...typeScope,$or:[{estado:{$in:["PENDIENTE","REINTENTAR"]},proximo_intento_en:{$lte:now}},{estado:"PROCESANDO",lease_hasta:{$lte:now}}]},{$set:{estado:"PROCESANDO",lease_id:lease,lease_hasta:new Date(now.getTime()+60000)},$inc:{intentos:new Int32(1)}},{sort:{creado_en:1},returnDocument:"after"});
    if(!row)break;
    const finish=async(estado,extra={})=>queue.updateOne({_id:row._id,lease_id:lease},{$set:{estado,...extra},$unset:{lease_id:"",lease_hasta:""}});
    let stage="eligibility";
    try{
      const d=await col(db,"dispositivos").findOne({dispositivo_id:row.dispositivo_id,...activeFilter()});
      if(!P.permitted(d,row.tipo)||!await relevant(db,row)){await finish("CANCELADO");continue;}
      if(Number(row.intentos)>3||Date.now()-row.creado_en.getTime()>2*86400000){await finish("FALLIDO");continue;}
      stage="decrypt";const sub=unseal(d.suscripcion_cifrada,d.dispositivo_id,context);
      stage="provider";
      await webPush.sendNotification(sub,JSON.stringify(P.payload(row.tipo)),deliveryOptions(row.tipo,context));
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
  const secret=resolveCronSecret(process.env),authorization=req?.headers?.authorization;
  if(!secret||typeof authorization!=="string")return false;
  const a=Buffer.from(authorization),b=Buffer.from("Bearer "+secret);
  return a.length===b.length&&timingSafeEqual(a,b);
}
module.exports={settings,save,enqueue,daily,runDailyReminder,drain,bestEffort,cronAuthorized,enabled,retryOwn,diagnostic,topicFor,deliveryOptions,testReminder,reminderFilter,reminderTestEnabled};
