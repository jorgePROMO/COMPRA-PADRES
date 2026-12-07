"use strict";
const {URL}=require("node:url");
const {fail}=require("./domain.cjs");
const G2=/^compra_padres_g2_[0-9a-f]{20}$/;
const REAL="compra_padres";
const TEST_ORIGIN="https://pruebas.micompra.casa";
const REAL_ORIGIN="https://micompra.casa";
const isG2=name=>typeof name==="string"&&G2.test(name);
const configured=value=>typeof value==="string"&&value.length>0;
const realFlag="PREPARED_REAL_RUNTIME";
const hasRealSettings=env=>Object.keys(env).some(k=>k.startsWith("CP_REAL_")&&configured(env[k]));
const hasTestFlags=env=>["TICKET_TEST_UPLOADS","PUSH_TEST_ENABLED"].some(k=>configured(env[k]));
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
  if(env.VERCEL_ENV==="preview"&&isG2(name)&&env.APP_ORIGIN===TEST_ORIGIN&&!hasRealSettings(env)&&uriMatches(env.MONGODB_URI,"compra_padres_vercel_test")){
    return Object.freeze({mode:"test",name,uri:env.MONGODB_URI});
  }
  if(env.VERCEL_ENV==="production"&&name===REAL&&env.APP_ORIGIN===REAL_ORIGIN&&env.CP_REAL_RUNTIME===realFlag&&!hasTestFlags(env)&&!configured(env.MONGODB_URI)&&!configured(env.BLOB_READ_WRITE_TOKEN)&&uriMatches(env.CP_REAL_MONGODB_URI,"compra_padres_vercel_real")){
    return Object.freeze({mode:"real",name,uri:env.CP_REAL_MONGODB_URI});
  }
  denied();
}
function previewPushAllowed(env=process.env){
  return env.VERCEL_ENV==="preview"&&isG2(env.MONGODB_DB)&&!hasRealSettings(env);
}
module.exports={resolveRuntime,isG2,previewPushAllowed,REAL,TEST_ORIGIN,REAL_ORIGIN};
