# 20 — Preparación del runtime definitivo (propuesta técnica)
Fecha: 2026-12-07. Fase 2. No autoriza producción, nuevos servicios, cambios de red, credenciales ni ingesta.
 
## Punto de partida verificado
- D-092 y D-093 ejecutadas; G2 superada con datos ficticios. Base real importada y aislada; ingesta_habilitada false.
- lib/db.cjs admite solo namespace G2 y TLS. No existe aún ruta operativa real.
- lib/tickets.cjs construye rutas g2, usa bandera de subida de pruebas y comprueba sufijo privado; importador real usa prefijo real y exige hostname exacto del almacén.
- lib/push.cjs habilita con bandera de pruebas; cronAuthorized comprueba secreto, pero la ruta diaria no tiene guardia explícita por contexto. No hay cron en vercel.json.
- lib/auth.cjs exige origen exacto en POST y cookie segura; role-audit y auditOriginals restringidos a preview.
- Se conserva el bloqueo de despliegue automático de main.
 
## Trabajo propuesto, en orden
1. COMPLETADO: respaldo poscatálogo cotejado con Drive y verificación criptográfica local confirmada. Restauración aislada verificada el 2026-12-09; conservar paquetes cifrados; limpieza de los 13 temporales poscatálogo autorizados completada. No repetir exportación.
2. Centralizar política de contexto en función comprobable sin conectar servicios. Default cerrado. Separar local/preview ficticio de producción; exigir combinación exacta de entorno, namespace, origen y activación expresa. Denegar configuraciones incompletas, mixtas, recuperación y bases ajenas antes de conectar. No cambiar variables reales en esta etapa.
3. Diseñar usuario mínimo definitivo por colección a partir de db/16-matriz-rol-minimo.json; no usar atlasAdmin, no permitir otros namespaces. Revisar alta inicial y gestión fuera del runtime. Separar activación de servicio e ingesta.
4. Unificar generación y comprobación de ruta de PDF por contexto, conservar rutas existentes reales, verificar configuración de almacén de referencia y credencial específica, HTTPS, hostname exacto y ruta sin componentes extra, huella y tamaño. Mantener lectura autorizada, sin aceptar rutas/URLs del cliente; no sobrescribir objetos reales. Prever reanudación de subida y duplicados con lecturas acotadas y verificación. Mantener prueba anónima exclusivamente en fixtures/diagnósticos autorizados.
5. Separar claves, preferencias, cola y envío push por contexto. Sin notificaciones reales en pruebas; denegar cron en contexto ficticio y en real no activado, preservar pruebas explícitas de recordatorio exclusivamente en preview. No programar cron ni crear dispositivos reales.
6. Pruebas locales/CI y fixtures aislados; revisar no regresión de compras, catálogo, histórico, originales, avisos y push. No repetir preview ni desplegar sin necesidad. Revisar configuración y permisos antes de solicitar autorización explícita de puesta en producción.
 
## Matriz mínima de regresión propuesta
| Caso | Resultado exigido |
|---|---|
| Contexto ausente, desconocido o bandera real ausente | Denegación previa a acceso externo |
| Preview con namespace real o recuperación | Denegado, sin conexión |
| Producción con namespace ficticio, origen incorrecto o flags de prueba | Denegado |
| Configuración real válida pero no activada | Denegado |
| Configuración ficticia válida | Comportamiento previo conservado |
| Token/almacén/ruta de PDF cruzados entre contextos | Denegado antes de devolver bytes o escribir en almacén incorrecto |
| PDF alterado, URL incorrecta, lectura anónima | Rechazo o prueba negativa según contexto |
| Reintento de PDF idéntico o factura duplicada | Sin sobrescritura ajena ni duplicación |
| Sin cookie válida, origen erróneo o sesión revocada | Sin acceso privado ni escrituras |
| Rutas de auditoría G2 en producción | Denegadas |
| Push desactivado o contexto cruzado | Sin envío |
| Cron sin autorización o contexto inadecuado | Sin trabajo ni envío |
| Rol restringido: acceso ajeno, DDL, cambio de configuración | Denegados |
| Ingesta desactivada | Sin subida de tickets nuevos |
| Compras, catálogo, precios e históricos | Pruebas previas conservadas; no alteración de datos reales |
 
