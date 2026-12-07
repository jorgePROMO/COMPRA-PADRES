"use strict";
// Local G2 recovery, no deployment, no database writes, no original object overwrite.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {createHash}=require("node:crypto");
const hash=b=>createHash("sha256").update(b).digest("hex"),pattern=/^compra_padres_g2_[0-9a-f]{20}$/;
let stage="arguments";
function privateUrl(value,pathname){
 const u=new URL(value);assert.ok(u.protocol==="https:"&&u.hostname.endsWith(".private.blob.vercel-storage.com")&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&u.pathname==="/"+pathname);return u.href;
}
function prepare(m,target,read){
 const real=m.database==="compra_padres"&&process.env.COMPRA_PADRES_BACKUP_REAL==="EXPORT_REAL_REFERENCE_SNAPSHOT";
 assert.ok(m.version===1&&(pattern.test(m.database)||real)&&(real?/^compra_padres_recuperacion_[0-9a-f]{20}$/.test(target):pattern.test(target))&&m.database!==target);
 assert.ok(Array.isArray(m.originals)&&m.originals.length<=256&&m.collections.find(x=>x.name==="tickets").count===m.originals.length);
 assert.equal(new Set(m.originals.map(x=>x.sha256)).size,m.originals.length);
 assert.equal(new Set(m.originals.map(x=>x.id)).size,m.originals.length);
 return m.originals.map(x=>{
  assert.ok(typeof x.id==="string"&&x.id.length>=1&&x.id.length<=128&&typeof x.sha256==="string"&&/^[a-f0-9]{64}$/.test(x.sha256));
  const b=read(x.sha256+".pdf");assert.ok(Buffer.isBuffer(b)&&b.length>=5&&b.length<=4*1024*1024&&b.subarray(0,5).toString()==="%PDF-"&&hash(b)===x.sha256);
  return {...x,bytes:b,pathname:(real?"recovery/":"g2/")+target+"/"+x.sha256+".pdf"};
 });
}
async function recover(rows,sdk,request,token){
 const report=[];
 for(const x of rows){
  stage="check isolated object "+(report.length+1);
  let result=await sdk.get(x.pathname,{access:"private",token});
  if(!result){
   stage="upload isolated object "+(report.length+1);
   const p=await sdk.put(x.pathname,x.bytes,{access:"private",addRandomSuffix:false,allowOverwrite:false,contentType:"application/pdf",token});
   assert.equal(p.pathname,x.pathname);privateUrl(p.url,x.pathname);
   result=await sdk.get(x.pathname,{access:"private",token});
  }
  stage="read back and verify "+(report.length+1);
  assert.ok(result&&result.statusCode===200&&result.stream&&result.blob?.pathname===x.pathname);
  const url=privateUrl(result.blob.url,x.pathname),chunks=[];let size=0;
  try{for await(const chunk of result.stream){size+=chunk.byteLength;assert.ok(size<=4*1024*1024);chunks.push(Buffer.from(chunk));}}finally{if(!result.stream.locked&&typeof result.stream.cancel==="function")await result.stream.cancel().catch(()=>{});}
  assert.deepEqual(Buffer.concat(chunks,size),x.bytes);
  stage="anonymous access check "+(report.length+1);
  const res=await request(url,{method:"GET",credentials:"omit",redirect:"manual",cache:"no-store",signal:AbortSignal.timeout(6000)});
  if(res.body)await res.body.cancel().catch(()=>{});
  assert.ok([401,403].includes(res.status));
  report.push({id:x.id,sha256:x.sha256,pathname:x.pathname,anonymousStatus:res.status});
  console.log("OK PDF "+report.length+": private, exact SHA-256, anonymous HTTP "+res.status);
 }
 return report;
}
async function selftest(){
 const a=Buffer.from("%PDF-fiction"),sha=hash(a),source="compra_padres_g2_11111111111111111111",target="compra_padres_g2_22222222222222222222";
 const m={version:1,database:source,collections:[{name:"tickets",count:1}],originals:[{id:"fixture",sha256:sha}]};
 const rows=prepare(m,target,()=>a),objects=new Map();let writes=0;
 const url=p=>"https://fake.private.blob.vercel-storage.com/"+p;
 const sdk={get:async p=>objects.has(p)?{statusCode:200,blob:{pathname:p,url:url(p)},stream:new ReadableStream({start(c){c.enqueue(objects.get(p));c.close();}})}:null,put:async(p,b,o)=>{assert.equal(o.access,"private");assert.equal(o.allowOverwrite,false);assert.ok(!objects.has(p));objects.set(p,b);writes++;return {pathname:p,url:url(p)};}};
 const deny=async()=>({status:403});
 await recover(rows,sdk,deny,"fixture");await recover(rows,sdk,deny,"fixture");assert.equal(writes,1);
 assert.throws(()=>prepare(m,source,()=>a));assert.throws(()=>prepare(m,target,()=>Buffer.from("%PDF-other")));
 assert.throws(()=>privateUrl("https://fake.public.blob.vercel-storage.com/"+rows[0].pathname,rows[0].pathname));
 await assert.rejects(recover(rows,sdk,async()=>({status:200}),"fixture"));
 objects.set(rows[0].pathname,Buffer.from("%PDF-corrupt"));await assert.rejects(recover(rows,sdk,deny,"fixture"));
 console.log("6 private restore controls passed");
}
async function main(){
 const [dir,target,out,...rest]=process.argv.slice(2);
 if(dir==="selftest"&&!target){await selftest();return;}
 assert.ok(dir&&target&&out&&rest.length===0&&!fs.existsSync(out));
 const m=JSON.parse(fs.readFileSync(path.join(dir,"manifest.json"),"utf8"));
 stage="validate local PDF inputs";let totalBytes=0;const rows=prepare(m,target,name=>{const f=path.join(dir,name),s=fs.lstatSync(f);assert.ok(s.isFile()&&!s.isSymbolicLink()&&s.size<=4*1024*1024);totalBytes+=s.size;assert.ok(totalBytes<=48*1024*1024);return fs.readFileSync(f);});
 stage="private token input";assert.ok(!process.stdin.isTTY);const raw=fs.readFileSync(0);let token;
 try{const encoded=raw.toString("ascii").trim();assert.ok(/^[A-Za-z0-9+/]+={0,2}$/.test(encoded));const b=Buffer.from(encoded,"base64");try{token=b.toString("utf8");assert.ok(/^vercel_blob_rw_[A-Za-z0-9_]+$/.test(token));}finally{b.fill(0);}}finally{raw.fill(0);}
 stage="load pinned SDK";if(m.database==="compra_padres"){const store=process.env.COMPRA_PADRES_RECOVERY_STORE_ID,sourceStore=process.env.COMPRA_PADRES_ORIGINAL_STORE_ID,previewStore=process.env.COMPRA_PADRES_PREVIEW_STORE_ID;assert.ok([store,sourceStore,previewStore].every(x=>/^[a-zA-Z0-9_]{5,64}$/.test(x??""))&&new Set([store,sourceStore,previewStore].map(x=>x.toLowerCase())).size===3&&token.startsWith("vercel_blob_rw_"+store+"_"));}const sdk=await import("@vercel/blob");
 const results=await recover(rows,sdk,fetch,token);
 stage="write local verification report";fs.writeFileSync(out,JSON.stringify({version:1,source:m.database,target,results},null,2),{flag:"wx",mode:0o600});
 console.log("PRIVATE PDF RESTORE VERIFIED:",results.length,"files. Source untouched. Database references still need remapping.");
}
main().catch(()=>{console.error("PDF recovery stopped at: "+stage+". No complete recovery claimed.");process.exitCode=1;});
