// G2-12 controlled fixed-unit price acceptance and concurrent addition experiment.
// Run from repository root with mongosh --file db/07-prueba-precios.mongodb.js.
const priceName = "compra_padres_g2_" + new ObjectId().toHexString().slice(-20);
process.env.COMPRA_PADRES_SCHEMA_DB = priceName;
const priceDb = db.getSiblingDB(priceName);
print("Price test database: " + priceName);
load("db/01-indices.mongodb.js");
load("db/02-validadores-configuracion.mongodb.js");
function checkPrice(label, condition) {
  if (!condition) throw new Error("FAIL: " + label);
  print("OK: " + label);
}
function d(n) { return NumberDecimal(String(n)); }
// Test comparisons only; all monetary calculations in database use Decimal128.
function eqPrice(value, n) { return value != null && Number(value.toString()) === n; }
const t0 = new Date("2026-01-01T10:00:00Z");
const t1 = new Date("2026-01-02T10:00:00Z");
const t2 = new Date("2026-01-03T10:00:00Z");
priceDb.createCollection("operaciones_idempotentes");
priceDb.operaciones_idempotentes.createIndex({ operacion_id: 1 }, { unique: true });
priceDb.productos.insertOne({ producto_id: "p", tipo_venta: "UNIDAD", base_precio: "EUR_UD",
  precio_actual: d(2), fecha_precio: t0, observacion_precio_id: "o0", version: NumberInt(1) });
priceDb.compras.insertMany([
  { compra_id: "closed", estado: "CERRADA", version: NumberInt(1), estimado_cierre_total: d(2), total_ticket: d(2) },
  { compra_id: "active", estado: "ABIERTA", version: NumberInt(1) },
]);
priceDb.detalle_compras.insertOne({ detalle_id: "closed-detail", compra_id: "closed", producto_id: "p",
  destino: "CASA", modalidad: "UD", cantidad_recogida: d(1), precio_referencia: d(2), importe_estimado_cierre: d(2) });
priceDb.historico_precios.insertMany([
  { observacion_id: "o0", producto_id: "p", ticket_id: "t0", linea_id: "l0", fecha: t0,
    base_precio: "EUR_UD", precio_unitario_observado: d(2), importe_linea: d(2), estado: "VALIDADA" },
  { observacion_id: "o1", producto_id: "p", ticket_id: "t1", linea_id: "l1", fecha: t1,
    base_precio: "EUR_UD", precio_unitario_observado: d("2.50"), importe_linea: d("2.50"), estado: "VALIDADA" },
  { observacion_id: "o2", producto_id: "p", ticket_id: "t2", linea_id: "l2", fecha: t2,
    base_precio: "EUR_UD", precio_unitario_observado: d(3), importe_linea: d(3), estado: "VALIDADA" },
]);
priceDb.avisos.insertMany([
  { aviso_id: "stale", tipo: "CAMBIO_PRECIO", estado: "SUSTITUIDO", producto_id: "p",
    observacion_id: "o1", base_precio: "EUR_UD", precio_anterior: d(2), precio_nuevo: d("2.50"),
    fecha_observacion: t1, version: NumberInt(2) },
  { aviso_id: "current", tipo: "CAMBIO_PRECIO", estado: "PENDIENTE", producto_id: "p",
    observacion_id: "o2", base_precio: "EUR_UD", precio_anterior: d(2), precio_nuevo: d(3),
    fecha_observacion: t2, version: NumberInt(1) },
]);
priceDb.lista_activa.insertMany([
  { linea_id: "casa", compra_id: "active", producto_id: "p", destino: "CASA", modalidad: "UD",
    version: NumberInt(1), cantidad_prevista: d(3), cantidad_pendiente: d(2), cantidad_recogida: d(1),
    cantidad_descartada: d(0), base_precio: "EUR_UD", precio_referencia: d(2),
    subtotal_pendiente: d(4), subtotal_recogido: d(2) },
  { linea_id: "abuela", compra_id: "active", producto_id: "p", destino: "ABUELA", modalidad: "UD",
    version: NumberInt(1), cantidad_prevista: d(1), cantidad_pendiente: d(1), cantidad_recogida: d(0),
    cantidad_descartada: d(0), base_precio: "EUR_UD", precio_referencia: d(2), precio_provisional: d(4),
    subtotal_pendiente: d(4), subtotal_recogido: d(0) },
]);
checkPrice("ticket observations alone do not change accepted price",
  eqPrice(priceDb.productos.findOne({ producto_id: "p" }).precio_actual, 2));
