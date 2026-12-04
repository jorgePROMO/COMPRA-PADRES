"use strict";
const {fail}=require("./domain.cjs");
const keys=["general","cambios_precio","nuevos_productos","ticket_pendiente","compra_finalizada"];
const types={CAMBIO_PRECIO:"cambios_precio",ALTA_PRODUCTO:"nuevos_productos",TICKET_PENDIENTE:"ticket_pendiente",COMPRA_FINALIZADA:"compra_finalizada"};
const messages={CAMBIO_PRECIO:"Hay cambios de precio pendientes de revisar.",ALTA_PRODUCTO:"Hay productos nuevos pendientes de revisar.",TICKET_PENDIENTE:"Hay una compra pendiente de ticket.",COMPRA_FINALIZADA:"Se ha finalizado una compra."};
function prefs(input){
  if(!input||typeof input!=="object"||Array.isArray(input)||Object.keys(input).length!==keys.length||keys.some(k=>typeof input[k]!=="boolean"))fail(400,"Preferencias inválidas");
  return Object.fromEntries(keys.map(k=>[k,input[k]]));
}
function permitted(d,type){return d?.estado==="ACTIVO"&&d.preferencias_push?.general===true&&d.preferencias_push?.[types[type]]===true&&!!d.suscripcion_cifrada;}
function endpointAllowed(value){
  if(typeof value!=="string"||value.length>2048)return false;
  const m=value.match(/^https:\/\/([a-z0-9.-]+)\/[^\s#\\]+$/);
  if(!m)return false;
  const h=m[1];
  return ["fcm.googleapis.com","updates.push.services.mozilla.com","push.services.mozilla.com","web.push.apple.com"].includes(h)||h.endsWith(".push.apple.com")||h.endsWith(".notify.windows.com");
}
function madridDay(now){
  const parts=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now).map(p=>[p.type,p.value]));
  return parts.year+"-"+parts.month+"-"+parts.day;
}
function payload(type){
  if(!Object.hasOwn(messages,type))fail(400,"Tipo de aviso inválido");
  return {title:"Mi compra",body:messages[type],page:type==="COMPRA_FINALIZADA"?"history":type==="TICKET_PENDIENTE"?"ticket":"alerts"};
}
module.exports={prefs,permitted,endpointAllowed,madridDay,payload,keys,types};
