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


initialize();
expectEqual(10, testDb.getCollectionNames().length, "10 collections");
expectEqual(14, Number(testDb.configuracion.countDocuments({})), "14 configuration values");
expectEqual(false, testDb.configuracion.findOne({ clave: "ingesta_habilitada" }).valor, "ingestion disabled");

const purchase = { compra_id: "test-1", estado: "ABIERTA", version: NumberInt(1) };
testDb.compras.insertOne(purchase);


const line = {
  linea_id: "line-1", compra_id: "test-1", producto_id: "product-1",
  destino: "CASA", modalidad: "UD", version: NumberInt(1),
  cantidad_prevista: NumberDecimal("2"), cantidad_pendiente: NumberDecimal("2"),
  cantidad_recogida: NumberDecimal("0"), cantidad_descartada: NumberDecimal("0"),
};
testDb.lista_activa.insertOne({ ...line });
// Execute database calls directly in mongosh script scope, without explicit await.
const negativeCases = [
  { collection: "compras", code: 11000, label: "duplicate open purchase",
    document: { compra_id: "test-2", estado: "ABIERTA", version: NumberInt(1) } },
  { collection: "lista_activa", code: 11000, label: "duplicate active line",
    document: { ...line, linea_id: "duplicate" } },
];
const invalidCases = [
  { label: "both references", patch: { provisional_id: "provisional-1" } },
  { label: "no reference", patch: { producto_id: null } },
  { label: "negative quantity", patch: { cantidad_pendiente: NumberDecimal("-1") } },
  { label: "fractional units", patch: { cantidad_pendiente: NumberDecimal("1.5") } },
  { label: "excess kg precision", patch: { modalidad: "KG", cantidad_pendiente: NumberDecimal("1.0001") } },
];
for (const [i, invalid] of invalidCases.entries()) {
  negativeCases.push({
    collection: "lista_activa", code: 121, label: invalid.label,
    document: { ...line, linea_id: "invalid-" + i, producto_id: "invalid-product-" + i, ...invalid.patch },
  });
}
for (const test of negativeCases) {
  let actualCode = null;
  try {
    testDb.getCollection(test.collection).insertOne(test.document);
  } catch (error) {
    actualCode = Number(error.code);
    if (actualCode !== test.code) throw error;
  }
  expectEqual(test.code, actualCode, test.label);
}

testDb.configuracion.updateOne({ clave: "habituales_max" }, { $set: { valor: NumberInt(19) } });
initialize();
expectEqual(19, Number(testDb.configuracion.findOne({ clave: "habituales_max" }).valor), "configuration preserved");
expectEqual(1, Number(testDb.lista_activa.countDocuments({})), "active line preserved");
expectEqual(1, Number(testDb.compras.countDocuments({})), "purchase preserved");
print("Schema checks passed in " + testDb.getName());
