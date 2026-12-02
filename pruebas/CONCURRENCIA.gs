/** @OnlyCurrentDoc */
// Banco aislado de prueba. No usar en la base real. Sin despliegue web.
const TITULO_PRUEBA = 'PRUEBA COMPRA PADRES';
const PESTANA_PRUEBA = 'TEST_CONCURRENCIA';

function onOpen() {
  SpreadsheetApp.getUi().createMenu('PRUEBAS')
    .addItem('Abrir prueba de concurrencia', 'abrirPrueba').addToUi();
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
