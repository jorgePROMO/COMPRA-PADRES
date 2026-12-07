// G2-16: compare restored fictitious data against the authenticated backup manifest.
// Never writes to the original database. No activation of a restored application.
(() => {
 let stage="guard";
 try {
  const fs=require("node:fs"),crypto=require("node:crypto");
  const source=process.env.COMPRA_PADRES_BACKUP_SOURCE,target=process.env.COMPRA_PADRES_BACKUP_TARGET,mode=process.env.COMPRA_PADRES_RESTORE_MODE;
  const pattern=/^compra_padres_g2_[0-9a-f]{20}$/;
  const real=source==="compra_padres"&&process.env.COMPRA_PADRES_BACKUP_REAL==="EXPORT_REAL_REFERENCE_SNAPSHOT";
  if((!pattern.test(source??"")&&!real)||(real?!/^compra_padres_rec_[0-9a-f]{20}$/.test(target??""):!pattern.test(target??""))||target===source||!["empty","compare"].includes(mode))throw Error("guard");
  stage="manifest";
  const m=JSON.parse(fs.readFileSync(process.env.COMPRA_PADRES_RESTORE_MANIFEST,"utf8"));
  const names=["avisos","compras","configuracion","detalle_compras","detalle_tickets","dispositivos","entregas_push","equivalencias","historico_precios","lista_activa","operaciones_idempotentes","productos","tickets"];
  if(m.version!==1||m.database!==source||JSON.stringify(m.collections.map(x=>x.name))!==JSON.stringify(names))throw Error("manifest");
  stage="destination name and collection registry";
  const dst=db.getSiblingDB(target);
  if(mode==="empty"){
   stage="destination collections";
   if(dst.getCollectionNames().length!==0)throw Error("target exists");
   stage="database registry";
   const registry=db.getSiblingDB("admin").runCommand({listDatabases:1,nameOnly:true});
   if(Number(registry.ok)!==1||!Array.isArray(registry.databases)||registry.databases.some(d=>d.name===target))throw Error("target exists or registry unavailable");
   print("OK: isolated destination absent");return;
  }
  const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
  function stable(v){if(v===null||typeof v!=="object")return v;if(Array.isArray(v))return v.map(stable);return Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])]));}
  const canon=v=>JSON.stringify(stable(EJSON.serialize(v,{relaxed:false})));
  function check(label,condition){stage=label;if(!condition)throw Error("mismatch");print("OK: "+label);}
  check("13 collections",JSON.stringify(dst.getCollectionNames().sort())===JSON.stringify(names));
  for(const entry of m.collections){
   const col=dst.getCollection(entry.name);
   check(entry.name+" count",Number(col.countDocuments({}))===entry.count);
   check(entry.name+" BSON",sha(canon(col.find({}).sort({_id:1}).toArray()))===entry.documents_sha256);
   const indexes=col.getIndexes().sort((a,b)=>a.name.localeCompare(b.name)).map(x=>({...x,key:Object.entries(x.key)}));
   check(entry.name+" indexes",sha(canon(indexes))===entry.indexes_sha256);
   check(entry.name+" options and validators",sha(canon(dst.getCollectionInfos({name:entry.name})[0].options))===entry.options_sha256);
  }
  check("ingestion disabled",dst.configuracion.findOne({clave:"ingesta_habilitada"})?.valor===false);
  check("one open purchase",dst.compras.countDocuments({estado:"ABIERTA"})===1);
  const originals=dst.tickets.find({estado_subida:"GUARDADO"},{_id:0,ticket_id:1,huella_sha256:1,archivo_privado_id:1}).sort({ticket_id:1}).toArray();
  check("original PDF references match snapshot",JSON.stringify(originals.map(t=>({id:t.ticket_id,sha256:t.huella_sha256})))===JSON.stringify(m.originals)&&originals.every(t=>t.archivo_privado_id===(real?"real/":"g2/")+source+"/"+t.huella_sha256+".pdf"));
  print("EXACT RESTORE VERIFIED: "+names.length+" collections; "+m.collections.reduce((sum,c)=>sum+c.count,0)+" documents; "+originals.length+" PDF references.");
  // Only after exact comparison, quarantine the disconnected restored namespace.
  stage="quarantine restored sessions";
  const revoked=dst.dispositivos.updateMany({estado:{$in:["ACTIVO","PENDIENTE"]}},{$set:{estado:"REVOCADO",revocado_en:new Date()},$unset:{sesion_hash:"",alta_hash:"",alta_expira_en:"",suscripcion_cifrada:""},$inc:{version:NumberInt(1)}});
  check("no restored active or pending sessions",dst.dispositivos.countDocuments({estado:{$ne:"REVOCADO"}})===0&&dst.dispositivos.countDocuments({$or:[{sesion_hash:{$exists:true}},{alta_hash:{$exists:true}},{suscripcion_cifrada:{$exists:true}}]})===0);
  stage="quarantine restored queue";
  const canceled=dst.entregas_push.updateMany({estado:{$in:["PENDIENTE","REINTENTAR","PROCESANDO"]}},{$set:{estado:"CANCELADO"},$unset:{lease_id:"",lease_hasta:"",proximo_intento_en:""}});
  check("no restored actionable push",dst.entregas_push.countDocuments({estado:{$in:["PENDIENTE","REINTENTAR","PROCESANDO"]}})===0);
  print("RESTORE QUARANTINED: "+revoked.modifiedCount+" sessions revoked; "+canceled.modifiedCount+" pending deliveries canceled. PDF paths not remapped; do not activate.");
 }catch(e){print("RESTORE CHECK STOPPED AT: "+stage);quit(1);}
})();
