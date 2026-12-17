"use strict";
const assert=require("node:assert/strict"),{test}=require("node:test");
const {Decimal128,Int32}=require("mongodb");
const C=require("../lib/catalog.cjs");
const d=x=>Decimal128.fromString(x),n=x=>new Int32(x);
const key=x=>x==null?null:String(x);
const match=(row,query)=>Object.entries(query).every(([k,v])=>{
  if(v&&typeof v==="object"&&"$in" in v)return v.$in.some(x=>key(x)===key(row[k]));
  if(v&&typeof v==="object"&&"$ne" in v)return key(v.$ne)!==key(row[k]);
  return key(row[k])===key(v);
});
function fixture(){
  const data={
    avisos:[{_id:"a",aviso_id:"a",tipo:"ALTA_PRODUCTO",estado:"REVISAR",version:n(1),ticket_id:"t",linea_id:"l2",nombre_ticket:"BANDEJA FICTICIA",nombre_familiar_candidato:"Bandeja ficticia"}],
    tickets:[{ticket_id:"t",estado_lectura:"VALIDADO",fecha_compra:new Date("2026-11-27T11:00:00Z")}],
    detalle_tickets:["6.54","5.83"].map((amount,i)=>({_id:"l"+(i+1),linea_id:"l"+(i+1),ticket_id:"t",tipo_linea:"PRODUCTO",descripcion_literal:"BANDEJA FICTICIA",estado_identificacion:"PENDIENTE",base_precio:"DESCONOCIDA",producto_id:null,cantidad_ticket:d("1"),importe_linea:d(amount),precio_unitario_observado:d(amount),peso_kg:null,es_promocion:null})),
    productos:[],equivalencias:[],historico_precios:[]
  };
  const writes=[];
  const set=(name,filter,update,multiple)=>{
    const rows=data[name].filter(x=>match(x,filter)).slice(0,multiple?undefined:1);
    for(const row of rows){Object.assign(row,update.$set||{});for(const [k,v] of Object.entries(update.$inc||{}))row[k]=n(Number(row[k])+Number(v));}
    writes.push({name,filter});return {matchedCount:rows.length};
  };
  const db={collection:name=>({
    findOne:async q=>data[name].find(r=>match(r,q))||null,
    find:q=>{let rows=data[name].filter(r=>match(r,q));return {limit(i){rows=rows.slice(0,i);return this;},toArray:async()=>rows};},
    insertOne:async row=>{writes.push({name});data[name].push(row);},
    updateOne:async(q,u)=>set(name,q,u,false),
    updateMany:async(q,u)=>set(name,q,u,true)
  })};
  return {data,writes,db};
}
const payload=(r,base="EUR_PAQUETE_ESTIMADO")=>({alertId:"a",alertVersion:r.version,evidence:r.evidence,name:"Bandeja ficticia",base,confirmed:true});
test("reads every observation and calculates a 6.19 package estimate; no reads write",async()=>{
  const f=fixture(),r=await C.reviewDetail(f.db,"a");
  assert.equal(r.canConfirm,true);assert.deepEqual(r.estimate,{units:2,price:"6.19"});assert.equal(r.observations.length,2);assert.equal(f.writes.length,0);
});
test("confirmation creates one product and links every line without changing original amounts",async()=>{
  const f=fixture(),r=await C.reviewDetail(f.db,"a");
  await C.reviewAccept(f.db,payload(r),{});
  assert.equal(f.data.productos.length,1);const p=f.data.productos[0];assert.equal(p.base_precio,"EUR_PAQUETE_ESTIMADO");assert.equal(String(p.precio_actual),"6.19");assert.equal(Number(p.muestra_paquetes),2);
  assert.equal(f.data.equivalencias.length,1);assert.equal(f.data.historico_precios.length,2);
  assert.deepEqual(f.data.detalle_tickets.map(x=>String(x.importe_linea)),["6.54","5.83"]);
  assert.ok(f.data.detalle_tickets.every(x=>x.producto_id===p.producto_id&&x.base_precio===p.base_precio&&x.estado_identificacion==="VALIDADA"));
  assert.equal(f.data.avisos[0].estado,"ACEPTADO");
  await assert.rejects(C.reviewAccept(f.db,payload(r),{}),e=>e.status===409);assert.equal(f.data.productos.length,1);
});
test("three observations across validated receipts use their weighted package mean",async()=>{
  const f=fixture();
  f.data.detalle_tickets[0].importe_linea=d("3.31");f.data.detalle_tickets[0].precio_unitario_observado=d("3.310000");
  f.data.detalle_tickets[1].importe_linea=d("3.10");f.data.detalle_tickets[1].precio_unitario_observado=d("3.10");
  f.data.tickets.push({ticket_id:"t2",estado_lectura:"VALIDADO",fecha_compra:new Date("2026-12-02T11:00:00Z")});
  f.data.detalle_tickets.push({...f.data.detalle_tickets[0],_id:"l3",linea_id:"l3",ticket_id:"t2",importe_linea:d("3.25"),precio_unitario_observado:d("3.25")});
  const r=await C.reviewDetail(f.db,"a");assert.deepEqual(r.estimate,{units:3,price:"3.22"});
  await C.reviewAccept(f.db,payload(r),{});assert.equal(f.data.historico_precios.length,3);assert.equal(String(f.data.productos[0].precio_actual),"3.22");
});
test("unknown price can be saved but no price or weight invented",async()=>{
  const f=fixture(),r=await C.reviewDetail(f.db,"a");await C.reviewAccept(f.db,payload(r,"DESCONOCIDA"),{});
  assert.equal(f.data.productos[0].precio_actual,null);assert.equal(f.data.productos[0].tipo_venta,"PENDIENTE");assert.equal(f.data.historico_precios.length,2);
});
test("changed observation / additional receipt makes previous evidence stale before any write",async()=>{
  const f=fixture(),r=await C.reviewDetail(f.db,"a");f.data.detalle_tickets.push({...f.data.detalle_tickets[0],_id:"l3",linea_id:"l3",importe_linea:d("7.00")});
  await assert.rejects(C.reviewAccept(f.db,payload(r),{}),e=>e.status===409);assert.equal(f.writes.length,0);
});
test("promotion, nonverified ticket, mixed kg basis and existing product prevent grouping",async()=>{
  for(const change of [
    f=>f.data.detalle_tickets[0].es_promocion=true,
    f=>f.data.tickets[0].estado_lectura="REVISAR",
    f=>f.data.detalle_tickets[0].base_precio="EUR_KG",
    f=>f.data.productos.push({nombre_visible:"BANDEJA FICTICIA",estado:"ACTIVO"})
  ]){
    const f=fixture();change(f);const r=await C.reviewDetail(f.db,"a");assert.equal(r.canConfirm,false);
    await assert.rejects(C.reviewAccept(f.db,payload(r),{}),e=>e.status===409);assert.equal(f.writes.length,0);
  }
});
test("explicit confirmation required; never allow guessed EUR_KG or fixed price",async()=>{
  const f=fixture(),r=await C.reviewDetail(f.db,"a");
  for(const p of [{...payload(r),confirmed:false},payload(r,"EUR_KG"),payload(r,"EUR_UD")])await assert.rejects(C.reviewAccept(f.db,p,{}),e=>e.status===400);
  assert.equal(f.writes.length,0);
});
test("same literal conflicting prices or basis produce review, equal rate scales do not",()=>{
  const item={kind:"PRODUCTO",base:"DESCONOCIDA",unitCents:583};
  assert.equal(C.reviewReason([], [item,{...item,unitCents:654}],item,null),C.AMBIGUOUS_REASON);
  assert.equal(C.reviewReason([], [item],item,{base_precio:item.base,precio_nuevo:d("6.54")}),C.AMBIGUOUS_REASON);
  assert.equal(C.reviewReason([], [item],item,{base_precio:item.base,precio_nuevo:d("5.830000")}),null);
  assert.match(C.reviewReason([{}],[item],item,null),/referencia existente/);
  assert.equal(C.reviewReason([], [item],item,null),null);
});