## Criterio de cierre
Código, pruebas y evidencia de CI verificadas; respaldo poscatálogo confirmado (cotejo, integridad y restauración aislada verificados); configuración definitiva preparada de forma segura sin secretos en GitHub. Separar verificación de fixtures de prueba del entorno real. Activación, alta familiar, cron y pruebas reales que requieran escrituras quedan sujetas a autorización expresa. Esta propuesta no sustituye decisiones aprobadas.

## Primera guarda del runtime definitivo (2026-12-07)
Se introduce lib/runtime-context.cjs: política pura de contexto, origen exacto, namespace y credencial de ejecución diferenciados, URI Atlas SRV con opciones acotadas y bloqueo de configuraciones mezcladas. lib/db.cjs aplica la política antes del cliente MongoDB y conserva un bloqueo explícito de código para cualquier contexto real, incluso con bandera candidata. Push queda restringido al namespace y entorno preview; se conserva comprobación diaria manual G2 mediante secreto y contexto válido, sin cron programado. Se añaden pruebas unitarias negativas/positivas de contexto y se integran en npm test/build. Identidad de usuario real y variables CP_REAL_* son propuestas técnicas, todavía no configuradas. No se toca Atlas, Vercel, Blob, Drive ni datos reales. Sintaxis JS comprobada, ejecución Node/CI pendiente (el entorno auxiliar no ofrece URL de Node). Próxima tarea: rutas y almacenamiento de PDF, permisos mínimos y pruebas de no regresión. No activar producción.

## Almacenamiento separado de tickets (2026-12-07)
CI del bloque anterior 47866185397 SUCCESS en ambos jobs (unitarios, parser, réplica y regresiones). Se añade lib/ticket-storage.cjs: rutas exactas g2/ y real/, credenciales distintas, validación de almacén real contra CONFIGURACION y estado IMPORTADA, verificación HTTPS/host/path y bytes SHA-256, lectura acotada sin caché; el modo real reutiliza objetos verificados sin sobrescribirlos, un único PUT y reintentos de lectura limitados. Se integra en lectura y subida de tickets; la escritura real requiere bandera separada e ingesta_habilitada true, relectura en la transacción, mientras la prueba conserva su contrato de almacenamiento. Pruebas sintéticas incluidas, CI nuevo pendiente. No cambia Blob, base real, permisos ni Vercel; lib/db.cjs mantiene producción cerrada incluso con configuración candidata. Variables nuevas CP_REAL_BLOB_STORE_ID, CP_REAL_BLOB_TOKEN y CP_REAL_TICKET_UPLOADS aún no configuradas. No activar ni desplegar. Siguiente: permisos y notificaciones definitivas, revisión del bloqueo de servicio y pruebas.

## Validación de aislamiento y almacenamiento; bloqueo de escritura del siguiente bloque (2026-12-07)
Se verifica CI 47866185397 (commit 3b15daf, aislamiento) y CI 47866721803 (commit d846add, almacenamiento), ambos con los dos jobs SUCCESS. Las guardas de contexto y el almacenamiento separado de PDF están implementados en main y probados con datos ficticios; no se ha desplegado ni conectado el runtime a la base definitiva. El intento de guardar el siguiente bloque de contexto push y prueba integrada de rol definitivo fue bloqueado por los controles del conector; la causa concreta no se conoce. Se verifica main aún en d846add antes de esta actualización documental. No se acredita código nuevo de push definitivo, rol real ni ejecución de sus pruebas. No repetir ni eludir la operación bloqueada. Pendiente completar estos bloques por un canal de trabajo autorizado y verificar CI; preservar bloqueo explícito de producción, excepción de catálogo, restauración poscatálogo y los requisitos de autorización. No se han cambiado recursos externos ni datos reales.

