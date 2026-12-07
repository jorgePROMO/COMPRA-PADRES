# 15 — Banco de pruebas MongoDB (v0.42)

Plan G2, ejecución parcial. Resultados técnicos anteriores no acreditan esta arquitectura. Usar datos ficticios aislados, sin tocar originales ni datos familiares. Registrar código, entorno, versión y resultados sin secretos. Comprobar datos persistidos, no solo respuesta de cliente.

| ID | Ensayo | Resultado exigido |
|---|---|---|
| G2-01 | Conexión segura y permisos | Runtime limitado a base, TLS, rechazo credencial inválida y rutas sin autorización |
| G2-02 | Esquema e índices | Colecciones, validadores y unicidad real; ingesta deshabilitada |
| G2-03 | Incrementos concurrentes +2/+3 | Solapamiento observado; 5 unidades, ninguna perdida |
| G2-04 | Reintento mismo ID | Mismo resultado, no incremento adicional |
| G2-05 | Mismo ID otro contenido | Rechazo, sin cambios |
| G2-06 | Versión antigua | Conflicto, sin sobreescribir |
| G2-07 | Recogida parcial y destino | 2 al carro y 3 pendientes, sin pérdida ni cambio de destino |
| G2-08 | Fallo intencional de transacción | Ningún cambio parcial de estado, histórico u operación |
| G2-09 | Respuesta descartada y reintento | Operación persistida exactamente una vez, registrar simulación |
| G2-10 | Cierre concurrente y apertura | Un snapshot y una compra abierta; 4 pendientes conservados, 2 recogidos en historial |
| G2-11 | Reintento cierre/edición tardía | Sin duplicado y sin modificar nueva compra |
| G2-12 | Aviso, precio y compra concurrentes | Aceptación vigente, estimación consistente, provisionales respetados, histórico intacto |
| G2-13 | Inicialización repetida | No reinicia estado ni borra ejecuciones |
| G2-14 | Acceso privado y revocación | Sin lectura/escritura ajena, alta no reutilizable y sesión revocada rechazada |
| G2-15 | Archivo privado y deduplicación | No acceso anónimo; validar huella, reintento, fallo entre servicios y recuperación |
| G2-16 | Respaldo y restauración | Exportación privada y restauración de muestra verificadas |
| G2-17 | Cuotas, conectividad y fallos | Verificar plan, consumo, pausa, límites de conexión y comportamiento ante caída |

Conservar los 191 casos funcionales del doc 09. G2 requiere aprobar ruta real de backend y esquema definitivo, no solo ejemplo local. No crear datos reales hasta superar la puerta. Implementación y ejecución de pruebas restantes pendientes.

