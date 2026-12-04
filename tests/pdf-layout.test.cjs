"use strict";
const assert=require("node:assert/strict");
const {layout}=require("../lib/pdf-text.cjs");
const part=(str,x,y,width)=>({str,transform:[10,0,0,10,x,y],width});
assert.equal(layout([part("1",0,100,5),part("ARTÍCULO",12,100,40),part("2,00",110,100,20),part("TOTAL (€)",50,80,40),part("2,00",110,80,20)]),"1 ARTÍCULO  2,00\nTOTAL (€)  2,00");
assert.throws(()=>layout([{str:"test",transform:[10,3,0,10,0,0],width:10}]));
console.log("2 PDF layout checks passed");
