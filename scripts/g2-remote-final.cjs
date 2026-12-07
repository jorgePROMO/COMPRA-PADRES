"use strict";
// Operator PC only. The admin connection provisions/revokes two temporary sessions
// and verifies persisted results; all purchase writes use the deployed HTTPS API.
const assert=require("node:assert/strict"),fs=require("node:fs");
const {randomUUID,randomBytes,randomInt,createHash}=require("node:crypto");
const {MongoClient,Int32}=require("mongodb"),{pdf}=require("./fixture-pdf.cjs");
const origin="https://pruebas.micompra.casa",sha=x=>createHash("sha256").update(x).digest("hex");
const prefs={general:false,cambios_precio:false,nuevos_productos:false,ticket_pendiente:false,compra_finalizada:false};
const dbPattern=/^compra_padres_g2_[0-9a-f]{20}$/;
let stage="arguments",n=0;
function check(label,condition){stage=label;assert.ok(condition);n++;console.log("OK REMOTE:",label);}
function fixture(invoice,second=false){
 let b=pdf({invoice,total:second?"7,00":"6,10"});
 if(second){let s=b.toString("ascii").replace("01/02/2026","02/02/2026").replace("(1,20)","(1,50)").replace("(3,60)","(4,50)");assert.equal(Buffer.byteLength(s,"ascii"),b.length);b=Buffer.from(s,"ascii");}
 return b;
}
async function request(path,cookie,body,expected=200,pdfBytes=false){
 const headers={Accept:"application/json",...(cookie?{Cookie:cookie}:{}),...(body===undefined?{}:{Origin:origin,"Content-Type":pdfBytes?"application/pdf":"application/json"})};
 const res=await fetch(origin+path,{method:body===undefined?"GET":"POST",headers,body:body===undefined?undefined:pdfBytes?body:JSON.stringify(body),redirect:"error",cache:"no-store",signal:AbortSignal.timeout(45000)});
 if(res.status!==expected){console.log("HTTP status:",res.status,"expected:",expected);throw Error("HTTP status mismatch");}
 assert.ok((res.headers.get("cache-control")||"").includes("no-store"));
 return {data:await res.json(),cookie:res.headers.get("set-cookie")?.split(";")[0]};
}
const state=async cookie=>(await request("/api/compra?route=state",cookie)).data;
const mut=async(cookie,body,expected=200)=>(await request("/api/compra?route=mutate",cookie,body,expected)).data;
const history=async cookie=>(await request("/api/compra?route=history",cookie)).data.purchases;
const alerts=async cookie=>(await request("/api/compra?route=alerts",cookie)).data.alerts;
const detail=async(cookie,id)=>(await request("/api/ticket?id="+encodeURIComponent(id),cookie)).data;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const lines=v=>v.lines.filter(l=>Number(l.pending)>0||Number(l.cart)>0).map(l=>({p:l.productId,d:l.destination,m:l.mode,q:l.pending,c:l.cart,ref:l.reference,prov:l.provisional})).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
async function main(){
 const [database,host,admin,runtime,...rest]=process.argv.slice(2);
 if(database==="selftest"&&!host){const a=fixture("9999-999-123456"),b=fixture("9999-999-123457",true);assert.ok(a.toString().includes("(6,10)")&&b.toString().includes("(7,00)")&&b.toString().includes("(1,50)")&&b.toString().includes("(4,50)")&&b.toString().includes("02/02/2026"));console.log("Remote fixture selftest OK");return;}
 assert.ok(rest.length===0&&dbPattern.test(database)&&/^[a-z0-9.-]+\.mongodb\.net$/.test(host)&&/^[a-z0-9_]+$/.test(admin)&&/^[a-z0-9_]+$/.test(runtime)&&admin!==runtime&&!process.stdin.isTTY);
 const raw=fs.readFileSync(0);let pwd;
 try{const b=Buffer.from(raw.toString("ascii").trim(),"base64");try{pwd=b.toString("utf8");assert.ok(pwd.length>0);}finally{b.fill(0);}}finally{raw.fill(0);}
 const options={tls:true,tlsAllowInvalidCertificates:false,tlsAllowInvalidHostnames:false,serverSelectionTimeoutMS:10000,connectTimeoutMS:10000,maxPoolSize:3};
 const uri=(user,password)=>"mongodb+srv://"+encodeURIComponent(user)+":"+encodeURIComponent(password)+"@"+host+"/?authSource=admin";
 const wrong=new MongoClient(uri(runtime,"invalid-"+randomBytes(32).toString("hex")),options);
 stage="invalid remote runtime credential";
 let denied=false;try{await wrong.connect();await wrong.db(database).command({ping:1});}catch(e){denied=Number(e.code)===18||Number(e.code)===8000&&/auth|bad auth/i.test(String(e.message));}finally{await wrong.close();}
 check("Atlas rejects one intentionally invalid runtime credential",denied);
 const client=new MongoClient(uri(admin,pwd),options);pwd=undefined;
 let ids=[],cookies=[];
 try{
  stage="positive administrative connection and fixture guard";await client.connect();const db=client.db(database);
  const c=n=>db.collection(n);
  check("TLS administrative connection works",Number((await db.command({ping:1})).ok)===1);
  check("fictitious schema and ingestion disabled",(await db.listCollections().toArray()).length===13&&(await c("configuracion").findOne({clave:"ingesta_habilitada"}))?.valor===false);
  check("two active devices in source, not a quarantined copy",await c("dispositivos").countDocuments({estado:"ACTIVO"})===2);
  check("no previous BOTE or FRUTA fixture",await c("productos").countDocuments({nombre_ticket:{$in:["BOTE FICTICIO","FRUTA FICTICIA"]}})===0);
  const prior=await c("compras").findOne({estado:"ABIERTA"});
  check("known preview fixture only",prior&&await c("lista_activa").countDocuments({compra_id:prior.compra_id})===2&&await c("lista_activa").countDocuments({compra_id:prior.compra_id,cantidad_recogida:{$gt:0}})===0);
  const old=await c("compras").find({estado:"CERRADA"}).sort({_id:1}).toArray();
  const oldDetails=await c("detalle_compras").find({}).sort({_id:1}).toArray();
  stage="provision two temporary test sessions";
  const tokens=[randomBytes(32).toString("base64url"),randomBytes(32).toString("base64url")];
  ids=tokens.map(()=>("qa_remote_"+randomUUID()));
  await c("dispositivos").insertMany(ids.map((id,i)=>({dispositivo_id:id,estado:"PENDIENTE",creado_en:new Date(),version:new Int32(1),preferencias_push:prefs,alta_hash:sha(tokens[i]),alta_expira_en:new Date(Date.now()+600000)})));
  for(const token of tokens){const x=await request("/api/compra?route=enroll",null,{token});assert.ok(x.data.ok&&x.cookie?.startsWith("__Host-cp_session="));cookies.push(x.cookie);}
  const [a,b]=cookies,initial=await state(a),baseline=lines(initial);
  check("two independent HTTPS sessions and original two pending lines",initial.purchaseId===prior.compra_id&&baseline.length===2&&baseline.every(l=>Number(l.c)===0)&&same(lines(await state(b)),baseline));
  const op=(v,action,fields)=>({operationId:randomUUID(),purchaseId:v.purchaseId,action,...fields});
  const run=async(action,fields)=>mut(a,op(await state(a),action,fields));
  const add=async(productId,destination,mode,quantity,where="cart")=>run("add",{productId,destination,mode,quantity,where});
  const upload=async bytes=>(await request("/api/ticket",a,bytes,200,true)).data.ticket;
  const invoice=()=> "9999-999-"+String(randomInt(100000,1000000));
  const firstInvoice=invoice();let secondInvoice=invoice();while(secondInvoice===firstInvoice)secondInvoice=invoice();
  stage="first mixed synthetic PDF";const firstBytes=fixture(firstInvoice),first=await upload(firstBytes);
  check("real PDF upload and mixed total 6.10",first.status==="VALIDADO"&&Number(first.total)===6.1);
  const pending=await alerts(a),pa=pending.find(x=>x.type==="ALTA_PRODUCTO"&&x.literal==="BOTE FICTICIO"),pb=pending.find(x=>x.type==="ALTA_PRODUCTO"&&x.literal==="FRUTA FICTICIA");
  check("two new product alerts from actual PDF",pa&&pb);
  await run("acceptAlert",{alertId:pa.id,alertVersion:pa.version,name:"BOTE FICTICIO",base:"EUR_UD"});
  await run("acceptAlert",{alertId:pb.id,alertVersion:pb.version,name:"FRUTA FICTICIA",base:"EUR_KG"});
  const product=await c("productos").findOne({nombre_ticket:"BOTE FICTICIO"}),fruit=await c("productos").findOne({nombre_ticket:"FRUTA FICTICIA"});assert.ok(product&&fruit);
  const pid=product.producto_id,fid=fruit.producto_id;
  await add(pid,"CASA","UD","2");await add(pid,"ABUELA","UD","1");await add(fid,"CASA","KG","0.500");await add(fid,"ABUELA","KG","0.750");
  let v=await state(a);const closed=v.purchaseId;await mut(a,op(v,"close",{version:v.version,keep:true}));
  let ticket=(await detail(a,first.id)).ticket;
  await run("linkTicket",{ticketId:ticket.id,ticketVersion:ticket.version,closedPurchaseId:closed});
  let h=(await history(a)).find(x=>x.id===closed);
  check("exact shared unit and kg reconciliation CASA 3.40 ABUELA 2.70",Number(h.realCasa)===3.4&&Number(h.realAbuela)===2.7&&Number(h.unassigned)===0&&h.conciliation==="CONCILIADA");
  check("four closed details reconciled",await c("detalle_compras").countDocuments({compra_id:closed,estado_conciliacion:"CONCILIADA"})===4);
  const firstClosed=await c("compras").findOne({compra_id:closed}),firstDetails=await c("detalle_compras").find({compra_id:closed}).sort({_id:1}).toArray();
  v=await state(a);await mut(a,op(v,"linkTicket",{ticketId:ticket.id,ticketVersion:ticket.version,closedPurchaseId:closed}),409);
  check("stale repeated link rejected without version bump",(await state(a)).version===v.version);
  stage="second synthetic PDF with new price";const second=await upload(fixture(secondInvoice,true));
  check("second actual PDF validated at 7.00",second.status==="VALIDADO"&&Number(second.total)===7);
  const change=(await alerts(a)).find(x=>x.type==="CAMBIO_PRECIO"&&x.literal==="BOTE FICTICIO"&&Number(x.old)===1.2&&Number(x.next)===1.5);
  check("price alert from validated newer observation",change);
  await add(pid,"CASA","UD","2","pending");v=await state(a);let line=v.lines.find(l=>l.productId===pid);
  await mut(a,op(v,"price",{lineId:line.id,version:line.version,purchaseVersion:v.version,price:"1.30"}));
  v=await state(a);const accept=op(v,"acceptPriceOnly",{alertId:change.id,alertVersion:change.version}),increment=op(v,"add",{productId:pid,destination:"CASA",mode:"UD",quantity:"3"});
  const race=await Promise.all([mut(a,accept),mut(b,increment)]);
  check("two concurrent HTTPS operations committed",race.every(x=>x.ok&&!x.replayed));
  let after=await state(a);line=after.lines.find(l=>l.productId===pid);
  check("five units with accepted 1.50 and provisional 1.30",line.pending==="5.000"&&Number(line.reference)===1.5&&Number(line.provisional)===1.3&&line.pendingCents===650&&after.version===v.version+2);
  check("second session sees same state",same(lines(after),lines(await state(b))));
  check("price retry idempotent",(await mut(a,accept)).replayed===true);
  await mut(b,op(after,"acceptPriceOnly",{alertId:change.id,alertVersion:change.version}),409);
  check("stale price rejected without mutation",(await state(a)).version===after.version);
  await mut(a,op(after,"price",{lineId:line.id,version:line.version,purchaseVersion:after.version,price:null}));
  after=await state(a);line=after.lines.find(l=>l.productId===pid);
  check("remove provisional recalculates five units to 7.50",line.provisional===null&&line.pendingCents===750);
  await mut(a,op(after,"reduce",{lineId:line.id,version:line.version,quantity:"5",discard:true}));
  await add(pid,"CASA","UD","2");await add(fid,"ABUELA","PIEZAS_ESTIMADAS","2");
  v=await state(a);const secondClosed=v.purchaseId;await mut(a,op(v,"close",{version:v.version,keep:true}));
  ticket=(await detail(a,second.id)).ticket;await run("linkTicket",{ticketId:ticket.id,ticketVersion:ticket.version,closedPurchaseId:secondClosed});
  h=(await history(a)).find(x=>x.id===secondClosed);
  check("mismatch and unconfirmed pieces leave all 7.00 unassigned",Number(h.unassigned)===7&&h.conciliation==="PENDIENTE");
  const td=await detail(a,second.id),fruitLine=td.items.find(x=>x.productId===fid);assert.ok(fruitLine);
  await run("confirmPieces",{ticketId:td.ticket.id,ticketVersion:td.ticket.version,ticketLineId:fruitLine.id,pieces:2,confirmed:true});
  h=(await history(a)).find(x=>x.id===secondClosed);
  check("confirmed pieces assign 2.50 only to ABUELA, 4.50 unassigned",Number(h.realCasa)===0&&Number(h.realAbuela)===2.5&&Number(h.unassigned)===4.5&&h.conciliation==="PENDIENTE");
  check("insufficient sample does not invent weight",(await c("productos").findOne({producto_id:fid})).peso_medio_pieza_kg==null);
  check("first closed purchase and details immutable",same(firstClosed,await c("compras").findOne({compra_id:closed}))&&same(firstDetails,await c("detalle_compras").find({compra_id:closed}).sort({_id:1}).toArray()));
  check("previous historical purchases and details unchanged",same(old,await c("compras").find({_id:{$in:old.map(x=>x._id)}}).sort({_id:1}).toArray())&&same(oldDetails,await c("detalle_compras").find({_id:{$in:oldDetails.map(x=>x._id)}}).sort({_id:1}).toArray()));
  check("original pending quantities and destinations preserved",same(lines(await state(a)),baseline));
  check("both real tickets persisted and linked",await c("tickets").countDocuments({ticket_id:{$in:[first.id,second.id]},estado_subida:"GUARDADO",estado_lectura:"VALIDADO",estado_vinculacion:"VINCULADO"})===2);
 }finally{
  const previousStage=stage;
  try{if(ids.length){stage="revoke temporary sessions";const db=client.db(database);await db.collection("dispositivos").updateMany({dispositivo_id:{$in:ids},estado:{$in:["ACTIVO","PENDIENTE"]}},{$set:{estado:"REVOCADO",revocado_en:new Date()},$unset:{alta_hash:"",alta_expira_en:"",sesion_hash:"",suscripcion_cifrada:""},$inc:{version:new Int32(1)}});assert.equal(await db.collection("dispositivos").countDocuments({dispositivo_id:{$in:ids},estado:{$ne:"REVOCADO"}}),0);console.log("Temporary sessions revoked:",ids.length);}
  stage=previousStage;}finally{await client.close();}
 }
 for(const cookie of cookies){await request("/api/compra?route=state",cookie,undefined,401);}
 check("both revoked HTTPS sessions denied",cookies.length===2);
 console.log("REMOTE G2 VERIFIED:",n,"checks; synthetic history retained; no real data.");
}
main().catch(()=>{console.error("REMOTE G2 STOPPED AT:",stage,". Do not retry blindly; inspect fixture and revoke temporary sessions if needed.");process.exitCode=1;});
