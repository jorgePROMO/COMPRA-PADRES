"use strict";
// Deterministic parser for layout-preserving Mercadona text. No OCR or model inference.
const D=require("./domain.cjs");
const amount=s=>D.fixed(s,2,100000000);
const digits="\\d+,\\d{2}";
const kg=new RegExp("^\\s*(\\d+,\\d{3})\\s+kg\\s+("+digits+")\\s*€/kg\\s+("+digits+")\\s*$","i");
const full=new RegExp("^\\s*(\\d+)\\s+(.+?)\\s{2,}("+digits+")\\s{2,}("+digits+")\\s*$");
const simple=new RegExp("^\\s*(\\d+)\\s+(.+?)\\s{2,}("+digits+")\\s*$");
const total=new RegExp("^\\s*TOTAL\\s*\\(€\\)\\s+("+digits+")\\s*$","i");
function parseDate(date,time){
  const [day,month,year]=date.split("/").map(Number),[hour,minute]=time.split(":").map(Number);
  if(year<2000||year>2100||hour>23||minute>59)throw Error("Fecha inválida");
  const target=Date.UTC(year,month-1,day,hour,minute);
  const fmt=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  const matches=[60,120].map(offset=>new Date(target-offset*60000)).filter(d=>{
    const parts=Object.fromEntries(fmt.formatToParts(d).map(p=>[p.type,p.value]));
    return Number(parts.year)===year&&Number(parts.month)===month&&Number(parts.day)===day&&Number(parts.hour)===hour&&Number(parts.minute)===minute;
  });
  if(matches.length!==1)throw Error("Fecha inexistente o ambigua");
  return matches[0].toISOString();
}
function parse(text){
  if(typeof text!=="string"||text.length>500000)throw Error("Texto no válido");
  const lines=text.replace(/\u00a0/g," ").replace(/\r/g,"").split("\n").map(l=>l.trimEnd());
  const issues=[],items=[];
  const h=lines.findIndex(l=>/^\s*Cnt\.\s+Descripci[oó]n\s+P\.\s*Unit\s+Importe\s*$/i.test(l));
  const top=lines.slice(0,h).join("\n");
  const date=top.match(/(\d{2}\/\d{2}\/\d{4})\s+(\d{2}:\d{2})\s+OP:/i);
  const invoice=top.match(/FACTURA SIMPLIFICADA:\s*([0-9-]+)\s*$/im);
  let purchasedAt=null;
  if(!/MERCADONA/i.test(top)||h<0)issues.push("Cabecera no reconocida");
  if(!date)issues.push("Fecha no reconocida");else try{purchasedAt=parseDate(date[1],date[2]);}catch{issues.push("Fecha no válida o ambigua");}
  if(!invoice)issues.push("Factura no reconocida");
  let end=-1,totalCents=null;
  for(let i=h+1;h>=0&&i<lines.length;i++){const m=lines[i].match(total);if(m){end=i;totalCents=amount(m[1]);break;}}
  if(end<0)issues.push("Total no reconocido");
  function push(item){
    if(items.length>=400)throw Error("Demasiadas líneas");
    items.push({order:items.length+1,...item});
  }
  for(let i=h+1;h>=0&&end>=0&&i<end;i++){
    const l=lines[i];if(!l.trim())continue;
    const next=lines[i+1]?.match(kg);
    if(next){
      const name=l.trim().replace(/^\d+\s+/,"").trim();
      if(!name||/€|,\d{2}$/.test(name)){issues.push("Descripción de granel no reconocida: línea "+(i+1));i++;continue;}
      const grams=D.fixed(next[1],3,100000000),rate=amount(next[2]),cents=amount(next[3]);
      if(grams<=0||Math.floor((grams*rate+500)/1000)!==cents)issues.push("Importe de granel incoherente: línea "+(i+2));
      push({kind:"PRODUCTO",literal:name,units:null,grams,unitCents:rate,cents,base:"EUR_KG"});i++;continue;
    }
    const m=l.match(full),s=l.match(simple);
    if(!m&&!s){issues.push("Línea no reconocida: "+(i+1));continue;}
    const match=m||s,units=Number(match[1]),literal=match[2].trim(),cents=amount(match[m?4:3]);
    if(!Number.isSafeInteger(units)||units<=0||units>10000||!literal)issues.push("Cantidad o descripción inválida: línea "+(i+1));
    if(/^(DTO\b|DESCUENTO\b|DEVOLUCI[ÓO]N\b|PROMOCI[ÓO]N\b)/i.test(literal))issues.push("Ajuste no soportado: línea "+(i+1));
    if(literal.toUpperCase()==="PARKING"){
      push({kind:"SERVICIO",literal,units,grams:null,unitCents:null,cents,base:"DESCONOCIDA"});
      if(/^\s*ENTRADA\s+\d{2}:\d{2}\s+SALIDA\s+\d{2}:\d{2}\s*$/i.test(lines[i+1]||""))i++;
      continue;
    }
    const unitCents=m?amount(m[3]):units===1?cents:null;
    if(unitCents===null||unitCents*units!==cents)issues.push("Importe unitario no conciliado: línea "+(i+1));
    // The printed unit amount does not establish a fixed-price product.
    push({kind:"PRODUCTO",literal,units,grams:null,unitCents,cents,base:"DESCONOCIDA"});
  }
  const calculated=items.reduce((sum,l)=>sum+l.cents,0);
  if(totalCents!==null&&calculated!==totalCents)issues.push("La suma de artículos no coincide con el total");
  if(!items.length)issues.push("No hay artículos reconocidos");
  return {status:issues.length?"REVISAR":"VALIDADO",purchasedAt,invoice:invoice?.[1]??null,totalCents,calculatedCents:calculated,differenceCents:totalCents===null?null:totalCents-calculated,items,issues};
}
module.exports={parse,parseDate};
