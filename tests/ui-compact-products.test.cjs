"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {JSDOM}=require("jsdom");
const root=path.resolve(__dirname,"..");
const dom=new JSDOM(fs.readFileSync(path.join(root,"public/index.html"),"utf8"),{url:"https://preview.example.test/",runScripts:"outside-only",pretendToBeVisual:true});
const w=dom.window,d=w.document;
w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
w.HTMLDialogElement.prototype.close=function(){this.open=false;};
const line=(id,destination,pending,cart)=>({id,referenceId:"milk",productId:null,name:"Leche",mode:"UD",destination,pending:String(pending),cart:String(cart),pendingCents:pending*100,cartCents:cart*100,version:1,provisional:null,cartTotal:null,base:"EUR_UD"});
const state={purchaseId:"test",version:1,totals:{CASA:300,ABUELA:100,pending:300,cart:100,unknown:0},lines:[line("c","CASA",2,1),line("a","ABUELA",1,0)],alertCount:0};
const writes=[];
w.fetch=async (url,options)=>{
  const route=new URL(url,w.location.href).searchParams.get("route");
  if(route==="mutate"){
    const body=JSON.parse(options.body);writes.push(body);
    const l=state.lines.find(x=>x.id===body.lineId);
    l.pending=String(Number(l.pending)-Number(body.quantity));l.pendingCents=Number(l.pending)*100;l.version++;
    state.totals.CASA-=200;state.totals.pending-=200;
  }
  return {ok:true,status:200,json:async()=>route==="state"?JSON.parse(JSON.stringify(state)):{products:[]}};
};
const wait=async predicate=>{for(let i=0;i<100;i++){if(predicate())return;await new Promise(r=>setTimeout(r,5));}assert.fail("UI timed out");};
(async()=>{
  try{
    w.eval(fs.readFileSync(path.join(root,"public/app.js"),"utf8"));
    await wait(()=>d.querySelector(".group-toggle"));
    const toggle=()=>d.querySelector(".group-toggle"),details=()=>d.querySelector(".group-details");
    const remove=()=>d.querySelector('[aria-label="Quitar Leche de CASA"]');
    assert.equal(toggle().getAttribute("aria-expanded"),"false");assert.equal(details().hidden,true);
    assert.match(toggle().textContent,/CASA.*2 ud\..*ABUELA.*1 ud\./);
    toggle().click();assert.equal(details().hidden,false);
    const previous=details();w.dispatchEvent(new w.Event("online"));await wait(()=>details()!==previous);assert.equal(details().hidden,false);
    toggle().click();assert.equal(details().hidden,true);
    toggle().click();remove().click();assert.match(d.querySelector("#dialog").textContent,/Leche · CASA · 2 ud/);
    d.querySelector("#dialog footer button").click();assert.equal(writes.length,0);
    remove().click();d.querySelector("#dialog footer .danger").click();
    await wait(()=>writes.length===1&&!remove());
    assert.equal(writes[0].action,"reduce");assert.equal(writes[0].lineId,"c");assert.equal(writes[0].version,1);assert.equal(writes[0].quantity,"2");assert.equal(writes[0].discard,true);
    assert.equal(state.lines[1].pending,"1");assert.equal(state.lines[0].cart,"1");
    assert.equal(details().hidden,false);
    d.querySelectorAll("#views button")[1].click();assert.equal(details().hidden,true);
    assert.match(toggle().textContent,/CASA.*1 ud/);toggle().click();assert.equal(d.querySelector(".group-details .danger"),null);
    console.log("OK UI: compact rows, refresh, remove confirmation, destination/cart isolation");
  }finally{w.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
