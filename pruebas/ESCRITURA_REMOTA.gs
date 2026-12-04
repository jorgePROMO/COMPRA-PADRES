// Ensayo remoto: añadir al proyecto de pruebas, no sustituir código anterior.
// Usa exclusivamente PRUEBA_SHEET_ID y pestañas TEST_API_*; no contiene credenciales.
const TEST_API_LAYOUT = {
  "lista": [
    "TEST_API_LISTA",
    [
      "ejecucion",
      "compra",
      "version",
      "pendientes",
      "carro"
    ]
  ],
  "historial": [
    "TEST_API_COMPRAS",
    [
      "ejecucion",
      "compra",
      "recogidos",
      "version_cierre"
    ]
  ],
  "ops": [
    "TEST_API_OPERACIONES",
    [
      "ejecucion",
      "operacion",
      "solicitud_json",
      "respuesta_json"
    ]
  ]
};

function apiLock_(fn) {
  const lock=LockService.getScriptLock();
  lock.waitLock(30000);
  try{return fn();}finally{lock.releaseLock();}
}

function apiRow_(values){
  return {values:values.map(v=>({userEnteredValue:typeof v==='number'?{numberValue:v}:{stringValue:String(v)}}))};
}

function apiWrite_(id,row,values){
  return {updateCells:{range:{sheetId:id,startRowIndex:row,endRowIndex:row+1,startColumnIndex:0,endColumnIndex:values.length},rows:[apiRow_(values)],fields:'userEnteredValue'}};
}

function apiAppend_(id,values){
  return {appendCells:{sheetId:id,rows:[apiRow_(values)],fields:'userEnteredValue'}};
}

function apiContext_(crear){
  const id=PropertiesService.getScriptProperties().getProperty('PRUEBA_SHEET_ID');
  if(!id||typeof Sheets==='undefined')throw new Error('Falta preparacion de la hoja de pruebas.');
  const m=Sheets.Spreadsheets.get(id,{fields:'properties(title),sheets(properties(sheetId,title))'});
  if(m.properties.title!=='PRUEBA COMPRA PADRES')throw new Error('Solo se permite la hoja aislada.');
  const props=m.sheets.map(s=>s.properties), usados=new Set(props.map(p=>p.sheetId)), tabs={}, req=[];
  for(const [k,[name,header]] of Object.entries(TEST_API_LAYOUT)){
    const p=props.find(p=>p.title===name);
    if(p){tabs[k]=p.sheetId;continue;}
    if(!crear)throw new Error('Primero inicia el ensayo remoto.');
    let next=17001;
    while(usados.has(next))next++;
    usados.add(next);tabs[k]=next;
    req.push({addSheet:{properties:{sheetId:next,title:name,gridProperties:{rowCount:1000,columnCount:header.length,frozenRowCount:1}}}},apiWrite_(next,0,header));
  }
  if(req.length)Sheets.Spreadsheets.batchUpdate({requests:req},id);
  const keys=Object.keys(TEST_API_LAYOUT);
  const a=Sheets.Spreadsheets.Values.batchGet(id,{ranges:keys.map(k=>TEST_API_LAYOUT[k][0]+'!A:'+String.fromCharCode(64+TEST_API_LAYOUT[k][1].length)),valueRenderOption:'UNFORMATTED_VALUE'}).valueRanges;
  const rows={};
  keys.forEach((k,i)=>{
    const v=a[i].values||[];
    if(JSON.stringify(v[0])!==JSON.stringify(TEST_API_LAYOUT[k][1]))throw new Error('Cabecera inesperada en pestaña de ensayo.');
    rows[k]=v.slice(1);
  });
  return {id,tabs,rows,usados};
}

function apiRunValido_(run){
  if(typeof run!=='string'||!/^[a-f0-9]{32}$/.test(run))throw new Error('ID de ensayo invalido.');
}

function apiState_(ctx,run){
  const matches=ctx.rows.lista.map((r,i)=>({r,i})).filter(x=>x.r[0]===run);
  if(matches.length!==1)throw new Error('Estado inexistente o duplicado.');
  const {r,i}=matches[0];
  return {r,i:i+1,hist:ctx.rows.historial.filter(x=>x[0]===run),ops:ctx.rows.ops.filter(x=>x[0]===run)};
}

