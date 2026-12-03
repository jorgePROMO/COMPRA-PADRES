/** @OnlyCurrentDoc */
// Banco aislado de prueba. No usar en la base real. Sin despliegue web.
const TITULO_PRUEBA = 'PRUEBA COMPRA PADRES';
const PESTANA_PRUEBA = 'TEST_CONCURRENCIA';

function onOpen() {
  SpreadsheetApp.getUi().createMenu('PRUEBAS')
    .addItem('Abrir prueba de concurrencia', 'abrirPrueba')
    .addItem('Abrir prueba de integridad', 'abrirIntegridad').addToUi();
}
function hojaPrueba_(crear) {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  if (!libro || libro.getName() !== TITULO_PRUEBA) {
    throw new Error('Ejecutar solo en la hoja aislada PRUEBA COMPRA PADRES.');
  }
  let hoja = libro.getSheetByName(PESTANA_PRUEBA);
  if (!hoja && crear) {
    hoja = libro.insertSheet(PESTANA_PRUEBA);
    hoja.getRange('A1:C1').setValues([['ejecucion','contador','operaciones_json']]);
    hoja.setFrozenRows(1);
  }
  if (!hoja) throw new Error('Primero inicia la prueba.');
  return hoja;
}
function conBloqueo_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try { return fn(); }
  finally { try { SpreadsheetApp.flush(); } finally { lock.releaseLock(); } }
}
function iniciarPrueba() {
  return conBloqueo_(function() {
    const hoja = hojaPrueba_(true);
    const id = Utilities.getUuid();
    hoja.getRange('A2:C2').setValues([[id,0,'[]']]);
    return id;
  });
}
function sumarPrueba(id, operacion) {
  const llegada = Date.now();
  if (typeof id !== 'string' || !/^op[1-8]$/.test(operacion)) {
    throw new Error('Operacion de prueba invalida.');
  }
  return conBloqueo_(function() {
    const inicio = Date.now();
    const hoja = hojaPrueba_(false);
    const fila = hoja.getRange('A2:C2').getValues()[0];
    if (fila[0] !== id) throw new Error('Ejecucion de prueba obsoleta.');
    const ops = JSON.parse(fila[2]);
    const duplicada = ops.includes(operacion);
    Utilities.sleep(300);
    if (!duplicada) {
      ops.push(operacion);
      hoja.getRange('A2:C2').setValues([[id, Number(fila[1])+1, JSON.stringify(ops)]]);
      SpreadsheetApp.flush();
    }
    return {operacion,duplicada,llegada,inicio,fin:Date.now()};
  });
}
function resultadoPrueba(id) {
  return conBloqueo_(function() {
    const fila = hojaPrueba_(false).getRange('A2:C2').getValues()[0];
    if (fila[0] !== id) throw new Error('Ejecucion obsoleta.');
    return {contador:Number(fila[1]),operaciones:JSON.parse(fila[2])};
  });
}
function abrirPrueba() {
  hojaPrueba_(true);
  const html = HtmlService.createHtmlOutput(`
    <style>body{font:15px Arial;padding:12px}button{padding:12px;cursor:pointer}pre{white-space:pre-wrap;overflow-wrap:anywhere}</style>
    <h3>Prueba de escrituras simultáneas</h3>
    <p>8 incrementos distintos y 2 reintentos. Resultado esperado: 8.</p>
    <button id="b" onclick="ejecutar()">Ejecutar prueba</button>
    <pre id="r">Preparado.</pre>
    <script>
    const call=(name,...args)=>new Promise((resolve,reject)=>{
      google.script.run.withSuccessHandler(resolve).withFailureHandler(reject)[name](...args);
    });
    async function ejecutar(){
      const b=document.getElementById('b'),r=document.getElementById('r');
      b.disabled=true;r.textContent='Ejecutando 10 solicitudes...';
      try{
        const id=await call('iniciarPrueba');
        const ops=['op1','op2','op3','op4','op5','op6','op7','op8','op1','op2'];
        const res=await Promise.allSettled(ops.map(op=>call('sumarPrueba',id,op)));
        const ok=res.filter(x=>x.status==='fulfilled').map(x=>x.value);
        const fallos=res.length-ok.length;
        const duplicadas=ok.filter(x=>x.duplicada).length;
        const solapadas=ok.some(a=>ok.some(b=>a!==b&&a.llegada<b.fin&&b.llegada<a.fin));
        const final=await call('resultadoPrueba',id);
        const bien=fallos===0&&final.contador===8&&final.operaciones.length===8&&new Set(final.operaciones).size===8&&duplicadas===2;
        r.textContent=JSON.stringify({
          resultado: bien?(solapadas?'CORRECTO - solapamiento observado':'CORRECTO - concurrencia no demostrada'):'REVISAR',
          contador_esperado:8,contador_real:final.contador,
          solicitudes_correctas:ok.length,reintentos_detectados:duplicadas,
          fallos,solapamiento_observado:solapadas,
          operaciones:final.operaciones,
          detalle_fallos:res.filter(x=>x.status==='rejected').map(x=>String(x.reason?.message||x.reason))
        },null,2);
      }catch(e){r.textContent='ERROR: '+String(e.message||e);}
      finally{b.disabled=false;}
    }
    </script>`).setTitle('Prueba de concurrencia');
  SpreadsheetApp.getUi().showSidebar(html);
}


