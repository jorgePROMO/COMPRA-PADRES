"use strict";
const {MongoClient}=require("mongodb");
const {fail}=require("./domain.cjs");
let connection;
async function database(){
  const name=process.env.MONGODB_DB;
  // Production deliberately disabled until acceptance, with no default database.
  if(!/^compra_padres_g2_[0-9a-f]{20}$/.test(name||""))fail(503,"Entorno de pruebas no configurado");
  const uri=process.env.MONGODB_URI;
  if(!uri||!uri.startsWith("mongodb+srv://"))fail(503,"Conexión no configurada");
  if(!connection){
    const client=new MongoClient(uri,{tls:true,tlsAllowInvalidCertificates:false,tlsAllowInvalidHostnames:false,maxPoolSize:5,minPoolSize:0,serverSelectionTimeoutMS:8000,connectTimeoutMS:8000});
    connection=client.connect().catch(async e=>{connection=undefined;await client.close();throw e;});
  }
  const client=await connection;
  return {client,db:client.db(name)};
}
module.exports={database};
