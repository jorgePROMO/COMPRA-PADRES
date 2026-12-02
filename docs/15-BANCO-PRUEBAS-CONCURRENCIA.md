# 15 — Banco de pruebas de concurrencia (v0.28)
Fase 2. Se ha creado y verificado una hoja privada independiente llamada PRUEBA COMPRA PADRES, en la carpeta autorizada. No contiene datos reales. No publicar su ID en el repositorio. La base operativa sigue intacta y la ingesta deshabilitada.

## Instalación manual (solo responsable)
Desde un ordenador, abrir la hoja de pruebas (no la base real). Extensiones > Apps Script. Sustituir el código inicial del proyecto nuevo por el contenido completo de pruebas/CONCURRENCIA.gs. Guardar y volver a cargar la hoja. Menú PRUEBAS > Abrir prueba de concurrencia > Ejecutar prueba. Autorizar únicamente acceso necesario a la hoja actual si Google lo solicita, revisar cuenta y permisos. No desplegar como app web ni compartir hoja. Si se presenta un error de autorización o permisos, detenerse y revisar.

## Ensayo
El script usa getScriptLock y flush antes de liberar, un contador e IDs de operaciones en la misma fila de una pestaña aislada. Lanza 10 llamadas asíncronas desde barra lateral: 8 IDs únicos y 2 repetidos. Resultado esperado contador 8, 10 respuestas correctas, 2 duplicados, cero fallos. Registra intervalos de llegada/fin para detectar solapamiento observado; si no hay solapamiento, no afirmar concurrencia probada. La prueba es un piloto, no una prueba completa de transacción de producción. No crear triggers, despliegues ni secretos. La anotación OnlyCurrentDoc limita alcance previsto.

## Estado
Código preparado, no ejecutado en Apps Script. No se ha comprobado en navegador ni autorizado el proyecto. El usuario debe completar los pasos y compartir resultado (sin credenciales). Incluso si pasa, G2 exige además ruta autenticada común, idempotencia persistente con cambios de negocio agrupados, conflictos de versión, cierre, recuperación de fallos y permisos reales. No habilitar ingesta por el resultado de este único ensayo.
Referencia: https://developers.google.com/apps-script/guides/bound ; https://developers.google.com/apps-script/reference/lock/lock .
