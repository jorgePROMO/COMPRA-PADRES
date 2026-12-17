"use strict";
const $=id=>document.getElementById(id);
const main=$("main"),dialog=$("dialog");
let state=null,page="shop",view="pending",dest="CASA",busy=false,stale=true,pendingOperation=null,refreshId=0,searchId=0,searchTimer,toastTimer,authorized=false;
const expandedProducts=new Set();
let expansionPurchase=null;
let awaitingEnrollment=false,refreshInFlight=0,refreshFailures=0,nextRefreshAt=0,retryAllowedAt=0;
const euro=new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"});
const decimal=new Intl.NumberFormat("es-ES",{maximumFractionDigits:3,useGrouping:false});
const cash=n=>n===null?"Precio pendiente":euro.format(n/100);
const money=n=>n===null?"Pendiente":euro.format(Number(n));
const quantity=(n,mode)=>decimal.format(Number(n))+(mode==="KG"?" kg":mode==="PIEZAS_ESTIMADAS"?" piezas":" ud.");
const modes={UD:"Unidades / paquetes",KG:"Kilogramos",PIEZAS_ESTIMADAS:"Piezas estimadas"};
const baseLabel={EUR_UD:"€/ud.",EUR_KG:"€/kg",EUR_PAQUETE_ESTIMADO:"€/paquete",DESCONOCIDA:"Precio por determinar"};
function el(tag,props={},...children){
  const node=document.createElement(tag);
  for(const [key,value] of Object.entries(props)){
    if(key==="class")node.className=value;
    else if(key==="on")node.addEventListener("click",value);
    else if(key==="text")node.textContent=value;
    else if(key==="disabled")node.disabled=!!value;
    else if(key==="value")node.value=value;
    else if(value!==undefined&&value!==null)node.setAttribute(key,value);
  }
  for(const child of children.flat(Infinity))if(child!==null&&child!==undefined)node.append(child instanceof Node?child:document.createTextNode(String(child)));
  return node;
}
const button=(text,on,cls="",disabled=false)=>el("button",{type:"button",class:cls,on,disabled},text);
const panel=(...children)=>el("div",{class:"panel"},children);
const msg=text=>el("p",{class:"muted"},text);
const empty=text=>el("div",{class:"empty"},text);
function toast(text){$("toast").textContent=text;$("toast").hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").hidden=true,3600);}
function status(text,error=false){$("status").textContent=text;$("status").classList.toggle("error",error);}
function blocked(){return busy||stale||!!pendingOperation;}
function controls(){
  $("retry").hidden=!pendingOperation;
  $("retry").disabled=busy;
  for(const b of document.querySelectorAll("[data-mutation]"))b.disabled=blocked();
}
function act(text,on,cls=""){const b=button(text,on,cls,blocked());b.dataset.mutation="1";return b;}
function productAddButton(p){const b=act("+",()=>addDialog(p),"iconbtn");b.setAttribute("aria-label","Añadir "+p.name);return b;}
class ApiError extends Error{constructor(status,message,retryAfter=0){super(message);this.status=status;this.retryAfter=retryAfter;}}
function rateDelay(res){const raw=res.headers?.get?.("retry-after");if(!raw)return 60000;const seconds=Number(raw);const delay=Number.isFinite(seconds)?seconds*1000:Date.parse(raw)-Date.now();return Math.max(10000,Math.min(600000,Number.isFinite(delay)?delay:60000));}
function refreshBackoff(e){refreshFailures++;const exponential=Math.min(120000,10000*2**Math.min(refreshFailures-1,4));nextRefreshAt=Date.now()+Math.max(exponential,e.status===429?(e.retryAfter||60000):0);}
function automaticRefresh(){if(!document.hidden&&!busy&&!pendingOperation&&!awaitingEnrollment&&!refreshInFlight&&Date.now()>=nextRefreshAt)refresh();}
async function api(route,body,params={}){
  const q=new URLSearchParams({route,...params}),controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
  try{
    const options={cache:"no-store",credentials:"same-origin",signal:controller.signal};
    if(body!==undefined){options.method="POST";options.headers={"Content-Type":"application/json"};options.body=JSON.stringify(body);}
    const res=await fetch("/api/compra?"+q,options);
    if(res.status===429)throw new ApiError(429,"Demasiadas peticiones. Vuelve a intentarlo en unos instantes.",rateDelay(res));
    let json;try{json=await res.json();}catch{throw new ApiError(res.status>=400?res.status:503,"Respuesta no disponible");}
    if(!res.ok)throw new ApiError(res.status,json.error||"No se pudo completar");
    return json;
  }finally{clearTimeout(timer);}
}
function errorText(e){return e instanceof ApiError?e.message:"Sin conexión con la aplicación";}
function unauthorized(){
  if(awaitingEnrollment&&!authorized)return;
  awaitingEnrollment=true;refreshFailures=0;nextRefreshAt=0;retryAllowedAt=0;
  expandedProducts.clear();expansionPurchase=null;refreshId++;searchId++;state=null;authorized=false;stale=true;pendingOperation=null;busy=false;
  $("nav").hidden=true;$("alerts").disabled=true;$("settings").disabled=true;$("alert-count").hidden=true;
  if(dialog.open)dialog.close();
  controls();enrollment();
}
function enrollment(){
  status("Acceso privado · autorización inicial");
  const input=el("input",{type:"password",autocomplete:"one-time-code",placeholder:"Código de autorización",maxlength:"43",id:"enroll-code"});
  const feedback=el("p",{class:"error-text",role:"alert"});
  const submit=button("Autorizar este teléfono",async()=>{
    if(submit.disabled)return;submit.disabled=true;feedback.textContent="";
    try{await api("enroll",{token:input.value.trim()});input.value="";await refresh();}
    catch(e){feedback.textContent=errorText(e);}finally{submit.disabled=false;}
  },"primary wide mt");
  main.replaceChildren(panel(el("h2",{},"Autoriza este teléfono"),msg("Introduce una sola vez el código de acceso facilitado por el responsable. No tendrás que identificarte cada vez que hagas la compra."),el("label",{for:"enroll-code"},"Código de acceso"),input,submit,feedback));
}
async function refresh(){
  if(busy)return;
  const seq=++refreshId;refreshInFlight++;
  try{
    const data=await api("state");
    if(seq!==refreshId)return;
    const was=authorized;state=data;authorized=true;stale=false;awaitingEnrollment=false;refreshFailures=0;nextRefreshAt=0;
    $("nav").hidden=false;$("alerts").disabled=false;$("settings").disabled=false;
    $("alert-count").hidden=!state.alertCount;$("alert-count").textContent=String(state.alertCount);
    status("Lista sincronizada · "+new Date().toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"}));
    if(!was){const openPage=new URLSearchParams(location.search).get("page");show(["alerts","history","ticket"].includes(openPage)?openPage:"shop");}else if(page==="shop")paintShop();
  }catch(e){
    if(seq!==refreshId)return;
    if(e.status===401){unauthorized();return;}
    stale=true;refreshBackoff(e);status(errorText(e)+" · No se han confirmado cambios.",true);
    if(!authorized)main.replaceChildren(panel(el("h2",{},"No hay conexión"),msg("La aplicación aún no puede acceder a la lista compartida."),button("Volver a intentar",refresh,"primary wide mt")));
  }finally{refreshInFlight--;controls();}
}
function show(next){
  if(!authorized)return;page=next;searchId++;clearTimeout(searchTimer);
  for(const b of $("nav").querySelectorAll("button")){b.classList.toggle("on",b.dataset.page===page);if(b.dataset.page===page)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");}
  if(page==="shop")shop();
  else if(page==="history")history();
  else if(page==="alerts")alerts();
  else if(page==="ticket")ticketsPage();
  else if(page==="settings")pushSettings();
  controls();
}
function shop(){
  const search=el("input",{id:"search",type:"search",placeholder:"Busca leche, pan, fruta…",maxlength:"80",autocomplete:"off"});
  search.addEventListener("input",()=>{clearTimeout(searchTimer);const seq=++searchId;searchTimer=setTimeout(()=>findProducts(search.value,seq),250);});
  main.replaceChildren(el("section",{id:"budget"}),panel(el("h3",{},"¿Para quién compras?"),el("div",{class:"seg",id:"destinations"}),el("label",{for:"search"},"Añadir producto"),search,el("div",{id:"results"},msg("Escribe el nombre del producto.")),el("div",{id:"habitual"})),el("div",{class:"seg",id:"views"}),el("section",{id:"lines"}),act("Finalizar compra",closePurchase,"primary wide mt"));
  paintShop();loadHabitual();
}
function paintShop(){
  if(!state||!$("budget"))return;
  if(expansionPurchase!==state.purchaseId){expandedProducts.clear();expansionPurchase=state.purchaseId;}
  const t=state.totals;
  const active=state.lines.filter(l=>Number(l.pending)>0||Number(l.cart)>0),completed=active.filter(l=>Number(l.pending)===0&&Number(l.cart)>0).length;
  $("budget").replaceChildren(panel(msg(t.unknown?"Presupuesto estimado parcial":"Presupuesto estimado"),el("div",{class:"amount"},cash(t.CASA+t.ABUELA)),el("div",{class:"summary"},["CASA","ABUELA"].map(d=>el("div",{class:"mini"},d,el("strong",{},cash(t[d]))))),el("div",{class:"row between muted"},el("span",{},"Pendiente: "+cash(t.pending)),el("span",{},"En el carro: "+cash(t.cart))),t.unknown?el("div",{class:"notice"},"Hay productos sin precio o peso conocido."):null,active.length?el("div",{class:"progress-text"},el("progress",{max:active.length,value:completed}),msg(completed+" de "+active.length+" líneas completas")):null));
  $("destinations").replaceChildren(...["CASA","ABUELA"].map(d=>{const b=button(d,()=>{dest=d;paintShop();},dest===d?"on":"");b.setAttribute("aria-pressed",String(dest===d));return b;}));
  $("views").replaceChildren(...[["pending","PENDIENTES"],["cart","EN EL CARRO"]].map(([value,label])=>{const b=button(label,()=>{view=value;paintShop();},view===value?"on":"");b.setAttribute("aria-pressed",String(view===value));return b;}));
  const groups=new Map();
  for(const l of state.lines.filter(l=>Number(l[view])>0)){
    const key=l.referenceId+"|"+l.mode;
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(l);
  }
  const cards=[...groups.entries()].sort((a,b)=>a[1][0].name.localeCompare(b[1][0].name,"es")).map(([key,rows],i)=>{
    const first=rows[0],currentView=view,groupKey=currentView+"|"+key;
    const expanded=expandedProducts.has(groupKey),detailId="group-detail-"+i;
    const summary=el("span",{class:"product-summary"},rows.map(l=>el("span",{class:"destination-summary"},el("span",{class:"tag"+(l.destination==="ABUELA"?" ab":"")},l.destination),el("span",{},quantity(l[currentView],l.mode)))));
    const amounts=rows.map(l=>l[currentView+"Cents"]);
    const total=amounts.some(n=>n===null)?"Precio pendiente":cash(amounts.reduce((sum,n)=>sum+n,0));
    const details=el("div",{id:detailId,class:"group-details"},el("div",{class:"group-actions"},currentView==="pending"&&rows.length>1?act("Recoger todo",()=>pickAllDialog(rows),"primary"):null,act("Precio del producto",()=>priceDialog(first),"outline")),rows.map(l=>{
      const action=act(currentView==="pending"?"Recoger":"Editar",()=>lineDialog(l,currentView),"smallbutton");
      const remove=currentView==="pending"?act("Quitar",()=>removePending(l),"danger smallbutton"):null;
      if(remove)remove.setAttribute("aria-label","Quitar "+l.name+" de "+l.destination);
      return el("div",{class:"lineitem"},el("div",{class:"info"},el("div",{},el("span",{class:"tag"+(l.destination==="ABUELA"?" ab":"")},l.destination),el("span",{class:"qty"},quantity(l[currentView],l.mode))),msg(cash(l[currentView+"Cents"])+(l.provisional!==null||currentView==="cart"&&l.cartTotal!==null?" · provisional":l.base==="EUR_PAQUETE_ESTIMADO"?" · aproximado":""))),el("div",{class:"line-actions"},action,remove));
    }));
    details.hidden=!expanded;
    const arrow=el("span",{class:"group-arrow","aria-hidden":"true"},expanded?"▴":"▾");
    const toggle=el("button",{type:"button",class:"group-toggle","aria-expanded":String(expanded),"aria-controls":detailId,on:()=>{
      const open=details.hidden;
      if(open)expandedProducts.add(groupKey);else expandedProducts.delete(groupKey);
      details.hidden=!open;toggle.setAttribute("aria-expanded",String(open));arrow.textContent=open?"▴":"▾";
    }},el("span",{class:"group-description"},el("strong",{class:"group-name"},first.name),summary,el("span",{class:"group-price"},total)),arrow);
    const add=act("+",()=>addDialog({id:first.productId,name:first.name,modes:[first.mode]}),"iconbtn");add.setAttribute("aria-label","Añadir "+first.name+" a "+dest);
    return el("article",{class:"group"},el("div",{class:"row group-header"},toggle,add),details);
  });
  $("lines").replaceChildren(...(cards.length?cards:[empty(view==="pending"?"No hay productos pendientes.":"Todavía no hay productos en el carro.")]));
  controls();
}
async function findProducts(raw,seq){
  const q=raw.trim(),target=$("results");if(!target||seq!==searchId)return;
  if(!q){target.replaceChildren(msg("Escribe el nombre del producto."));return;}
  target.replaceChildren(msg("Buscando…"));
  try{
    const {products}=await api("search",undefined,{q});
    if(seq!==searchId||page!=="shop"||!$("results"))return;
    target.replaceChildren(...products.map(p=>el("div",{class:"result"},el("div",{class:"info"},el("strong",{},p.name),msg(p.price===null?"Precio pendiente":money(p.price)+" · "+(baseLabel[p.base]||""))),productAddButton(p))),act("Añadir «"+q+"» como producto nuevo",()=>addDialog({id:null,name:q,modes:Object.keys(modes)}),"outline wide mt"));
  }catch(e){if(seq!==searchId)return;if(e.status===401){unauthorized();return;}target.replaceChildren(msg(errorText(e)));}
  controls();
}
function openModal(title,body,closeAtTop=false){
  if(dialog.open)dialog.close();
  const heading=el("h2",{id:"dialog-title"},title);
  const header=closeAtTop?el("div",{class:"ticket-dialog-heading"},heading,button("Cerrar",()=>dialog.close(),"outline")):heading;
  dialog.replaceChildren(header,...body.flat(Infinity).filter(child=>child!==null&&child!==undefined));dialog.showModal();
}
function modal(title,...body){openModal(title,body);}
function closableModal(title,...body){openModal(title,body,true);}
function field(name,value,id){
  const input=el("input",{id,type:"text",inputmode:"decimal",autocomplete:"off",value});
  return {input,nodes:[el("label",{for:id},name),input]};
}
function footer(label,fn,cls="primary"){return el("footer",{},button("Cancelar",()=>dialog.close(),"outline"),act(label,fn,cls));}
function choices(id,items,selected){
  const select=el("select",{id});for(const [v,label] of items)select.append(el("option",{value:v},label));select.value=selected??items[0][0];return select;
}
function quantityField(name,value,id,step){
  const q=field(name,value,id);
  const adjust=delta=>{const current=Number(q.input.value.replace(",","."));if(Number.isFinite(current))q.input.value=decimal.format(Math.max(0,Math.round((current+delta*step())*1000)/1000));};
  const minus=button("−",()=>adjust(-1),"iconbtn"),plus=button("+",()=>adjust(1),"iconbtn");
  minus.setAttribute("aria-label","Disminuir cantidad");plus.setAttribute("aria-label","Aumentar cantidad");
  q.nodes=[q.nodes[0],el("div",{class:"row quantity-step"},minus,q.input,plus)];
  return q;
}
function addDialog(p){
  if(blocked())return;
  const purchaseId=state.purchaseId,destination=dest;
  const mode=choices("add-mode",p.modes.map(m=>[m,modes[m]]));
  const q=quantityField("Cantidad",mode.value==="KG"?"0,1":"1","add-qty",()=>mode.value==="KG"?0.1:1);
  const where=choices("add-where",[["pending","A pendientes"],["cart","Directamente al carro"]],"pending");
  mode.addEventListener("change",()=>q.input.value=mode.value==="KG"?"0,1":"1");
  modal("Añadir "+p.name,msg("Destino: "+destination),el("label",{for:"add-mode"},"Tipo de cantidad"),mode,...q.nodes,el("label",{for:"add-where"},"¿Dónde lo añadimos?"),where,msg("Directamente al carro añade unidades nuevas; no recoge las que ya estaban pendientes."),footer("Añadir",()=>mutate({action:"add",purchaseId,productId:p.id,name:p.id?undefined:p.name,destination,mode:mode.value,where:where.value,quantity:q.input.value.trim()})));
}
function pickAllDialog(rows){
  if(blocked())return;
  const purchaseId=state.purchaseId,purchaseVersion=state.version;
  modal("Recoger todo · "+rows[0].name,...rows.map(l=>msg(l.destination+" · "+quantity(l.pending,l.mode))),msg("Se recogerán todas las cantidades pendientes de este producto, respetando cada destino."),footer("Confirmar recogida",()=>mutate({action:"pickAll",purchaseId,purchaseVersion,lineId:rows[0].id,lines:rows.map(l=>({lineId:l.id,version:l.version}))})));
}
function priceDialog(l){
  if(blocked())return;
  const purchaseId=state.purchaseId,purchaseVersion=state.version;
  const peers=state.lines.filter(x=>x.referenceId===l.referenceId&&(l.mode==="UD"?x.mode==="UD":x.mode!=="UD"));
  const prices=[...new Set(peers.map(x=>x.provisional).filter(x=>x!==null))];
  const base=l.base==="DESCONOCIDA"?(l.mode==="UD"?"€/ud.":"€/kg"):baseLabel[l.base];
  const price=field("Precio provisional ("+base+")",prices.length===1?String(Number(prices[0])).replace(".",","):"","shared-price");
  const payload={action:"price",purchaseId,purchaseVersion,lineId:l.id,version:l.version};
  modal("Precio de "+l.name,msg("El precio se aplica a CASA y ABUELA, tanto a pendientes como al carro de esta compra. No cambia el catálogo ni los históricos."),...price.nodes,prices.length>1?msg("Hay precios distintos: introduce el precio común."):null,footer("Guardar precio",()=>mutate({...payload,price:price.input.value.trim()})),act("Restaurar referencia",()=>mutate({...payload,price:null}),"outline wide mt"));
}
function removePending(l){
  if(blocked())return;
  const purchaseId=state.purchaseId;
  modal("Quitar de pendientes",msg(l.name+" · "+l.destination+" · "+quantity(l.pending,l.mode)),msg("Se quitará esta cantidad pendiente. Lo que ya está en el carro y el otro destino no cambian."),footer("Quitar",()=>mutate({action:"reduce",purchaseId,lineId:l.id,version:l.version,quantity:String(l.pending),discard:true}),"danger"));
}
function lineDialog(l,from){
  if(blocked())return;
  const purchaseId=state.purchaseId,common={purchaseId,lineId:l.id,version:l.version},purchaseVersion=state.version;
  const q=quantityField(from==="pending"?"Cantidad que vas a recoger":"Cantidad que quieres retirar o cambiar de destino",decimal.format(Number(l[from])),"line-qty",()=>l.mode==="KG"?0.1:1);
  const other=l.destination==="CASA"?"ABUELA":"CASA";
  const target=state.lines.find(x=>x.referenceId===l.referenceId&&x.mode===l.mode&&x.destination===other);
  const packageTotal=field("Importe total de estos paquetes (€)",l.cartTotal===null?"":String(Number(l.cartTotal)).replace(".",","),"package-total");
  const reason=choices("difference",[["keep",from==="pending"?"Mantener el resto pendiente":"Devolver a pendientes"],["discard",from==="pending"?"No comprar el resto":"No comprar estas unidades"]]);
  const price=field("Precio provisional ("+(l.base==="DESCONOCIDA"?(l.mode==="KG"?"€/kg":l.mode==="PIEZAS_ESTIMADAS"?"€/kg":"€/ud."):baseLabel[l.base])+")",l.provisional===null?"":String(Number(l.provisional)).replace(".",","),"line-price");
  modal(l.name,msg(l.destination+" · "+quantity(l[from],l.mode)),...q.nodes,el("label",{for:"difference"},from==="pending"?"Si recoges menos…":"¿Qué hacemos con lo retirado?"),reason,act(from==="pending"?"Confirmar recogida":"Confirmar retirada",()=>mutate({...common,action:from==="pending"?"pick":"return",quantity:q.input.value.trim(),discard:reason.value==="discard"}),"primary wide mt"),from==="pending"?act("Quitar cantidad de pendientes",()=>mutate({...common,action:"reduce",quantity:q.input.value.trim(),discard:true}),"outline wide mt"):null,act("Cambiar destino a "+other,()=>mutate({...common,action:"transfer",destination:other,where:from,targetVersion:target?.version??null,quantity:q.input.value.trim()}),"outline wide mt"),from==="cart"?act("Añadir extras al carro",()=>mutate({...common,action:"extra",quantity:q.input.value.trim()}),"outline wide mt"):null,l.cartTotal!==null?el("div",{class:"notice"},"Si cambias las cantidades del carro, se restablecerá el importe total provisional."):null,el("hr"),...price.nodes,msg("Se aplica a CASA y ABUELA en esta compra, no al catálogo."),el("div",{class:"row mt wrap"},act("Guardar precio",()=>mutate({...common,action:"price",purchaseVersion,price:price.input.value.trim()})),act("Restaurar referencia",()=>mutate({...common,action:"price",purchaseVersion,price:null}),"outline")),from==="cart"&&l.base==="EUR_PAQUETE_ESTIMADO"?el("div",{class:"mt"},...packageTotal.nodes,msg("Suma los importes de las etiquetas si cada paquete tiene un precio distinto."),act("Guardar importe total",()=>mutate({...common,action:"cartTotal",total:packageTotal.input.value.trim()}),"primary wide mt"),act("Volver a la estimación",()=>mutate({...common,action:"cartTotal",total:null}),"outline wide mt")):null,button("Cerrar",()=>dialog.close(),"outline wide mt"));
}
function closePurchase(){
  if(blocked())return;const purchaseId=state.purchaseId,version=state.version;
  const hasPending=state.lines.some(l=>Number(l.pending)>0),hasCart=state.lines.some(l=>Number(l.cart)>0);
  const choice=choices("keep-pending",[["keep","Conservar para la próxima compra"],["discard","Eliminar los pendientes"]]);
  modal("Finalizar compra",msg(hasCart?"Estimación del carro: "+cash(state.totals.cart):"El carro está vacío. No se creará un gasto."),hasPending?el("label",{for:"keep-pending"},"Productos pendientes"):null,hasPending?choice:null,footer("Confirmar",()=>mutate({action:"close",purchaseId,version,keep:hasPending&&choice.value==="keep"})));
}
async function mutate(payload){
  if(blocked())return;
  pendingOperation={...payload,operationId:crypto.randomUUID()};
  // Remove undefined fields before the request and its server fingerprint.
  pendingOperation=JSON.parse(JSON.stringify(pendingOperation));
  await retry();
}
async function retry(){
  if(!pendingOperation||busy)return;
  if(Date.now()<retryAllowedAt){toast("Espera unos instantes y reintenta el mismo cambio.");return;}
  busy=true;refreshId++;controls();
  if(dialog.open)dialog.close();
  try{
    const result=await api("mutate",pendingOperation);
    pendingOperation=null;retryAllowedAt=0;
    if(result.results){const ok=result.results.filter(r=>r.ok).length;toast(ok+" precios aceptados · "+(result.results.length-ok)+" pendientes");}
    else toast("Cambio guardado");
  }catch(e){
    if(e.status===401){unauthorized();return;}
    if(e.status===429){stale=true;retryAllowedAt=Date.now()+(e.retryAfter||60000);status("Demasiadas peticiones. Reintenta el mismo cambio después de unos instantes.",true);return;}
    if(e.status&&e.status<500){pendingOperation=null;toast(errorText(e));}
    else{stale=true;status("No se ha podido confirmar el cambio. Reintenta la misma operación.",true);return;}
  }finally{busy=false;controls();}
  await refresh();
  if(page==="alerts")await alerts();
  if(page==="ticket")await ticketsPage();
  if(page==="shop"&&$("search")){const q=$("search");q.value="";$("results").replaceChildren(msg("Escribe el nombre del producto."));}
}
async function history(){
  main.replaceChildren(el("h2",{},"Mis compras"),msg("Cargando…"));
  try{
    const {purchases}=await api("history");
    if(page!=="history")return;
    main.replaceChildren(el("h2",{},"Mis compras"),...(purchases.length?purchases.map(p=>panel(el("div",{class:"row between"},el("h3",{},p.date?new Date(p.date).toLocaleDateString("es-ES"):"Sin fecha"),el("strong",{},p.real===null?money(p.estimated):money(p.real))),msg(p.real===null?(p.partial?"Estimación parcial · ticket pendiente":"Estimación · ticket pendiente"):"Total real del ticket"),el("div",{class:"summary"},el("div",{class:"mini"},"CASA estimado",el("strong",{},money(p.casa))),el("div",{class:"mini"},"ABUELA estimado",el("strong",{},money(p.abuela)))),p.real!==null?panel(el("div",{class:"summary"},el("div",{class:"mini"},"CASA real asignado",el("strong",{},money(p.realCasa))),el("div",{class:"mini"},"ABUELA real asignado",el("strong",{},money(p.realAbuela)))),msg("Sin asignar: "+money(p.unassigned)),p.conciliation==="PENDIENTE"?msg("Hay importes o productos por conciliar."):null):null,button("Ver productos",()=>details(p),"outline wide"))):[empty("Aún no hay compras finalizadas.")]));
  }catch(e){if(e.status===401){unauthorized();return;}if(page==="history")main.replaceChildren(panel(msg(errorText(e)),button("Reintentar",history)));}
}
async function details(p){
  try{const {items}=await api("historyDetail",undefined,{id:p.id});if(page!=="history")return;
    modal("Detalle de compra",...items.map(l=>el("div",{class:"history-row"},el("strong",{},l.name),msg(l.destination+" · "+quantity(l.quantity,l.mode)+" · "+money(l.estimated)))),button("Cerrar",()=>dialog.close(),"wide mt"));
  }catch(e){if(e.status===401)unauthorized();else toast(errorText(e));}
}
async function alerts(){
  main.replaceChildren(el("h2",{},"Avisos"),msg("Cargando…"));
  try{
    const {alerts}=await api("alerts");if(page!=="alerts")return;
    const sections=[["CAMBIO_PRECIO","Cambios de precios"],["ALTA_PRODUCTO","Productos nuevos"],["VINCULAR_ALIAS","Equivalencias"]];
    const cards=[];
    const prices=alerts.filter(a=>a.type==="CAMBIO_PRECIO"&&a.status==="PENDIENTE").slice(0,30);
    if(prices.length>1)cards.push(panel(msg(prices.length+" cambios disponibles para revisar conjuntamente"),act("Aceptar cambios de precio",()=>batchPriceDialog(prices),"primary wide mt")));
    for(const [type,title] of sections){
      const rows=alerts.filter(a=>a.type===type);if(!rows.length)continue;
      cards.push(el("h3",{class:"sectionlabel"},title));
      for(const a of rows)cards.push(panel(el("h3",{},a.name),a.literal&&a.literal!==a.name?msg(a.literal):null,a.type==="CAMBIO_PRECIO"?el("p",{},money(a.old)+" → "+money(a.next)+" "+(baseLabel[a.base]||"")):msg(a.next===null?"Precio por confirmar":money(a.next)),a.date?msg(new Date(a.date).toLocaleDateString("es-ES")):null,a.status==="REVISAR"?[el("div",{class:"notice"},a.reason||"Identificación pendiente de revisión"),a.type==="ALTA_PRODUCTO"?button("Revisar producto",()=>reviewAlertDialog(a),"outline wide mt"):null]:act(a.type==="CAMBIO_PRECIO"?"Aceptar precio":a.type==="ALTA_PRODUCTO"?"Aceptar producto":"Confirmar equivalencia",()=>alertDialog(a),"primary wide mt")));
    }
    main.replaceChildren(el("h2",{},"Avisos"),...(cards.length?cards:[empty("No tienes avisos pendientes.")]));
    controls();
  }catch(e){if(e.status===401)unauthorized();else if(page==="alerts")main.replaceChildren(panel(msg(errorText(e)),button("Reintentar",alerts)));}
}
async function reviewAlertDialog(a){
  try{
    const data=await api("reviewAlert",undefined,{id:a.id});
    if(page!=="alerts")return;
    const rows=data.observations.map(o=>panel(el("strong",{},money(o.amount)),msg((o.date?new Date(o.date).toLocaleDateString("es-ES")+" · ":"")+(o.quantity?quantity(o.quantity,"UD"):o.weight?quantity(o.weight,"KG"):"Cantidad sin confirmar"))));
    if(!data.canConfirm){closableModal("Revisar "+a.name,msg(data.reason||"No se pueden agrupar estas observaciones."),...rows,button("Revisar más adelante",()=>dialog.close(),"wide mt"));return;}
    const name=el("input",{id:"review-name",value:data.name,maxlength:"100"});
    const base=choices("review-base",[["","Selecciona el tipo de precio"],["EUR_PAQUETE_ESTIMADO","Bandeja o paquete de importe variable"],["DESCONOCIDA","Precio por determinar"]]);
    const confirm=el("input",{id:"review-confirm",type:"checkbox"});
    const estimate=data.estimate?msg("Estimación por paquete: "+money(data.estimate.price)+" · "+data.estimate.units+" paquetes de la muestra más reciente. No es un precio fijo ni por kg."):null;
    const save=()=>{
      if(!confirm.checked||!base.value){toast("Confirma el mismo producto y selecciona su tipo de precio.");return;}
      if(!name.value.trim()){toast("Introduce un nombre para la lista.");return;}
      mutate({action:"reviewAlert",purchaseId:state.purchaseId,alertId:a.id,alertVersion:data.version,evidence:data.evidence,name:name.value.trim(),base:base.value,confirmed:true});
    };
    closableModal("Revisar "+a.name,msg("Comprueba si estos importes corresponden al mismo producto."),...rows,estimate,
      el("label",{for:"review-name"},"Nombre para la lista"),name,el("label",{for:"review-base"},"Tipo de precio"),base,
      el("label",{class:"batch-check"},confirm,el("span",{},"Confirmo que todas las observaciones corresponden al mismo producto.")),
      button("Son productos distintos",()=>closableModal("Referencias distintas",msg("El ticket usa el mismo nombre para productos diferentes. No los agruparemos ni estimaremos un precio. Conserva el aviso hasta poder identificar cada referencia de forma fiable."),button("Volver a la revisión",()=>reviewAlertDialog(a),"outline wide mt"),button("Revisar más adelante",()=>dialog.close(),"wide mt")),"outline wide mt"),
      button("Revisar más adelante",()=>dialog.close(),"outline wide mt"),act("Guardar producto",save,"primary wide mt"));
    controls();
  }catch(e){if(e.status===401)unauthorized();else toast(errorText(e));}
}
function batchPriceDialog(prices){
  if(blocked())return;
  const checks=prices.map(a=>{const check=el("input",{type:"checkbox",checked:"checked"});return {a,check,node:el("label",{class:"batch-check"},check,el("span",{},a.name+" · "+money(a.old)+" → "+money(a.next)))};});
  modal("Aceptar cambios de precio",msg("Desmarca los que quieras revisar después. Cada aviso se valida por separado."),...checks.map(x=>x.node),footer("Aceptar seleccionados",()=>{const selected=checks.filter(x=>x.check.checked).map(x=>({id:x.a.id,version:x.a.version}));if(!selected.length){toast("Selecciona al menos un aviso");return;}mutate({action:"acceptPriceBatch",purchaseId:state.purchaseId,alerts:selected});}));
}
function alertDialog(a){
  if(blocked())return;
  const payload={action:"acceptAlert",purchaseId:state.purchaseId,alertId:a.id,alertVersion:a.version};
  if(a.type==="CAMBIO_PRECIO"){
    modal(a.name,msg("Precio anterior: "+money(a.old)),el("p",{},"Nuevo precio: "+money(a.next)+" "+(baseLabel[a.base]||"")),msg("Se actualizará el presupuesto de la lista activa. Las compras cerradas y los precios provisionales no cambian."),footer("Aceptar precio",()=>mutate(payload)));
  }else{
    const name=el("input",{id:"familiar",value:a.name,maxlength:"100"});
    const base=choices("new-base",a.base==="EUR_KG"?[["EUR_KG","Precio por kg"]]:[["DESCONOCIDA","Por confirmar"],["EUR_UD","Unidad de precio fijo"],["EUR_PAQUETE_ESTIMADO","Paquete de importe variable"]]);
    modal(a.type==="ALTA_PRODUCTO"?"Nuevo producto":"Confirmar equivalencia",msg(a.literal||a.name),el("label",{for:"familiar"},"Nombre para la lista"),name,a.type==="ALTA_PRODUCTO"?el("label",{for:"new-base"},"Tipo de venta"):null,a.type==="ALTA_PRODUCTO"?base:null,footer("Guardar",()=>mutate({...payload,name:name.value.trim(),...(a.type==="ALTA_PRODUCTO"?{base:base.value}:{})})));
  }
}
async function loadHabitual(){
  const target=$("habitual");
  if(!target)return;
  try{
    const {products}=await api("habitual");
    if(page!=="shop"||$("habitual")!==target)return;
    const rows=products.map(p=>el("div",{class:"result"},el("div",{class:"info"},el("strong",{},p.name),msg(p.price===null?"Precio pendiente":money(p.price))),productAddButton(p)));
    const accordion=el("details",{class:"habitual-list"},el("summary",{},"Habituales ("+products.length+")"),el("div",{class:"habitual-items"},rows));
    target.replaceChildren(...(products.length?[accordion]:[]));
    controls();
  }catch(e){if(e.status===401)unauthorized();}
}

async function pushRequest(body,route){
  const options={cache:"no-store",credentials:"same-origin"};
  if(body){options.method="POST";options.headers={"Content-Type":"application/json"};options.body=JSON.stringify(body);}
  const res=await fetch("/api/push"+(route?"?"+new URLSearchParams({route}):""),options);
  let data;try{data=await res.json();}catch{throw new ApiError(res.status>=400?res.status:503,"Respuesta no disponible");}
  if(!res.ok)throw new ApiError(res.status,data.error||"No se pudo completar");
  return data;
}
function supportedPush(){return "serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;}
function keyBytes(base64){const value=atob(base64.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(base64.length/4)*4,"="));return Uint8Array.from(value,c=>c.charCodeAt(0));}
async function pushSettings(){
  main.replaceChildren(el("h2",{},"Configuración"),msg("Cargando…"));
  try{
    const data=await pushRequest();if(page!=="settings")return;
    const labels={general:"Activar notificaciones",cambios_precio:"Cambios de precios",nuevos_productos:"Productos nuevos",ticket_pendiente:"Ticket pendiente",compra_finalizada:"Compra finalizada desde el otro teléfono"};
    const checks={},notice=el("p",{class:"muted",role:"status"});let saving=false;
    const boxes=Object.entries(labels).map(([k,label])=>{
      const check=el("input",{type:"checkbox"});check.checked=data.preferences[k];checks[k]=check;
      check.disabled=!data.enabled||!supportedPush()||k==="general"&&!data.subscribed;
      check.addEventListener("change",savePreferences);
      return el("label",{class:"pref-toggle"},el("span",{},label),check);
    });
    function values(){return Object.fromEntries(Object.keys(labels).map(k=>[k,checks[k].checked]));}
    async function savePreferences(){
      if(saving)return;saving=true;const wanted=values();for(const b of Object.values(checks))b.disabled=true;notice.textContent="Guardando…";
      try{await pushRequest({preferences:wanted});if(page==="settings")await pushSettings();}
      catch(e){if(e.status===401)unauthorized();else{notice.textContent=errorText(e);for(const [k,b] of Object.entries(checks)){b.checked=data.preferences[k];b.disabled=!data.enabled||!supportedPush()||k==="general"&&!data.subscribed;}}}
      finally{saving=false;}
    }
    const activation=button(data.subscribed?"Volver a activar en este teléfono":"Activar en este teléfono",async()=>{
      if(saving)return;saving=true;activation.disabled=true;
      try{
        const permission=await Notification.requestPermission();
        if(permission!=="granted"){notice.textContent="Permiso no concedido. Puedes cambiarlo en los ajustes del teléfono.";return;}
        const reg=await navigator.serviceWorker.ready;
        let sub=await reg.pushManager.getSubscription();
        if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:keyBytes(data.publicKey)});
        const preferred={...values(),general:true};
        if(!data.subscribed&&!Object.keys(preferred).filter(k=>k!=="general").some(k=>preferred[k]))for(const k of Object.keys(preferred))preferred[k]=true;
        await pushRequest({preferences:preferred,subscription:sub.toJSON()});
        toast("Notificaciones activadas");if(page==="settings")await pushSettings();
      }catch(e){if(e.status===401)unauthorized();else notice.textContent=errorText(e);}
      finally{saving=false;activation.disabled=false;}
    },"primary wide mt",!data.enabled||!supportedPush());
    const retryNotice=button("Reintentar aviso pendiente (prueba)",async()=>{
      if(saving)return;saving=true;retryNotice.disabled=true;
      try{
        const result=await pushRequest({},"retry");
        if(result.sent)notice.textContent="Aviso aceptado por el servicio de envío. Comprueba el teléfono.";
        else if(result.reports?.length){const d=result.reports[0];notice.textContent="Envío fallido: "+d.stage+(d.status?" · HTTP "+d.status:"")+(d.reason?" · "+d.reason:"")+(d.code?" · "+d.code:"");}
        else notice.textContent="No hay un aviso listo para reintentar en este teléfono.";
      }catch(e){if(e.status===401)unauthorized();else notice.textContent=errorText(e);}
      finally{saving=false;retryNotice.disabled=false;}
    },"outline wide mt",!data.enabled||!data.subscribed||!data.preferences.general||!Object.keys(labels).some(k=>k!=="general"&&data.preferences[k]));
    const reminderTest=data.reminderTest?button("Probar recordatorio de ticket",async()=>{
      if(saving)return;saving=true;reminderTest.disabled=true;
      try{
        const result=await pushRequest({},"testReminder");
        if(result.sent)notice.textContent="Recordatorio aceptado por el servicio de envío.";
        else if(result.reports?.length){const d=result.reports[0];notice.textContent="Envío fallido: "+d.stage+(d.status?" · HTTP "+d.status:"")+(d.reason?" · "+d.reason:"");}
        else if(result.status==="ENVIADO")notice.textContent="Ya se envió el recordatorio de prueba de hoy.";
        else notice.textContent="Recordatorio de prueba: "+(result.status??"pendiente");
      }catch(e){if(e.status===401)unauthorized();else notice.textContent=errorText(e);}
      finally{saving=false;reminderTest.disabled=false;}
    },"outline wide mt",!data.subscribed||!data.preferences.general||!data.preferences.ticket_pendiente):null;
    const roleAudit=data.roleAudit?button("Comprobar seguridad de MongoDB",async()=>{
      if(saving)return;saving=true;roleAudit.disabled=true;notice.textContent="Comprobando permisos…";
      try{
        const result=await api("auditRole",{});
        notice.textContent=(result.superada?"Comprobación correcta":"Revisar permisos")+": "+result.correctas+"/"+result.total+". Identidad: "+(result.identidad_correcta===null?"no consultable":result.identidad_correcta?"correcta":"distinta")+". Privilegios exactos: "+(result.privilegios_exactos===null?"no consultables":result.privilegios_exactos?"sí":"no")+(result.fallos?.length?". "+result.fallos.map(x=>x.coleccion+" / "+x.accion+": "+x.resultado).join("; "):"");
      }catch(e){if(e.status===401)unauthorized();else notice.textContent=errorText(e);}
      finally{saving=false;roleAudit.disabled=false;}
    },"outline wide mt"):null;
    main.replaceChildren(el("h2",{},"Configuración"),panel(el("h3",{},"Notificaciones de este teléfono"),msg("Tus preferencias son independientes del otro móvil. Los avisos internos siguen disponibles."),!data.enabled?el("div",{class:"notice"},"El envío todavía no está activado en el servidor."):!supportedPush()?el("div",{class:"notice"},"Instala la aplicación en la pantalla de inicio y ábrela desde allí."):msg("Permiso del teléfono: "+(Notification.permission==="granted"?"concedido":Notification.permission==="denied"?"bloqueado":"pendiente")),activation,...boxes,retryNotice,reminderTest,roleAudit,notice));
  }catch(e){if(e.status===401)unauthorized();else if(page==="settings")main.replaceChildren(panel(msg(errorText(e)),button("Reintentar",pushSettings)));}
}

async function ticketRequest(file,id){
  const path="/api/ticket"+(id?"?"+new URLSearchParams({id}):"");
  const options={cache:"no-store",credentials:"same-origin"};
  if(file){options.method="POST";options.headers={"Content-Type":"application/pdf"};options.body=file;}
  const res=await fetch(path,options);
  let data;try{data=await res.json();}catch{throw new ApiError(res.status>=400?res.status:503,"Respuesta no disponible");}
  if(!res.ok)throw new ApiError(res.status,data.error||"No se pudo completar");
  return data;
}
async function ticketsPage(){
  main.replaceChildren(el("h2",{},"Subir ticket"),msg("Cargando…"));
  try{
    const data=await ticketRequest();
    if(page!=="ticket")return;
    const file=el("input",{id:"receipt-file",type:"file",accept:"application/pdf,.pdf"});
    const feedback=el("p",{class:"muted",role:"status"});
    const submit=act("Analizar y guardar PDF",async()=>{
      if(blocked())return;
      const f=file.files[0];if(!f||f.size>4*1024*1024){feedback.textContent="Selecciona un PDF de hasta 4 MB";return;}
      busy=true;controls();feedback.textContent="Guardando y leyendo el ticket…";
      try{const r=await ticketRequest(f);toast(r.ticket.status==="VALIDADO"?"Ticket guardado y validado":"Ticket guardado; "+r.ticket.status.toLowerCase());await ticketsPage();}
      catch(e){if(e.status===401)unauthorized();else feedback.textContent=errorText(e);}
      finally{busy=false;controls();await refresh();}
    },"primary wide mt");
    main.replaceChildren(el("h2",{},"Subir ticket"),panel(msg("El PDF se conserva en privado. Después de leerlo podrás elegir la compra a la que corresponde."),data.enabled?el("div",{class:"notice"},data.testMode===false?"Selecciona el ticket PDF digital de Mercadona (hasta 4 MB). No necesitas haber hecho la lista en la app.":"Entorno de pruebas: utiliza únicamente tickets ficticios."):el("div",{class:"notice"},"La carga aún no está activada."),data.enabled?el("label",{for:"receipt-file"},"Seleccionar PDF"):null,data.enabled?file:null,data.enabled?submit:null,feedback),el("h3",{class:"sectionlabel"},"Tickets guardados"),...(data.tickets.length?data.tickets.map(t=>panel(el("div",{class:"row between"},el("strong",{},t.date?new Date(t.date).toLocaleDateString("es-ES"):"Sin fecha"),el("strong",{},money(t.total))),msg(t.status+" · "+(t.purchaseId?"Vinculado":"Sin vincular")),button("Ver ticket",()=>ticketDetail(t.id),"outline wide mt"))):[empty("Aún no hay tickets guardados.")]));
    controls();
  }catch(e){if(e.status===401)unauthorized();else if(page==="ticket")main.replaceChildren(panel(msg(errorText(e)),button("Reintentar",ticketsPage)));}
}
function ticketLineReview(data,l){
  const t=data.ticket;
  const common={purchaseId:state.purchaseId,ticketId:t.id,ticketVersion:t.version,ticketLineId:l.id};
  const children=[el("strong",{},l.name),msg((l.weight?decimal.format(Number(l.weight))+" kg":l.units?decimal.format(Number(l.units))+" ud.":"")+" · "+money(l.amount))];
  if(t.purchaseId&&t.status==="VALIDADO"&&l.kind==="PRODUCTO"){
    if(!l.identified)children.push(msg("Identifica este producto en Avisos antes de vincular nombres."));
    else{
      if(data.freeNames.length){
        const select=choices("alias-"+l.id,[["","Selecciona nombre de la compra"],...data.freeNames.map(f=>[f.id,f.name])]);
        children.push(el("label",{for:select.id},"¿Es un producto que escribiste a mano?"),select,act("Confirmar mismo producto",()=>{if(!select.value){toast("Selecciona el nombre");return;}mutate({...common,action:"confirmAlias",provisionalId:select.value});},"outline wide mt"));
      }
      if(l.weight&&l.pieces===null){
        const q=el("input",{id:"pieces-"+l.id,type:"number",min:"1",max:"1000",step:"1",inputmode:"numeric",placeholder:"Opcional"});
        children.push(el("label",{for:q.id},"Piezas reales de esta línea (si las recuerdas)"),q,msg("No introduzcas el número que querías comprar, solo el que compraste realmente."),act("Confirmar recuento real",()=>{const pieces=Number(q.value);if(!Number.isInteger(pieces)||pieces<1||pieces>1000){toast("Introduce un número entero de piezas");return;}modal("Confirmar recuento",msg(l.name+" · "+pieces+" piezas que corresponden al peso de esta línea"),footer("Confirmar",()=>mutate({...common,action:"confirmPieces",pieces,confirmed:true})));},"outline wide mt"));
      }else if(l.pieces!==null)children.push(msg("Piezas confirmadas: "+l.pieces+(l.weightStatus==="REVISAR"?" · muestra por revisar":l.weightStatus==="INSUFICIENTE"?" · muestra aún pequeña":"")));
    }
  }
  return el("div",{class:"panel history-row"},...children);
}
async function ticketDetail(id){
  try{
    const data=await ticketRequest(null,id);if(page!=="ticket")return;
    const t=data.ticket;
    const pick=choices("link-purchase",data.purchases.length?[["","Selecciona la compra"],...data.purchases.map(p=>[p.id,new Date(p.date).toLocaleDateString("es-ES")+" · "+money(p.estimated)+(p.partial?" (parcial)":"")])]:[["","No hay compras sin ticket"]]);
    const link=t.status==="VALIDADO"&&!t.purchaseId?panel(el("label",{for:"link-purchase"},"¿A qué compra corresponde?"),pick,act("Vincular ticket",()=>{if(!pick.value){toast("Selecciona una compra");return;}mutate({action:"linkTicket",purchaseId:state.purchaseId,ticketId:t.id,ticketVersion:t.version,closedPurchaseId:pick.value});},"primary wide mt"),msg("Se asignarán solo importes con coincidencia fiable de producto, cantidad y destino. El resto quedará sin asignar.")):null;
    closableModal("Detalle de ticket",el("p",{},"Total: "+money(t.total)),msg("Suma leída: "+money(t.calculated)+" · "+t.status),t.reason?el("div",{class:"notice"},t.reason):null,...data.items.map(l=>ticketLineReview(data,l)),link,t.upload==="GUARDADO"?el("a",{class:"download-original outline wide mt",href:"/api/ticket?"+new URLSearchParams({route:"original",id:t.id}),download:"ticket-original.pdf"},"Descargar PDF original"):null,button("Cerrar",()=>dialog.close(),"wide mt"));
  }catch(e){if(e.status===401)unauthorized();else toast(errorText(e));}
}

for(const b of $("nav").querySelectorAll("button"))b.addEventListener("click",()=>show(b.dataset.page));
$("alerts").addEventListener("click",()=>show("alerts"));$("settings").addEventListener("click",()=>show("settings"));$("retry").addEventListener("click",retry);
$("alerts").disabled=true;$("settings").disabled=true;
document.addEventListener("visibilitychange",automaticRefresh);
window.addEventListener("online",()=>{if(!awaitingEnrollment&&!pendingOperation&&!busy){refreshFailures=0;nextRefreshAt=0;automaticRefresh();}});window.addEventListener("offline",()=>{stale=true;status("Sin conexión · la lista puede no estar actualizada",true);controls();});
setInterval(automaticRefresh,10000);
if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(()=>{});
refresh();
