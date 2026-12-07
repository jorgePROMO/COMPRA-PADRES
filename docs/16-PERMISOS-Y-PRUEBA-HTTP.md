# 16 — Propuesta de permisos mínimos y prueba HTTP G2

## Decisión de red
D-081: excepción de IPv4 global autorizada expresamente, condicionada a medidas de seguridad y G2, sin servicios de pago. No significa red privada ni puesta en producción aprobada. No conectar con integración automática de privilegios amplios.

## Candidato de permisos por colección
Acciones F = find, I = insert, U = update, R = remove. Ninguna DDL ni bypass de validación. Separar el aprovisionamiento/revocación de dispositivos por responsable, y las tareas de administración/migración. Esta matriz se contrasta con las rutas reales antes de fijar roles de producción; no crear cuentas de producción antes de G2.

| Colección | API familiar / operaciones | Justificación y límites |
|---|---|---|
| productos | F I U | Alta/aceptación autorizada; no borrar referencias históricas |
| equivalencias | F I U | Altas y resolución; no borrar evidencia |
| historico_precios | F I | Observaciones nuevas inmutables; corrección excepcional por mantenimiento auditado |
| lista_activa | F I U R | Alta, edición, cierre y traslado; eliminación limitada a líneas de la compra correcta |
| compras | F I U | Cierre y conciliación; sin borrado |
| detalle_compras | F I U | Snapshot al cerrar, conciliación posterior de campos autorizados; no editar snapshot estimado |
| tickets | F I U | Recepción, validación, vinculación y estados; sin borrado rutinario |
| detalle_tickets | F I U | Extracción y revisión antes de validación; evidencia validada no modificable por API ordinaria |
| avisos | F I U | Crear y resolver, no borrar |
| configuracion | F | Parámetros de aplicación; escritura solo administración |
| operaciones_idempotentes | F I | Registro inmutable en transacción; sin TTL ni borrado rutinario |
| dispositivos | F U | Canje atómico y preferencias propias; altas y revocación por procedimiento de responsable separado |
| entregas_push | F I U | Cola y cambios de estado; no borrar rutinariamente |

La API familiar necesita reglas de campo, estado y propiedad: MongoDB no hace cumplir esta política de negocio con permisos CRUD. Separar credencial del trabajador push si se implementa proceso independiente; acceso solo a datos necesarios. Prohibir consultas, filtros u operadores MongoDB arbitrarios del cliente. El rol de prueba actual permite más acciones que la matriz; no usarlo como rol final. El canje y revocación deben compartir control transaccional o CAS según flujo; evitar efectos externos antes de confirmar. Revocación impide futuras peticiones, no garantiza cancelar las ya en curso.

## G2: primer ensayo de ruta HTTP
Banco local aislado en loopback con driver oficial fijado en 6.22.0 (corrección CVE-2026-119179; comprobar dependencias y auditoría antes de producción), MongoClient con TLS y certificado/hostname verificados, nombre ficticio obligatorio. Canje POST con origen exacto y tamaño acotado, token de 32 bytes aleatorios, hash SHA-256, expiración y consumo atómico, cookie HttpOnly/Secure/SameSite=Strict, lectura protegida y sin caché, denegación de token repetido o vencido y sesión revocada. Alta y revocación simuladas por el banco directamente en base ficticia, no son rutas familiares. Secretos de conexión en entorno temporal del proceso; no en argumentos ni repositorio. Rechazo de contraseña aleatoria incorrecta; no se deshabilita TLS para probarlo.

El servidor escucha solo 127.0.0.1, usa HTTP para el banco y cliente de prueba que presenta manualmente cookie Secure; NO es servicio público, ni acredita comportamiento de navegador/HTTPS Vercel. No incluye aún sesión de producción, límites distribuidos, expiración de sesión, rotación, API lista/avisos/cierre, Blob, envío push ni protección de carrera de revocación/escritura. No almacenar tokens crudos ni datos privados en resultados. Probar con dos dispositivos ficticios y limpieza de sondas. Antes de G2 final: rol por colección efectivo, HTTPS, origen/CSRF, rate limit duradero, fallos de red, cuotas, restauración de 13 colecciones, archivos privados, sesiones revocables y rutas de negocio reales. Referencias: https://github.com/mongodb/node-mongodb-native/releases ; https://www.mongodb.com/docs/drivers/node/current/security/tls/

