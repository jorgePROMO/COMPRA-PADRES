// Añadir al proyecto Apps Script de PRUEBA COMPRA PADRES, sin borrar el código anterior.
// No usar en la base real. No contiene IDs privados ni credenciales.
// Requiere servicio avanzado Google Sheets API, identificador Sheets.

function prepararConexionRemota() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  if (!libro || libro.getName() !== 'PRUEBA COMPRA PADRES' ||
      !libro.getSheetByName('TEST_G2_LISTA')) {
    throw new Error('Ejecutar solo desde el editor vinculado a la hoja de pruebas.');
  }
  PropertiesService.getScriptProperties().setProperty('PRUEBA_SHEET_ID', libro.getId());
  const resultado = pruebaConexionRemota();
  console.log(JSON.stringify(resultado));
  return resultado;
}

function pruebaConexionRemota() {
  const id = PropertiesService.getScriptProperties().getProperty('PRUEBA_SHEET_ID');
  if (!id) throw new Error('Ejecuta primero prepararConexionRemota desde el editor.');
  if (typeof Sheets === 'undefined') throw new Error('Falta el servicio avanzado Sheets.');
  const metadata = Sheets.Spreadsheets.get(id, {fields:'properties(title)'});
  if (metadata.properties.title !== 'PRUEBA COMPRA PADRES') {
    throw new Error('Hoja de pruebas incorrecta.');
  }
  const fila = Sheets.Spreadsheets.Values.get(id, 'TEST_G2_LISTA!B2:E2', {
    valueRenderOption:'UNFORMATTED_VALUE'
  }).values;
  if (!fila || fila.length !== 1 || fila[0].length !== 4) {
    throw new Error('No se encuentra el estado ficticio del piloto.');
  }
  const [compra, version, pendientes, carro] = fila[0];
  return {ok:true, entorno:'PRUEBA', compra, version, pendientes, carro};
}
