// Full schema restoration check, CI fixture only. Never connect to Atlas here.
const source="compra_padres_g2_0123456789abcdef0123",target="compra_padres_g2_abcdef0123456789abcd";
const hello=db.adminCommand({hello:1});
if(process.env.CP_LOCAL_G2!=="true"||hello.setName!=="rs0"||hello.me!=="127.0.0.1:27017")throw Error("Local fixture only");
const src=db.getSiblingDB(source),dst=db.getSiblingDB(target);
function stable(v){if(v===null||typeof v!=="object")return v;if(Array.isArray(v))return v.map(stable);return Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])]));}
function canon(v){return JSON.stringify(stable(EJSON.serialize(v,{relaxed:false})));}
let n=0;
function check(name,condition){if(!condition)throw Error("FAIL "+name);n++;print("OK G2 BACKUP: "+name);}
const names=src.getCollectionNames().sort();
check("13 collections",names.length===13&&canon(names)===canon(dst.getCollectionNames().sort()));
check("all thirteen collections have sample records",names.every(name=>src.getCollection(name).countDocuments({})>0));
for(const name of names){
 const a=src.getCollection(name),b=dst.getCollection(name);
 check(name+" BSON contents",canon(a.find({}).sort({_id:1}).toArray())===canon(b.find({}).sort({_id:1}).toArray()));
 // Preserve compound index key order: compare key entries as an ordered array.
 const indexes=c=>c.getIndexes().sort((x,y)=>x.name.localeCompare(y.name)).map(x=>({...x,key:Object.entries(x.key)}));
 check(name+" indexes",canon(indexes(a))===canon(indexes(b)));
 check(name+" collection options",canon(src.getCollectionInfos({name})[0].options)===canon(dst.getCollectionInfos({name})[0].options));
}
check("ingestion still disabled",dst.configuracion.findOne({clave:"ingesta_habilitada"}).valor===false);
check("one open and one closed purchase",dst.compras.countDocuments({estado:"ABIERTA"})===1&&dst.compras.countDocuments({estado:"CERRADA"})===1);
check("four pending units restored",dst.lista_activa.find().toArray().reduce((n,l)=>n+Number(l.cantidad_pendiente.toString()),0)===4);
check("historical quantity and total preserved",dst.detalle_compras.countDocuments({})===1&&Number(dst.detalle_compras.findOne().cantidad_recogida.toString())===2&&Number(dst.detalle_compras.findOne().importe_estimado_cierre.toString())===3);
check("operation ledger nonempty",dst.operaciones_idempotentes.countDocuments({})>0);
check("revoked and active device states restored",dst.dispositivos.countDocuments({estado:"REVOCADO"})===2&&dst.dispositivos.countDocuments({estado:"ACTIVO"})===2&&dst.dispositivos.countDocuments({estado:"PENDIENTE"})===1&&dst.dispositivos.findOne({dispositivo_id:"ci_race_revocation"}).estado==="REVOCADO"&&dst.dispositivos.findOne({dispositivo_id:"ci_session_expired"}).creado_en.getTime()<Date.now()-365*86400000);
print("G2 full-schema restore checks passed: "+n);