## Evidencia 2026-12-04
- G2-02: esquema básico ensayado con resultado positivo (10 colecciones, 14 parámetros, ingesta desactivada, siete escrituras rechazadas, validadores instalados). No cubre todas las reglas/colecciones técnicas.
- G2-13: parcial; repetición conserva configuración modificada, línea y compra; falta probar registro idempotente y esquema completo.
- G2-01: autenticación y ping de inicialización correctos; runtime limitado y rutas pendientes.
- `db/04-prueba-transacciones.mongodb.js`: ejecutado con 11/11 controles correctos; evidencia positiva de primitivas de G2-08, G2-07 y G2-06. No equivale a aprobación de esos escenarios en backend ni demuestra concurrencia.
- `db/05-prueba-concurrencia.mongodb.js`: ejecutado, 14/14 controles correctos. Ensaya G2-03 con transacciones solapadas y conflicto real, y aproximaciones de G2-04/05/09/13 con registro ficticio simplificado. No acredita llamadas HTTP simultáneas ni reintentos generales de producción.
- `db/06-prueba-cierre.mongodb.js`: ejecutado, 13/13 controles correctos; ensayo controlado G2-10/11, cierre solapado, traslado de pendientes, snapshot y reenvío. Fixture de cantidades/precios fijo, no algoritmo general de cierre ni API.
- `db/07-prueba-precios.mongodb.js`: ejecutado, 18/18 controles correctos; G2-12 con aviso vigente preclasificado, producto de precio fijo por unidad, Decimal128, provisional, histórico y dos sesiones solapadas. No prueba lector, detección de avisos, otras bases de venta ni API.
- `db/08-prueba-permisos.mongodb.js`: segundo intento ejecutado, 8/8 controles correctos; alcance de usuario readWrite de prueba sobre una única base ficticia y denegación de lectura/escritura sobre otra. No acredita mínimo privilegio final, TLS negativo, revocación ni autorización HTTP. Inspección Atlas confirma usuario de inicialización amplio y acceso global IPv4 existente; G2-01/14 pendientes.
- Primer ensayo 08: usuario separado y alcance verificados; lectura permitida y rechazo explícito de lectura ajena observados. Banco detenido por formato de error no reconocido; corrección de detección estricta y diagnóstico preparada, pendiente repetición completa. No se acredita aún denegación de escritura ni CRUD completo.
- Segundo ensayo 08: código Atlas 8000 para ambas denegaciones, CRUD autorizado y limpieza verificados. Evidencia de aislamiento entre bases, no cierre G2-01/14.
- `db/09-verificar-restauracion.mongodb.js`: preparado, no ejecutado. G2-16: comparar copia BSON, índices, opciones y validadores de base ficticia estable restaurada con otro nombre, sin sobrescribir. Pendientes herramientas, prueba y estrategia de cifrado/retención y originales en producción.
- G2-16: Database Tools 100.20.1 verificadas; exportación local ficticia correcta de 11 colecciones y 18 documentos, tras rotación de credencial de inicialización. Restauración y comparación 09 pendientes; no prueba recuperación de originales ni backup de producción.
- G2-16: mongorestore recuperó 18 documentos sin fallos; comparación 09 37/37, contenido BSON, índices, opciones y validadores iguales, ingesta desactivada, operaciones y cantidades conservadas. Evidencia ficticia; faltan esquema completo, recuperación de archivos privados y protección de respaldo real.
- Bancos 10/11 preparados, no ejecutados: esquema técnico candidato con tres colecciones, validadores, unicidad, canje/revocación controlados y reinicialización. G2-02/13/14 parciales hasta pruebas reales y backend. No prueba envío push, criptografía ni autorización de rutas.
- Bancos 10/11 ejecutados: 19/19 controles, 13 colecciones, unicidad, validadores, canje/revocación controlados, reinicialización e ingesta deshabilitada. G2-02/13/14 con evidencia de banco, no cierre de G2. Falta validar permisos mínimos y rutas reales.
- Banco 12 preparado, pendiente ejecutar: rol CRUD personalizado asignado y verificado por conector. Repite 08 con nuevo alcance, prueba denegación de createIndexes/collMod sin solicitar cambios efectivos y transacción multidocumento bajo usuario restringido. No prueba eliminación de bases/colecciones ni rutas HTTP.
- Banco 12 ejecutado, 16/16 (8 repetidas de aislamiento con nuevo rol y 8 adicionales de DDL/transacción/limpieza/ingesta). Atlas 8000 para find/update ajenos y createIndex/collMod en base propia. CRUD y transacciones permitidas bajo nuevo rol. No prueba DROP ni autorización HTTP, rechazo credencial inválida, rol por colección ni conectividad Vercel; G2-01/14 pendientes.
- D-081 aprobada; excepción de red condicionada, no G2 superada. Banco g2-http/prueba-http.cjs preparado (G2-01/14), sintaxis comprobada, pendiente dependencia y ejecución contra Atlas. Matriz candidata doc 16; servidor de ensayo local no acredita HTTPS Vercel ni rutas de negocio.

## Evidencia integrada 2026-12-05
- G2-07 parcial: recogida de una de dos unidades y devolución verificadas por responsable en dos sesiones reales del preview; retirada posterior y registro de cuatro operaciones alternadas verificados en Atlas. No acredita concurrencia G2-03, reintentos G2-04/05/09, ni todos los destinos y modalidades.
- G2-01/14 parciales: autorización real y escritura desde navegador de ordenador y PWA iPhone, rechazo 401 sin sesión comprobado anteriormente. Pendientes revocación HTTP, reuso de código, origen inválido, mínimo privilegio final y demás controles.

- G2-10 parcial: cierre real secuencial y conservación de pendientes en una nueva compra, detalle e importes contrastados en Atlas; falta cierre HTTP concurrente y reintentos. Precio provisional común verificado por responsable, no aceptación de alerta ni concurrencia G2-12. Blob G2-15 bloqueado por permisos 403 al crear almacén privado.

- G2-15 parcial: subida ficticia guardada, recuperación de fallo de extracción al reenviar archivo idéntico, mismo registro y una única línea y aviso; suma validada. Falta prueba de reenvío tras VALIDADO, duplicado de factura con distinta huella, acceso anónimo al original y recuperación/consistencia Blob.

- G2-15 parcial: responsable confirma reenvío de PDF validado sin nuevo ticket; único registro en Atlas, vínculo explícito a compra cerrada y total no asignado hasta identificación. Pendiente acceso anónimo, recuperación de original y duplicado de factura con distinta huella.

- Evidencia adicional G2-15: alta de producto, equivalencia explícita y conciliación íntegra de una unidad de precio fijo en un único destino; referencia canónica heredada por pendiente de otro destino. No acredita todos los escenarios de conciliación ni G2-12 de cambio de precio.

