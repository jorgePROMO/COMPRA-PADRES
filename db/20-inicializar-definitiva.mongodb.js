// Local operator only: initialize a NEW, disconnected real namespace. Never drop or reuse G2.
(() => {
 let stage="guard";
 try{
  const path=require("node:path"),fs=require("node:fs");
  if(process.env.COMPRA_PADRES_INIT_REAL!=="INITIALIZE_EMPTY_REAL_ONLY"||process.env.COMPRA_PADRES_SCHEMA_DB!=="compra_padres")throw Error("explicit real initialization required");
  const dir=process.env.COMPRA_PADRES_SCHEMA_DIR;
  if(!dir||!path.isAbsolute(dir))throw Error("absolute schema directory required");
  const target=db.getSiblingDB("compra_padres");
  if(target.getCollectionNames().length||db.adminCommand({listDatabases:1,nameOnly:true}).databases.some(x=>x.name==="compra_padres"))throw Error("real namespace already exists; stop, never reset");
  for(const name of ["01-indices.mongodb.js","02-validadores-configuracion.mongodb.js","10-esquema-tecnico.mongodb.js"]){if(!fs.statSync(path.join(dir,name)).isFile())throw Error("missing schema");}
  stage="apply reviewed indexes and validators";
  for(const name of ["01-indices.mongodb.js","02-validadores-configuracion.mongodb.js","10-esquema-tecnico.mongodb.js"])load(path.join(dir,name));
  stage="check schema";
  const names=["avisos","compras","configuracion","detalle_compras","detalle_tickets","dispositivos","entregas_push","equivalencias","historico_precios","lista_activa","operaciones_idempotentes","productos","tickets"];
  if(JSON.stringify(target.getCollectionNames().sort())!==JSON.stringify(names))throw Error("collection set");
  for(const info of target.getCollectionInfos()){if(!info.options.validator||info.options.validationLevel!=="strict"||info.options.validationAction!=="error")throw Error("validator missing");}
  if(target.configuracion.findOne({clave:"ingesta_habilitada"})?.valor!==false)throw Error("guard");
  for(const name of names.filter(n=>n!=="configuracion"))if(target.getCollection(name).countDocuments({})!==0)throw Error("not empty");
  stage="initial purchase and import gate";
  target.compras.insertOne({compra_id:"initial_"+new ObjectId().toHexString(),estado:"ABIERTA",version:NumberInt(1),fecha_apertura:new Date()});
  target.configuracion.insertOne({clave:"ingesta_referencia_estado",valor:"PREPARADA",tipo:"texto",unidad:null,descripcion:"Importacion inicial local, sin acceso familiar"});
  print("REAL SCHEMA PREPARED: 13 collections; one empty open purchase; no devices, no tickets; ingestion disabled");
 }catch(e){print("INITIALIZATION STOPPED AT: "+stage+"; do not delete or rerun blindly.");quit(1);}
})();