## Matriz contrastada y ensayo autenticado local (2026-12-05)
La matriz de esta sección se materializa en `db/16-matriz-rol-minimo.json`; contraste con llamadas de código real, incluida inserción implícita de upserts. Solo lista_activa requiere remove; configuracion solo find; historico_precios y operaciones_idempotentes find/insert. CI crea rol con recursos exactos y reinicia réplica aislada con autenticación. No se alteró el rol del servidor Atlas; el conector no permite crear o editar roles personalizados. La validación local no sustituye la comprobación remota.

Resultado: CI 47537382586, 54/54 correctos. Crear un rol de ensayo nuevo, no editar el CRUD compartido; asignarlo solo a la cuenta de Vercel de ensayo y comprobar rutas reales. No asignar otros roles ni modificar producción. Mantener posibilidad de revertir al rol de ensayo previo si falla.

Asignación verificada el 2026-12-05 mediante Atlas API y capturas del responsable. Usuario de Vercel con único rol mínimo y ámbito Cluster0. Auditoría temporal de permisos efectivos preparada, no altera documentos; no sustituye pruebas funcionales.

Auditoría real desde PWA confirmada: 39/39 sondas, identidad correcta, privilegios exactos sí. No se requiere modificar roles; probar escrituras de negocio y conservar rol anterior sin asignar a Vercel como contingencia durante G2.

Prueba de escrituras remotas positiva bajo rol mínimo: cuatro operaciones de negocio persistidas, catálogo y precios correctos, cantidades y destinos conservados. Cierre, subida y push aún pendientes tras cambio de rol.

Cierre real desde PC con rol mínimo y creación de nueva compra confirmados. Inserción y actualización de cola push correctas (ENVIADO primer intento), recepción física no confirmada. Subida bajo rol mínimo aún pendiente.

Recepción física de la notificación de cierre confirmada con nuevo rol, tras desbloquear iPhone. Siguiente control: subida y conciliación de ticket ficticio correspondiente a compra de 0,95.

Subida y lectura real del ticket ficticio 05 confirmadas con rol mínimo, incluyendo identificación y huella. Pendiente vinculación/conciliación.

Flujo de vinculación y conciliación de unidad fija del ticket 05 verificado en entorno remoto con rol mínimo. Quedan concurrencia remota y resto de G2.

Dominio de ensayo propio: protección Vercel exceptuada solo para pruebas.micompra.casa, comprobación real 17/17 independiente sin credenciales, origen autorizado exacto, rutas de datos privadas. Dos altas temporales pendientes separadas para PC/PWA; no publicar códigos. No se acredita limitación duradera de tráfico ni sesión revocada remota nuevo origen.

2026-12-06: candidato v0.8.12 aplica caducidad absoluta de sesión en servidor a 365 días desde alta, usa creado_en existente (sin migración ni ampliación de rol), exige nuevo alta para rotar credencial, excluye expirados de push y serializa mutación/conciliación de ticket con documento de dispositivo mediante guardWrite transaccional. Revocación ya confirmada provoca conflicto/reintento de snapshot anterior; no cancela respuestas/envíos externos iniciados ni operaciones confirmadas antes. Nuevo banco HTTP incluye expiración real, rechazo push/ticket y carrera determinista de revocación. Pendiente CI antes de publicar preview. WAF Hobby incluye una regla de rate limit y 1M solicitudes según documentación oficial https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting ; consulta de configuración activa retorna 404 con denegación de acceso, no modificar a ciegas. CLI no disponible en entorno autenticado; no se ha configurado rate limit aún. PC/PWA nuevo origen: última lectura iPhone activo todas preferencias true, PC pendiente. No tocar datos reales ni producción.

2026-12-06: CI 47624898095 éxito de ambos jobs, incluido DOM de alta y backoff. Se avanza únicamente pruebas-vercel a 3e5b76499e4ca3440254c52611de2be27023fad4; despliegue dpl_ESmCrBMnRwvWjRQL7eAowvf4k4Xm READY. Alias pruebas.micompra.casa apunta al nuevo despliegue y conserva una excepción acotada; SW v12 HTTP 200 no-cache y state/ticket/push 401 no-store vía conector. No prueba autenticada nueva ni prueba independiente nueva todavía. No tocar rol, credenciales, datos reales o raíz. WAF lectura denegada; intervención UI necesaria. Propuesta 120/60s/IP para API del host de pruebas, no activar hasta revisar plan/reglas, verificar 429 con prueba limitada. iPhone nuevo activo; PC pendiente a última lectura.

