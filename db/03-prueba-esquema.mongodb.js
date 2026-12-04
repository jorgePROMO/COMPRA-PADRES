// From the repository root: mongosh <connection> --file db/03-prueba-esquema.mongodb.js
const testDb = db.getSiblingDB("compra_padres_g2_" + new ObjectId().toHexString().slice(-20));
process.env.COMPRA_PADRES_SCHEMA_DB = testDb.getName();
print("Test database: " + testDb.getName());

function expectEqual(expected, actual, label) {
  if (actual !== expected) {
    throw new Error(label + ": expected " + expected + ", got " + actual);
  }
  print("OK: " + label);
}

function initialize() {
  load("db/01-indices.mongodb.js");
  print("Indexes initialized");
  load("db/02-validadores-configuracion.mongodb.js");
  print("Validators and configuration initialized");
}

async function rejects(code, collection, document, label) {
  try {
    await collection.insertOne(document);
  } catch (error) {
    if (Number(error.code) !== code) throw error;
    print("OK: " + label + " (rejected with " + code + ")");
    return;
  }
  throw new Error(label + ": expected MongoDB error " + code);
}

initialize();
expectEqual(10, testDb.getCollectionNames().length, "10 collections");
expectEqual(14, Number(testDb.configuracion.countDocuments({})), "14 configuration values");
expectEqual(false, testDb.configuracion.findOne({ clave: "ingesta_habilitada" }).valor, "ingestion disabled");

const purchase = { compra_id: "test-1", estado: "ABIERTA", version: NumberInt(1) };
testDb.compras.insertOne(purchase);
await rejects(11000, testDb.compras, {
  compra_id: "test-2", estado: "ABIERTA", version: NumberInt(1),
}, "duplicate open purchase");

const line = {
  linea_id: "line-1", compra_id: "test-1", producto_id: "product-1",
  destino: "CASA", modalidad: "UD", version: NumberInt(1),
  cantidad_prevista: NumberDecimal("2"), cantidad_pendiente: NumberDecimal("2"),
  cantidad_recogida: NumberDecimal("0"), cantidad_descartada: NumberDecimal("0"),
};
testDb.lista_activa.insertOne({ ...line });
await rejects(11000, testDb.lista_activa, { ...line, linea_id: "duplicate" }, "duplicate active line");
for (const invalid of [
  { provisional_id: "provisional-1" },
  { producto_id: null },
  { cantidad_pendiente: NumberDecimal("-1") },
  { cantidad_pendiente: NumberDecimal("1.5") },
  { modalidad: "KG", cantidad_pendiente: NumberDecimal("1.0001") },
]) {
  await rejects(121, testDb.lista_activa, { ...line, ...invalid, linea_id: "invalid" }, "invalid line " + EJSON.stringify(invalid));
}

testDb.configuracion.updateOne({ clave: "habituales_max" }, { $set: { valor: NumberInt(19) } });
initialize();
expectEqual(19, Number(testDb.configuracion.findOne({ clave: "habituales_max" }).valor), "configuration preserved");
expectEqual(1, Number(testDb.lista_activa.countDocuments({})), "active line preserved");
expectEqual(1, Number(testDb.compras.countDocuments({})), "purchase preserved");
print("Schema checks passed in " + testDb.getName());