- G2-12 parcial: segundo PDF de mismo producto detecta cambio 1,20→1,50; capturas acreditan precio y presupuesto anteriores hasta aceptar, actualización posterior de catálogo/habituales/lista y desaparición del aviso. Atlas confirma observaciones, aviso aceptado y compra histórica intacta. Pendiente concurrencia HTTP, provisional activo y otras modalidades.

- G2-07 evidencia adicional: recogida agrupada de 3 unidades, CASA 2 y ABUELA 1, confirmada por capturas y Atlas, importes 3,00 y 1,50. Pendiente devolución separada posterior y otras modalidades; no acredita concurrencia.

- G2-07: devolución ABUELA tras recogida conjunta verificada; conserva CASA 2 recogidas y una ABUELA pendiente. Caso de unidades positivo; otras modalidades y concurrencia pendientes.

- Evidencia adicional: notificación COMPRA_FINALIZADA recibida físicamente tras tercer intento, confirmada ENVIADO en Atlas; corrección de cabecera Topic/urgencia efectiva. No acredita otras categorías, exclusión, preferencias negativas, recordatorios programados ni reintentos autónomos.

- Evidencia adicional: CAMBIO_PRECIO y ALTA_PRODUCTO enviados al primer intento y visibles en pantalla bloqueada de iPhone. No prueba negativa de preferencias ni recordatorio programado; quedan pendientes.

- Evidencia adicional: exclusión de ALTA_PRODUCTO para PWA con categoría desactivada, sin eliminar el aviso interno, mientras CAMBIO_PRECIO del mismo ticket consta ENVIADO. Pendiente confirmar recepción física del nuevo aviso y navegación.

- Preferencias restauradas y avisos internos confirmados; navegación pendiente. Prueba manual de recordatorio limitada a Preview ficticio, no acredita automatización diaria.

- Evidencia adicional: TICKET_PENDIENTE manual de ensayo recibido al primer intento y navegación a SUBIR TICKET confirmada; las cuatro categorías cuentan con recepción física. No acredita cron diario ni navegación del resto de categorías.

- G2-01/14: seis GET reales sin sesión de aplicación a lista, histórico, avisos, tickets, push y tarea diaria devuelven 401; no acredita rechazo de POST, canje/revocación ni mínimo privilegio final.

- Banco `tests/g2-local-http.test.cjs` añadido, pendiente CI; API real y esquema real sobre réplica local desechable, no equivale a Preview/Atlas.

- Banco local CI 47533290276: 38/38 correctas; evidencia de G2-03/04/05/06/07/08/09/10/11/14 a nivel API real sobre réplica local, no entorno remoto ni solapamiento interno instrumentado. G2-15 recuperación autorizada implementada; unit tests y nuevo CI pendientes, no recuperación real confirmada.

- G2-15 parcial: 10 controles de recuperación e integridad con Blob simulado y 40 controles HTTP locales; nueva ruta original real en preview rechaza GET anónimo con 401. Pendientes recuperación física y denegación directa Blob.

- G2-15: responsable confirma descarga del PDF original en preview autorizado, ruta con verificación de huella previa. Falta denegación directa anónima Blob y escenarios de fallos entre servicios.
- G2-16: añadida restauración de las 13 colecciones de la réplica CI tras banco HTTP, pendiente ejecución. No cubre copia de originales Blob ni respaldo de producción.

- Primer CI restauración integral: 28 documentos sin fallos, verificación posterior no ejecutada por guard incorrecto. Segundo ensayo corrige guard y puebla las 13 colecciones, pendiente resultado.

- G2-16: CI 47534152273, 35 documentos restaurados en 13 colecciones con 47 comprobaciones correctas; falta copia de originales y estrategia real.
- G2-15: nuevo banco con MongoDB/PDF reales y Blob simulado para pérdida de respuesta, deduplicación y recuperación; pendiente ejecución.

- G2-15: CI 47534705155, 15/15 fallos y recuperación con Blob simulado, lector y transacciones reales. Pendiente acceso directo anónimo y respaldo real.
- G2-12: ensayo concurrente sobre manejador real con MongoDB local añadido, pendiente CI.

- G2-12: CI 47534855235, 10/10 controles de aceptación concurrente con MongoDB local real; provisional e histórico conservados. No entorno remoto.
- G2-15: ruta autenticada temporal de auditoría de privacidad en preview ficticio añadida; CI y resultado real pendientes.

- G2-15: auditoría simulada y guardias superados, ruta preview desplegada; falta informe autorizado con solicitudes directas anónimas al Blob.

