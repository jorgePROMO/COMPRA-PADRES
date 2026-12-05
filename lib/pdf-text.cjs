"use strict";
// Convert PDF text geometry into rows; never use PDF scripts, URLs or embedded attachments.
function layout(items){
  const rows=[];
  for(const item of items){
    if(typeof item.str!=="string"||!item.str.trim())continue;
    const [a,b,c,d,x,y]=item.transform;
    if(![a,b,c,d,x,y,item.width].every(Number.isFinite)||Math.abs(b)>0.1||Math.abs(c)>0.1)throw Error("Text direction not supported");
    let row=rows.find(r=>Math.abs(r.y-y)<=1);
    if(!row){row={y,parts:[]};rows.push(row);}
    row.parts.push({x,width:item.width,text:item.str,height:Math.abs(d)||Math.abs(a)||10});
  }
  return rows.sort((a,b)=>b.y-a.y).map(row=>{
    let text="",end=null;
    for(const p of row.parts.sort((a,b)=>a.x-b.x)){
      if(end!==null){
        const gap=p.x-end;
        if(gap>p.height*.9)text+="  ";
        else if(gap>p.height*.15&&!text.endsWith(" ")&&!p.text.startsWith(" "))text+=" ";
      }
      text+=p.text;end=p.x+p.width;
    }
    return text;
  }).join("\n");
}
async function extract(bytes){
  // Explicit runtime dependency: optional PDF.js dependencies may be omitted by serverless tracing.
  const canvas=require("@napi-rs/canvas");
  for(const name of ["DOMMatrix","Path2D","ImageData"])if(!globalThis[name]&&canvas[name])globalThis[name]=canvas[name];
  const {getDocument,GlobalWorkerOptions}=await import("pdfjs-dist/legacy/build/pdf.mjs");
  const {pathToFileURL}=require("node:url");
  GlobalWorkerOptions.workerSrc=pathToFileURL(require.resolve("pdfjs-dist/legacy/build/pdf.worker.mjs")).href;
  const task=getDocument({data:new Uint8Array(bytes),isEvalSupported:false,useSystemFonts:false,disableFontFace:true,stopAtErrors:true,maxImageSize:1000000});
  try{
    const doc=await task.promise;
    if(doc.numPages!==1)throw Error("Only single-page tickets supported initially");
    const page=await doc.getPage(1),content=await page.getTextContent();
    if(content.items.length>20000)throw Error("Too many text elements");
    return layout(content.items);
  }finally{await task.destroy();}
}
module.exports={extract,layout};
