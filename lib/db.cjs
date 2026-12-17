"use strict";
const {MongoClient}=require("mongodb");
const {fail}=require("./domain.cjs");
const {resolveRuntime,minimumRoleIdentity}=require("./runtime-context.cjs");
const {verifyConnectedMinimumRole}=require("./minimum-role-evidence.cjs");
const {resolveProductionActivation}=require("./production-configuration.cjs");
let connection,identity;
async function database(){
  const ctx=resolveRuntime();
  // Candidate flags alone never authorize a real connection. Check before
  // constructing the client AND before returning a cached connection.
  if(ctx.mode!=="test"){
    const activation=resolveProductionActivation();
    if(ctx.mode!=="real"||activation?.active!==true||activation.namespace!==ctx.name)fail(503,"Producción desactivada");
  }
  if(connection&&(identity.mode!==ctx.mode||identity.name!==ctx.name||identity.uri!==ctx.uri))fail(503,"Configuración de conexión modificada");
  if(!connection){
    // A real context must pass the same exact authenticated-role evidence.
    const expected=minimumRoleIdentity(ctx);
    const client=new MongoClient(ctx.uri,{tls:true,tlsAllowInvalidCertificates:false,tlsAllowInvalidHostnames:false,maxPoolSize:5,minPoolSize:0,serverSelectionTimeoutMS:8000,connectTimeoutMS:8000});
    identity=ctx;
    // Cache the entire connection AND evidence check, never an unchecked client.
    connection=Promise.resolve().then(async()=>{
      await client.connect();
      await verifyConnectedMinimumRole(client.db(ctx.name),expected);
      return client;
    }).catch(async e=>{
      // Do not open a second connection while closing a rejected one.
      try{await client.close();}catch{/* Preserve the original failure. */}
      connection=undefined;identity=undefined;
      throw e;
    });
  }
  const client=await connection;
  return {client,db:client.db(ctx.name)};
}
module.exports={database};