CI 47630547798 success: 17/17 HTTP anónimos en v0.8.12 y sonda WAF 105 HTTP401 / 5 HTTP429, shell 200 durante bloqueo, API devuelve 401 al resetear ventana. Confirmado Atlas: ambos dispositivos nuevo dominio activos, PWA preferencias todas true; lista inicial v4 2,75. Se han insertado solo dos dispositivos ficticios pendientes de alta, expiración 10:29:09 UTC, sin push. Preparado script privado de prueba agrupada Node desde PC (no publicar tokens ni script con tokens), sintaxis validada; no ejecución remota todavía por falta de DNS de contenedor y ausencia de HTTP autenticado POST disponible. El ensayo cambia solo lista ficticia con pan y genera un único histórico de 0,90, restituye pendientes; tras ejecución verificar ledger, notificación y revocar dispositivos temporales. No alterar otros datos ni producción.

2026-12-06: responsable ejecuta script privado remoto y devuelve 22/22 controles correctos (dos sesiones, cinco PDF privados con huellas verificadas, rol 39/39 exacto, +2/+3, idempotencia, conflicto obsoleto, recogida, cierre simultáneo, histórico y nueva lista intacta). Atlas confirma cinco operaciones v5–9, una compra cerrada 0,90 CASA y una abierta 7c7a83c7-447e-444a-b0ae-b9b95c53df39 v1 con arroz y leche 2,75, carro vacío. Ambos PWA antiguo y nuevo ENVIADO intento 1; responsable confirma recepción física en iPhone, no distingue icono. Se revocan exactamente cinco sesiones (dos temporales de ensayo y tres del dominio anterior), se preservan PC/iPhone nuevos ACTIVOS. Atlas Free IDLE, 13 colecciones, 115 docs, base activa 1.80 MiB asignados, ocho bases ficticias 5.97 MiB asignados; no extrapolar cuotas a partir de tamaño de disco. Intento de commit del banco adicional de cola devuelve 422 base_tree inválido; no se acredita implementación. Pendiente reforzar y verificar cola en CI. No cron de producción, no despliegue nuevo, no datos reales.

## Resultado remoto 28/28 y auditoría (2026-12-07)
2026-12-07: salida del operador 28/28 pruebas remotas correctas en preview v0.8.12 (credencial runtime inválida rechazada, TLS positivo, conciliación 6,10 = CASA 3,40 + ABUELA 2,70; 7,00 con 2,50 ABUELA y 4,50 sin asignar tras confirmar piezas; aceptación de precio concurrente 1,50 y provisional 1,30 conserva 5 unidades, reintento y obsolescencia, históricos intactos, dos sesiones temporales revocadas y rechazadas). CI 47782730069 SUCCESS. Atlas independiente: siete PDF sintéticos guardados/validados, cuatro vinculados, cinco productos, cero avisos pendientes, una compra ABIERTA v3 con arroz CASA y leche ABUELA pendientes 1 UD cada uno, carro vacío, dos dispositivos ACTIVOS, cinco altas antiguas PENDIENTE caducadas, ingesta false. G2-01 y G2-12 con criterio remoto acreditado, conciliación avanzada remota acreditada; no confundir petición HTTP simultánea con instrumentación de solapamiento interno. No repetir script. G2 global pendiente.

2026-12-07: Atlas Cluster0 FREE IDLE en EU_WEST_3. Vercel metadata no descifrada confirma variables exclusivamente Preview (MongoDB URI sensible general Preview y resto de pruebas en pruebas-vercel), sin CRON_SECRET ni variables Production visibles. Documentación oficial Vercel: cron nativo solo Production; no activar en preview ni promover despliegue. Para probar ruta diaria protegida, crear CRON_SECRET sensible solo Preview/pruebas-vercel, redeploy exclusivo preview, una llamada sin/incorrecta y dos autorizadas el mismo día, comprobar una entrega por dispositivo elegible y sin duplicados. Hay compras ficticias cerradas sin ticket >24h. Aún no ejecutado. Facturación equipo completo (no atribuible íntegramente a este proyecto), consulta solicitada 1–7 dic UTC, periodo devuelto 30 nov 08:00–6 dic 08:00 UTC: 3,899530 USD billed, 3,892473 USD Pro y 0,007057 USD otros servicios, coste efectivo 5,089405 USD. No garantiza coste marginal cero ni factura final; requisito coste adicional cero y excepción D-089 únicamente WAF. Solicitar decisión expresa sobre costes antes de generar más consumo voluntario/desplegar. No cambios de facturación, permisos, variables ni producción.
