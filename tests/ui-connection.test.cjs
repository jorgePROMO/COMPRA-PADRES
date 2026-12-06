"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{JSDOM}=require("jsdom");
const root=path.resolve(__dirname,".."),dom=new JSDOM(fs.readFileSync(path.join(root,"public/index.html"),"utf8"),{url:"https://preview.example.test/",runScripts:"outside-only",pretendToBeVisual:true});
const w=dom.window;
const state={purchaseId:"test",version:1,totals:{CASA:0,ABUELA:0,pending:0,cart:0,unknown:0},lines:[],alertCount:0};
let authenticated=false,calls=0,fail=false,now=Date.now(),tick;
w.Date.now=()=>now;
w.setInterval=fn=>{tick=fn;return 1;};
w.fetch=async (url,options)=>{
 const route=new URL(url,w.location.href).searchParams.get("route");
 if(route==="enroll"){authenticated=true;return {ok:true,status:200,json:async()=>({ok:true})};}
 if(route==="state"){calls++;if(!authenticated)return {ok:false,status:401,json:async()=>({error:"Autoriza este teléfono"})};if(fail)return {ok:false,status:429,headers:{get:()=> "60"},json:async()=>({})};return {ok:true,status:200,json:async()=>state};}
 return {ok:true,status:200,json:async()=>({products:[]})};
};
const wait=async()=>{for(let i=0;i<8;i++)await new Promise(r=>setTimeout(r,5));};
(async()=>{
 try{
  w.eval(fs.readFileSync(path.join(root,"public/app.js"),"utf8"));await wait();
  const input=w.document.querySelector("#enroll-code");assert.ok(input);input.value="a".repeat(43);assert.equal(calls,1);
  now+=20000;tick();w.document.dispatchEvent(new w.Event("visibilitychange"));w.dispatchEvent(new w.Event("online"));await wait();
  assert.equal(calls,1);assert.equal(w.document.querySelector("#enroll-code"),input);assert.equal(input.value,"a".repeat(43));
  console.log("OK UI: enrollment input survives polling, focus and online event");
  [...w.document.querySelectorAll("button")].find(b=>b.textContent==="Autorizar este teléfono").click();await wait();
  assert.equal(calls,2);assert.ok(w.document.querySelector("#destinations"));
  fail=true;now+=10000;tick();await wait();assert.equal(calls,3);assert.match(w.document.querySelector("#status").textContent,/Demasiadas peticiones/);
  now+=10000;tick();await wait();assert.equal(calls,3);
  now+=50000;fail=false;tick();await wait();assert.equal(calls,4);assert.match(w.document.querySelector("#status").textContent,/Lista sincronizada/);
  console.log("OK UI: rate-limit backoff and automatic recovery");
 }finally{w.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
