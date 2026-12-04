// G2-10/11 controlled closing experiment, not production backend.
// Run from repository root with mongosh --file db/06-prueba-cierre.mongodb.js.
const closeName = "compra_padres_g2_" + new ObjectId().toHexString().slice(-20);
process.env.COMPRA_PADRES_SCHEMA_DB = closeName;
const closeDb = db.getSiblingDB(closeName);
print("Close test database: " + closeName);
load("db/01-indices.mongodb.js");
load("db/02-validadores-configuracion.mongodb.js");
function checkClose(label, condition) {
  if (!condition) throw new Error("FAIL: " + label);
  print("OK: " + label);
}
function dec(n) { return NumberDecimal(String(n)); }
function qty(n) { return Number(n.toString()); }
closeDb.createCollection("operaciones_idempotentes");
closeDb.operaciones_idempotentes.createIndex({ operacion_id: 1 }, { unique: true });
closeDb.compras.insertOne({ compra_id: "old", estado: "ABIERTA", version: NumberInt(1) });
closeDb.productos.insertOne({ producto_id: "p1", tipo_venta: "UNIDAD", base_precio: "EUR_UD", precio_actual: dec(1), version: NumberInt(1) });
closeDb.lista_activa.insertMany([
  { linea_id: "old-casa", compra_id: "old", producto_id: "p1", destino: "CASA", modalidad: "UD",
    version: NumberInt(1), cantidad_prevista: dec(5), cantidad_pendiente: dec(3), cantidad_recogida: dec(2),
    cantidad_descartada: dec(0), base_precio: "EUR_UD", precio_referencia: dec(1), precio_provisional: dec(2) },
  { linea_id: "old-abuela", compra_id: "old", producto_id: "p1", destino: "ABUELA", modalidad: "UD",
    version: NumberInt(1), cantidad_prevista: dec(1), cantidad_pendiente: dec(1), cantidad_recogida: dec(0),
    cantidad_descartada: dec(0), base_precio: "EUR_UD", precio_referencia: dec(1) },
]);
const ca = db.getMongo().startSession();
const cb = db.getMongo().startSession();
const da = ca.getDatabase(closeName);
const dbb = cb.getDatabase(closeName);
const closeOptions = { readConcern: { level: "snapshot" }, writeConcern: { w: "majority" } };
const oldFilter = { compra_id: "old", estado: "ABIERTA", version: NumberInt(1) };
try {
  ca.startTransaction(closeOptions);
  const aOld = da.compras.findOne(oldFilter);
  cb.startTransaction(closeOptions);
  const bOld = dbb.compras.findOne(oldFilter);
  checkClose("both closing sessions read the same open purchase", !!aOld && !!bOld);
  const oldLines = da.lista_activa.find({ compra_id: "old" }).toArray();
  checkClose("fixture has two collected and four pending", oldLines.length === 2 &&
    oldLines.reduce((sum, line) => sum + qty(line.cantidad_recogida), 0) === 2 &&
    oldLines.reduce((sum, line) => sum + qty(line.cantidad_pendiente), 0) === 4);
  const closed = da.compras.updateOne(oldFilter, {
    $set: { estado: "CERRADA", fecha_cierre: new Date(), estimado_cierre_casa: dec(4),
      estimado_cierre_abuela: dec(0), estimado_cierre_total: dec(4), estimacion_parcial: false,
      decision_pendientes: "CONSERVAR", compra_siguiente_id: "next" },
    $inc: { version: NumberInt(1) },
  });
  checkClose("first close changes exactly one purchase", closed.modifiedCount === 1);
  // Known fixture: only CASA has collected units, effective provisional price is 2.
  da.detalle_compras.insertOne({ detalle_id: "closed-casa", compra_id: "old", producto_id: "p1",
    destino: "CASA", modalidad: "UD", cantidad_recogida: dec(2), base_precio: "EUR_UD",
    precio_referencia: dec(1), precio_provisional: dec(2), importe_estimado_cierre: dec(4),
    estimacion_parcial: false, importe_real_asignado: null });
  da.compras.insertOne({ compra_id: "next", estado: "ABIERTA", version: NumberInt(1), fecha_apertura: new Date() });
  for (const line of oldLines) {
    if (qty(line.cantidad_pendiente) === 0) continue;
    da.lista_activa.insertOne({ linea_id: "next-" + line.destino, compra_id: "next", producto_id: line.producto_id,
      destino: line.destino, modalidad: line.modalidad, version: NumberInt(1),
      cantidad_prevista: line.cantidad_pendiente, cantidad_pendiente: line.cantidad_pendiente,
      cantidad_recogida: dec(0), cantidad_descartada: dec(0), base_precio: "EUR_UD", precio_referencia: dec(1) });
  }
  da.lista_activa.deleteMany({ compra_id: "old" });
  da.operaciones_idempotentes.insertOne({ operacion_id: "close-1", compra_id: "old", decision: "CONSERVAR", resultado: "next" });
  ca.commitTransaction();
  let closeConflict = null;
  try {
    dbb.compras.updateOne(oldFilter, { $set: { estado: "CERRADA" }, $inc: { version: NumberInt(1) } });
  } catch (error) {
    closeConflict = Number(error.code);
    if (closeConflict !== 112) throw error;
  }
  checkClose("overlapping second close gets write conflict", closeConflict === 112);
  cb.abortTransaction();
  cb.startTransaction(closeOptions);
  const replay = dbb.operaciones_idempotentes.findOne({ operacion_id: "close-1" });
  checkClose("same close request finds original result", !!replay && replay.compra_id === "old" &&
    replay.decision === "CONSERVAR" && replay.resultado === "next");
  checkClose("second distinct close cannot find original open purchase", dbb.compras.findOne(oldFilter) === null);
  cb.commitTransaction();
  const late = closeDb.lista_activa.updateOne({ compra_id: "old", linea_id: "old-casa", version: NumberInt(1) },
    { $inc: { cantidad_pendiente: dec(9) } });
  checkClose("late edit of old purchase affects zero lines", late.matchedCount === 0);
  checkClose("exactly one closed purchase and one open purchase",
    Number(closeDb.compras.countDocuments({ estado: "CERRADA" })) === 1 &&
    Number(closeDb.compras.countDocuments({ estado: "ABIERTA", compra_id: "next" })) === 1 &&
    Number(closeDb.compras.countDocuments({})) === 2);
  const history = closeDb.detalle_compras.find({ compra_id: "old" }).toArray();
  checkClose("one historical detail contains exactly two collected CASA units", history.length === 1 &&
    qty(history[0].cantidad_recogida) === 2 && history[0].destino === "CASA");
  checkClose("frozen estimate four, no invented real allocation",
    qty(history[0].importe_estimado_cierre) === 4 && history[0].importe_real_asignado === null &&
    qty(closeDb.compras.findOne({ compra_id: "old" }).estimado_cierre_total) === 4);
  const nextCasa = closeDb.lista_activa.findOne({ compra_id: "next", destino: "CASA" });
  const nextAbuela = closeDb.lista_activa.findOne({ compra_id: "next", destino: "ABUELA" });
  checkClose("four pending carried forward as three CASA and one ABUELA",
    qty(nextCasa.cantidad_pendiente) === 3 && qty(nextAbuela.cantidad_pendiente) === 1 &&
    qty(nextCasa.cantidad_recogida) === 0 && qty(nextAbuela.cantidad_recogida) === 0 &&
    nextCasa.modalidad === "UD" && nextAbuela.modalidad === "UD");
  checkClose("temporary price not carried and catalogue price unchanged",
    nextCasa.precio_provisional == null && nextAbuela.precio_provisional == null &&
    qty(nextCasa.precio_referencia) === 1 && qty(nextAbuela.precio_referencia) === 1 &&
    qty(closeDb.productos.findOne({ producto_id: "p1" }).precio_actual) === 1);
  checkClose("no old active lines or duplicate close operation",
    Number(closeDb.lista_activa.countDocuments({ compra_id: "old" })) === 0 &&
    Number(closeDb.lista_activa.countDocuments({})) === 2 &&
    Number(closeDb.operaciones_idempotentes.countDocuments({})) === 1);
} finally {
  cb.endSession();
  ca.endSession();
}
print("Controlled close checks passed in " + closeName);