function apiIniciarPrueba(run){
  apiRunValido_(run);
  return apiLock_(function(){
    const c=apiContext_(true);
    if(c.rows.lista.some(r=>r[0]===run))return {ok:true,reintento:true};
    Sheets.Spreadsheets.batchUpdate({requests:[apiAppend_(c.tabs.lista,[run,'A',0,0,0])]},c.id);
    return {ok:true,reintento:false};
  });
}

function apiEstadoPrueba(run){
  apiRunValido_(run);
  return apiLock_(function(){
    const s=apiState_(apiContext_(false),run),r=s.r;
    return {compra:r[1],version:r[2],pendientes:r[3],carro:r[4],historial:s.hist.map(x=>x.slice(1)),operaciones:s.ops.map(x=>x[1])};
  });
}

function apiOperacionPrueba(run,op,compra,tipo,cantidad,version,sim){
  const llegada=Date.now();
  apiRunValido_(run);
  if(typeof op!=='string'||!/^[a-z0-9_]{1,30}$/.test(op)||!['A','B'].includes(compra)||!['SUMAR','RECOGER','CERRAR'].includes(tipo)||!Number.isInteger(cantidad)||cantidad<0||cantidad>100||!Number.isInteger(version)||version<0)throw new Error('Solicitud invalida.');
  if(sim&&!((op==='fallo'&&sim==='INVALIDO')||(op==='perdida'&&sim==='PERDIDA')))throw new Error('Simulacion invalida.');
  const result=apiLock_(function(){
    const c=apiContext_(false),s=apiState_(c,run),r=s.r;
    const firma=JSON.stringify([compra,tipo,cantidad,version]);
    const previo=s.ops.find(x=>x[1]===op);
    if(previo)return previo[2]===firma?Object.assign(JSON.parse(previo[3]),{reintento:true}):{codigo:'ID_REUTILIZADO'};
    if(r[1]!==compra)return {codigo:'COMPRA_OBSOLETA'};
    if(tipo!=='SUMAR'&&r[2]!==version)return {codigo:'VERSION_OBSOLETA'};
    if(tipo!=='CERRAR'&&cantidad<1)return {codigo:'CANTIDAD_INVALIDA'};
    let n=r.slice(),cierre=null;
    if(tipo==='SUMAR'){n[2]++;n[3]+=cantidad;}
    if(tipo==='RECOGER'){
      if(cantidad>r[3])return {codigo:'CANTIDAD_INVALIDA'};
      n[2]++;n[3]-=cantidad;n[4]+=cantidad;
    }
    if(tipo==='CERRAR'){
      if(compra!=='A'||r[4]<1||cantidad!==0)return {codigo:'CIERRE_INVALIDO'};
      cierre=[run,compra,r[4],r[2]+1];n=[run,'B',0,r[3],0];
    }
    const respuesta={codigo:'OK',compra:n[1],version:n[2],pendientes:n[3],carro:n[4],reintento:false};
    const req=[apiWrite_(c.tabs.lista,s.i,n),apiAppend_(c.tabs.ops,[run,op,firma,JSON.stringify(respuesta)])];
    if(cierre)req.push(apiAppend_(c.tabs.historial,cierre));
    if(sim==='INVALIDO'){
      let absent=2147483647;
      while(c.usados.has(absent))absent--;
      req.push(apiWrite_(absent,1,['FALLO INTENCIONADO']));
      try{Sheets.Spreadsheets.batchUpdate({requests:req},c.id);}
      catch(e){return {codigo:'LOTE_RECHAZADO'};}
      throw new Error('Lote invalido inesperadamente aplicado.');
    }
    if(op==='a'||op==='b')Utilities.sleep(1500);
    Sheets.Spreadsheets.batchUpdate({requests:req},c.id);
    if(sim==='PERDIDA')throw new Error('RESPUESTA_PERDIDA_SIMULADA');
    return respuesta;
  });
  return Object.assign(result,{llegada,fin:Date.now()});
}
