"use strict";
// Temporary remote G2 diagnostic. All write probes are non-matching and never upsert.
// Never return database credentials, role resources or actual document contents.
const matrix=require("../db/16-matriz-rol-minimo.json");
const {fail}=require("./domain.cjs");
function enabled(name=process.env.MONGODB_DB){
 return process.env.VERCEL_ENV==="preview"&&process.env.TICKET_TEST_UPLOADS==="enabled"&&/^compra_padres_g2_[0-9a-f]{20}$/.test(name||"");
}
async function audit(db){
 if(!enabled(db.databaseName))fail(404,"Prueba no disponible");
 if((await db.collection("configuracion").findOne({clave:"ingesta_habilitada"},{projection:{valor:1}}))?.valor!==false)fail(409,"Entorno de pruebas incorrecto");
 let identity=null,exact=null;
 try{
  const result=await db.admin().command({connectionStatus:1,showPrivileges:true});
  const users=result.authInfo?.authenticatedUsers,roles=result.authInfo?.authenticatedUserRoles,privileges=result.authInfo?.authenticatedUserPrivileges;
  identity=Array.isArray(users)&&Array.isArray(roles)?users.length===1&&users[0].user==="compra_padres_vercel_test"&&roles.length===1&&roles[0].role==="compra_padres_minimo_test"&&roles[0].db==="admin":null;
  if(Array.isArray(privileges))exact=privileges.length===13&&new Set(privileges.map(x=>x.resource?.collection)).size===13&&privileges.every(x=>x.resource?.db===db.databaseName&&Object.hasOwn(matrix,x.resource?.collection)&&JSON.stringify([...x.actions].sort())===JSON.stringify([...matrix[x.resource.collection]].sort()));
 }catch{/* Atlas may restrict connectionStatus. Keep this distinction explicit. */}
 const jobs=[];
 for(const [name,actions] of Object.entries(matrix)){
  const c=db.collection(name);
  // All stored MongoDB documents have _id. No match is possible and upsert is forbidden.
  const impossible={_id:{$exists:false}};
  jobs.push([name,"find",true,async()=>await c.findOne(impossible,{projection:{_id:1},maxTimeMS:3000})===null]);
  jobs.push([name,"update",actions.includes("update"),async()=>{
   const r=await c.updateOne(impossible,{$set:{g2_permission_probe:true}},{upsert:false,maxTimeMS:3000});
   return r.acknowledged&&r.matchedCount===0&&r.modifiedCount===0&&r.upsertedCount===0;
  }]);
  jobs.push([name,"remove",actions.includes("remove"),async()=>{
   const r=await c.deleteOne(impossible,{maxTimeMS:3000});return r.acknowledged&&r.deletedCount===0;
  }]);
 }
 const results=[];
 for(let i=0;i<jobs.length;i+=4){
  const batch=await Promise.all(jobs.slice(i,i+4).map(async([collection,action,allowed,run])=>{
   let outcome;
   try{outcome=await run()?"PERMITIDO":"INCONCLUSO";}
   catch(err){
    // Some Atlas deployments report permission denial with this specific server message.
    const msg=String(err?.message||"");
    const atlasDenied=err?.name==="MongoServerError"&&msg==="user is not allowed to do action ["+(action==="remove"?"remove":action)+"] on ["+db.databaseName+"."+collection+"]";
    outcome=Number(err?.code)===13||atlasDenied?"DENEGADO":"INCONCLUSO";
   }
   return {coleccion:collection,accion:action,esperado:allowed?"PERMITIDO":"DENEGADO",resultado:outcome,ok:outcome===(allowed?"PERMITIDO":"DENEGADO")};
  }));
  results.push(...batch);
 }
 return {prueba:"rol_minimo",total:results.length,correctas:results.filter(x=>x.ok).length,identidad_correcta:identity,privilegios_exactos:exact,superada:results.every(x=>x.ok)&&identity!==false&&exact!==false,fallos:results.filter(x=>!x.ok)};
}
module.exports={enabled,audit};