- G2-15: captura de auditoría real autorizada, cuatro archivos íntegros por SHA-256, cuatro HTTP 403 directos anónimos, cero expuestos. Con recuperación y fallos simulados, evidencia positiva; respaldo conjunto pendiente G2-16.
- G2-01: matriz mínima revisada y banco autenticado local preparado; pendiente ejecución y aplicación Atlas.

- G2-01: 54/54 controles CI 47537382586 sobre réplica local autenticada y rol exacto. Pendiente aplicar y verificar en Atlas y Vercel, incluidos push, rechazo credencial remota y TLS.

- G2-01: rol mínimo asignado y verificado por Atlas API; auditoría remota no mutante preparada, pendiente CI y ejecución autorizada. No acredita todavía inserciones, cierre ni push tras cambio.

- G2-01: 39/39 sondas de auditoría bajo rol local; preview v0.8.11 desplegada. Pendiente informe remoto autenticado.

- G2-01: auditoría real v0.8.11 desde PWA: 39/39, identidad correcta y privilegios exactos confirmados por connectionStatus. Pendiente rechazo credencial remota inválida y flujos funcionales de escritura tras cambio de rol.

- G2-01/07/12: cuatro operaciones funcionales reales bajo rol mínimo confirmadas por capturas y Atlas; aceptación de precio, alta de producto, incremento y recogida parcial. Pendientes cierre, subida y push bajo rol mínimo y concurrencia remota.

- G2-01/10: cierre funcional bajo rol mínimo confirmado en Atlas, detalle histórico y pendientes conservados. Push aceptado por proveedor al primer intento, recepción física no confirmada; no acredita cierre concurrente.

- G2-01/10: recepción física de COMPRA_FINALIZADA confirmada por responsable después de desbloquear iPhone, modo Trabajo activo. Cierre y push con rol mínimo acreditados; no cierre concurrente ni causa exacta de demora. Subida bajo rol mínimo pendiente.

- G2-01/15: quinto PDF ficticio subido y validado bajo rol mínimo; suma exacta, identificación canónica y SHA-256 del archivo entregado coincidente con registro Atlas. Pendiente conciliación explícita y recuperación conjunta de archivos/datos.

- G2-01/15: vinculación y conciliación real de ticket 05 bajo rol mínimo confirmadas por capturas y Atlas; estimación histórica intacta, total real asignado CASA 0,95, sin asignar cero, lista siguiente conservada. No acredita otros tipos de conciliación ni concurrencia.

- G2-15/16: preparado banco CI de conciliación multibase y recuperación conjunta cifrada en réplica desechable, archivos privados simulados. Pendiente ejecución; recuperación real Atlas/Blob no acreditada.

- CI 47622457895: banco conjunto parcial 12 controles positivos; falso negativo por orden de enumeración de índices, se corrige comparación canónica y conserva orden de campos compuestos. Repetición pendiente.

- G2-15/16: CI 47622587757, 18/18 controles conjuntos positivos: dos conciliaciones complejas, BSON y PDF cifrados, verificación de huella, restauración de namespace aislado y revocación de sesiones. Blob simulado; no equivale a recuperación remota.

- G2-01/14: 47622880883 intento 2 17/17 desde runner GitHub sin cookies ni bypass: shell/manifest 200, diez GET privados 401, origen incorrecto 403, token inválido y tres POST anónimos 401. Excepción exclusivamente alias pruebas.micompra.casa. Pendiente canje real y revocación en nuevo origen, rechazo credencial DB inválida remota y concurrencia.

- G2-14: candidato caducidad absoluta y conflicto de revocación de sesión con mutación transaccional; banco CI ampliado, pendiente resultado. WAF bloqueado por permisos de conector, no configurado.

- CI 47624378728: las cinco comprobaciones HTTP nuevas pasaron en MongoDB real local (incluido conflicto de snapshot revocado); fallaron dos pruebas anteriores por fixtures que no reflejaban creado_en/guardWrite y número de dispositivos tras ampliar el banco. Se actualiza mock con filtro de fechas, operación findOneAndUpdate y estado de transacción; restauración exige dos revocados, dos activos y uno pendiente, además de casos específicos de revocación/caducidad, mantiene comparación integral. No se despliega versión candidata hasta CI completo correcto.

- 2026-12-06: CI 47624519765 correcto tras ajuste de fixtures (v0.8.12 seguridad de sesión). Se amplía candidato sin cambios de esquema: rechazo de cookies ausentes/malformadas y token de alta malformado antes de abrir conexión MongoDB; nuevo banco cuenta llamadas cero. UI: evitar repintar/borrar formulario de alta por polling, focus o reconexión; backoff exponencial de actualización con Retry-After 429, conservar identificador de operación si 429, recuperar lectura al volver conexión, cache shell v12. Se añade prueba DOM de alta y backoff. Pendiente CI completo y despliegue. No sustituye WAF distribuido ni prueba remota de concurrencia.

