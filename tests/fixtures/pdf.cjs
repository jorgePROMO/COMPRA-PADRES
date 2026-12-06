"use strict";
// A completely invented, deterministic single-page digital PDF, no receipt originals.
function pdf({total="6,10",extra="",invoice="0000-000-000000"}={}){
  const literal=s=>"("+s.replace(/\\/g,"\\\\").replace(/\(/g,"\\(").replace(/\)/g,"\\)").replace(/€/g,"\\200").replace(/ó/g,"\\363")+")";
  const line=(x,y,s)=>"BT /F1 10 Tf 1 0 0 1 "+x+" "+y+" Tm "+literal(s)+" Tj ET\n";
  let contents=line(20,560,"MERCADONA - TICKET FICTICIO")+
    line(20,540,"01/02/2026 10:30 OP: 0")+line(20,520,"FACTURA SIMPLIFICADA: "+invoice)+
    line(20,500,"Cnt.")+line(60,500,"Descripción")+line(245,500,"P. Unit")+line(330,500,"Importe")+
    line(20,480,"3")+line(60,480,"BOTE FICTICIO")+line(245,480,"1,20")+line(330,480,"3,60")+
    line(60,460,"FRUTA FICTICIA")+line(60,440,"1,250 kg")+line(245,440,"2,00 €/kg")+line(330,440,"2,50")+
    (extra?line(60,420,extra):"")+line(200,400,"TOTAL (€)")+line(330,400,total);
  const objects=[
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 400 600] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Length "+Buffer.byteLength(contents,"ascii")+" >>\nstream\n"+contents+"endstream"
  ];
  let data="%PDF-1.4\n";const offsets=[0];
  objects.forEach((s,i)=>{offsets.push(Buffer.byteLength(data,"ascii"));data+=(i+1)+" 0 obj\n"+s+"\nendobj\n";});
  const start=Buffer.byteLength(data,"ascii");
  data+="xref\n0 "+offsets.length+"\n0000000000 65535 f \n"+offsets.slice(1).map(n=>String(n).padStart(10,"0")+" 00000 n \n").join("")+"trailer\n<< /Size "+offsets.length+" /Root 1 0 R >>\nstartxref\n"+start+"\n%%EOF\n";
  return Buffer.from(data,"ascii");
}
module.exports={pdf};
