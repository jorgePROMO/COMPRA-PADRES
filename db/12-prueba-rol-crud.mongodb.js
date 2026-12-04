// Fictitious database only, execute as restricted custom-role test user.
const roleNameDb = process.env.COMPRA_PADRES_ALLOWED_TEST_DB;
const roleOtherDb = process.env.COMPRA_PADRES_DENIED_TEST_DB;
const rolePattern = /^compra_padres_g2_[0-9a-f]{20}$/;
if (!rolePattern.test(roleNameDb ?? "") || !rolePattern.test(roleOtherDb ?? "") || roleNameDb === roleOtherDb) throw new Error("Two distinct fictitious databases required");
load("db/08-prueba-permisos.mongodb.js");
const roleDb = db.getSiblingDB(roleNameDb);
function checkRole(label,ok) { if(!ok) throw new Error("FAIL: "+label); print("OK: "+label); }
function denyRole(label,command,actions) {
  let denied=false;
  try {
    const result=roleDb.runCommand(command);
    if(Number(result.ok)!==1) {
      const error=new Error(result.errmsg ?? "Command failed");
      error.name="MongoServerError"; error.code=result.code; throw error;
    }
  } catch(error) {
    const msg=String(error.message ?? "");
    const exact=actions.some(action=>[roleNameDb+".configuracion",roleNameDb+".",roleNameDb].some(ns=>msg==="user is not allowed to do action ["+action+"] on ["+ns+"]"));
    if(error.name!=="MongoServerError" || (Number(error.code)!==13 && !exact)) throw error;
    print("Expected denial: code="+String(error.code)+", "+msg);
    denied=true;
  }
  checkRole(label,denied);
}
// If misconfigured, these two commands request the existing settings only.
// No drop, deletion of business records, new indexes or weakening validators.
denyRole("cannot create indexes",{createIndexes:"configuracion",indexes:[{key:{clave:1},name:"uq_clave",unique:true}]},["createIndex","createIndexes"]);
denyRole("cannot alter collection validation",{collMod:"configuracion",validationLevel:"strict"},["collMod"]);
const probe="role_probe_"+new ObjectId().toHexString();
const sessionRole=db.getMongo().startSession();
const txRole=sessionRole.getDatabase(roleNameDb);
const txOpts={readConcern:{level:"snapshot"},writeConcern:{w:"majority"}};
const cfg={clave:probe,valor:false,tipo:"booleano",descripcion:"Fictitious role transaction probe"};
const op={operacion_id:probe,dispositivo_id:"fixture-device",huella_solicitud:"d".repeat(64),compra_id:"fixture-compra",version_resultado:NumberInt(1),resultado:{ok:true},confirmado_en:new Date()};
try {
  sessionRole.startTransaction(txOpts);
  checkRole("restricted transaction can insert across collections",txRole.configuracion.insertOne(cfg).acknowledged && txRole.operaciones_idempotentes.insertOne(op).acknowledged);
  sessionRole.abortTransaction();
  checkRole("restricted transaction abort leaves neither record",roleDb.configuracion.findOne({clave:probe})===null && roleDb.operaciones_idempotentes.findOne({operacion_id:probe})===null);
  sessionRole.startTransaction(txOpts);
  txRole.configuracion.insertOne(cfg);
  txRole.operaciones_idempotentes.insertOne(op);
  checkRole("restricted transaction can update",txRole.configuracion.updateOne({clave:probe},{$set:{valor:true}}).modifiedCount===1);
  sessionRole.commitTransaction();
  checkRole("restricted transaction commit preserves both records",roleDb.configuracion.findOne({clave:probe})?.valor===true && roleDb.operaciones_idempotentes.findOne({operacion_id:probe})?.resultado.ok===true);
} finally {
  sessionRole.endSession();
  roleDb.configuracion.deleteOne({clave:probe});
  roleDb.operaciones_idempotentes.deleteOne({operacion_id:probe});
}
checkRole("transaction probes removed",roleDb.configuracion.findOne({clave:probe})===null && roleDb.operaciones_idempotentes.findOne({operacion_id:probe})===null);
checkRole("ingestion still disabled",roleDb.configuracion.findOne({clave:"ingesta_habilitada"})?.valor===false);
print("Custom CRUD role checks passed");