- CI 47624727780: banco MongoDB integrado completo correcto (incluye 51 HTTP con cero llamadas DB en entrada anónima/malformada). Validación DOM anterior falla porque JSDOM simula página oculta por defecto y el ensayo de reconexión espera refresco en primer plano. Se configura ese ensayo como visible, sin modificar lógica ni aserciones. Repetir CI completo; candidato todavía no desplegado.

- G2-01/14/17: CI 47624898095 correcto, 51 HTTP locales, nuevas pruebas de revocación/expiración/entrada sin DB, DOM backoff, resto de bancos correctos. Preview v0.8.12 READY y 401 de tres rutas vía conector. WAF pendiente, no acreditar prueba remota completa.

- G2-17: regla WAF configurada manualmente y banco HTTP independiente acotado preparado, pendiente ejecución.

- G2-17: ejecución 47630547798 confirma 429 real, acceso estático no afectado y recuperación de ventana; 17 sondas anónimas correctas. Concurrencia autenticada pendiente de ejecución desde PC con dos sesiones temporales y lista ficticia intacta al inicio.

- G2-03/04/05/06/07/09/10/11/14/15: 22/22 controles remotos desde PC, dos sesiones independientes, cinco operaciones confirmadas v5–9, histórico y lista nueva verificados en Atlas; reintento simula pérdida de respuesta, sin fallo de red inducido. Envío push aceptado en nuevo dominio, recepción iPhone sin distinguir icono; cinco sesiones antiguas/temporales revocadas. Pendiente verificar 401 remoto revocado con credencial conservada (no se almacenó). G2-17 inventario 5.97 MiB asignados.

- G2-17 / push: 2026-12-06: candidato de banco G2 de cola push sobre réplica MongoDB local aislada, proveedor simulado sin red ni credenciales externas; verifica 24 h, deduplicación diaria/manual, concurrencia de workers, backoff, máximo tres intentos, lease, cancelación por preferencias/revocación y ticket ya vinculado. Se tolera conflicto de índice único en encolado no transaccional del mismo evento/dispositivo solo si la fila existe; errores de transacciones y otras restricciones se propagan. No acredita ejecución CI, entrega física, exactamente una entrega ante pérdida de confirmación del proveedor, respaldo real ni cron. Pendiente resultado CI y recordatorio manual en nuevo icono; no despliegue ni ingesta.

- G2 / push: 2026-12-06: CI 47634852826 éxito ambos jobs; log confirma 17/17 cola push, 212 controles integrados (51 HTTP, 47 restauración, 15 almacenamiento, 10 precios, 18 conjunto, 17 push, 54 permisos). Revisión posterior detecta que namespace de cola 333... coincide con destino restaurado del banco conjunto; aunque pasó, no acredita aislamiento limpio. Se cambia exclusivamente banco push a 444... y se añade guardia de colecciones técnicas vacías y ninguna compra cerrada previa. Pendiente repetir CI; no cambia código de producción, no despliegue, cron, Atlas ni datos reales.

- G2 / push: 2026-12-06: repetición CI 47635659561 éxito ambos jobs; logs 17/17 push sobre namespace 444... limpio, 212/212 controles integrados. Atlas de solo lectura confirma Cluster0 FREE IDLE, compra abierta conocida v1 intacta, cinco originales guardados, dos dispositivos nuevo origen ACTIVOS, iPhone con cinco preferencias true y PC false; no existe recordatorio de prueba del nuevo dispositivo hoy. No envío físico acreditado, no respaldo remoto conjunto ni cron. Candidato apto para preview, pendiente confirmar despliegue y recordatorio manual en iPhone. No ingesta ni producción.

- G2 / push: 2026-12-06: tras CI 47635659561 correcto, pruebas-vercel avanzó sin force al commit validado 42c62e92d4f696785acdbf27c5011f4375634009. Vercel dpl_9LVWyHbVKGtzUiA3q7xu1mFr2vuU READY, target preview, alias pruebas.micompra.casa confirmado con excepción de protección acotada existente. Se conserva versión visible v0.8.12 (cambio de backend y banco, sin cambio de UI/SW). No se repitió sonda HTTPS independiente ni prueba autenticada después del despliegue. Próximo recordatorio manual en iPhone de nuevo dominio, confirmar navegación a SUBIR TICKET y entrega única; respaldo conjunto remoto y restantes G2 pendientes. Sin promoción, cambios de permisos, datos reales ni cron.

