"use strict";
const D=require("./domain.cjs");
const number=v=>v==null?null:v.toString();
const integer=v=>D.fixed(number(v),2,100000000);
function group(rows,key){
  const map=new Map();
  for(const row of rows){const id=row[key];if(typeof id!=="string"||!id)continue;if(!map.has(id))map.set(id,[]);map.get(id).push(row);}
  return map;
}
// Only attribute verified product IDs when all quantities and monetary amounts reconcile.
// Never proportionally divide an unexplained difference.
function reconcile(ticketRows,picked,total){
  const matches=group(ticketRows,"producto_id"),expected=group(picked,"producto_id");
  const allocations=new Map(),totals={CASA:0,ABUELA:0};
  for(const [pid,lines] of matches){
    const details=expected.get(pid);
    if(!details?.length||lines.some(l=>l.tipo_linea!=="PRODUCTO"||l.estado_identificacion!=="VALIDADA"))continue;
    const base=lines[0].base_precio;
    if(!["EUR_UD","EUR_KG","EUR_PAQUETE_ESTIMADO"].includes(base)||lines.some(l=>l.base_precio!==base))continue;
    const mode=base==="EUR_KG"?"KG":"UD";
    if(details.some(l=>l.modalidad!==mode||!["CASA","ABUELA"].includes(l.destino)))continue;
    const actual=lines.map(l=>base==="EUR_KG"?l.peso_kg:l.cantidad_ticket);
    if(actual.some(v=>v==null)||lines.some(l=>l.importe_linea==null))continue;
    const actualQty=actual.reduce((s,v)=>s+D.qty(number(v),mode),0);
    const plan=details.map(l=>D.qty(number(l.cantidad_recogida),mode));
    if(plan.reduce((s,v)=>s+v,0)!==actualQty)continue;
    const amount=lines.reduce((s,l)=>s+integer(l.importe_linea),0);
    let values;
    if(details.length===1){values=[amount];}
    else{
      // Multiple destinations require a common exact tariff and exact cents for each line.
      // Packages with differing actual amounts have no proven destination.
      if(base==="EUR_PAQUETE_ESTIMADO"||lines.some(l=>l.precio_unitario_observado==null))continue;
      const rate=D.tariff(number(lines[0].precio_unitario_observado));
      if(lines.some(l=>D.tariff(number(l.precio_unitario_observado))!==rate))continue;
      if(plan.some(q=>(BigInt(q)*BigInt(rate))%10000000n!==0n))continue;
      values=plan.map(q=>D.cents(q,mode,base,rate,null));
      if(values.reduce((s,v)=>s+v,0)!==amount)continue;
    }
    details.forEach((l,i)=>{allocations.set(l.detalle_id,values[i]);totals[l.destino]+=values[i];});
  }
  const assigned=totals.CASA+totals.ABUELA;
  if(assigned>total)D.fail(409,"La conciliación supera el total del ticket");
  return {allocations,totals,unassigned:total-assigned,complete:total===assigned&&picked.every(l=>allocations.has(l.detalle_id))};
}
// Include entire aggregate observation if crossing the ten-package boundary.
// Input is newest first, from verified observations of the same reference/base.
function packageAverage(rows){
  let units=0,amount=0;
  for(const row of rows){
    if(row.cantidad_ticket==null||row.importe_linea==null||row.es_promocion===true)continue;
    const n=D.qty(number(row.cantidad_ticket),"UD")/1000;
    units+=n;amount+=integer(row.importe_linea);
    if(units>=10)break;
  }
  if(!units)return null;
  return {units,cents:Number((BigInt(amount)+BigInt(units)/2n)/BigInt(units))};
}
module.exports={reconcile,packageAverage};
