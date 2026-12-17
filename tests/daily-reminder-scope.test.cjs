"use strict";
// New scoped daily orchestration only. All collections and provider are local fixtures.
const test=require("node:test");
const assert=require("node:assert/strict");
const crypto=require("node:crypto");
const {runInNewContext}=require("node:vm");
const {readFileSync}=require("node:fs");
const P=require("../lib/push-policy.cjs");
const D=require("../lib/domain.cjs");
const R=require("../lib/runtime-context.cjs");
const C=require("../lib/push-context.cjs");
const NS="compra_padres_g2_0123456789abcdef0123", ID="fixture";
const ms=Date.parse("2026-07-01T22:30:00Z");
const day="2026-07-02",eventId="reminder_"+day;
const key=Buffer.alloc(32,7);
class Binary{constructor(b){this.b=b;}value(){return this.b;}}
class Int32{constructor(n){this.n=n;}valueOf(){return this.n;}}
class FixedDate extends Date{constructor(...a){super(...(a.length?a:[ms]));}static now(){return ms;}}
const env=()=>{const u=new URL("mongodb+srv://fixture.example.mongodb.net/");u.username="compra_padres_vercel_test";u.password="fixture-only";return {VERCEL_ENV:"preview",APP_ORIGIN:"https://pruebas.micompra.casa",MONGODB_DB:NS,MONGODB_URI:u.href,PUSH_TEST_ENABLED:"true",VAPID_PUBLIC_KEY:"fixture",VAPID_PRIVATE_KEY:"fixture",VAPID_SUBJECT:"https://example.com",PUSH_ENCRYPTION_KEY:key.toString("base64url"),CRON_SECRET:"fixture-".repeat(4)};};
function encrypted(){
  const p=crypto.createECDH("prime256v1");p.generateKeys();
  const sub={endpoint:"https://web.push.apple.com/fixture",keys:{p256dh:p.getPublicKey().toString("base64url"),auth:Buffer.alloc(16,8).toString("base64url")}};
  const iv=Buffer.alloc(12,9),c=crypto.createCipheriv("aes-256-gcm",key,iv);
  c.setAAD(Buffer.from(ID));return new Binary(Buffer.concat([iv,(()=>{const body=Buffer.concat([c.update(JSON.stringify(sub),"utf8"),c.final()]);return Buffer.concat([c.getAuthTag(),body]);})()]));
}
const start=Date.parse("2026-06-30T22:00:00Z"),end=Date.parse("2026-07-01T22:00:00Z");
function harness({closedAt=end-1,ticket=null,eligible=true,settings=env(),name=NS,revokedAfterEnqueue=false}={}){
  const events=[],calls=[],provider=[];
  const base=(id,type)=>({_id:id,evento_id:id,dispositivo_id:ID,tipo:type,estado:"PENDIENTE",intentos:0,creado_en:new Date(ms-1000),proximo_intento_en:new Date(ms-1000)});
  // Two unrelated rows are intentionally ahead of today's reminder.
  events.push(base("unrelated","COMPRA_FINALIZADA"),base("reminder_2026-07-01","TICKET_PENDIENTE"));
  // Corrupt/colliding synthetic event type must not be claimed either.
  events.push({...base(eventId,"ALTA_PRODUCTO"),dispositivo_id:"other"});
  const prefs=Object.fromEntries(P.keys.map(k=>[k,true]));prefs.ticket_pendiente=eligible;
  const device={estado:"ACTIVO",dispositivo_id:ID,preferencias_push:prefs,suscripcion_cifrada:encrypted()};
  const queue={
    async updateOne(f,u){
      if(u.$setOnInsert){calls.push("enqueue");if(!events.some(r=>r.evento_id===f.evento_id&&r.dispositivo_id===f.dispositivo_id))events.push({_id:"new",...f,...u.$setOnInsert});}
      else {const r=events.find(x=>x._id===f._id&&x.lease_id===f.lease_id);assert.ok(r);Object.assign(r,u.$set);for(const k of Object.keys(u.$unset||{}))delete r[k];}
      return {matchedCount:1};
    },
    async findOneAndUpdate(f,u){
      calls.push("claim");assert.equal(f.evento_id,eventId);assert.equal(f.tipo,"TICKET_PENDIENTE");
      const r=events.find(x=>x.evento_id===f.evento_id&&x.tipo===f.tipo&&["PENDIENTE","REINTENTAR"].includes(x.estado));if(!r)return null;
      Object.assign(r,u.$set);r.intentos=Number(r.intentos)+1;return r;
    }
  };
  const db={databaseName:name,collection(n){
    calls.push(n);
    if(n==="compras")return {findOne:async(f,o)=>{assert.equal(f.estado,"CERRADA");assert.equal(f.ticket_id,null);assert.equal(Number(f.fecha_cierre.$gte),start);assert.equal(Number(f.fecha_cierre.$lt),end);assert.equal(o.projection._id,1);return closedAt>=Number(f.fecha_cierre.$gte)&&closedAt<Number(f.fecha_cierre.$lt)&&ticket===null&&!(revokedAfterEnqueue&&calls.includes("enqueue"))?{_id:"fixture"}:null;}};
    if(n==="dispositivos")return {find:()=>({toArray:async()=>eligible?[device]:[]}),findOne:async()=>device};
    if(n==="entregas_push")return queue;
    throw Error("Unexpected collection "+n);
  }};
  const mod={exports:{}};
  const known={"node:crypto":crypto,"mongodb":{Binary,Int32},"./push-policy.cjs":P,"./auth.cjs":{activeFilter:()=>({estado:"ACTIVO"})},"./domain.cjs":D,"./runtime-context.cjs":R,"./push-context.cjs":C};
  runInNewContext(readFileSync(require.resolve("../lib/push.cjs"),"utf8"),{
    module:mod,Buffer,URL,Date:FixedDate,process:{env:settings},console:{warn(){calls.push("warn");},error(){calls.push("error");}},
    require(id){if(Object.hasOwn(known,id))return known[id];if(id==="web-push"){calls.push("provider:load");return {sendNotification:async(_s,body)=>{provider.push(JSON.parse(body));return {statusCode:201};}};}throw Error("Unexpected module "+id);}
  });
  return {push:mod.exports,db,events,calls,provider,settings};
}
const untouched=h=>{assert.equal(h.events[0].estado,"PENDIENTE");assert.equal(h.events[1].estado,"PENDIENTE");assert.equal(h.events[2].estado,"PENDIENTE");};
for(const [label,opts] of [["closed today",{closedAt:end}],["closed before yesterday",{closedAt:start-1}],["with a ticket",{ticket:"fixture-ticket"}]]){
  test("daily invocation does not touch any queue or provider "+label,async()=>{
    const h=harness(opts);assert.equal(await h.push.runDailyReminder(h.db),0);
    assert.deepEqual(h.calls,["compras"]);untouched(h);assert.equal(h.provider.length,0);
  });
}
test("previous Madrid day even under 24h; only current reminder type reaches provider",async()=>{
  const h=harness();assert.equal(await h.push.runDailyReminder(h.db),1);
  const own=h.events.find(r=>r.dispositivo_id===ID&&r.evento_id===eventId);
  assert.equal(own.estado,"ENVIADO");assert.equal(own.tipo,"TICKET_PENDIENTE");assert.equal(own.intentos,1);
  assert.equal(h.provider.length,1);assert.equal(h.provider[0].page,"ticket");untouched(h);
});
test("first millisecond of yesterday is eligible",async()=>{
  const h=harness({closedAt:start});assert.equal(await h.push.runDailyReminder(h.db),1);assert.equal(h.provider.length,1);
});
test("Madrid previous-day bounds respect spring and autumn DST, year boundary and midnight",()=>{
  for(const [now,start,end] of [
    ["2026-03-30T09:00:00Z","2026-03-28T23:00:00Z","2026-03-29T22:00:00Z"],
    ["2026-10-26T09:00:00Z","2026-10-24T22:00:00Z","2026-10-25T23:00:00Z"],
    ["2027-01-01T00:00:00Z","2026-12-30T23:00:00Z","2026-12-31T23:00:00Z"],
    ["2026-07-01T21:59:59Z","2026-06-29T22:00:00Z","2026-06-30T22:00:00Z"]]){
    const window=P.madridPreviousDayWindow(new Date(now));
    assert.equal(window.start.getTime(),Date.parse(start));assert.equal(window.end.getTime(),Date.parse(end));
  }
});
test("same local day rerun cannot select the already sent row or unrelated rows",async()=>{
  const h=harness();assert.equal(await h.push.runDailyReminder(h.db),1);assert.equal(await h.push.runDailyReminder(h.db),0);
  assert.equal(h.events.filter(r=>r.evento_id===eventId&&r.dispositivo_id===ID).length,1);assert.equal(h.provider.length,1);untouched(h);
});
test("ticket attached after enqueue cancels today's reminder without sending",async()=>{
  const h=harness({revokedAfterEnqueue:true});assert.equal(await h.push.runDailyReminder(h.db),0);
  assert.equal(h.events.find(r=>r.evento_id===eventId&&r.dispositivo_id===ID).estado,"CANCELADO");assert.equal(h.provider.length,0);untouched(h);
});
test("daily denied context does not read any purchase or queue",async()=>{
  const h=harness({name:"compra_padres"});assert.equal(await h.push.runDailyReminder(h.db),0);assert.deepEqual(h.calls,[]);
});
test("daily API uses the scoped worker only and keeps its GET/secret guard",async()=>{
  const h=harness();let connects=0;
  const mod={exports:{}};
  runInNewContext(readFileSync(require.resolve("../api/push.js"),"utf8"),{
    module:mod,URL,Buffer,console,
    require(id){if(id==="../lib/db.cjs")return {database:async()=>{connects++;return {db:h.db};}};if(id==="../lib/domain.cjs")return D;if(id==="../lib/auth.cjs")return {};if(id==="../lib/push.cjs")return h.push;throw Error("Unexpected module "+id);}
  });
  const call=async(method,authorization)=>{
    const res={setHeader(){},end(s){this.body=JSON.parse(s);}};
    await mod.exports({method,url:"/api/push?route=daily",headers:{authorization}},res);return res;
  };
  assert.equal((await call("POST","Bearer "+h.settings.CRON_SECRET)).statusCode,401);
  assert.equal((await call("GET","Bearer invalid")).statusCode,401);assert.equal(connects,0);
  const res=await call("GET","Bearer "+h.settings.CRON_SECRET);
  assert.equal(res.statusCode,200);assert.equal(res.body.sent,1);assert.equal(connects,1);untouched(h);
});
test("active Vercel config still registers neither cron nor schedules",()=>{
  const v=JSON.parse(readFileSync(require.resolve("../vercel.json"),"utf8"));assert.equal(v.crons,undefined);assert.equal(v.schedules,undefined);assert.equal(v.git.deploymentEnabled.main,false);
});
