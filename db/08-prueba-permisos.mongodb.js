// Test database isolation with a separate, database-scoped readWrite test account.
// Set COMPRA_PADRES_ALLOWED_TEST_DB and COMPRA_PADRES_DENIED_TEST_DB before running.
// Never run against production or an administrative account.
const allowedName = process.env.COMPRA_PADRES_ALLOWED_TEST_DB;
const deniedName = process.env.COMPRA_PADRES_DENIED_TEST_DB;
const testPattern = /^compra_padres_g2_[0-9a-f]{20}$/;
if (!testPattern.test(allowedName ?? "") || !testPattern.test(deniedName ?? "") || allowedName === deniedName) {
  throw new Error("Two distinct fictitious database names are required");
}
const allowedDb = db.getSiblingDB(allowedName);
const deniedDb = db.getSiblingDB(deniedName);
function verifyAccess(label, ok) {
  if (!ok) throw new Error("FAIL: " + label);
  print("OK: " + label);
}
verifyAccess("can read allowed test database", allowedDb.configuracion.findOne({ clave: "ingesta_habilitada" }).valor === false);
let deniedCode = null;
try { deniedDb.configuracion.findOne({ clave: "ingesta_habilitada" }); }
catch (error) { deniedCode = Number(error.code); if (deniedCode !== 13) throw error; }
verifyAccess("cannot read other test database", deniedCode === 13);
deniedCode = null;
try { deniedDb.configuracion.updateOne({ clave: "__nonexistent_access_probe__" }, { $set: { valor: false } }); }
catch (error) { deniedCode = Number(error.code); if (deniedCode !== 13) throw error; }
verifyAccess("cannot write other test database", deniedCode === 13);
const probe = "access_probe_" + new ObjectId().toHexString();
let inserted = false;
try {
  const write = allowedDb.configuracion.insertOne({ clave: probe, valor: false, tipo: "booleano", descripcion: "Fictitious access probe" });
  inserted = write.acknowledged;
  verifyAccess("can insert allowed test document", inserted);
  const updated = allowedDb.configuracion.updateOne({ clave: probe }, { $set: { valor: true } });
  verifyAccess("can update allowed test document", updated.modifiedCount === 1);
  verifyAccess("allowed write persisted", allowedDb.configuracion.findOne({ clave: probe }).valor === true);
} finally {
  if (inserted) {
    const removed = allowedDb.configuracion.deleteOne({ clave: probe });
    verifyAccess("can remove own fictitious probe", removed.deletedCount === 1);
  }
}
verifyAccess("original ingestion setting unchanged", allowedDb.configuracion.findOne({ clave: "ingesta_habilitada" }).valor === false);
print("Database scope checks passed");