## Revisión de alerta de Secret Scanning (2026-12-07)
El responsable aporta aviso GitHub sobre tests/ticket-storage.test.cjs línea 7, commit d846add. Lectura directa de ese commit confirma que la URI señalada es una fixture sintética de pruebas, no una credencial entregada por el responsable. Contraste de solo lectura con Atlas: el hostname ficticio no coincide con el cluster y el usuario candidato no existe. No hay evidencia de exposición de credenciales reales en esa alerta concreta; no procede rotación por este hallazgo aislado. Recomendado cierre manual individual como Used in tests con justificación, mantener Secret Scanning activo y revisar cualquier alerta adicional por separado. El conector no ofrece acciones de gestión de estas alertas; no se ha cerrado la alerta ni modificado la seguridad. No se acredita relación causal con el bloqueo anterior de escritura. Siguiente: restauración aislada del respaldo poscatálogo y resolución autorizada del bloque pendiente, sin producción ni cambios en datos reales.

## Restauración aislada poscatálogo verificada (2026-12-09)
Operador aporta salida completa de PowerShell: paquete cifrado previamente cotejado con Drive autenticado y extraído correctamente; destino nuevo y vacío, restauración de 768 documentos sin fallos en 13 colecciones, comparación exacta de BSON, recuentos, índices, opciones y validadores, siete PDF extraídos localmente y referencias coincidentes; ingesta desactivada, una compra abierta, cuarentena sin sesiones activas ni entregas pendientes. Consulta independiente de solo lectura a Atlas confirma origen y recuperación separados, 13 colecciones en ambos, estado IMPORTADA e ingesta false, recuentos de productos, tickets, detalles, dispositivos y cola coincidentes. No publicar identificadores de recuperación ni rutas personales. No se ha reconstruido Blob remoto ni remapeado rutas de PDF, no activar recuperación. Conservar ambos paquetes cifrados y sus copias independientes. Pendiente limpieza autorizada de archivos temporales sin cifrar por el operador, sin eliminar originales ni respaldos; no borrar bases de recuperación sin decisión expresa. Continúan pendientes contexto push definitivo, ensayo de rol mínimo definitivo y bloqueo de escritura documentado. Sin cambios de producción, datos originales, permisos ni fase.

## Auditoría previa de configuración definitiva (2026-12-09)
Consultas de solo lectura a Atlas, Vercel y main: tres cuentas Atlas existentes, ninguna definitiva; 13 variables exclusivamente Preview, cero Production visibles y cero ocultas; dominio raíz verificado en cuenta pero no asociado al proyecto; preview verificado. El adaptador de base mantiene bloqueo explícito; contexto push real y prueba de rol definitivo siguen pendientes por el bloqueo anterior. Consulta de metadata de Blob mediante identificador de referencia no disponible, no acreditar validación de esa API. Se crea doc 21 con orden de trabajo, criterios de aceptación, separación de credenciales, condiciones previas a autorización, rollback y limpieza no destructiva. No se ha repetido la operación bloqueada. Sin código ejecutable nuevo, cambios de infraestructura ni datos. Próximo: resolver bloqueo autorizado y completar pruebas, mantener producción cerrada.

## Limpieza local poscatálogo completada (2026-12-09)
Responsable autorizó expresamente la eliminación de 13 temporales de las dos carpetas de trabajo del respaldo y su recuperación poscatálogo. Salida de PowerShell confirma eliminación 13/13: dos archivos gzip, tres manifiestos JSON, siete PDF extraídos y un script de verificación. Huella SHA-256 del paquete cifrado comprobada antes y después, sin cambios. No se actuó sobre originales de entrada, copias independientes, GitHub, Vercel ni bases de datos; se conservan ambos paquetes cifrados y las bases aisladas. Es borrado convencional, no forense. Este resultado solo acredita las dos carpetas autorizadas, no un inventario completo de temporales anteriores. No publicar nombres privados ni huellas. Pendientes: contexto push definitivo, ensayo de rol mínimo y bloqueo de escritura previamente documentado; producción no autorizada.

## Comprobación de alerta de secretos (2026-12-09)
El responsable aporta dos capturas de Secret Scanning: cero alertas abiertas y una cerrada como Used in tests, correspondiente a la fixture previamente analizada en tests/ticket-storage.test.cjs. No consta otra alerta abierta en ese apartado. El conector GitHub tiene autorización específica para todas las acciones y las escrituras documentales verificadas funcionan. Estos hechos no establecen la causa ni la resolución del rechazo anterior de una operación concreta; no ampliar permisos, desactivar escaneo ni intentar eludir el rechazo. No se modifica código ejecutable ni infraestructura. Pendiente revisión del rechazo por el canal autorizado.