- G2 / push: 2026-12-06: responsable confirma mensaje «Recordatorio aceptado por el servicio de envío» y recepción física en iPhone. Lectura Atlas confirma una única entrega reminder_test_2026-12-06 al dispositivo PWA del nuevo dominio, tipo TICKET_PENDIENTE, ENVIADO intento 1, 10:00:16.299 UTC, y dos dispositivos nuevos ACTIVOS; compra abierta conocida v1 intacta. Prueba física inequívoca de recepción en nuevo origen superada. No acredita navegación al pulsar la notificación (pendiente confirmación), ausencia absoluta de duplicados físicos, ni cron diario. No repetir envío. Próximo comprobar navegación y preparar respaldo conjunto remoto; resto de G2 vigente. Sin escrituras directas, cambios de permisos, datos reales ni producción.

- G2 / push: 2026-12-06: responsable confirma que al pulsar el recordatorio físico recibido en el nuevo iPhone abre directamente SUBIR TICKET. Navegación y recepción extremo a extremo superadas para recordatorio manual en preview. No repetir envío. No acredita cron diario ni otros tipos de navegación. Siguiente G2-16: preparar copia nativa BSON más originales PDF privados y restauración aislada, sin tocar lista activa ni publicar secretos. Fase 2 sigue abierta.

- G2-16: 2026-12-06: inventario Atlas de solo lectura: 13 colecciones, 116 documentos, cinco tickets GUARDADO con SHA-256 distintos y rutas coherentes; cero subidas incompletas, ingesta false. Se prepara manifiesto de huellas BSON/índices/validadores y empaquetado local del archivo mongodump gzip y PDF originales en AES-256-GCM con scrypt; comparación antes/después, rechazo de PDF faltante/duplicado/alterado, clave incorrecta y fichero alterado. Herramientas no usan credenciales en argumentos ni publican datos, salida local privada; CI de utilidad y manifiesto pendiente. El conector no permite mongodump nativo ni recuperación de bytes Blob privados; se requiere PC y descargas autorizadas. No se ha generado respaldo remoto ni restaurado; pendiente CI y ejecución local, luego restauración aislada, remapeo de originales y revocación de sesiones/cola. Sin cambio app, Atlas, Blob, producción o costes.

- G2-16: 2026-12-06: CI 47637530492 éxito ambos jobs; log confirma 9/9 controles de paquete cifrado, manifiesto sobre fixture de 13 colecciones/47 documentos/2 PDF y 212/212 controles integrados. Responsable confirma haber descargado cinco PDF de preview al PC; no se han inspeccionado localmente ni cotejado aún sus huellas. Próximo ejecutar desde PC exportación BSON y dos manifiestos de estabilidad con usuario administrativo existente y contraseña introducida interactivamente; empaquetar y verificar copia cifrada en carpeta privada, sin subir archivos a GitHub/chat. No hay respaldo remoto generado ni restauración acreditada, no cambio de datos ni fase.

- G2-16: 2026-12-06: responsable confirma Database Tools 100.20.1 en PATH temporal, exportación local atlas.gz 13771 bytes y manifiestos 5262 bytes cada uno. Primer seal aborta por validación genérica, no archivo .cpb. Diagnóstico local confirma SHA-256 de manifiestos idénticos, cinco PDF esperados/encontrados/coincidentes/distintos. Causa exacta aún desconocida. Se añade preflight sin contraseña ni escrituras y etiquetas fijas de etapa para identificar fallo sin imprimir secretos, contenido ni rutas; conserva cifrado, comprobación y escritura exclusiva. No repetir exportación salvo cambio/inconsistencia detectada. Pendiente CI, preflight y seal local. No restauración ni cambios de Atlas.

- G2-16: 2026-12-06: preflight local positivo 13 colecciones, 116 documentos, 5 PDF con manifiestos y SHA-256 coincidentes. Segundo seal aborta en longitud mínima de contraseña; no se ha establecido si clave corta o entrada TTY Windows truncada. Se añade alternativa seal-stdin/verify-stdin/extract-stdin para Read-Host -AsSecureString y canal privado stdin, base64 solo transporte ASCII, sin secretos en argumentos, entorno, ficheros ni logs. Mantiene mínimo 16 bytes, confirmación y AES-GCM; pruebas de decodificación incluidas. Pendiente CI y prueba real Windows. No repetir exportación, no respaldo cifrado ni restauración acreditados.

- G2-16: 2026-12-06: CI 47673123299 completada con éxito. Responsable aporta salida positiva seal-stdin en Windows: 13 colecciones, 116 documentos, 5 PDF, SHA-256 y autenticación AES-GCM correctos, archivo cifrado escrito y releído correctamente. Copia conjunta local acreditada por salida de terminal; no se ha recibido archivo ni contraseña. Pendiente extracción independiente de la copia cifrada, restauración a namespace ficticio nuevo, comparación de los 13 conjuntos de documentos, índices y validadores con manifiesto original, y recuperación de PDF privados aislada sin sesiones/cola activas. Conservar originales hasta verificar restauración. Sin modificación de Atlas ni cambio de fase.