const pa = db.getMongo().startSession();
const pb = db.getMongo().startSession();
const pda = pa.getDatabase(priceName);
const pdb = pb.getDatabase(priceName);
const optPrice = { readConcern: { level: "snapshot" }, writeConcern: { w: "majority" } };
const casaFilter = { compra_id: "active", linea_id: "casa" };
const totalsStage = { $set: {
  subtotal_pendiente: { $multiply: ["$cantidad_pendiente", { $ifNull: ["$precio_provisional", "$precio_referencia"] }] },
  subtotal_recogido: { $multiply: ["$cantidad_recogida", { $ifNull: ["$precio_provisional", "$precio_referencia"] }] },
}};
const addPipeline = [{ $set: {
  cantidad_prevista: { $add: ["$cantidad_prevista", d(1)] },
  cantidad_pendiente: { $add: ["$cantidad_pendiente", d(1)] },
  version: { $add: ["$version", NumberInt(1)] },
}}, totalsStage];
try {
  pa.startTransaction(optPrice);
  const aBefore = pda.lista_activa.findOne(casaFilter);
  pb.startTransaction(optPrice);
  const bBefore = pdb.lista_activa.findOne(casaFilter);
  checkPrice("both sessions read old price before acceptance",
    eqPrice(aBefore.precio_referencia, 2) && eqPrice(bBefore.precio_referencia, 2));
  const alert = pda.avisos.findOne({ aviso_id: "current", estado: "PENDIENTE", version: NumberInt(1) });
  const observation = pda.historico_precios.findOne({ observacion_id: alert.observacion_id,
    producto_id: alert.producto_id, base_precio: alert.base_precio, estado: "VALIDADA" });
  checkPrice("accepted notice matches validated newer observation",
    !!observation && eqPrice(observation.precio_unitario_observado, 3) && observation.fecha > t0);
  const changed = pda.productos.updateOne({ producto_id: "p", base_precio: "EUR_UD",
    precio_actual: alert.precio_anterior, fecha_precio: { $lt: observation.fecha }, version: NumberInt(1) },
    { $set: { precio_actual: observation.precio_unitario_observado, fecha_precio: observation.fecha,
      observacion_precio_id: observation.observacion_id }, $inc: { version: NumberInt(1) } });
  checkPrice("one comparable reference price updated", changed.modifiedCount === 1);
  const accepted = pda.avisos.updateOne({ aviso_id: "current", estado: "PENDIENTE", version: NumberInt(1) },
    { $set: { estado: "ACEPTADO", fecha_resolucion: new Date() }, $inc: { version: NumberInt(1) } });
  checkPrice("one pending notice accepted", accepted.modifiedCount === 1);
  const recalc = pda.lista_activa.updateMany({ compra_id: "active", producto_id: "p", base_precio: "EUR_UD" },
    [{ $set: { precio_referencia: observation.precio_unitario_observado,
      version: { $add: ["$version", NumberInt(1)] } } }, totalsStage]);
  checkPrice("both active destinations recalculated", recalc.modifiedCount === 2);
  pda.operaciones_idempotentes.insertOne({ operacion_id: "accept-price", aviso_id: "current", resultado: d(3) });
  pa.commitTransaction();
  let conflict = null;
  try { pdb.lista_activa.updateOne(casaFilter, addPipeline); }
  catch (error) { conflict = Number(error.code); if (conflict !== 112) throw error; }
  checkPrice("overlapping addition receives write conflict", conflict === 112);
  pb.abortTransaction();
  const afterAcceptance = priceDb.lista_activa.findOne(casaFilter);
  checkPrice("acceptance alone preserves quantities and updates pending and cart estimates",
    eqPrice(afterAcceptance.cantidad_pendiente, 2) && eqPrice(afterAcceptance.cantidad_recogida, 1) &&
    eqPrice(afterAcceptance.subtotal_pendiente, 6) && eqPrice(afterAcceptance.subtotal_recogido, 3));
  pb.startTransaction(optPrice);
  const fresh = pdb.lista_activa.findOne(casaFilter);
  checkPrice("retry reads current reference price three", eqPrice(fresh.precio_referencia, 3));
  const added = pdb.lista_activa.updateOne(casaFilter, addPipeline);
  checkPrice("retry adds one unit", added.modifiedCount === 1);
  pdb.operaciones_idempotentes.insertOne({ operacion_id: "add-unit", compra_id: "active", resultado: d(3) });
  pb.commitTransaction();
  const casa = priceDb.lista_activa.findOne(casaFilter);
  const abuela = priceDb.lista_activa.findOne({ compra_id: "active", linea_id: "abuela" });
  checkPrice("CASA has three pending and one collected, estimated nine plus three",
    eqPrice(casa.cantidad_pendiente, 3) && eqPrice(casa.cantidad_recogida, 1) &&
    eqPrice(casa.cantidad_prevista, 4) && eqPrice(casa.subtotal_pendiente, 9) && eqPrice(casa.subtotal_recogido, 3));
  checkPrice("ABUELA retains provisional four and quantity one",
    eqPrice(abuela.precio_referencia, 3) && eqPrice(abuela.precio_provisional, 4) &&
    eqPrice(abuela.cantidad_pendiente, 1) && eqPrice(abuela.subtotal_pendiente, 4));
  const totals = priceDb.lista_activa.aggregate([{ $match: { compra_id: "active" } },
    { $group: { _id: null, total: { $sum: { $add: ["$subtotal_pendiente", "$subtotal_recogido"] } } } }]).toArray();
  checkPrice("active total is sixteen using Decimal128", totals.length === 1 && eqPrice(totals[0].total, 16));
  const staleNotice = priceDb.avisos.findOne({ aviso_id: "stale", estado: "PENDIENTE" });
  checkPrice("superseded notice cannot be selected for acceptance", staleNotice === null);
  const product = priceDb.productos.findOne({ producto_id: "p" });
  checkPrice("new accepted price and observation remain current",
    eqPrice(product.precio_actual, 3) && product.observacion_precio_id === "o2" &&
    priceDb.avisos.findOne({ aviso_id: "current" }).estado === "ACEPTADO");
  const frozen = priceDb.compras.findOne({ compra_id: "closed" });
  const frozenDetail = priceDb.detalle_compras.findOne({ detalle_id: "closed-detail" });
  checkPrice("closed estimate and real ticket total remain unchanged",
    eqPrice(frozen.estimado_cierre_total, 2) && eqPrice(frozen.total_ticket, 2) &&
    eqPrice(frozenDetail.importe_estimado_cierre, 2));
  checkPrice("all three historical observations retain original prices",
    Number(priceDb.historico_precios.countDocuments({})) === 3 &&
    eqPrice(priceDb.historico_precios.findOne({ observacion_id: "o0" }).precio_unitario_observado, 2) &&
    eqPrice(priceDb.historico_precios.findOne({ observacion_id: "o1" }).precio_unitario_observado, 2.5) &&
    eqPrice(priceDb.historico_precios.findOne({ observacion_id: "o2" }).precio_unitario_observado, 3));
  checkPrice("exactly two committed operation records", Number(priceDb.operaciones_idempotentes.countDocuments({})) === 2);
} finally { pb.endSession(); pa.endSession(); }
print("Controlled price checks passed in " + priceName);
