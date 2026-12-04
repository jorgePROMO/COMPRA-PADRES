// Controlled overlap of two real server transactions; no actual family data.
// From repository root: mongosh <connection> --file db/05-prueba-concurrencia.mongodb.js
const raceName = "compra_padres_g2_" + new ObjectId().toHexString().slice(-20);
process.env.COMPRA_PADRES_SCHEMA_DB = raceName;
const raceDb = db.getSiblingDB(raceName);
print("Concurrency test database: " + raceName);
load("db/01-indices.mongodb.js");
load("db/02-validadores-configuracion.mongodb.js");
function checkRace(label, condition) {
  if (!condition) throw new Error("FAIL: " + label);
  print("OK: " + label);
}
raceDb.createCollection("operaciones_idempotentes");
raceDb.operaciones_idempotentes.createIndex({ operacion_id: 1 }, { unique: true });
raceDb.compras.insertOne({ compra_id: "race-purchase", estado: "ABIERTA", version: NumberInt(1) });
raceDb.lista_activa.insertOne({
  linea_id: "race-line", compra_id: "race-purchase", producto_id: "race-product",
  destino: "CASA", modalidad: "UD", version: NumberInt(1),
  cantidad_prevista: NumberDecimal("0"), cantidad_pendiente: NumberDecimal("0"),
  cantidad_recogida: NumberDecimal("0"), cantidad_descartada: NumberDecimal("0"),
});
const sessionA = db.getMongo().startSession();
const sessionB = db.getMongo().startSession();
const aDb = sessionA.getDatabase(raceName);
const bDb = sessionB.getDatabase(raceName);
const options = { readConcern: { level: "snapshot" }, writeConcern: { w: "majority" } };
const filter = { linea_id: "race-line", compra_id: "race-purchase", destino: "CASA" };
function incRace(n) {
  return { $inc: { cantidad_prevista: NumberDecimal(String(n)),
    cantidad_pendiente: NumberDecimal(String(n)), version: NumberInt(1) } };
}
const opA = { operacion_id: "add-a", compra_id: "race-purchase", linea_id: "race-line",
  destino: "CASA", cantidad: NumberInt(2), resultado: NumberInt(2) };
const opB = { operacion_id: "add-b", compra_id: "race-purchase", linea_id: "race-line",
  destino: "CASA", cantidad: NumberInt(3), resultado: NumberInt(5) };
try {
  sessionA.startTransaction(options);
  const initialA = aDb.lista_activa.findOne(filter);
  sessionB.startTransaction(options);
  const initialB = bDb.lista_activa.findOne(filter);
  checkRace("both open transactions read quantity zero",
    Number(initialA.cantidad_pendiente.toString()) === 0 &&
    Number(initialB.cantidad_pendiente.toString()) === 0);
  print("Overlap established: A and B have both read before either commits");
  const appliedA = aDb.lista_activa.updateOne(filter, incRace(2));
  checkRace("A increments by two", appliedA.modifiedCount === 1);
  aDb.operaciones_idempotentes.insertOne(opA);
  sessionA.commitTransaction();
  let conflictCode = null;
  try {
    bDb.lista_activa.updateOne(filter, incRace(3));
  } catch (error) {
    conflictCode = Number(error.code);
    if (conflictCode !== 112) throw error;
  }
  checkRace("overlapping B encounters write conflict 112", conflictCode === 112);
  // A write conflict aborts the server transaction; close client state before retry.
  sessionB.abortTransaction();
  checkRace("failed B did not add units",
    Number(raceDb.lista_activa.findOne(filter).cantidad_pendiente.toString()) === 2);
  checkRace("failed B did not record an operation",
    Number(raceDb.operaciones_idempotentes.countDocuments({ operacion_id: "add-b" })) === 0);
  sessionB.startTransaction(options);
  const freshB = bDb.lista_activa.findOne(filter);
  checkRace("B retry sees committed quantity two", Number(freshB.cantidad_pendiente.toString()) === 2);
  const appliedB = bDb.lista_activa.updateOne(filter, incRace(3));
  checkRace("B retry increments by three", appliedB.modifiedCount === 1);
  bDb.operaciones_idempotentes.insertOne(opB);
  sessionB.commitTransaction();
  const after = raceDb.lista_activa.findOne(filter);
  checkRace("both increments preserved, quantity five and version three",
    Number(after.cantidad_pendiente.toString()) === 5 &&
    Number(after.cantidad_prevista.toString()) === 5 &&
    Number(after.version) === 3 && after.destino === "CASA");
  // Simulate response discarded after successful commit and repeat same request.
  for (const replay of [{ quantity: 3, same: true }, { quantity: 4, same: false }]) {
    sessionB.startTransaction(options);
    const previous = bDb.operaciones_idempotentes.findOne({ operacion_id: "add-b" });
    if (!previous) throw new Error("Missing committed operation");
    const same = previous.compra_id === "race-purchase" && previous.linea_id === "race-line" &&
      previous.destino === "CASA" && Number(previous.cantidad) === replay.quantity;
    if (same) {
      checkRace("same request returns stored result five", replay.same && Number(previous.resultado) === 5);
      sessionB.commitTransaction();
    } else {
      checkRace("same operation ID with changed quantity rejected", !replay.same);
      sessionB.abortTransaction();
    }
  }
  const last = raceDb.lista_activa.findOne(filter);
  checkRace("replays did not change quantity or version",
    Number(last.cantidad_pendiente.toString()) === 5 && Number(last.version) === 3);
  checkRace("exactly two committed operation records",
    Number(raceDb.operaciones_idempotentes.countDocuments({})) === 2);
  load("db/01-indices.mongodb.js");
  load("db/02-validadores-configuracion.mongodb.js");
  checkRace("reinitialization preserves operation records",
    Number(raceDb.operaciones_idempotentes.countDocuments({})) === 2);
  checkRace("reinitialization preserves quantity and version",
    Number(raceDb.lista_activa.findOne(filter).cantidad_pendiente.toString()) === 5 &&
    Number(raceDb.lista_activa.findOne(filter).version) === 3);
} finally {
  sessionB.endSession();
  sessionA.endSession();
}
print("Controlled concurrency checks passed in " + raceName);
