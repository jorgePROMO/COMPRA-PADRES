"use strict";
const {resolveRuntime}=require("./runtime-context.cjs");
const {resolveProductionActivation}=require("./production-configuration.cjs");
// Pure configuration selection. No database or provider calls, and no secret logging.
function resolvePushContext(env=process.env,databaseName=env.MONGODB_DB){
  let runtime;
  try{runtime=resolveRuntime(env);}catch{return null;}
  if(typeof databaseName!=="string"||runtime.name!==databaseName)return null;
  if(runtime.mode==="real"){
    const activation=resolveProductionActivation(env);
    if(activation?.active!==true||activation.namespace!==databaseName)return null;
    return Object.freeze({mode:"real",namespace:runtime.name,enabled:true,
      encryptionKey:activation.push.encryptionKey,vapidDetails:activation.push.vapidDetails,
      reminderEnabled:activation.reminder.active});
  }
  if(runtime.mode!=="test")return null;
  const disabled=Object.freeze({mode:"test",namespace:runtime.name,enabled:false});
  const raw=env.PUSH_ENCRYPTION_KEY;
  if(env.PUSH_TEST_ENABLED!=="true"||typeof raw!=="string"||!/^[A-Za-z0-9_-]{43}$/.test(raw)||Buffer.from(raw,"base64url").length!==32)return disabled;
  if([env.VAPID_SUBJECT,env.VAPID_PUBLIC_KEY,env.VAPID_PRIVATE_KEY].some(v=>typeof v!=="string"||!v.trim()))return disabled;
  return Object.freeze({mode:"test",namespace:runtime.name,enabled:true,encryptionKey:raw,vapidDetails:Object.freeze({subject:env.VAPID_SUBJECT,publicKey:env.VAPID_PUBLIC_KEY,privateKey:env.VAPID_PRIVATE_KEY})});
}
// Real scheduling must use the dedicated secret; never fall back to Preview.
function resolveCronSecret(env=process.env){
  const context=resolvePushContext(env);
  if(!context?.enabled)return null;
  if(context.mode==="test"){
    const secret=env.CRON_SECRET;
    return typeof secret==="string"&&secret.length>=32?secret:null;
  }
  if(context.mode!=="real"||!context.reminderEnabled)return null;
  const activation=resolveProductionActivation(env);
  return activation?.reminder.active===true?activation.reminder.secret:null;
}
module.exports={resolvePushContext,resolveCronSecret};
