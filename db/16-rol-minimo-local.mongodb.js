// Only disposable CI replica; all credentials here are deliberately fictitious.
const hello=db.adminCommand({hello:1});
if(process.env.CP_LOCAL_G2!=="true"||hello.setName!=="rs0"||hello.me!=="127.0.0.1:27017")throw Error("Local fixture only");
const name="compra_padres_g2_0123456789abcdef0123",a=db.getSiblingDB("admin"),t=db.getSiblingDB(name);
const matrix=JSON.parse(require("fs").readFileSync("/schema/16-matriz-rol-minimo.json","utf8"));
if(Object.keys(matrix).length!==13||t.configuracion.findOne({clave:"ingesta_habilitada"})?.valor!==false)throw Error("Unexpected fixture");
a.createRole({role:"ci_minimum",privileges:Object.entries(matrix).map(([collection,actions])=>({resource:{db:name,collection},actions})),roles:[]});
a.createUser({user:"ci_admin",pwd:"ci-fixture-admin-only",roles:[{role:"root",db:"admin"}]});
a.createUser({user:"ci_runtime",pwd:"ci-fixture-runtime-only",roles:[{role:"ci_minimum",db:"admin"}]});
const hash=require("crypto").createHash("sha256").update("A".repeat(43)).digest("hex");
t.dispositivos.insertOne({dispositivo_id:"ci_minimum_device",estado:"PENDIENTE",creado_en:new Date(),version:NumberInt(1),preferencias_push:{general:false,cambios_precio:false,nuevos_productos:false,ticket_pendiente:false,compra_finalizada:false},alta_hash:hash,alta_expira_en:new Date(Date.now()+600000)});
print("CI-only role and credentials prepared");
