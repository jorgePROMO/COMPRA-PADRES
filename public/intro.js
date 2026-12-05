"use strict";
(()=>{
  const splash=document.getElementById("welcome-intro");
  const img=splash?.querySelector("img");
  if(!splash||!img||document.visibilityState==="hidden")return;
  let closed=false;
  const close=()=>{closed=true;splash.hidden=true;splash.classList.remove("intro-visible");};
  const timer=setTimeout(close,500);
  function show(){
    if(closed||!img.naturalWidth)return;
    clearTimeout(timer);
    splash.hidden=false;
    splash.classList.add("intro-visible");
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(close,reduced?1000:1550);
  }
  if(img.complete){if(img.naturalWidth)show();else close();}
  else{img.addEventListener("load",show,{once:true});img.addEventListener("error",close,{once:true});}
})();
