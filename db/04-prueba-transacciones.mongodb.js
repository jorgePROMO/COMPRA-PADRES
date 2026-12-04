// Run from repository root with mongosh --file db/04-prueba-transacciones.mongodb.js
// Fictitious database only; never use the production database.
const txName = "compra_padres_g2_" + new ObjectId().toHexString().slice(-20);
process.env.COMPRA_PADRES_SCHEMA_DB = txName;
const txDb = db.getSiblingDB(txName);
print("Transaction test database: " + txName);
load("db/01-indices.mongodb.js");
load("db/02-validadores-configuracion.mongodb.js");

function check(label, condition) {
  if (!condition) throw new Error("FAIL: " + label);
  print("OK: " + label);
}

txDb.compras.insertOne({ compra_id: "tx-purchase", estado: "ABIERTA", version: NumberInt(1) });
txDb.lista_activa.insertOne({
  linea_id: "tx-line", compra_id: "tx-purchase", producto_id: "tx-product",
  destino: "CASA", modalidad: "UD", version: NumberInt(1),
  cantidad_prevista: NumberDecimal("5"), cantidad_pendiente: NumberDecimal("5"),
  cantidad_recogida: NumberDecimal("0"), cantidad_descartada: NumberDecimal("0"),
});
txDb.createCollection("operaciones_idempotentes");
txDb.operaciones_idempotentes.createIndex({ operacion_id: 1 }, { unique: true });

const session = db.getMongo().startSession();
const sdb = session.getDatabase(txName);
try {
  session.startTransaction({ readConcern: { level: "snapshot" }, writeConcern: { w: "majority" } });
  const a = sdb.lista_activa.updateOne({ linea_id: "tx-line", version: NumberInt(1) }, {
    $set: { cantidad_pendiente: NumberDecimal("3"), cantidad_recogida: NumberDecimal("2") },
    $inc: { version: NumberInt(1) },
  });
  check("rollback fixture line modified inside transaction", a.modifiedCount === 1);
  const b = sdb.compras.updateOne({ compra_id: "tx-purchase", version: NumberInt(1) }, {
    $inc: { version: NumberInt(1) },
  });
  check("rollback fixture purchase modified inside transaction", b.modifiedCount === 1);
  sdb.detalle_compras.insertOne({ detalle_id: "rollback-detail", compra_id: "tx-purchase",
    destino: "CASA", modalidad: "UD", cantidad_recogida: NumberDecimal("2") });
  sdb.operaciones_idempotentes.insertOne({ operacion_id: "rollback-operation" });
  // Deliberate simulated failure before commit.
  session.abortTransaction();
  print("Intentional transaction aborted");
  const rolledLine = txDb.lista_activa.findOne({ linea_id: "tx-line" });
  check("rollback line quantities and version", Number(rolledLine.cantidad_pendiente.toString()) === 5 &&
    Number(rolledLine.cantidad_recogida.toString()) === 0 && Number(rolledLine.version) === 1);
  check("rollback purchase version", Number(txDb.compras.findOne({ compra_id: "tx-purchase" }).version) === 1);
  check("rollback historical detail", Number(txDb.detalle_compras.countDocuments({})) === 0);
  check("rollback operation record", Number(txDb.operaciones_idempotentes.countDocuments({})) === 0);

  session.startTransaction({ readConcern: { level: "snapshot" }, writeConcern: { w: "majority" } });
  const applied = sdb.lista_activa.updateOne({ linea_id: "tx-line", version: NumberInt(1) }, {
    $set: { cantidad_pendiente: NumberDecimal("3"), cantidad_recogida: NumberDecimal("2") },
    $inc: { version: NumberInt(1) },
  });
  check("commit line modified", applied.modifiedCount === 1);
  sdb.operaciones_idempotentes.insertOne({ operacion_id: "commit-operation" });
  session.commitTransaction();

  const committed = txDb.lista_activa.findOne({ linea_id: "tx-line" });
  check("committed pickup 2 and pending 3, destination unchanged",
    Number(committed.cantidad_recogida.toString()) === 2 &&
    Number(committed.cantidad_pendiente.toString()) === 3 &&
    committed.destino === "CASA" && Number(committed.version) === 2);
  check("operation record committed", Number(txDb.operaciones_idempotentes.countDocuments({ operacion_id: "commit-operation" })) === 1);
  const stale = txDb.lista_activa.updateOne({ linea_id: "tx-line", version: NumberInt(1) }, {
    $set: { cantidad_pendiente: NumberDecimal("99") },
  });
  check("stale version rejected", stale.matchedCount === 0);
  check("stale update did not overwrite", Number(txDb.lista_activa.findOne({ linea_id: "tx-line" }).cantidad_pendiente.toString()) === 3);
} finally {
  session.endSession();
}
print("Transaction primitive checks passed in " + txName);
