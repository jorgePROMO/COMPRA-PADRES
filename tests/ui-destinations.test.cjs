"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {JSDOM}=require("jsdom");
const root=path.resolve(__dirname,"..");
const dom=new JSDOM(fs.readFileSync(path.join(root,"public/index.html"),"utf8"),{url:"https://preview.example.test/",runScripts:"outside-only"});
const w=dom.window;
const state={purchaseId:"test",version:1,totals:{CASA:0,ABUELA:0,pending:0,cart:0,unknown:0},lines:[],alertCount:0};
w.fetch=async url=>{
  const route=new URL(url,w.location.href).searchParams.get("route");
  return {ok:true,status:200,json:async()=>route==="state"?state:route==="habitual"?{products:[{id:"milk",name:"Leche ficticia",price:"1.25",modes:["UD"]}]}:route==="search"&&new URL(url,w.location.href).searchParams.get("q")==="Leche"?{products:[{id:"milk",name:"Leche ficticia",price:"1.25",base:"EUR_UD",modes:["UD"]}]}:{products:[]}};
};
(async()=>{
  try{
    w.eval(fs.readFileSync(path.join(root,"public/app.js"),"utf8"));
    for(let i=0;i<20&&!w.document.querySelector("#destinations");i++)await new Promise(r=>setTimeout(r,5));
    const buttons=()=>[...w.document.querySelectorAll("#destinations > button")];
    const verify=(active)=>{
      assert.deepEqual(buttons().map(b=>b.textContent),["CASA","ABUELA"]);
      assert.deepEqual(buttons().map(b=>b.getAttribute("aria-pressed")),["CASA","ABUELA"].map(d=>String(d===active)));
      assert.equal(buttons().find(b=>b.classList.contains("on")).textContent,active);
      assert.equal(w.document.querySelector("#destinations").textContent,"CASAABUELA");
    };
    verify("CASA");
    const views=()=>[...w.document.querySelectorAll("#views > button")];
    assert.deepEqual(views().map(b=>b.getAttribute("aria-pressed")),["true","false"]);
    views()[1].click();assert.deepEqual(views().map(b=>b.getAttribute("aria-pressed")),["false","true"]);
    views()[0].click();assert.deepEqual(views().map(b=>b.getAttribute("aria-pressed")),["true","false"]);
    buttons()[1].click();verify("ABUELA");
    // Open a free-name product dialog; its destination must match the selector.
    const search=w.document.querySelector("#search");
    w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
    w.HTMLDialogElement.prototype.close=function(){this.open=false;};
    for(let i=0;i<30&&!w.document.querySelector("#habitual summary");i++)await new Promise(r=>setTimeout(r,5));
    const frequent=w.document.querySelector("#habitual details"),summary=frequent?.querySelector("summary");
    assert.ok(summary);assert.equal(summary.textContent,"Habituales (1)");assert.equal(frequent.open,false);
    summary.click();assert.equal(frequent.open,true);
    const habitual=w.document.querySelector("#habitual button");assert.ok(habitual);assert.equal(habitual.getAttribute("aria-label"),"Añadir Leche ficticia");
    habitual.click();assert.match(w.document.querySelector("#dialog").textContent,/Destino: ABUELA/);
    assert.equal(w.document.querySelector("#dialog").getAttribute("aria-labelledby"),"dialog-title");
    assert.equal(w.document.querySelector("#dialog-title").textContent,"Añadir Leche ficticia");
    w.document.querySelector("#dialog").close();
    // Changing the destination repaints the shopping list, not the frequent-products accordion.
    buttons()[0].click();verify("CASA");assert.equal(frequent.open,true);
    buttons()[1].click();verify("ABUELA");assert.equal(frequent.open,true);
    summary.click();assert.equal(frequent.open,false);
    search.value="Leche";search.dispatchEvent(new w.Event("input"));await new Promise(r=>setTimeout(r,350));
    const result=w.document.querySelector("#results button");assert.ok(result);assert.equal(result.getAttribute("aria-label"),"Añadir Leche ficticia");
    result.click();assert.match(w.document.querySelector("#dialog").textContent,/Destino: ABUELA/);w.document.querySelector("#dialog").close();
    search.value="Producto ficticio";
    search.dispatchEvent(new w.Event("input"));
    await new Promise(r=>setTimeout(r,350));
    w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
    w.HTMLDialogElement.prototype.close=function(){this.open=false;};
    const add=w.document.querySelector("#results button");
    assert.ok(add);add.click();
    assert.match(w.document.querySelector("#dialog").textContent,/Destino: ABUELA/);
    w.document.querySelector("#dialog").close();
    buttons()[0].click();verify("CASA");
    console.log("OK UI: collapsed frequent products, destination selection, independent search and accessible product buttons");
  }finally{w.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
