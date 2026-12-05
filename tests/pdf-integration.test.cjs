"use strict";
const assert=require("node:assert/strict");
const {pdf}=require("./fixtures/pdf.cjs");
const {extract}=require("../lib/pdf-text.cjs");
const {parse}=require("../lib/ticket-parser.cjs");
async function main(){
  const canvas=require('@napi-rs/canvas');
  assert.equal(typeof canvas.DOMMatrix,'function');
  assert.equal(typeof canvas.Path2D,'function');
  assert.ok(require.resolve('pdfjs-dist/legacy/build/pdf.worker.mjs'));
  console.log('OK: explicit PDF runtime dependencies and worker resolve');
  const valid=parse(await extract(pdf()));
  assert.equal(valid.status,"VALIDADO",JSON.stringify(valid.issues));
  assert.equal(valid.items.length,2);
  assert.equal(valid.totalCents,610);
  assert.equal(valid.items[1].grams,1250);
  assert.equal(valid.items[1].units,null);
  console.log("OK: actual PDF.js extraction and parsing of generated PDF");
  const invalid=parse(await extract(pdf({total:"6,11"})));
  assert.equal(invalid.status,"REVISAR");
  console.log("OK: actual PDF with mismatched total remains in review");
  const extra=parse(await extract(pdf({extra:"LINEA NO RECONOCIDA"})));
  assert.equal(extra.status,"REVISAR");
  console.log("OK: actual PDF with unknown line remains in review");
  await assert.rejects(extract(Buffer.from("not a PDF")));
  console.log("OK: malformed PDF rejected");
}
main().catch(e=>{console.error(e);process.exitCode=1;});
