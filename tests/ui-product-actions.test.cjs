"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{JSDOM}=require("jsdom");
const root=path.resolve(__dirname,".."),dom=new JSDOM(fs.readFileSync(path.join(root,"public/index.html"),"utf8"),{url:"https://preview.example.test/",runScripts:"outside-only"});
const w=dom.window,d=w.document;
w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
w.HTMLDialogElement.prototype.close=function(){this.open=false;};
const make=(id,destination)=>({id,referenceId:"milk",productId:null,name:"Leche",mode:"UD",destination,pending:"1.000",cart:"0.000",pendingCents:null,cartCents:0,version:1,provisional:null,cartTotal:null,base:"DESCONOCIDA"});
const state={purchaseId:"test",version:4,totals:{CASA:0,ABUELA:0,pending:0,cart:0,unknown:2},lines:[make("c","CASA"),make("a","ABUELA")],alertCount:0};
const writes=[];w.fetch=async (url,options)=>{
 const route=new URL(url,w.location.href).searchParams.get("route");
 if(route==="mutate"){const b=JSON.parse(options.body);writes.push(b);state.version++;
 if(b.action==="price"){for(const l of state.lines){l.provisional="1.200000";l.base="EUR_UD";l.pendingCents=120;l.version++;}state.totals={CASA:120,ABUELA:120,pending:240,cart:0,unknown:0};}
 if(b.action==="pickAll"){for(const l of state.lines){l.pending="0.000";l.cart="1.000";l.pendingCents=0;l.cartCents=120;l.version++;}state.totals.pending=0;state.totals.cart=240;}}
 return {ok:true,status:200,json:async()=>route==="state"?JSON.parse(JSON.stringify(state)):{products:[]}};
};
const wait=async f=>{for(let i=0;i<100;i++){if(f())return;await new Promise(r=>setTimeout(r,5));}assert.fail("UI timed out");};
const click=(root,label)=>{const b=[...root.querySelectorAll("button")].find(b=>b.textContent===label);assert.ok(b,label);b.click();};
(async()=>{try{
 w.eval(fs.readFileSync(path.join(root,"public/app.js"),"utf8"));await wait(()=>d.querySelector(".group-toggle"));
 d.querySelector(".group-toggle").click();click(d.querySelector(".group-actions"),"Precio del producto");
 d.querySelector("#shared-price").value="1,20";click(d.querySelector("#dialog"),"Guardar precio");
 await wait(()=>writes.length===1&&d.querySelector(".group-price").textContent.includes("2,40"));
 assert.equal(writes[0].action,"price");assert.equal(writes[0].purchaseVersion,4);assert.equal(writes[0].price,"1,20");
 click(d.querySelector(".group-actions"),"Recoger todo");assert.match(d.querySelector("#dialog").textContent,/CASA.*ABUELA/);
 click(d.querySelector("#dialog"),"Confirmar recogida");await wait(()=>writes.length===2&&!d.querySelector(".group-toggle"));
 assert.equal(writes[1].action,"pickAll");assert.equal(writes[1].purchaseVersion,5);assert.deepEqual(writes[1].lines,[{lineId:"c",version:2},{lineId:"a",version:2}]);
 click(d.querySelector("#views"),"EN EL CARRO");assert.match(d.querySelector(".group-toggle").textContent,/CASA.*ABUELA/);
 console.log("OK UI: common price and collect both destinations");
}finally{w.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
