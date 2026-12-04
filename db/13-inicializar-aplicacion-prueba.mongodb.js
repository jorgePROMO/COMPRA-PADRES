// Run only with an administrative credential in an isolated 13-collection test DB.
const target=process.env.COMPRA_PADRES_SCHEMA_DB;
if(!/^compra_padres_g2_[0-9a-f]{20}$/.test(target??""))throw Error("Fictitious database required");
const appDb=db.getSiblingDB(target);
if(appDb.getCollectionNames().length!==13 || appDb.configuracion.findOne({clave:"ingesta_habilitada"})?.valor!==false)throw Error("Initialize isolated schema first");
if(!appDb.compras.findOne({estado:"ABIERTA"}))appDb.compras.insertOne({compra_id:"initial_"+new ObjectId().toHexString(),estado:"ABIERTA",version:NumberInt(1),fecha_apertura:new Date()});
print("Open purchase ready. Enrollment tokens must be generated separately and stored only as hashes.");
