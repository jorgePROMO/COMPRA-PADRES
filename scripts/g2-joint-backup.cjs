"use strict";
// Local operator utility. No network, no secrets on command line, no third-party packages.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const crypto=require("node:crypto"),zlib=require("node:zlib");
const magic=Buffer.from("CP-G2-JOINT-V1\n"),maxArchive=32*1024*1024,maxPdf=4*1024*1024,maxEnvelope=100*1024*1024;
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
const isSha=v=>typeof v==="string"&&/^[a-f0-9]{64}$/.test(v);
const dbName=v=>typeof v==="string"&&(/^compra_padres_g2_[0-9a-f]{20}$/.test(v)||(v==="compra_padres"&&process.env.COMPRA_PADRES_BACKUP_REAL==="EXPORT_REAL_REFERENCE_SNAPSHOT"));
const names=["avisos","compras","configuracion","detalle_compras","detalle_tickets","dispositivos","entregas_push","equivalencias","historico_precios","lista_activa","operaciones_idempotentes","productos","tickets"];
function manifest(m){
 assert.equal(m.version,1);assert.ok(dbName(m.database));
 assert.deepEqual(m.collections.map(x=>x.name),names);
 for(const x of m.collections){assert.ok(Number.isInteger(x.count)&&x.count>=0&&x.count<=10000);for(const k of ["documents_sha256","indexes_sha256","options_sha256"])assert.ok(isSha(x[k]));}
 assert.ok(Array.isArray(m.originals)&&m.originals.length<=256);
 assert.equal(m.collections.find(x=>x.name==="tickets").count,m.originals.length);
 assert.equal(new Set(m.originals.map(x=>x.id)).size,m.originals.length);
 assert.equal(new Set(m.originals.map(x=>x.sha256)).size,m.originals.length);
 for(const x of m.originals){assert.ok(typeof x.id==="string"&&x.id.length>=1&&x.id.length<=128&&isSha(x.sha256));}
 return m;
}
function archiveValid(b){assert.ok(Buffer.isBuffer(b)&&b.length>2&&b.length<=maxArchive&&b[0]===0x1f&&b[1]===0x8b,"Expected gzip archive");}
function pdfValid(b){assert.ok(Buffer.isBuffer(b)&&b.length>=5&&b.length<=maxPdf&&b.subarray(0,5).toString()==="%PDF-","Invalid PDF");}
function bundle(m,archive,files){
 manifest(m);archiveValid(archive);
 assert.equal(files.length,m.originals.length,"Incorrect PDF count");
 assert.ok(archive.length+files.reduce((sum,b)=>sum+b.length,0)<=48*1024*1024,"Backup exceeds aggregate test byte limit");
 const byHash=new Map();for(const b of files){pdfValid(b);const h=sha(b);assert.ok(!byHash.has(h),"Duplicate PDF");byHash.set(h,b);}
 return {version:1,manifest:m,archive_sha256:sha(archive),archive:archive.toString("base64"),originals:m.originals.map(x=>{const b=byHash.get(x.sha256);assert.ok(b,"Missing expected PDF");return {id:x.id,sha256:x.sha256,bytes:b.toString("base64")};})};
}
function verify(b){
 assert.equal(b.version,1);const m=manifest(b.manifest),a=Buffer.from(b.archive,"base64");archiveValid(a);assert.equal(sha(a),b.archive_sha256);
 const restored=bundle(m,a,b.originals.map(x=>Buffer.from(x.bytes,"base64")));
 assert.deepEqual(restored,b,"Archive or original metadata differs");return restored;
}
function key(password,salt){assert.ok(Buffer.isBuffer(password)&&password.length>=16,"Passphrase must contain at least 16 UTF-8 bytes");return crypto.scryptSync(password,salt,32,{N:32768,r:8,p:1,maxmem:64*1024*1024});}
function seal(b,password){verify(b);const salt=crypto.randomBytes(16),iv=crypto.randomBytes(12),k=key(password,salt);try{const c=crypto.createCipheriv("aes-256-gcm",k,iv);c.setAAD(magic);const bytes=Buffer.concat([c.update(Buffer.from(JSON.stringify(b))),c.final()]);return Buffer.concat([magic,salt,iv,c.getAuthTag(),bytes]);}finally{k.fill(0);}}
function open(envelope,password){
 assert.ok(envelope.length>magic.length+44&&envelope.length<=maxEnvelope&&envelope.subarray(0,magic.length).equals(magic),"Unknown encrypted backup format");
 const p=magic.length,salt=envelope.subarray(p,p+16),iv=envelope.subarray(p+16,p+28),tag=envelope.subarray(p+28,p+44),k=key(password,salt);
 try{const c=crypto.createDecipheriv("aes-256-gcm",k,iv);c.setAAD(magic);c.setAuthTag(tag);const b=JSON.parse(Buffer.concat([c.update(envelope.subarray(p+44)),c.final()]).toString("utf8"));return verify(b);}finally{k.fill(0);}
}
function bounded(file,limit){const st=fs.lstatSync(file);assert.ok(st.isFile()&&!st.isSymbolicLink()&&st.size<=limit,"File outside permitted size or type");return fs.readFileSync(file);}
function loadManifest(f){return manifest(JSON.parse(bounded(f,1024*1024).toString("utf8").replace(/^\uFEFF/,"")));}
function report(b){console.log("Verified:",b.manifest.collections.length,"collections,",b.manifest.collections.reduce((s,c)=>s+c.count,0),"documents,",b.originals.length,"PDFs; SHA-256 and AES-GCM authentication correct.");}
async function hidden(label){
 if(!process.stdin.isTTY||!process.stdout.isTTY)throw Error("Use an interactive local terminal");
 const input=process.stdin;process.stdout.write(label);input.setEncoding("utf8");input.setRawMode(true);input.resume();
 return await new Promise((resolve,reject)=>{let value="";function finish(err){input.removeListener("data",onData);input.setRawMode(false);input.pause();process.stdout.write("\n");if(err)reject(err);else resolve(Buffer.from(value,"utf8"));}
 function onData(s){for(const c of s){if(c==="\u0003"){finish(Error("Canceled"));return;}if(c==="\r"||c==="\n"){finish();return;}if(c==="\u007f"||c==="\b"){value=value.slice(0,-1);continue;}if(c>=" ")value+=c;}}
 input.on("data",onData);});
}
// PowerShell Read-Host -AsSecureString bridge: base64 is transport, not encryption.
function decodePipe(raw,count){
 assert.ok(Buffer.isBuffer(raw)&&raw.length<=8192);
 const lines=raw.toString("ascii").trimEnd().split(/\r?\n/);
 assert.equal(lines.length,count);
 const values=[];
 try{for(const line of lines){assert.ok(/^[A-Za-z0-9+/]+={0,2}$/.test(line));const b=Buffer.from(line,"base64");values.push(b);assert.equal(b.toString("base64"),line);}return values;}
 catch(e){for(const b of values)b.fill(0);throw e;}
}
function pipeSecrets(count){
 assert.ok(!process.stdin.isTTY,"Redirected private stdin required");
 const raw=fs.readFileSync(0);
 try{return decodePipe(raw,count);}finally{raw.fill(0);}
}
function selftest(){
 const p=Buffer.from("fixture-only-strong-passphrase"),m={version:1,database:"compra_padres_g2_55555555555555555555",collections:names.map(name=>({name,count:name==="tickets"?2:0,documents_sha256:"a".repeat(64),indexes_sha256:"b".repeat(64),options_sha256:"c".repeat(64)})),originals:[]};
 const a=Buffer.from("%PDF-fixture 1"),b=Buffer.from("%PDF-fixture 2");m.originals=[{id:"one",sha256:sha(a)},{id:"two",sha256:sha(b)}];
 const v=bundle(m,zlib.gzipSync(Buffer.from("synthetic archive fixture; not a BSON dump")),[b,a]),e=seal(v,p);
 assert.deepEqual(open(e,p),v);
 assert.throws(()=>open(e,Buffer.from("fixture-only-wrong-passphrase")));
 const tamper=Buffer.from(e);tamper[tamper.length-1]^=1;assert.throws(()=>open(tamper,p));
 assert.throws(()=>bundle(m,Buffer.from("invalid"),[a,b]));
 assert.throws(()=>bundle(m,Buffer.from(v.archive,"base64"),[a,a]));
 assert.throws(()=>bundle(m,Buffer.from(v.archive,"base64"),[a,Buffer.from("%PDF-other")]));
 assert.throws(()=>verify({...v,archive_sha256:"0".repeat(64)}));
 assert.throws(()=>verify({...v,originals:v.originals.map(x=>({...x,id:"wrong"}))}));
 assert.throws(()=>manifest({...m,database:"production"}));
 const pipe=Buffer.from(p.toString("base64")+"\r\n"+p.toString("base64")+"\r\n"),pair=decodePipe(pipe,2);
 assert.ok(pair[0].equals(p)&&pair[1].equals(p));pair.forEach(x=>x.fill(0));pipe.fill(0);
 assert.throws(()=>decodePipe(Buffer.from("invalid!\n"),1));
 assert.throws(()=>decodePipe(Buffer.from("YQ==\n"),2));
 const many=Array.from({length:12},(_,i)=>Buffer.from("%PDF-synthetic "+i)),archive=Buffer.from(v.archive,"base64");
 for(const inputs of [[],many]){
  const manifestFixture={...m,collections:m.collections.map(x=>x.name==="tickets"?{...x,count:inputs.length}:x),originals:inputs.map((b,i)=>({id:"pdf"+i,sha256:sha(b)}))};
  const b=bundle(manifestFixture,archive,inputs);assert.deepEqual(open(seal(b,p),p),b);
 }
 assert.throws(()=>manifest({...m,originals:Array.from({length:257},()=>m.originals[0])}));
 p.fill(0);console.log("15 encrypted backup package and private stdin checks passed");
}
// Fixed stage labels only: never print assertion values, paths, manifests or secrets.
let stage="arguments";
function loadInputs(args){
 stage="initial manifest";const m=loadManifest(args[0]);
 stage="final manifest and stability";assert.deepEqual(m,loadManifest(args[1]));
 stage="PDF files, type and size";const filenames=fs.readdirSync(args[3]).filter(x=>x.toLowerCase().endsWith(".pdf"));assert.equal(filenames.length,m.originals.length);let bytes=0;const files=filenames.map(x=>{const f=path.join(args[3],x);bytes+=fs.lstatSync(f).size;assert.ok(bytes<=48*1024*1024);return bounded(f,maxPdf);});
 for(const b of files)pdfValid(b);
 stage="BSON gzip archive";const archive=bounded(args[2],maxArchive);archiveValid(archive);
 stage="original hashes and package structure";const b=bundle(m,archive,files);verify(b);return b;
}
async function main(){
 const [command,...args]=process.argv.slice(2),piped=["seal-stdin","verify-stdin","extract-stdin"].includes(command),mode=piped?command.slice(0,-6):command;
 if(mode==="selftest"&&args.length===0){stage="selftest";selftest();return;}
 if(!["preflight","seal","verify","extract"].includes(mode)||args.length!==({preflight:4,seal:5,verify:1,extract:2}[mode]))throw Error("Invalid arguments");
 const b=["preflight","seal"].includes(mode)?loadInputs(args):null;
 if(mode==="preflight"){console.log("PREFLIGHT OK:",b.manifest.collections.length,"collections,",b.manifest.collections.reduce((sum,c)=>sum+c.count,0),"documents,",b.originals.length,"PDFs; matching SHA-256 and manifests. No encrypted file created.");return;}
 stage="passphrase input";let p,again;
 try{
  if(piped){[p,again]=pipeSecrets(mode==="seal"?2:1);}else p=await hidden("Backup passphrase (not displayed): ");
  stage="passphrase minimum length";assert.ok(p.length>=16);
  if(mode==="seal"){
   stage="passphrase confirmation";if(!piped)again=await hidden("Repeat passphrase: ");assert.ok(p.equals(again));
   stage="encryption and in-memory verification";const e=seal(b,p);assert.deepEqual(open(e,p),b);
   stage="write encrypted file";fs.writeFileSync(args[4],e,{flag:"wx",mode:0o600});
   stage="read back and authenticate encrypted file";assert.deepEqual(open(bounded(args[4],maxEnvelope),p),b);report(b);console.log("Encrypted file written; do not delete the original inputs until restoration is verified.");
  }else{
   stage="authenticate and verify encrypted file";const restored=open(bounded(args[0],maxEnvelope),p);report(restored);
   if(mode==="extract"){
    stage="extract into new private directory";const dir=path.resolve(args[1]);fs.mkdirSync(dir,{mode:0o700});
    fs.writeFileSync(path.join(dir,"archive.gz"),Buffer.from(restored.archive,"base64"),{flag:"wx",mode:0o600});
    fs.writeFileSync(path.join(dir,"manifest.json"),JSON.stringify(restored.manifest,null,2),{flag:"wx",mode:0o600});
    for(const f of restored.originals)fs.writeFileSync(path.join(dir,f.sha256+".pdf"),Buffer.from(f.bytes,"base64"),{flag:"wx",mode:0o600});
    console.log("Extracted into a new local directory. Plaintext; keep private and remove after restoration.");
   }
  }
 }finally{p?.fill(0);again?.fill(0);}
}
if(require.main===module)main().catch(()=>{console.error("Backup stopped at: "+stage+". No successful backup claimed.");process.exitCode=1;});
