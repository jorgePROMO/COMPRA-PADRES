"use strict";
const assert=require("node:assert/strict");
const {resolveRuntime,isG2,previewPushAllowed}=require("../lib/runtime-context.cjs");
const g2="compra_padres_g2_0123456789abcdef0123",real="compra_padres";
const uri=(u,q="retryWrites=true&w=majority&appName=fixture")=>"mongodb+srv://"+u+":fixture-password@fixture.mongodb.net/?"+q;
const preview={VERCEL_ENV:"preview",MONGODB_DB:g2,APP_ORIGIN:"https://pruebas.micompra.casa",MONGODB_URI:uri("compra_padres_vercel_test")};
const production={VERCEL_ENV:"production",MONGODB_DB:real,APP_ORIGIN:"https://micompra.casa",CP_REAL_RUNTIME:"PREPARED_REAL_RUNTIME",CP_REAL_MONGODB_URI:uri("compra_padres_vercel_real","authSource=admin")};
let n=0;
function deny(env){assert.throws(()=>resolveRuntime(env),e=>e.status===503&&!e.message.includes("fixture-password"));n++;}
assert.equal(resolveRuntime(preview).mode,"test");n++;
assert.equal(resolveRuntime(production).mode,"real");n++;
assert.equal(isG2(g2),true);assert.equal(isG2(real),false);n++;
for(const env of [{},{...preview,VERCEL_ENV:"development"},{...preview,VERCEL_ENV:"production"},{...preview,MONGODB_DB:real},{...preview,MONGODB_DB:"compra_padres_rec_0123456789abcdef0123"},{...preview,APP_ORIGIN:"https://micompra.casa"},{...preview,CP_REAL_RUNTIME:"PREPARED_REAL_RUNTIME"},{...preview,CP_REAL_BLOB_TOKEN:"fixture"},{...preview,MONGODB_URI:uri("compra_padres_vercel_real")},{...preview,MONGODB_URI:uri("compra_padres_setup")},{...preview,MONGODB_URI:"mongodb://127.0.0.1"},{...preview,MONGODB_URI:uri("compra_padres_vercel_test","tls=false")},{...preview,MONGODB_URI:uri("compra_padres_vercel_test","tls=true&TLS=false")},{...preview,MONGODB_URI:uri("compra_padres_vercel_test","tlsAllowInvalidCertificates=true")},{...preview,MONGODB_URI:uri("compra_padres_vercel_test","authSource=other")},{...preview,MONGODB_URI:uri("compra_padres_vercel_test","w=0")},{...preview,MONGODB_URI:uri("compra_padres_vercel_test").replace("fixture.mongodb.net","fixture.invalid")},{...production,CP_REAL_RUNTIME:""},{...production,VERCEL_ENV:"preview"},{...production,MONGODB_DB:g2},{...production,APP_ORIGIN:preview.APP_ORIGIN},{...production,MONGODB_URI:preview.MONGODB_URI},{...production,CP_REAL_MONGODB_URI:preview.MONGODB_URI},{...production,PUSH_TEST_ENABLED:"true"},{...production,TICKET_TEST_UPLOADS:"enabled"}])deny(env);
assert.equal(previewPushAllowed(preview),true);assert.equal(previewPushAllowed(production),false);assert.equal(previewPushAllowed({...preview,CP_REAL_RUNTIME:"x"}),false);n+=3;
console.log("OK runtime context: "+n+" pure isolation checks");
