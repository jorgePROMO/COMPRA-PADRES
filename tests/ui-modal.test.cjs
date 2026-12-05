"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{JSDOM}=require("jsdom");
const root=path.resolve(__dirname,".."),dom=new JSDOM(fs.readFileSync(path.join(root,"public/index.html"),"utf8"),{url:"https://preview.example.test/",runScripts:"outside-only"});
const w=dom.window,d=w.document;
w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
w.HTMLDialogElement.prototype.close=function(){this.open=false;};
const state={purchaseId:"test",version:1,totals:{CASA:0,ABUELA:0,pending:0,cart:0,unknown:0},lines:[],alertCount:1};
const ticket={id:"t",status:"VALIDADO",upload:"GUARDADO",purchaseId:"closed",reason:null,total:"1.20",calculated:"1.20",version:4,date:"2026-12-05T09:46:00Z"};
w.fetch=async url=>{
 const u=new URL(url,w.location.href),route=u.searchParams.get("route");
 const result=u.pathname==="/api/ticket"?(u.searchParams.get("id")?{ticket,items:[{id:"l",name:"LECHE FICTICIA",kind:"PRODUCTO",units:"1",amount:"1.20",identified:false}],purchases:[],freeNames:[]}:{enabled:true,tickets:[ticket]}):route==="state"?state:{products:[]};
 return {ok:true,status:200,json:async()=>result};
};
const wait=async f=>{for(let i=0;i<100;i++){if(f())return;await new Promise(r=>setTimeout(r,5));}assert.fail("UI timed out");};
(async()=>{try{
 w.eval(fs.readFileSync(path.join(root,"public/app.js"),"utf8"));
 await wait(()=>!d.querySelector("#nav").hidden&&d.querySelector("#search"));
 d.querySelector('#nav button[data-page="ticket"]').click();
 const find=()=>[...d.querySelectorAll("#main button")].find(b=>b.textContent==="Ver ticket");
 await wait(find);find().click();
 await wait(()=>d.querySelector("#dialog").open);
 const modal=d.querySelector("#dialog");
 assert.match(modal.textContent,/LECHE FICTICIA/);assert.match(modal.textContent,/Identifica este producto en Avisos/);
 assert.doesNotMatch(modal.textContent,/\bnull\b|\bundefined\b/);
 assert.ok(!modal.textContent.includes("Vincular ticket"));
 assert.equal(modal.querySelector("a.download-original").getAttribute("href"),"/api/ticket?route=original&id=t");
 console.log("OK UI: linked ticket detail without null placeholders");
}finally{w.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
