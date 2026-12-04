// G2-16: compare a quiescent fictitious source and a restored copy.
const source = process.env.COMPRA_PADRES_BACKUP_SOURCE;
const target = process.env.COMPRA_PADRES_BACKUP_TARGET;
const pattern = /^compra_padres_g2_[0-9a-f]{20}$/;
if (!pattern.test(source ?? "") || !pattern.test(target ?? "") || source === target) {
  throw new Error("Two different fictitious database names are required");
}
const src = db.getSiblingDB(source);
const dst = db.getSiblingDB(target);
function checkBackup(label, condition) {
  if (!condition) throw new Error("FAIL: " + label);
  print("OK: " + label);
}
function canon(value) {
  return EJSON.stringify(value, { relaxed: false });
}
const srcNames = src.getCollectionNames().sort();
const dstNames = dst.getCollectionNames().sort();
checkBackup("collection names match", srcNames.length === 11 && canon(srcNames) === canon(dstNames));
for (const name of srcNames) {
  const sc = src.getCollection(name);
  const dc = dst.getCollection(name);
  const sd = sc.find({}).sort({ _id: 1 }).toArray();
  const dd = dc.find({}).sort({ _id: 1 }).toArray();
  checkBackup(name + ": complete BSON documents match", canon(sd) === canon(dd));
  const si = sc.getIndexes().sort((x,y) => x.name.localeCompare(y.name));
  const di = dc.getIndexes().sort((x,y) => x.name.localeCompare(y.name));
  checkBackup(name + ": index definitions match", canon(si) === canon(di));
  const so = src.getCollectionInfos({ name })[0].options;
  const dob = dst.getCollectionInfos({ name })[0].options;
  checkBackup(name + ": collection options and validators match", canon(so) === canon(dob));
}
checkBackup("restored ingestion disabled", dst.configuracion.findOne({ clave: "ingesta_habilitada" }).valor === false);
checkBackup("restored operation records preserved", Number(dst.operaciones_idempotentes.countDocuments({})) === 2);
const line = dst.lista_activa.findOne({ linea_id: "race-line" });
checkBackup("restored concurrent quantity and version preserved", !!line &&
  Number(line.cantidad_pendiente.toString()) === 5 && Number(line.version) === 3);
print("Backup restore comparison passed");
