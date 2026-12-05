"use strict";
const sharp=require("sharp");
const assert=require("node:assert/strict");
const path=require("node:path");
const fs=require("node:fs/promises");
const root=path.resolve(__dirname,"..");
const original=path.join(root,"assets","logo-original.webp");
const out=path.join(root,"public","branding");
async function main(){
  await fs.mkdir(out,{recursive:true});
  const m=await sharp(original).metadata();
  assert.equal(m.format,"webp");assert.equal(m.width,1254);assert.equal(m.height,1254);
  for(const size of [32,48,180,192,512]){
    const target=path.join(out,"icon-"+size+".png");
    await sharp(original).resize(size,size,{fit:"contain",background:"#ffffff"}).flatten({background:"#ffffff"}).png({compressionLevel:9,palette:true,quality:95}).toFile(target);
    const meta=await sharp(target).metadata();assert.equal(meta.width,size);assert.equal(meta.height,size);assert.equal(meta.format,"png");
    console.log("OK branding PNG "+size+"x"+size);
  }
  // Keep the entire approved square artwork within the safe circle of maskable icons.
  const mask=path.join(out,"icon-maskable-512.png");
  const inner=await sharp(original).resize(288,288).png().toBuffer();
  await sharp({create:{width:512,height:512,channels:3,background:"#ffffff"}}).composite([{input:inner,gravity:"centre"}]).png({compressionLevel:9,palette:true}).toFile(mask);
  const mm=await sharp(mask).metadata();assert.equal(mm.width,512);assert.equal(mm.height,512);
  const intro=path.join(out,"intro.webp");
  await sharp(original).resize(640,640).webp({quality:82}).toFile(intro);
  const im=await sharp(intro).metadata();assert.equal(im.width,640);assert.equal(im.height,640);assert.equal(im.format,"webp");
  assert.ok((await fs.stat(intro)).size<350000);
  console.log("OK branding maskable and intro");
}
main().catch(e=>{console.error(e);process.exitCode=1;});
