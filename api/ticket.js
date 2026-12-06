"use strict";
const {database}=require("../lib/db.cjs");
const A=require("../lib/auth.cjs");
const T=require("../lib/tickets.cjs");
const Push=require("../lib/push.cjs");
const {Problem,fail}=require("../lib/domain.cjs");
async function bytes(req){
  if(!["application/pdf","application/octet-stream"].includes(String(req.headers["content-type"]||"").split(";")[0]))fail(415,"Formato no admitido");
  if(Number(req.headers["content-length"]||0)>4*1024*1024)fail(413,"El PDF supera 4 MB");
  if(Buffer.isBuffer(req.body))return req.body;
  if(req.body!==undefined)fail(415,"No se recibió el PDF binario");
  let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>4*1024*1024)fail(413,"El PDF supera 4 MB");chunks.push(chunk);}return Buffer.concat(chunks);
}
module.exports=async(req,res)=>{
  res.setHeader("Cache-Control","private, no-store");res.setHeader("Content-Type","application/json; charset=utf-8");res.setHeader("X-Content-Type-Options","nosniff");
  const send=(status,value)=>{res.statusCode=status;res.end(JSON.stringify(value));};
  try{
    if(!["GET","POST"].includes(req.method))fail(405,"Método no permitido");
    if(req.method==="POST")A.checkOrigin(req);
    A.requireCookie(req);
    const {client,db}=await database();await A.device(db,req);
    const url=new URL(req.url,"http://internal");
    if(req.method==="GET"){
      const id=url.searchParams.get("id");
      if(url.searchParams.get("route")==="auditOriginals"){
        const report=await T.auditOriginals(db);
        await A.device(db,req);
        return send(200,report);
      }
      if(url.searchParams.get("route")==="original"){
        const pdf=await T.readOriginal(db,id);
        await A.device(db,req);
        res.setHeader("Content-Type","application/pdf");
        res.setHeader("Content-Disposition",'attachment; filename="ticket-original.pdf"');
        res.setHeader("Content-Length",pdf.length);
        res.statusCode=200;return res.end(pdf);
      }
      return send(200,id?await T.detail(db,id):await T.list(db));
    }
    const ticket=await T.upload(client,db,req,await bytes(req));await Push.bestEffort(db);return send(200,{ticket});
  }catch(e){if(e instanceof Problem)return send(e.status,{error:e.message});if(Number(e.code)===11000)return send(409,{error:"El ticket o factura ya está registrado. Reintenta o consulta los tickets."});console.error("Ticket API error",e.name,e.code??"");return send(503,{error:"No se pudo confirmar la subida. Reintenta el mismo archivo."});}
};
