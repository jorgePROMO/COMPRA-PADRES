// From the repository root: mongosh <connection> --file db/03-prueba-esquema.mongodb.js
const testDb = db.getSiblingDB("compra_padres_g2_" + new ObjectId().toHexString().slice(-20));
process.env.COMPRA_PADRES_SCHEMA_DB = testDb.getName();

function initialize() {
  load("db/01-indices.mongodb.js");
  load("db/02-validadores-configuracion.mongodb.js");
}

function rejects(code, operation) {
  try {
    operation();
  } catch (error) {
    assert.eq(code, error.code);
    return;
  }
  throw new Error("Expected MongoDB error " + code);
}

initialize();
assert.eq(10, testDb.getCollectionNames().length);
assert.eq(14, testDb.configuracion.countDocuments({}));
assert.eq(false, testDb.configuracion.findOne({ clave: "ingesta_habilitada" }).valor);

const purchase = { compra_id: "test-1", estado: "ABIERTA", version: NumberInt(1) };
testDb.compras.insertOne(purchase);
rejects(11000, () => testDb.compras.insertOne({
  compra_id: "test-2", estado: "ABIERTA", version: NumberInt(1),
}));

const line = {
  linea_id: "line-1", compra_id: "test-1", producto_id: "product-1",
  destino: "CASA", modalidad: "UD", version: NumberInt(1),
  cantidad_prevista: NumberDecimal("2"), cantidad_pendiente: NumberDecimal("2"),
  cantidad_recogida: NumberDecimal("0"), cantidad_descartada: NumberDecimal("0"),
};
testDb.lista_activa.insertOne({ ...line });
rejects(11000, () => testDb.lista_activa.insertOne({ ...line, linea_id: "duplicate" }));
for (const invalid of [
  { provisional_id: "provisional-1" },
  { producto_id: null },
  { cantidad_pendiente: NumberDecimal("-1") },
  { cantidad_pendiente: NumberDecimal("1.5") },
  { modalidad: "KG", cantidad_pendiente: NumberDecimal("1.0001") },
]) {
  rejects(121, () => testDb.lista_activa.insertOne({ ...line, ...invalid, linea_id: "invalid" }));
}

testDb.configuracion.updateOne({ clave: "habituales_max" }, { $set: { valor: NumberInt(19) } });
initialize();
assert.eq(19, Number(testDb.configuracion.findOne({ clave: "habituales_max" }).valor));
assert.eq(1, testDb.lista_activa.countDocuments({}));
assert.eq(1, testDb.compras.countDocuments({}));
print("Schema checks passed in " + testDb.getName());
