"use strict";
// Domain: fixed-point quantities (thousandths), tariffs (millionths of EUR) and cents.
class Problem extends Error {
  constructor(status,message){super(message);this.status=status;}
}
const fail=(status,message)=>{throw new Problem(status,message)};
function fixed(v,places,max=1000000000){
  if(typeof v!=="string" && typeof v!=="number") fail(400,"Número inválido");
  const s=String(v).replace(",",".");
  if(!/^\d+(?:\.\d+)?$/.test(s)) fail(400,"Número inválido");
  const [whole,fraction=""]=s.split(".");
  if(fraction.length>places) fail(400,"Demasiados decimales");
  const n=BigInt(whole)*10n**BigInt(places)+BigInt(fraction.padEnd(places,"0")||"0");
  if(n>BigInt(max)) fail(400,"Número fuera de rango");
  return Number(n);
}
function format(n,places){
  if(!Number.isSafeInteger(n)||n<0) fail(500,"Valor numérico no válido");
  const s=String(n).padStart(places+1,"0");
  return places?s.slice(0,-places)+"."+s.slice(-places):s;
}
const qty=(v,mode,zero=false)=>{
  if(!["UD","KG","PIEZAS_ESTIMADAS"].includes(mode)) fail(400,"Modalidad inválida");
  const n=fixed(v,3,100000000);
  if((!zero&&n===0)||(mode!=="KG"&&n%1000!==0)) fail(400,"Cantidad inválida");
  return n;
};
const tariff=v=>fixed(v,6,99999999999);
const round=(num,den)=>Number((num+den/2n)/den);
function cents(q,mode,base,rate,grams){
  if(q===0)return 0;
  if(rate==null || base==="DESCONOCIDA")return null;
  if(mode==="KG"&&base==="EUR_KG")return round(BigInt(q)*BigInt(rate),10000000n);
  if(mode==="PIEZAS_ESTIMADAS"&&base==="EUR_KG"){
    if(grams==null)return null;
    return round(BigInt(q)*BigInt(grams)*BigInt(rate),10000000000n);
  }
  if(mode==="UD"&&["EUR_UD","EUR_PAQUETE_ESTIMADO"].includes(base))
    return round(BigInt(q)*BigInt(rate),10000000n);
  return null;
}
function allowedModes(p){
  if(p.tipo_venta==="KG")return ["KG","PIEZAS_ESTIMADAS"];
  if(["UNIDAD","PAQUETE_VARIABLE"].includes(p.tipo_venta))return ["UD"];
  return ["UD","KG","PIEZAS_ESTIMADAS"];
}
function normalized(s){return s.normalize("NFKC").trim().replace(/\s+/g," ").toLocaleLowerCase("es");}
function text(v,max=100){if(typeof v!=="string"||!v.trim()||v.trim().length>max)fail(400,"Texto inválido");return v.trim();}
function destination(v){if(v!=="CASA"&&v!=="ABUELA")fail(400,"Destino inválido");return v;}
function id(v){if(typeof v!=="string"||!/^[a-zA-Z0-9_-]{1,128}$/.test(v))fail(400,"Identificador inválido");return v;}
function counts(l){return {pending:qty(l.cantidad_pendiente.toString(),l.modalidad,true),cart:qty(l.cantidad_recogida.toString(),l.modalidad,true),discarded:qty(l.cantidad_descartada.toString(),l.modalidad,true)};}
function changeCounts(c,action,n,discard){
  const next={...c};
  if(action==="add")next.pending+=n;
  else if(action==="extra")next.cart+=n;
  else if(action==="pick"){
    if(n>c.pending)fail(409,"La cantidad pendiente ha cambiado");
    next.cart+=n;next.pending-=n;
    if(discard){next.discarded+=next.pending;next.pending=0;}
  }else if(action==="return"){
    if(n>c.cart)fail(409,"La cantidad del carro ha cambiado");
    next.cart-=n;if(discard)next.discarded+=n;else next.pending+=n;
  }else if(action==="reduce"){
    if(n>c.pending)fail(409,"La cantidad pendiente ha cambiado");
    next.pending-=n;next.discarded+=n;
  }else fail(400,"Acción inválida");
  if(Object.values(next).some(v=>!Number.isSafeInteger(v)||v<0||v>100000000))fail(400,"Cantidad fuera de rango");
  if(next.pending+next.cart+next.discarded>100000000)fail(400,"Cantidad total fuera de rango");
  return next;
}
function transferCounts(source,target,where,n){
  if(!["pending","cart"].includes(where)||!Number.isSafeInteger(n)||n<=0)fail(400,"Cantidad inválida");
  if(n>source[where])fail(409,"La cantidad de origen ha cambiado");
  const from={...source,[where]:source[where]-n};
  const to=changeCounts(target,where==="cart"?"extra":"add",n,false);
  return {from,to};
}
function packageCartCents(q,base,explicit,fallback){
  if(!q)return 0;
  if(explicit!==null&&base==="EUR_PAQUETE_ESTIMADO")return explicit;
  return fallback;
}
function priceModes(mode){
  if(mode==="UD")return ["UD"];
  if(["KG","PIEZAS_ESTIMADAS"].includes(mode))return ["KG","PIEZAS_ESTIMADAS"];
  fail(400,"Modalidad inválida");
}
function priceBaseCompatible(base,mode){
  return base==="DESCONOCIDA"||(mode==="UD"?["EUR_UD","EUR_PAQUETE_ESTIMADO"].includes(base):base==="EUR_KG");
}
function groupPickup(rows,requested){
  if(!Array.isArray(requested)||!requested.length||requested.length>2||requested.length!==rows.length)fail(409,"Han cambiado los pendientes. Revisa el producto.");
  const byId=new Map(requested.map(v=>[id(v.lineId),v.version]));
  if(byId.size!==rows.length)fail(409,"Selección de recogida inválida");
  return rows.map(l=>{
    if(byId.get(l.linea_id)!==Number(l.version))fail(409,"El producto ha cambiado. Revisa las cantidades.");
    const c=counts(l);
    if(!c.pending)fail(409,"Ya no quedan unidades pendientes");
    return {line:l,next:changeCounts(c,"pick",c.pending,false)};
  });
}
function canonical(value){if(value===null||typeof value!=="object")return JSON.stringify(value);if(Array.isArray(value))return "["+value.map(canonical).join(",")+"]";return "{"+Object.keys(value).sort().map(k=>JSON.stringify(k)+":"+canonical(value[k])).join(",")+"}";}
module.exports={Problem,fail,fixed,format,qty,tariff,cents,allowedModes,normalized,text,destination,id,counts,changeCounts,transferCounts,packageCartCents,priceModes,priceBaseCompatible,groupPickup,canonical};