- G2-16: 2026-12-07: responsable confirma extract-stdin positivo desde archivo cifrado: 13 colecciones, 116 documentos, 5 PDF, SHA-256 y AES-GCM correctos; extracción independiente local realizada. Lectura Atlas confirma ocho bases ficticias existentes. Se prepara db/18-verificar-respaldo-restaurado.mongodb.js para exigir destino inexistente, comprobar conteos y huellas BSON/índices/validadores contra manifiesto autenticado, referencias a originales, y después revocar sesiones/cancelar cola únicamente en destino. Restauración mediante mongorestore --nsInclude/--nsFrom/--nsTo --stopOnError sin --drop; destino aleatorio nuevo y sin runtime. Pendiente ejecución local y verificación; no se ha restaurado ni modificado Atlas, ni remapeado Blob. No conectar copia restaurada.

- G2-16: 2026-12-07: salida PowerShell acredita 116 documentos restaurados, cero fallos, 58/58 controles del verificador, siete sesiones revocadas y una entrega cancelada. Lectura Atlas independiente confirma 13 colecciones destino, cinco tickets en ambos, cero sesiones/credenciales/cola activas en destino, dos dispositivos activos en origen, misma compra abierta v1. PDF restaurados localmente pero referencias aún al origen. Se prepara scripts/g2-restore-private-pdfs.cjs (SDK fijado 2.9.0, entrada token privada, solo namespace destino, sin sobrescritura, readback exacto y HTTP anónimo 401/403) y db/19-remapear-pdf-restaurados.mongodb.js (guardias cuarentena y transacción destino). CI de utilidad simulada pendiente; recuperación real y remapeo aún no ejecutados. No conectar copia restaurada, no tocar origen, no producción.

- G2-16: 2026-12-07: CI 47779664983 ambos jobs SUCCESS, utilidad privada con Blob simulado 6 controles positivos. Captura responsable confirma almacén existente privado compra-padres-tickets-pruebas, CDG1, almacenamiento 176 kB, medio 164 kB, 5 operaciones simples, 7 avanzadas, transferencia 599 kB; espacio de equipo muestra Pro, no acredita facturación total ni coste marginal cero. Próximo PC: SDK fijado 2.9.0 en carpeta local separada, token del almacén solo por entrada privada stdin, recuperar cinco PDF desde extracción autenticada al namespace de restauración y comprobar readback y rechazo anónimo; remapeo posterior. No se han leído secretos ni modificado almacén o Atlas.

- G2-16: 2026-12-07: responsable confirma instalación local SDK Blob 2.9.0 mediante npm.cmd (npm.ps1 bloqueado por política de Windows, no se cambió la política), 31 paquetes y 6/6 controles simulados de recuperación privada. Token existente localizado por responsable sin compartir valor. Próximo ejecutar recuperación efectiva de cinco PDF desde directorio extraído hacia namespace restaurado, usando entrada privada stdin; no sobrescribir origen. Aún no se ha subido ni remapeado ningún PDF.

- G2-16: 2026-12-07: responsable aporta salida positiva de recuperación efectiva desde los PDF extraídos de la copia cifrada: 5/5 objetos privados en namespace destino, lectura exacta SHA-256 y HTTP 403 anónimo para los cinco, informe local generado. No se ha compartido token ni PDF. Referencias en Atlas aún pendientes de remapeo; ejecutar db/19-remapear-pdf-restaurados.mongodb.js únicamente sobre destino en cuarentena, con informe local y manifiesto autenticado. No activar destino ni alterar origen. G2-16 todavía pendiente de verificación final.

- G2-16: 2026-12-07: responsable aporta salida PRIVATE PDF REFERENCES VERIFIED: 5 y RECUPERACION CONJUNTA COMPLETADA. Lectura independiente Atlas confirma cinco tickets GUARDADO en origen y destino, coincidencia de los cinco IDs y huellas SHA-256, cinco rutas originales en namespace origen y cinco rutas restauradas en namespace destino, 13 colecciones destino, cero dispositivos no revocados/secretos de sesión/entregas accionables destino, dos dispositivos activos origen, misma compra abierta v1 en ambos e ingesta desactivada. G2-16 criterio de recuperación de muestra SUPERADO: copia local AES-GCM autenticada, extracción, 116 documentos exactos, índices/validadores, cinco PDF privados verificados con 403 anónimo, remapeo y cuarentena. No equivale a política de retención/automatización aprobada, recuperación de datos reales o activación de copia. Mantener .cpb y contraseña separada, limpiar únicamente temporales locales tras verificar copia; decidir conservación de entorno restaurado y política de respaldo antes de producción. No borrar recursos remotos ni tocar origen. G2 global pendiente.

