// G2-16: manifest of a stable fictitious Atlas database; read-only.
// Run with mongosh on the operator's PC. No raw documents or credentials are exported here.
(() => {
  const fs=require("node:fs"),crypto=require("node:crypto");
  const source=process.env.COMPRA_PADRES_BACKUP_SOURCE,output=process.env.COMPRA_PADRES_BACKUP_MANIFEST;
  const pattern=/^compra_padres_g2_[0-9a-f]{20}$/;
  const real=source==="compra_padres"&&process.env.COMPRA_PADRES_BACKUP_REAL==="EXPORT_REAL_REFERENCE_SNAPSHOT";
  if((!pattern.test(source??"")&&!real)||!output)throw Error("Explicit source and local output required");
  const s=db.getSiblingDB(source);
  const names=["avisos","compras","configuracion","detalle_compras","detalle_tickets","dispositivos","entregas_push","equivalencias","historico_precios","lista_activa","operaciones_idempotentes","productos","tickets"];
  const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
  function stable(v){if(v===null||typeof v!=="object")return v;if(Array.isArray(v))return v.map(stable);return Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])]));}
  const canon=v=>JSON.stringify(stable(EJSON.serialize(v,{relaxed:false})));
  if(JSON.stringify(s.getCollectionNames().sort())!==JSON.stringify(names))throw Error("Expected exact thirteen collections");
  if(s.configuracion.findOne({clave:"ingesta_habilitada"})?.valor!==false)throw Error("Ingestion must be disabled");
  if(real&&(s.dispositivos.countDocuments({estado:{$in:["ACTIVO","PENDIENTE"]}})!==0||s.entregas_push.countDocuments({estado:{$in:["PENDIENTE","REINTENTAR","PROCESANDO"]}})!==0||s.configuracion.findOne({clave:"ingesta_referencia_estado"})?.valor!=="IMPORTADA"))throw Error("Only disconnected initial real snapshot is supported");
  if(s.compras.countDocuments({estado:"ABIERTA"})!==1)throw Error("Expected one open purchase");
  if(s.tickets.countDocuments({estado_subida:{$ne:"GUARDADO"}})!==0)throw Error("Incomplete uploads; abort");
  if(s.entregas_push.countDocuments({estado:"PROCESANDO"})!==0)throw Error("Push worker active; abort");
  const collections=names.map(name=>{
    const col=s.getCollection(name),count=Number(col.countDocuments({}));
    if(count>10000)throw Error("Fixture exceeds backup test limit");
    const docs=col.find({}).sort({_id:1}).toArray();
    if(docs.length!==count)throw Error("Concurrent change; abort");
    const indexes=col.getIndexes().sort((a,b)=>a.name.localeCompare(b.name)).map(x=>({...x,key:Object.entries(x.key)}));
    const options=s.getCollectionInfos({name})[0].options;
    return {name,count,documents_sha256:sha(canon(docs)),indexes_sha256:sha(canon(indexes)),options_sha256:sha(canon(options))};
  });
  const originals=s.tickets.find({estado_subida:"GUARDADO"},{_id:0,ticket_id:1,huella_sha256:1,archivo_privado_id:1}).sort({ticket_id:1}).toArray().map(t=>{
    if(typeof t.ticket_id!=="string"||! /^[a-f0-9]{64}$/.test(t.huella_sha256??"")||t.archivo_privado_id!==(real?"real/":"g2/")+source+"/"+t.huella_sha256+".pdf")throw Error("Invalid original reference");
    return {id:t.ticket_id,sha256:t.huella_sha256};
  });
  if(originals.length>256||new Set(originals.map(x=>x.sha256)).size!==originals.length)throw Error("Expected 0–256 distinct fixture originals");
  const result={version:1,database:source,collections,originals};
  fs.writeFileSync(output,JSON.stringify(result,null,2),{flag:"wx",mode:0o600});
  print("Manifest written: "+collections.length+" collections; "+collections.reduce((sum,c)=>sum+c.count,0)+" documents; "+originals.length+" PDF originals.");
})();
