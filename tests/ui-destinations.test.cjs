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
  return {ok:true,status:200,json:async()=>route==="state"?state:{products:[]}};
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
    buttons()[1].click();verify("ABUELA");
    // Open a free-name product dialog; its destination must match the selector.
    const search=w.document.querySelector("#search");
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
    console.log("OK UI: destination buttons, selected state, free-name destination");
  }finally{w.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