- G2-01/12: 2026-12-07: inicio cierre de controles remotos restantes. Atlas lectura confirma catálogo de tres referencias ficticias (sin BOTE/FRUTA), avisos anteriores resueltos, dos pendientes y cinco tickets. Se prepara script local operador para rechazo de una credencial runtime aleatoria inválida (solo código de autenticación), conexión TLS administrativa positiva, alta/revocación de dos sesiones temporales, operaciones reales HTTPS de dos PDF completamente sintéticos, conciliación por unidad/kg y piezas, carrera de precio e incremento, idempotencia, histórico y conservación de pendientes. Genera dos compras ficticias y dos PDF en preview; puede generar avisos push de prueba a dispositivos activos. No se ha ejecutado ni creado sesiones, no toca base restaurada, no ingesta real ni producción. CI y ejecución responsable pendientes.

- G2-01/12: 2026-12-07: guardia adicional exige exactamente dos dispositivos activos en origen para impedir ensayar sobre restauración en cuarentena; conserva etiqueta del fallo original tras revocar sesiones. No se han ejecutado ensayos ni cambiado datos.

- G2-01/12/17: 2026-12-07: salida del operador 28/28 pruebas remotas correctas en preview v0.8.12 (credencial runtime inválida rechazada, TLS positivo, conciliación 6,10 = CASA 3,40 + ABUELA 2,70; 7,00 con 2,50 ABUELA y 4,50 sin asignar tras confirmar piezas; aceptación de precio concurrente 1,50 y provisional 1,30 conserva 5 unidades, reintento y obsolescencia, históricos intactos, dos sesiones temporales revocadas y rechazadas). CI 47782730069 SUCCESS. Atlas independiente: siete PDF sintéticos guardados/validados, cuatro vinculados, cinco productos, cero avisos pendientes, una compra ABIERTA v3 con arroz CASA y leche ABUELA pendientes 1 UD cada uno, carro vacío, dos dispositivos ACTIVOS, cinco altas antiguas PENDIENTE caducadas, ingesta false. G2-01 y G2-12 con criterio remoto acreditado, conciliación avanzada remota acreditada; no confundir petición HTTP simultánea con instrumentación de solapamiento interno. No repetir script. G2 global pendiente.

2026-12-07: Atlas Cluster0 FREE IDLE en EU_WEST_3. Vercel metadata no descifrada confirma variables exclusivamente Preview (MongoDB URI sensible general Preview y resto de pruebas en pruebas-vercel), sin CRON_SECRET ni variables Production visibles. Documentación oficial Vercel: cron nativo solo Production; no activar en preview ni promover despliegue. Para probar ruta diaria protegida, crear CRON_SECRET sensible solo Preview/pruebas-vercel, redeploy exclusivo preview, una llamada sin/incorrecta y dos autorizadas el mismo día, comprobar una entrega por dispositivo elegible y sin duplicados. Hay compras ficticias cerradas sin ticket >24h. Aún no ejecutado. Facturación equipo completo (no atribuible íntegramente a este proyecto), consulta solicitada 1–7 dic UTC, periodo devuelto 30 nov 08:00–6 dic 08:00 UTC: 3,899530 USD billed, 3,892473 USD Pro y 0,007057 USD otros servicios, coste efectivo 5,089405 USD. No garantiza coste marginal cero ni factura final; requisito coste adicional cero y excepción D-089 únicamente WAF. Solicitar decisión expresa sobre costes antes de generar más consumo voluntario/desplegar. No cambios de facturación, permisos, variables ni producción.

- G2 / push: 2026-12-07: operador ejecuta GET diario en preview: sin secreto 401, secreto inválido 401, secreto correcto sent=1, repetición mismo día sent=0; confirma recepción física. Lectura Atlas independiente: exactamente una fila reminder_2026-12-07, TICKET_PENDIENTE ENVIADO intento 1, destinatario activo con preferencias habilitadas; dos dispositivos activos, compra abierta v3 intacta e ingesta desactivada. Ruta diaria remota y deduplicación de repetición acreditadas; no acredita disparo autónomo por cron, ni entrega exactamente una vez ante pérdida de confirmación. Programación Vercel pendiente de autorización de producción. Último commit documental sin despliegue. No repetir envío. Próximo cerrar política respaldo y matriz de aceptación G2, resolver pendientes de seguridad/costes antes de ingesta real.
