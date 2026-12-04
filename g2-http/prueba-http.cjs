"use strict";
// G2 integration probe, never deploy this server or run it against production.
const { MongoClient, Int32 } = require("mongodb");
const { randomBytes, randomUUID, createHash } = require("node:crypto");
const { createServer } = require("node:http");
const assert = require("node:assert/strict");
const dbName=process.env.COMPRA_PADRES_ALLOWED_TEST_DB;
const host=process.env.COMPRA_PADRES_TEST_HOST;
const user=process.env.COMPRA_PADRES_TEST_USER;
const password=process.env.COMPRA_PADRES_TEST_PASSWORD;
if(!/^compra_padres_g2_[0-9a-f]{20}$/.test(dbName ?? "") ||
   !/^[a-z0-9.-]+\.mongodb\.net$/.test(host ?? "") ||
   user!=="compra_padres_runtime_test" || !password) throw Error("Fictitious database and restricted credentials required");
delete process.env.COMPRA_PADRES_TEST_PASSWORD;
const options={auth:{username:user,password},authSource:"admin",tls:true,
  tlsAllowInvalidCertificates:false,tlsAllowInvalidHostnames:false,
  maxPoolSize:4,serverSelectionTimeoutMS:10000,connectTimeoutMS:10000};
const uri="mongodb+srv://"+host+"/";
const client=new MongoClient(uri,options);
const token=()=>randomBytes(32).toString("base64url");
const hash=x=>createHash("sha256").update(x,"utf8").digest("hex");
const isToken=x=>typeof x==="string" && /^[A-Za-z0-9_-]{43}$/.test(x);
const cookieName="__Host-cp_session";
const probe="http_g2_"+randomUUID();
const ids=[probe+"_a",probe+"_b",probe+"_expired"];
const prefs={general:false,cambios_precio:false,nuevos_productos:false,ticket_pendiente:false,compra_finalizada:false};
let checks=0;
function check(name,condition){assert.ok(condition,name);checks++;console.log("OK: "+name);}
function answer(res,status,body,cookie) {
  const headers={"Content-Type":"application/json","Cache-Control":"no-store, private","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"};
  if(cookie) headers["Set-Cookie"]=cookie;
  res.writeHead(status,headers);res.end(JSON.stringify(body));
}
function cookieToken(header) {
  const parts=(header??"").split(";").map(x=>x.trim()).filter(x=>x.startsWith(cookieName+"="));
  if(parts.length!==1) return null;
  const val=parts[0].slice(cookieName.length+1);
  return isToken(val)?val:null;
}
async function smallJson(req) {
  if(req.headers["content-type"]!=="application/json") throw Error("content type");
  let size=0;const chunks=[];
  for await(const chunk of req){size+=chunk.length;if(size>512) throw Error("body size");chunks.push(chunk);}
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
async function main(){
  let server,devices,db,seeded=false;
  try {
    await client.connect();
    db=client.db(dbName);devices=db.collection("dispositivos");
    check("restricted driver TLS connection and disabled ingestion",(await db.collection("configuracion").findOne({clave:"ingesta_habilitada"}))?.valor===false);
    const wrong=new MongoClient(uri,{...options,auth:{username:user,password:token()}});
    try {
      let denied=false;
      try{await wrong.connect();}catch(e){if(![18,8000].includes(Number(e.code)) || !/auth|authentication/i.test(String(e.message))) throw e;denied=true;}
      check("invalid random password rejected",denied);
    } finally {await wrong.close();}
    const codes=[token(),token(),token()];
    const now=Date.now();
    seeded=true;
    await devices.insertMany(ids.map((id,i)=>({dispositivo_id:id,estado:"PENDIENTE",creado_en:new Date(now),
      version:new Int32(1),preferencias_push:prefs,alta_hash:hash(codes[i]),alta_expira_en:new Date(now+(i===2?-1000:600000))})));
    let origin;
    server=createServer(async(req,res)=>{
      try {
        if(req.url==="/api/g2/canje" && req.method==="POST"){
          if(req.headers.origin!==origin) return answer(res,403,{error:"origin"});
          let body;try{body=await smallJson(req);}catch{return answer(res,400,{error:"body"});}
          if(!body || typeof body!=="object" || Object.keys(body).length!==1 || !isToken(body.token)) return answer(res,400,{error:"token"});
          const session=token();
          const doc=await devices.findOneAndUpdate({dispositivo_id:{$in:ids},estado:"PENDIENTE",alta_hash:hash(body.token),alta_expira_en:{$gt:new Date()}},
            {$set:{estado:"ACTIVO",sesion_hash:hash(session)},$unset:{alta_hash:"",alta_expira_en:""},$inc:{version:new Int32(1)}},
            {returnDocument:"after",projection:{_id:0,dispositivo_id:1}});
          if(!doc) return answer(res,401,{error:"unauthorized"});
          return answer(res,200,{ok:true},cookieName+"="+session+"; Path=/; HttpOnly; Secure; SameSite=Strict");
        }
        if(req.url==="/api/g2/estado" && req.method==="GET"){
          const session=cookieToken(req.headers.cookie);
          if(!session) return answer(res,401,{error:"unauthorized"});
          const doc=await devices.findOne({dispositivo_id:{$in:ids},estado:"ACTIVO",sesion_hash:hash(session)},{projection:{_id:0,dispositivo_id:1}});
          if(!doc) return answer(res,401,{error:"unauthorized"});
          return answer(res,200,{ok:true});
        }
        return answer(res,404,{error:"not found"});
      }catch{if(!res.headersSent) answer(res,503,{error:"unavailable"});else res.end();}
    });
    await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve);});
    origin="http://127.0.0.1:"+server.address().port;
    const get=(cookie)=>fetch(origin+"/api/g2/estado",{headers:cookie?{Cookie:cookie}:{}});
    const post=(value,source=origin)=>fetch(origin+"/api/g2/canje",{method:"POST",headers:{Origin:source,"Content-Type":"application/json"},body:JSON.stringify(value)});
    check("HTTP read without cookie rejected",(await get()).status===401);
    check("HTTP read with random session rejected",(await get(cookieName+"="+token())).status===401);
    check("cross-origin enrollment rejected",(await post({token:codes[0]},"https://invalid.example")).status===403);
    check("malformed enrollment rejected",(await post({token:{arbitrary:"operator"}})).status===400);
    check("expired enrollment rejected",(await post({token:codes[2]})).status===401);
    const results=await Promise.all([post({token:codes[0]}),post({token:codes[0]})]);
    check("simultaneous HTTP enrollment exactly once",results.filter(r=>r.status===200).length===1 && results.filter(r=>r.status===401).length===1);
    const first=results.find(r=>r.status===200);
    const setCookie=first.headers.get("set-cookie")??"";
    const sessionCookie=setCookie.split(";")[0];
    check("session cookie security attributes",["; Path=/","; HttpOnly","; Secure","; SameSite=Strict"].every(x=>setCookie.includes(x)));
    check("session response non-cacheable",first.headers.get("cache-control")==="no-store, private");
    const stored=await devices.findOne({dispositivo_id:ids[0]});
    check("enrollment consumed and only hashed session retained",stored.estado==="ACTIVO" && !("alta_hash" in stored) && !("alta_expira_en" in stored) && stored.sesion_hash===hash(sessionCookie.slice(cookieName.length+1)));
    check("replayed enrollment rejected",(await post({token:codes[0]})).status===401);
    check("authenticated HTTP read succeeds",(await get(sessionCookie)).status===200);
    check("ambiguous duplicate cookie rejected",(await get(sessionCookie+"; "+sessionCookie)).status===401);
    const second=await post({token:codes[1]});
    check("second device enrolls",second.status===200);
    const secondCookie=second.headers.get("set-cookie").split(";")[0];
    check("both distinct device sessions accepted",sessionCookie!==secondCookie && (await get(secondCookie)).status===200);
    // Direct fixture revocation only, not a public administrative endpoint.
    const revoked=await devices.updateOne({dispositivo_id:ids[0],estado:"ACTIVO"},{$set:{estado:"REVOCADO",revocado_en:new Date()},$unset:{sesion_hash:"",suscripcion_cifrada:""},$inc:{version:new Int32(1)}});
    check("fixture revocation persists",revoked.modifiedCount===1);
    check("revoked session rejected over HTTP",(await get(sessionCookie)).status===401);
    check("other device remains authorized",(await get(secondCookie)).status===200);
    check("unknown route rejected",(await fetch(origin+"/api/g2/unknown")).status===404);
    check("ingestion still disabled",(await db.collection("configuracion").findOne({clave:"ingesta_habilitada"}))?.valor===false);
  } finally {
    try{if(server?.listening) await new Promise(resolve=>server.close(resolve));}
    finally {try{if(seeded&&devices){await devices.deleteMany({dispositivo_id:{$in:ids}});check("only probe devices removed",await devices.countDocuments({dispositivo_id:{$in:ids}})===0);}}finally{await client.close();}}
  }
  console.log("HTTP integration checks passed: "+checks);
}
main().catch(e=>{console.error("FAIL: "+(e.code??e.name??"error")+(e.code==="ERR_ASSERTION"?": "+e.message:" (details suppressed)"));process.exitCode=1;});
