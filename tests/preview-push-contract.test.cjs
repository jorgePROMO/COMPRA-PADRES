"use strict";
// Offline test of existing notification policy and service worker; no delivery.
const assert=require("node:assert/strict");
const {test}=require("node:test");
const {readFileSync}=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const P=require("../lib/push-policy.cjs");
const origin="https://preview.example.invalid";
const all=Object.fromEntries(P.keys.map(key=>[key,true]));
const route={CAMBIO_PRECIO:"alerts",ALTA_PRODUCTO:"alerts",TICKET_PENDIENTE:"ticket",COMPRA_FINALIZADA:"history"};
const device=(prefs=all,state="ACTIVO",subscription={fixture:true})=>({estado:state,preferencias_push:prefs,suscripcion_cifrada:subscription});
function worker() {
  const events={},shown=[],opened=[];
  const self={location:{origin},addEventListener:(name,fn)=>{events[name]=fn;},registration:{showNotification:async(title,options)=>{shown.push({title,options});}},clients:{matchAll:async()=>[],openWindow:async url=>{opened.push(url);}}};
  vm.runInNewContext(readFileSync(path.join(__dirname,"../public/sw.js"),"utf8"),{self,URL});
  async function fire(name,data) {
    let completion;events[name]({...data,waitUntil:p=>{completion=p;}});await completion;
  }
  return {shown,opened,fire};
}
for(const [type,page] of Object.entries(route)) {
  test(type+": preference and worker route",async()=>{
    assert.equal(P.permitted(device(),type),true);
    assert.equal(P.permitted(device({...all,general:false}),type),false);
    assert.equal(P.permitted(device({...all,[P.types[type]]:false}),type),false);
    assert.equal(P.permitted(device(all,"REVOCADO"),type),false);
    assert.equal(P.permitted(device(all,"ACTIVO",null),type),false);
    for(const other of Object.keys(route).filter(t=>t!==type)) assert.equal(P.permitted(device({...all,[P.types[other]]:false}),type),true);
    const payload=P.payload(type);assert.deepEqual(Object.keys(payload).sort(),["body","page","title"]);assert.equal(payload.page,page);
    const w=worker();await w.fire("push",{data:{json:()=>payload}});
    assert.equal(w.shown.length,1);const n=w.shown[0];assert.equal(n.title,"Mi compra");assert.equal(n.options.body,payload.body);assert.equal(n.options.data.page,page);
    await w.fire("notificationclick",{notification:{close(){},data:n.options.data}});
    const url=new URL(w.opened[0]);assert.equal(url.origin,origin);assert.equal(url.searchParams.get("page"),page);
  });
}
test("invalid page falls back to alerts on notification and click",async()=>{
  const w=worker();await w.fire("push",{data:{json:()=>({page:"invalid",body:"fixture"})}});
  assert.equal(w.shown[0].options.data.page,"alerts");
  await w.fire("notificationclick",{notification:{close(){},data:{page:"invalid"}}});
  assert.equal(new URL(w.opened[0]).searchParams.get("page"),"alerts");
});
test("Madrid daily key changes at local midnight in summer and winter",()=>{
  for(const [before,after,day1,day2] of [["2026-07-01T21:59:59Z","2026-07-01T22:00:00Z","2026-07-01","2026-07-02"],["2026-12-01T22:59:59Z","2026-12-01T23:00:00Z","2026-12-01","2026-12-02"]]) {
    assert.equal(P.madridDay(new Date(before)),day1);assert.equal(P.madridDay(new Date(after)),day2);
  }
});
