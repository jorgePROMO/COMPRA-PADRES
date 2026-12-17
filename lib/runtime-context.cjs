"use strict";
const {URL}=require("node:url");
const {fail}=require("./domain.cjs");
const G2=/^compra_padres_g2_[0-9a-f]{20}$/;
const REAL="compra_padres";
const TEST_ORIGIN="https://pruebas.micompra.casa";
const REAL_ORIGIN="https://micompra.casa";
const TEST_USER="compra_padres_vercel_test",TEST_ROLE="compra_padres_minimo_test";
const REAL_USER="compra_padres_vercel_real",REAL_ROLE="compra_padres_minimo_real";
const isG2=name=>typeof name==="string"&&G2.test(name);
const configured=value=>typeof value==="string"&&value.length>0;
const realFlag="PREPARED_REAL_RUNTIME";
const hasRealSettings=env=>Object.keys(env).some(k=>k.startsWith("CP_REAL_")&&configured(env[k]));
const hasTestFlags=env=>["TICKET_TEST_UPLOADS","PUSH_TEST_ENABLED"].some(k=>configured(env[k]));
// Vercel's native HTTP cron uses CRON_SECRET. In production it is only
// an exact alias of the independently generated dedicated real secret.
const hasLegacyPushSettings=env=>["VAPID_PUBLIC_KEY","VAPID_PRIVATE_KEY","VAPID_SUBJECT","PUSH_ENCRYPTION_KEY"].some(k=>configured(env[k]));
function realCronAliasMatches(env){
  const secret=env.CP_REAL_CRON_SECRET;
  return typeof secret==="string"&&/^[A-Za-z0-9_-]{43}$/.test(secret)&&
    Buffer.from(secret,"base64url").toString("base64url")===secret&&env.CRON_SECRET===secret;
}
function denied(){fail(503,"Entorno no configurado o no autorizado");}
function uriMatches(uri,user){
  if(typeof uri!=="string"||!uri.startsWith("mongodb+srv://"))return false;
  try{
    const u=new URL(uri);
    if(u.protocol!=="mongodb+srv:"||!u.hostname.endsWith(".mongodb.net")||u.port||u.hash||!u.password||decodeURIComponent(u.username)!==user||!["","/","/admin"].includes(u.pathname))return false;
    const seen=new Set();
    for(const [key,value] of u.searchParams){
      const k=key.toLowerCase();
      if(seen.has(k))return false;seen.add(k);
      if(!["authsource","retrywrites","w","appname","tls","ssl","readpreference"].includes(k))return false;
      if(k==="authsource"&&value!=="admin")return false;
      if(["tls","ssl"].includes(k)&&value!=="true")return false;
      if(k==="readpreference"&&value!=="primary")return false;
      if(k==="w"&&value!=="majority")return false;
      if(k==="retrywrites"&&!["true","false"].includes(value))return false;
    }
    return true;
  }catch{return false;}
}
// Pure policy; production remains independently locked in the DB adapter.
function resolveRuntime(env=process.env){
  const name=env.MONGODB_DB;
  if(env.VERCEL_ENV==="preview"&&isG2(name)&&env.APP_ORIGIN===TEST_ORIGIN&&!hasRealSettings(env)&&uriMatches(env.MONGODB_URI,TEST_USER)){
    return Object.freeze({mode:"test",name,uri:env.MONGODB_URI});
  }
  if(env.VERCEL_ENV==="production"&&name===REAL&&env.APP_ORIGIN===REAL_ORIGIN&&env.CP_REAL_RUNTIME===realFlag&&!hasTestFlags(env)&&!hasLegacyPushSettings(env)&&(env.CRON_SECRET===undefined||realCronAliasMatches(env))&&!configured(env.MONGODB_URI)&&!configured(env.BLOB_READ_WRITE_TOKEN)&&uriMatches(env.CP_REAL_MONGODB_URI,REAL_USER)){
    return Object.freeze({mode:"real",name,uri:env.CP_REAL_MONGODB_URI});
  }
  denied();
}
// Identity expectations are derived from the resolved context, never requests.
function minimumRoleIdentity(ctx){
  if(ctx?.mode==="test"&&isG2(ctx.name))return Object.freeze({namespace:ctx.name,user:TEST_USER,role:TEST_ROLE});
  if(ctx?.mode==="real"&&ctx.name===REAL)return Object.freeze({namespace:REAL,user:REAL_USER,role:REAL_ROLE});
  denied();
}
function previewPushAllowed(env=process.env){
  return env.VERCEL_ENV==="preview"&&isG2(env.MONGODB_DB)&&!hasRealSettings(env);
}
module.exports={resolveRuntime,minimumRoleIdentity,isG2,previewPushAllowed,realCronAliasMatches,REAL,TEST_ORIGIN,REAL_ORIGIN};
