// G2-16: remap only the quarantined destination after private Blob readback verification.
(() => {
 let stage="guard";
 try{
  const fs=require("node:fs"),src=process.env.COMPRA_PADRES_BACKUP_SOURCE,dst=process.env.COMPRA_PADRES_BACKUP_TARGET;
  const pattern=/^compra_padres_g2_[0-9a-f]{20}$/;
  if(!pattern.test(src??"")||!pattern.test(dst??"")||src===dst)throw Error("guard");
  const m=JSON.parse(fs.readFileSync(process.env.COMPRA_PADRES_RESTORE_MANIFEST,"utf8")),r=JSON.parse(fs.readFileSync(process.env.COMPRA_PADRES_BLOB_REPORT,"utf8"));
  if(m.version!==1||m.database!==src||r.version!==1||r.source!==src||r.target!==dst||m.originals.length>256||r.results.length!==m.originals.length)throw Error("report");
  const target=db.getSiblingDB(dst);
  function check(condition){if(!condition)throw Error("guard");}
  check(target.getCollectionNames().length===13&&target.configuracion.findOne({clave:"ingesta_habilitada"})?.valor===false);
  check(target.dispositivos.countDocuments({estado:{$ne:"REVOCADO"}})===0&&target.dispositivos.countDocuments({$or:[{sesion_hash:{$exists:true}},{alta_hash:{$exists:true}},{suscripcion_cifrada:{$exists:true}}]})===0);
  check(target.entregas_push.countDocuments({estado:{$in:["PENDIENTE","REINTENTAR","PROCESANDO"]}})===0);
  check(target.tickets.countDocuments({})===m.originals.length);
  for(const x of m.originals){
   check(/^[a-f0-9]{64}$/.test(x.sha256)&&typeof x.id==="string");
   const p="g2/"+dst+"/"+x.sha256+".pdf",old="g2/"+src+"/"+x.sha256+".pdf",row=r.results.find(y=>y.id===x.id);
   check(row&&row.sha256===x.sha256&&row.pathname===p&&[401,403].includes(row.anonymousStatus));
   check(target.tickets.countDocuments({ticket_id:x.id,huella_sha256:x.sha256,estado_subida:"GUARDADO",archivo_privado_id:{$in:[old,p]}})===1);
  }
  stage="remap quarantined target transaction";
  const session=db.getMongo().startSession();
  try{for(let offset=0;offset<m.originals.length;offset+=16){session.withTransaction(()=>{
   const t=session.getDatabase(dst);
   for(const x of m.originals.slice(offset,offset+16)){
    const p="g2/"+dst+"/"+x.sha256+".pdf",old="g2/"+src+"/"+x.sha256+".pdf";
    check(t.tickets.updateOne({ticket_id:x.id,huella_sha256:x.sha256,estado_subida:"GUARDADO",archivo_privado_id:{$in:[old,p]}},{$set:{archivo_privado_id:p}}).matchedCount===1);
   }
  });}}finally{session.endSession();}
  stage="verify final references";
  check(m.originals.every(x=>target.tickets.countDocuments({ticket_id:x.id,huella_sha256:x.sha256,archivo_privado_id:"g2/"+dst+"/"+x.sha256+".pdf",estado_subida:"GUARDADO"})===1));
  print("PRIVATE PDF REFERENCES VERIFIED: "+m.originals.length+"; restored database remains quarantined.");
 }catch(e){print("REMAP STOPPED AT: "+stage);quit(1);}
})();
