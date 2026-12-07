"use strict";
const {MongoClient}=require("mongodb");
const {fail}=require("./domain.cjs");
const {resolveRuntime}=require("./runtime-context.cjs");
let connection,identity;
async function database(){
  const ctx=resolveRuntime();
  // Do not open the production database, even with candidate flags.
  if(ctx.mode!=="test")fail(503,"Producción desactivada");
  if(connection&&(identity.name!==ctx.name||identity.uri!==ctx.uri))fail(503,"Configuración de conexión modificada");
  if(!connection){
    const client=new MongoClient(ctx.uri,{tls:true,tlsAllowInvalidCertificates:false,tlsAllowInvalidHostnames:false,maxPoolSize:5,minPoolSize:0,serverSelectionTimeoutMS:8000,connectTimeoutMS:8000});
    identity=ctx;
    connection=client.connect().catch(async e=>{connection=undefined;identity=undefined;await client.close();throw e;});
  }
  const client=await connection;
  return {client,db:client.db(ctx.name)};
}
module.exports={database};
