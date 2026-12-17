"use strict";
// Real application handlers, real isolated local MongoDB replica set, no remote credentials.
const assert=require("node:assert/strict");
const {MongoClient,Int32}=require("mongodb");
const {createServer}=require("node:http");
const {randomUUID,randomBytes,createHash}=require("node:crypto");
const name="compra_padres_g2_0123456789abcdef0123";
if(process.env.GITHUB_ACTIONS!=="true"||process.env.CP_LOCAL_G2!=="true")throw Error("Isolated CI only");
const client=new MongoClient("mongodb://127.0.0.1:27017/?replicaSet=rs0&directConnection=true",{serverSelectionTimeoutMS:10000});
const db=client.db(name);
const fakeOrigin="https://ci.example.test";
process.env.APP_ORIGIN=fakeOrigin;
delete process.env.PUSH_TEST_ENABLED;delete process.env.TICKET_TEST_UPLOADS;
const dbPath=require.resolve("../lib/db.cjs");
// Inject the local connection only; the actual API, auth and business code are unchanged.
let databaseCalls=0, databaseUnavailable=false;
require.cache[dbPath]={id:dbPath,filename:dbPath,loaded:true,exports:{database:async()=>{databaseCalls++;if(databaseUnavailable)throw Error('fixture database unavailable');return {client,db};}}};
const handler=require("../api/compra.js"), ticket=require("../api/ticket.js"),push=require("../api/push.js"),A=require("../lib/auth.cjs");
const token=()=>randomBytes(32).toString("base64url"),hash=x=>createHash("sha256").update(x).digest("hex");
const prefs={general:false,cambios_precio:false,nuevos_productos:false,ticket_pendiente:false,compra_finalizada:false};
let checks=0,server,base;
function check(name,condition){assert.ok(condition,name);checks++;console.log("OK G2 HTTP:",name);}
async function call(route,{cookie,body,origin=fakeOrigin,endpoint="compra"}={}){
 const headers={};if(cookie)headers.Cookie=cookie;
 if(body!==undefined){headers.Origin=origin;headers["Content-Type"]="application/json";}
 const res=await fetch(base+"/api/"+endpoint+"?route="+route,{method:body===undefined?"GET":"POST",headers,body:body===undefined?undefined:JSON.stringify(body)});
 return {status:res.status,data:await res.json(),cookie:res.headers.get("set-cookie"),cache:res.headers.get("cache-control")};
}
const mutation=(cookie,body)=>call("mutate",{cookie,body});
const state=async cookie=>{const r=await call("state",{cookie});assert.equal(r.status,200);return r.data;};
const op=(purchaseId,action,fields)=>({operationId:randomUUID(),purchaseId,action,...fields});
async function main(){
 try{
  await client.connect();
  check("isolated schema, ingestion disabled",(await db.collection("configuracion").findOne({clave:"ingesta_habilitada"}))?.valor===false&&(await db.listCollections().toArray()).length===13);
  check("empty initial purchase",await db.collection("compras").countDocuments({estado:"ABIERTA"})===1&&await db.collection("lista_activa").countDocuments({})===0);
  const codes=[token(),token(),token()]; const ids=["ci_a","ci_b","ci_expired"];
  await db.collection("dispositivos").insertMany(ids.map((id,i)=>({dispositivo_id:id,estado:"PENDIENTE",creado_en:new Date(),version:new Int32(1),preferencias_push:prefs,alta_hash:hash(codes[i]),alta_expira_en:new Date(Date.now()+(i===2?-1000:600000))})));
  server=createServer((req,res)=>{const path=req.url.split("?")[0];const h=path==="/api/ticket"?ticket:path==="/api/push"?push:handler;h(req,res).catch(()=>{res.statusCode=500;res.end("{}");});});
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));base="http://127.0.0.1:"+server.address().port;
  check("anonymous role audit denied",(await call("auditRole",{body:{}})).status===401);
  check("anonymous state denied",(await call("state")).status===401);
  check("anonymous history denied",(await call("history")).status===401);
  check("anonymous tickets denied",(await call("x",{endpoint:"ticket"})).status===401);
  check("anonymous privacy audit denied",(await call("auditOriginals",{endpoint:"ticket"})).status===401);
  check("anonymous original denied",(await call("original&id=fixture",{endpoint:"ticket"})).status===401);
  check("anonymous push settings denied",(await call("x",{endpoint:"push"})).status===401);
  check("malformed enrollment rejected",(await call("enroll",{body:{token:"invalid"}})).status===401);
  check("anonymous and malformed requests never reach database",databaseCalls===0);
  check("wrong origin rejected",(await call("enroll",{body:{token:codes[0]},origin:"https://invalid.example"})).status===403);
  check("expired token rejected",(await call("enroll",{body:{token:codes[2]}})).status===401);
  const enroll=await Promise.all([call("enroll",{body:{token:codes[0]}}),call("enroll",{body:{token:codes[0]}})]);
  check("same enrollment simultaneously used once",enroll.filter(x=>x.status===200).length===1&&enroll.filter(x=>x.status===401).length===1);
  const ea=enroll.find(x=>x.status===200),eb=await call("enroll",{body:{token:codes[1]}});
  check("cookie security and no-store",["Path=/","HttpOnly","Secure","SameSite=Strict"].every(x=>ea.cookie.includes(x))&&ea.cache.includes("no-store"));
  const ca=ea.cookie.split(";")[0],cb=eb.cookie.split(";")[0];
  check("two independent sessions",eb.status===200&&ca!==cb);
  check("role audit disabled outside preview",(await call("auditRole",{cookie:ca,body:{}})).status===404);
  check("privacy audit disabled outside preview",(await call("auditOriginals",{endpoint:"ticket",cookie:ca})).status===404);
  check("authorized missing original returns 404",(await call("original&id=missing",{endpoint:"ticket",cookie:ca})).status===404);
  check("code replay rejected",(await call("enroll",{body:{token:codes[0]}})).status===401);
  check("duplicate cookie rejected",(await call("state",{cookie:ca+"; "+ca})).status===401);
  const initial=await state(ca),id=initial.purchaseId;
  const add=(quantity,destination="CASA")=>op(id,"add",{productId:null,name:"G2 FICTICIO",mode:"UD",destination,quantity:String(quantity)});
  check("anonymous mutation rejected",(await mutation(undefined,add(1))).status===401);
  const x=add(2),y=add(3);
  const both=await Promise.all([mutation(ca,x),mutation(cb,y)]);
  check("concurrent increments both accepted",both.every(x=>x.status===200));
  let st=await state(ca);
  check("concurrent increments persist exactly five",st.lines.length===1&&st.lines[0].pending==="5.000"&&st.version===initial.version+2);
  check("same operation replay succeeds",(await mutation(ca,x)).data.replayed===true);
  check("same ID changed payload rejected",(await mutation(ca,{...x,quantity:"9"})).status===409);
  check("same ID other session rejected",(await mutation(cb,x)).status===409);
  check("replays leave quantity and version intact",(await state(cb)).version===st.version&&(await state(cb)).lines[0].pending==="5.000");
  const l=st.lines[0];
  check("stale edit rejected",(await mutation(ca,op(id,"pick",{lineId:l.id,version:l.version-1,quantity:"1",discard:false}))).status===409);
  check("stale edit rolls back purchase bump",(await state(ca)).version===st.version);
  const bad=op(id,"pick",{lineId:l.id,version:l.version,quantity:"9",discard:false});
  check("invalid quantity rolls back",(await mutation(ca,bad)).status===409&&(await state(ca)).version===st.version&&await db.collection("operaciones_idempotentes").countDocuments({operacion_id:bad.operationId})===0);
  check("pick two of five",(await mutation(ca,op(id,"pick",{lineId:l.id,version:l.version,quantity:"2",discard:false}))).status===200);
  st=await state(cb);
  check("partial pickup conserved",st.lines[0].pending==="3.000"&&st.lines[0].cart==="2.000");
  const lost=add(1,"ABUELA");await mutation(cb,lost); // simulate loss of response, then replay
  check("lost response replay",(await mutation(cb,lost)).data.replayed===true);
  st=await state(ca);check("no extra unit after lost response",st.lines.find(l=>l.destination==="ABUELA").pending==="1.000");
  const casa=st.lines.find(l=>l.destination==="CASA");
  check("shared provisional price accepted",(await mutation(ca,op(id,"price",{lineId:casa.id,version:casa.version,purchaseVersion:st.version,price:"1.50"}))).status===200);
  st=await state(cb);check("price estimates consistent",st.totals.CASA===750&&st.totals.ABUELA===150&&st.totals.cart===300&&st.totals.pending===600);
  const closes=[op(id,"close",{version:st.version,keep:true}),op(id,"close",{version:st.version,keep:true})];
  const result=await Promise.all([mutation(ca,closes[0]),mutation(cb,closes[1])]);
  check("concurrent close exactly one wins",result.filter(x=>x.status===200).length===1&&result.filter(x=>x.status===409).length===1);
  const win=result.findIndex(x=>x.status===200),wc=win===0?ca:cb;
  const next=await state(cb);
  check("one open and one closed purchase",await db.collection("compras").countDocuments({estado:"ABIERTA"})===1&&await db.collection("compras").countDocuments({estado:"CERRADA"})===1);
  check("four pending carried without provisional",next.purchaseId!==id&&next.lines.reduce((a,l)=>a+Number(l.pending),0)===4&&next.lines.every(l=>l.provisional===null&&l.cart==="0.000"));
  const history=await db.collection("detalle_compras").find({compra_id:id}).toArray();
  check("single immutable historical detail",history.length===1&&Number(history[0].cantidad_recogida.toString())===2&&Number(history[0].importe_estimado_cierre.toString())===3);
  check("close replay returns success",(await mutation(wc,closes[win])).data.replayed===true);
  check("late old-purchase operation rejected",(await mutation(ca,add(1))).status===409);
  check("next purchase unchanged",(await state(ca)).version===next.version);
  await db.collection("dispositivos").updateOne({dispositivo_id:ids[0]},{$set:{estado:"REVOCADO",revocado_en:new Date()},$unset:{sesion_hash:"",suscripcion_cifrada:""},$inc:{version:new Int32(1)}});
  check("revoked session cannot read or write",(await call("state",{cookie:ca})).status===401&&(await mutation(ca,op(next.purchaseId,"add",{productId:null,name:"G2 FICTICIO",destination:"CASA",mode:"UD",quantity:"1"}))).status===401);
  check("other session unaffected",(await state(cb)).purchaseId===next.purchaseId);
  // Simulated connection-acquisition failure, not a remote Atlas outage.
  const beforeOutage=await state(cb),outageOp=op(next.purchaseId,"add",{productId:null,name:"OUTAGE FICTICIO",destination:"CASA",mode:"UD",quantity:"1"});
  databaseUnavailable=true;
  try{
   const failed=await mutation(cb,outageOp),read=await call("state",{cookie:cb});
   check("database unavailable fails closed on write and read",failed.status===503&&read.status===503&&failed.cache.includes("no-store")&&read.cache.includes("no-store"));
   check("unavailable database returns generic errors",typeof failed.data.error==="string"&&!failed.data.error.includes("fixture database unavailable")&&typeof read.data.error==="string"&&!read.data.error.includes("fixture database unavailable"));
  }finally{databaseUnavailable=false;}
  check("outage did not change purchase or ledger",JSON.stringify(await state(cb))===JSON.stringify(beforeOutage)&&await db.collection("operaciones_idempotentes").countDocuments({operacion_id:outageOp.operationId})===0);
  check("connection restored and original state readable",(await state(cb)).purchaseId===next.purchaseId);
  // Absolute session expiry is enforced even if a stale browser still sends the cookie.
  const expired=token(),expiredCookie="__Host-cp_session="+expired;
  await db.collection("dispositivos").insertOne({dispositivo_id:"ci_session_expired",estado:"ACTIVO",creado_en:new Date(Date.now()-(A.SESSION_SECONDS+60)*1000),version:new Int32(1),preferencias_push:prefs,sesion_hash:hash(expired)});
  check("expired active session cannot read or write",(await call("state",{cookie:expiredCookie})).status===401&&(await mutation(expiredCookie,op(next.purchaseId,"add",{productId:null,name:"EXPIRED FICTICIO",destination:"CASA",mode:"UD",quantity:"1"}))).status===401);
  // The expired-session assertion must reach authentication in a valid Preview context.
  // Only for this GET: the injected DB remains the isolated replica and push stays disabled.
  const pushEnv=require("./fixtures/push-runtime-env.cjs").previewRuntimeEnv(name);
  const previous=Object.fromEntries(Object.keys(pushEnv).map(k=>[k,process.env[k]]));
  let expiredPush;
  try{Object.assign(process.env,pushEnv);expiredPush=await call("x",{cookie:expiredCookie,endpoint:"push"});}
  finally{for(const [k,v] of Object.entries(previous)){if(v===undefined)delete process.env[k];else process.env[k]=v;}}
  check("expired session cannot fetch push settings or tickets",expiredPush.status===401&&(await call("x",{cookie:expiredCookie,endpoint:"ticket"})).status===401);
  check("expired session leaves purchase unchanged",(await state(cb)).version===next.version);
  // Deterministic stale-snapshot race: read the valid session inside a transaction,
  // commit revocation outside it, then try the guarded write from the old snapshot.
  const raceToken=token(),raceReq={headers:{cookie:"__Host-cp_session="+raceToken}};
  await db.collection("dispositivos").insertOne({dispositivo_id:"ci_race_revocation",estado:"ACTIVO",creado_en:new Date(),version:new Int32(1),preferencias_push:prefs,sesion_hash:hash(raceToken)});
  const race=client.startSession();
  try{
    race.startTransaction({readConcern:{level:"snapshot"},writeConcern:{w:"majority"}});
    assert.equal((await A.device(db,raceReq,race)).dispositivo_id,"ci_race_revocation");
    await db.collection("dispositivos").updateOne({dispositivo_id:"ci_race_revocation"},{$set:{estado:"REVOCADO",revocado_en:new Date()},$unset:{sesion_hash:"",suscripcion_cifrada:""},$inc:{version:new Int32(1)}});
    await assert.rejects(A.guardWrite(db,raceReq,race),err=>err.code===112||err.hasErrorLabel?.("TransientTransactionError"));
    check("stale authorization snapshot conflicts with committed revocation",true);
  }finally{if(race.inTransaction())await race.abortTransaction();await race.endSession();}
  await assert.rejects(A.device(db,raceReq),err=>err.status===401);
  check("revocation survives conflict and retry",(await state(cb)).version===next.version);
  console.log("G2 real handler / local replica checks passed:",checks);
 }finally{if(server)await new Promise(resolve=>server.close(resolve));await client.close();}
}
main().catch(e=>{console.error("G2 FAIL:",e.message);process.exitCode=1;});