// Segundo piloto: SOLO hoja de pruebas. Requiere servicio avanzado Google Sheets API, identificador Sheets.
const G2_TABS = {
  lista: ['TEST_G2_LISTA',['ejecucion','compra','version','pendientes','carro']],
  historial: ['TEST_G2_COMPRAS',['ejecucion','compra','recogidos','version_cierre']],
  ops: ['TEST_G2_OPERACIONES',['ejecucion','operacion','solicitud_json','respuesta_json']]
};
function g2Libro_() {
  const b = SpreadsheetApp.getActiveSpreadsheet();
  if (!b || b.getName() !== TITULO_PRUEBA) throw new Error('Solo PRUEBA COMPRA PADRES.');
  if (typeof Sheets === 'undefined') throw new Error('Activa Google Sheets API en Servicios de Apps Script.');
  return b;
}
function g2Tabs_(b, crear) {
  const t = {};
  Object.keys(G2_TABS).forEach(k => {
    const [nombre,cabecera] = G2_TABS[k];
    let h = b.getSheetByName(nombre);
    if (!h && crear) {
      h = b.insertSheet(nombre);
      h.getRange(1,1,1,cabecera.length).setValues([cabecera]);
      h.setFrozenRows(1);
    }
    if (!h) throw new Error('Inicia primero el ensayo.');
    const actual = h.getRange(1,1,1,cabecera.length).getValues()[0];
    if (JSON.stringify(actual) !== JSON.stringify(cabecera)) throw new Error('Cabecera inesperada en '+nombre);
    t[k] = h;
  });
  return t;
}
function g2Fila_(id, fila, valores) {
  return {updateCells:{
    range:{sheetId:id,startRowIndex:fila,endRowIndex:fila+1,startColumnIndex:0,endColumnIndex:valores.length},
    rows:[{values:valores.map(v=>({userEnteredValue:typeof v==='number'?{numberValue:v}:{stringValue:String(v)}}))}],
    fields:'userEnteredValue'
  }};
}
function g2Leer_(b) {
  const a=Sheets.Spreadsheets.Values.batchGet(b.getId(),{
    ranges:['TEST_G2_LISTA!A2:E2','TEST_G2_COMPRAS!A2:D','TEST_G2_OPERACIONES!A2:D'],
    valueRenderOption:'UNFORMATTED_VALUE'
  }).valueRanges;
  return {lista:(a[0].values||[])[0]||[],historial:a[1].values||[],ops:a[2].values||[]};
}
function g2Iniciar() {
  return conBloqueo_(function(){
    const b=g2Libro_(),t=g2Tabs_(b,true),run=Utilities.getUuid();
    // Se limpian exclusivamente filas de estas tres pestañas de ensayo.
    Object.values(t).forEach(h=>{
      if(h.getLastRow()>1)h.getRange(2,1,h.getLastRow()-1,h.getLastColumn()).clearContent();
    });
    SpreadsheetApp.flush();
    Sheets.Spreadsheets.batchUpdate({requests:[g2Fila_(t.lista.getSheetId(),1,[run,'A',0,0,0])]},b.getId());
    return run;
  });
}
function g2Estado(run) {
  return conBloqueo_(function(){
    const b=g2Libro_(),s=g2Leer_(b);
    if(s.lista[0]!==run)throw new Error('Ejecucion obsoleta.');
    return {compra:s.lista[1],version:s.lista[2],pendientes:s.lista[3],carro:s.lista[4],historial:s.historial,operaciones:s.ops.map(r=>r[1])};
  });
}
function g2Operacion(run,op,compra,tipo,cantidad,version,sim) {
  const llegada=Date.now();
  if(!/^[a-z0-9_]{1,30}$/.test(op)||!['A','B'].includes(compra)||
     !['SUMAR','RECOGER','CERRAR'].includes(tipo)||!Number.isInteger(cantidad)||
     cantidad<0||cantidad>100||!Number.isInteger(version))throw new Error('Solicitud invalida.');
  if(sim && !((op==='fallo'&&sim==='INVALIDO')||(op==='perdida'&&sim==='PERDIDA')))throw new Error('Simulacion invalida.');
  const result=conBloqueo_(function(){
    const b=g2Libro_(),t=g2Tabs_(b,false),s=g2Leer_(b),l=s.lista;
    if(l[0]!==run)throw new Error('Ejecucion obsoleta.');
    const firma=JSON.stringify([compra,tipo,cantidad,version]);
    const previo=s.ops.find(r=>r[0]===run&&r[1]===op);
    if(previo){
      if(previo[2]!==firma)return {codigo:'ID_REUTILIZADO'};
      return Object.assign(JSON.parse(previo[3]),{reintento:true});
    }
    if(l[1]!==compra)return {codigo:'COMPRA_OBSOLETA'};
    if(tipo!=='SUMAR'&&l[2]!==version)return {codigo:'VERSION_OBSOLETA'};
    if(tipo!=='CERRAR'&&cantidad<1)return {codigo:'CANTIDAD_INVALIDA'};
    let nueva=l.slice(),cierre=null;
    if(tipo==='SUMAR') {nueva[2]++;nueva[3]+=cantidad;}
    if(tipo==='RECOGER') {
      if(cantidad>l[3])return {codigo:'CANTIDAD_INVALIDA'};
      nueva[2]++;nueva[3]-=cantidad;nueva[4]+=cantidad;
    }
    if(tipo==='CERRAR'){
      if(compra!=='A'||l[4]<1)return {codigo:'CIERRE_INVALIDO'};
      cierre=[run,compra,l[4],l[2]+1];
      nueva=[run,'B',0,l[3],0];
    }
    const respuesta={codigo:'OK',compra:nueva[1],version:nueva[2],pendientes:nueva[3],carro:nueva[4],reintento:false};
    const req=[g2Fila_(t.lista.getSheetId(),1,nueva)];
    if(cierre)req.push(g2Fila_(t.historial.getSheetId(),s.historial.length+1,cierre));
    req.push(g2Fila_(t.ops.getSheetId(),s.ops.length+1,[run,op,firma,JSON.stringify(respuesta)]));
    if(sim==='INVALIDO'){
      const usados=new Set(b.getSheets().map(h=>h.getSheetId()));
      let inexistente=2147483647;
      while(usados.has(inexistente))inexistente--;
      req.push(g2Fila_(inexistente,1,['FALLO INTENCIONADO']));
      try{Sheets.Spreadsheets.batchUpdate({requests:req},b.getId());}
      catch(e){return {codigo:'LOTE_RECHAZADO',detalle:String(e.message||e)};}
      throw new Error('Lote invalido inesperadamente aplicado.');
    }
    Utilities.sleep(300);
    // Estado, snapshot (si corresponde) e idempotencia en UN lote atómico.
    Sheets.Spreadsheets.batchUpdate({requests:req},b.getId());
    if(sim==='PERDIDA')throw new Error('RESPUESTA_PERDIDA_SIMULADA');
    return respuesta;
  });
  return Object.assign(result,{llegada,fin:Date.now()});
}
function abrirIntegridad(){
  g2Libro_();
  const html=HtmlService.createHtmlOutput(`
    <style>body{font:15px Arial;padding:12px}button{padding:10px}pre{white-space:pre-wrap;overflow-wrap:anywhere}</style>
    <h3>Prueba de integridad</h3>
    <p>Dos incrementos, reintentos, versión obsoleta, recogida, lote inválido, respuesta perdida y cierre.</p>
    <button id="b" onclick="ejecutar()">Ejecutar prueba completa</button><pre id="r">Preparado.</pre>
    <script>
    const call=(name,...args)=>new Promise((resolve,reject)=>google.script.run.withSuccessHandler(resolve).withFailureHandler(reject)[name](...args));
    async function ejecutar(){
      const b=document.getElementById('b'),r=document.getElementById('r');
      b.disabled=true;r.textContent='Ejecutando...';
      const checks=[];
      function check(nombre,ok){checks.push({prueba:nombre,correcta:!!ok});r.textContent=JSON.stringify(checks,null,2);if(!ok)throw new Error(nombre);}
      try{
        const run=await call('g2Iniciar');
        const op=(id,c,t,n,v,sim='')=>call('g2Operacion',run,id,c,t,n,v,sim);
        const estado=()=>call('g2Estado',run);
        const pair=await Promise.all([op('a','A','SUMAR',2,0),op('b','A','SUMAR',3,0)]);
        const solapamiento=pair[0].llegada<pair[1].fin&&pair[1].llegada<pair[0].fin;
        let s=await estado();check('Dos incrementos, sin perdida',pair.every(x=>x.codigo==='OK')&&s.version===2&&s.pendientes===5&&s.operaciones.length===2);
        let x=await op('a','A','SUMAR',2,0);s=await estado();check('Reintento no duplica',x.reintento&&s.pendientes===5&&s.operaciones.length===2);
        x=await op('a','A','SUMAR',9,0);check('Mismo ID con otro contenido',x.codigo==='ID_REUTILIZADO');
        x=await op('obsoleta','A','RECOGER',2,1);s=await estado();check('Rechazo version antigua',x.codigo==='VERSION_OBSOLETA'&&s.pendientes===5&&s.carro===0&&s.version===2);
        x=await op('recoger','A','RECOGER',2,2);s=await estado();check('Recogida parcial',x.codigo==='OK'&&s.version===3&&s.pendientes===3&&s.carro===2);
        x=await op('fallo','A','SUMAR',4,3,'INVALIDO');s=await estado();check('Lote invalido sin efectos parciales',x.codigo==='LOTE_RECHAZADO'&&s.version===3&&s.pendientes===3&&s.carro===2&&!s.operaciones.includes('fallo'));
        let perdida=false;
        try{await op('perdida','A','SUMAR',1,3,'PERDIDA');}catch(e){perdida=String(e.message||e).includes('RESPUESTA_PERDIDA_SIMULADA');}
        s=await estado();check('Operacion guardada aunque no haya respuesta',perdida&&s.pendientes===4&&s.version===4&&s.operaciones.includes('perdida'));
        x=await op('perdida','A','SUMAR',1,3);s=await estado();check('Recuperacion del reintento',x.reintento&&s.pendientes===4&&s.version===4);
        x=await op('cerrar','A','CERRAR',0,4);s=await estado();check('Cierre y nueva compra en un lote',x.codigo==='OK'&&s.compra==='B'&&s.pendientes===4&&s.carro===0&&s.version===0&&s.historial.length===1&&s.historial[0][1]==='A'&&s.historial[0][2]===2);
        x=await op('cerrar','A','CERRAR',0,4);s=await estado();check('Cierre repetido sin duplicados',x.reintento&&s.historial.length===1&&s.operaciones.length===5&&s.pendientes===4);
        x=await op('tardia','A','SUMAR',1,4);s=await estado();check('Edicion tardia no modifica nueva compra',x.codigo==='COMPRA_OBSOLETA'&&s.compra==='B'&&s.pendientes===4&&s.operaciones.length===5);
        r.textContent=JSON.stringify({resultado:solapamiento?'CORRECTO - solapamiento observado':'CORRECTO - sin solapamiento observado',pruebas_correctas:checks.length,solapamiento_observado:solapamiento,estado_final:s,pruebas:checks},null,2);
      }catch(e){r.textContent=JSON.stringify({resultado:'REVISAR',error:String(e.message||e),pruebas:checks},null,2);}
      finally{b.disabled=false;}
    }
    </script>`).setTitle('Prueba de integridad');
  SpreadsheetApp.getUi().showSidebar(html);
}
