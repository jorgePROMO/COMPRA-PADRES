# 13 — Propuesta consolidada de cierre documental (v0.25)

2026-12-02. APROBADA expresamente por el responsable; fase 1 cerrada y fase 2 autorizada en v0.26. Parámetros iniciales sujetos a validación. Los requisitos aprobados prevalecen. No implementación ni pruebas de infraestructura.

## Alcance
PWA móvil, una lista compartida CASA/ABUELA, catálogo y alias progresivos, pendientes/carro, cantidades y ajustes, estimación por unidad/kg/pieza/paquete, precio provisional, cierre con elección de pendientes, histórico, subida y validación de tickets, vínculo posterior elegido, AVISOS con aceptación de altas/precios, habituales y cuatro tipos push configurables. Sin IA de ejecución, login cotidiano, pago online ni catálogo completo externo. Tres botones principales y accesos auxiliares AVISOS y CONFIGURACION. Conformidad con configuración anterior; no añadir más funciones por defecto.

## Arquitectura y condiciones
- GitHub público solo para documentación/código sin datos privados. Vercel para PWA y API privada, Drive privado para originales y Sheets privado para diez tablas aprobadas.
- Sheets primera opción condicionada a ruta única de escritura serializada y operaciones agrupadas atómicas, incluido registro idempotente. Apps Script LockService candidato solo si todas las escrituras relevantes pasan por mismo script/bloqueo y se validan autenticación, permisos y recuperación; bloqueo local de Vercel no basta. No asumir read-modify-write de API Sheets transaccional. Probar conflictos, reintentos, cierre, aceptación de aviso y fallo parcial con datos ficticios antes de ingesta. Si no viable, informar y obtener aprobación de almacén transaccional alternativo, no crear segunda fuente de verdad ni servicios por defecto.
- PWA HTTPS con manifest, service worker y Web Push estándar/VAPID, instalación y permiso por interacción. Push no sincroniza lista. Refresco 10 s con lista activa en primer plano, tras acción propia y al recuperar foco; detener polling en segundo plano, backoff ante errores/cuotas. Cada escritura incluye compra_id, versión o precondición e ID de operación. Incrementos concurrentes conservan ambos; cambios absolutos incompatibles muestran estado nuevo y piden reconfirmar. No reintentar sobre otra compra. En desconexión mostrar último estado como no actualizado y permitir lectura si hay caché segura; no confirmar escrituras sin servidor. Cola offline de escrituras fuera de alcance inicial.
- Acceso privado sin login diario: alta inicial por token de un uso, breve y revocable por dispositivo; cookie HttpOnly/Secure/SameSite, autorización servidor en todas rutas, CSRF, límites, recuperación y revocación por responsable. Evitar secretos en URLs persistentes, logs, repo y Sheets. No caché pública de información privada.
- Drive: verificar autorización de propietario humano con OAuth o mecanismo equivalente autorizado, alcance mínimo y subida persistente. Cuenta de servicio no dispone de cuota propia ni puede ser propietaria de nuevos archivos en Mi unidad: requiere unidad compartida compatible o autorización en nombre de usuario. Verificar permisos y renovación; no exigir Google login a padres.
- Carga: PDF digital primero; fotos/escaneos con OCR convencional solo tras validar. Propuesta límite 4 MB por archivo por defecto para respetar límite 4,5 MB de Vercel Functions incluyendo overhead. Para mayor tamaño, informar y estudiar alternativa privada aprobada; no depender de beta de payload ampliado ni perder original. Validar formato, timeout y contenido no fiable.
- Objetivo sin nuevas suscripciones; comprobar plan, cuotas y cron reales. No garantizar gratuidad ni contratar sin permiso. Recordatorio diario compatible conceptualmente con ejecución diaria Hobby, sujeto a precisión/disponibilidad; no garantizar hora exacta.

## Parámetros iniciales propuestos
| Parámetro | Criterio |
|---|---|
| Refresco | 10 s en primer plano, tras acción y al recuperar foco, ajustar según pruebas. |
| Granel | +/− 0,1 kg, entrada exacta hasta tres decimales, piezas enteras. |
| Paquetes variables | Últimos 10 paquetes comparables validados, usar disponibles si menos y señalar muestra escasa; suma importes/suma paquetes verificables; incluir línea agregada completa si límite la corta, registrar n efectivo. Sin datos fiables, precio pendiente. |
| Peso pieza | Fuente fiable compatible; afinar con suma kg/suma piezas reales de últimas 10 observaciones compatibles, mínimo 3 observaciones y 5 piezas para sustituir referencia inicial. Revisar atípicos; sin fuente ni muestra suficiente, importe pendiente. |
| Dinero | Decimal exacto, referencia monetaria visible a céntimos, subtotal por línea a céntimos, sumar subtotales. Mantener importes impresos y diferencia de conciliación. |
| Habituales | Máximo 20 referencias de últimos 90 días por fecha de compra, ordenar por compras distintas y recencia, desempate estable. Incluir tickets iniciales validados sin inferir destino; contar ticket vinculado una sola vez. |
| Histórico | Semana lunes-domingo, mes/año natural, Europe/Madrid; distinguir total real, estimado y sin asignar. |
| Precio provisional | Prevalece en compra actual, no se traslada. Para paquetes distintos permitir importe por paquete o suma explícita con destino. Restaurar referencia; recalcular activa tras aceptación respetando provisionales, no cerradas. |
| Medias | Actualizar estimaciones derivadas de observaciones validadas, no fingir cambio de tarifa. Mostrar origen y muestra, no alterar históricos. |
| Avisos | Aceptar individualmente o conjunto de avisos de precio vigentes y comparables; altas/alias requieren confirmación de identidad individual. |
| Push | Preferencias por dispositivo, cuatro tipos aprobados, control maestro e individual; proponer inicialmente activos tras permiso explícito. Agrupar novedades de ticket; cierre al otro dispositivo; payload genérico. |
| Ticket pendiente | Desde 24 h tras cierre, máximo un resumen por día/dispositivo mientras siga pendiente; cancelar al resolver; no enviar para tickets de referencia sin compra. Hora objetivo de tarde, no garantizar minuto exacto. |

CONFIGURACION solo parámetros no secretos. Almacenamiento técnico seguro de idempotencia, suscripciones y acceso se concretará en fase 2; no perfiles. Diez tablas lógicas permanecen.

## Interacción y excepciones
- Selector CASA/ABUELA independiente por teléfono, agrupación visual por producto, cantidades por destino visibles, +/− destino activo. Desplegable precargado y confirmación; cancelar sin cambio. Total y subtotales destino/pendiente/carro, progreso simple. Nuevas cantidades de producto recogido van a pendientes salvo acción explícita de añadir al carro. Reasignación explícita no es retirada física. Imprevistos: texto libre o búsqueda, destino, cantidad y precio opcional, añadir a pendientes/carro según acción; importe pendiente y total parcial.
- Cierre congela recogido/estimación, conserva o descarta pendientes según decisión y abre nueva compra consistentemente. Reintento no duplica. No exigir ticket inmediato ni bloquear nueva compra. Si nada recogido, no crear gasto ficticio; confirmar limpiar/conservar.
- Lectura: preservar literal y continuaciones, cantidad de venta, peso/base, servicios y total. Siete muestras revisadas, no test independiente. PARKING no producto. Identidad privada de factura y huella para deduplicar. Ante fallo guardar original en REVISAR, no publicar precios. Descuentos/devoluciones no observados: reconocer solo si formato probado, si no revisión.
- Subir, analizar y elegir compra realizada; sugerir por fecha/hora/importe sin vincular automáticamente, dejar sin vincular y retomar. Primera versión un ticket vinculado por compra, no sobrescribir; varios tickets requieren revisión sin perder archivos. Corrección trazable sin doble conteo. Tickets de referencia sin compra operativa, no reconstruir listas antiguas.
- Total real separado de estimación, mostrar diferencia, asignar destino solo con evidencia fiable de producto/cantidad/destino. Mantener resto sin asignar y pedir revisión; nunca distribuir automáticamente por porcentaje. Alias confirmados sin duplicar, variantes ambiguas pendientes.
- Primera alta incorpora importe/base verificados al aceptar. Referencia existente cambia por aceptación explícita. Candidatos de precio tras ticket validado si identidad/base inequívoca; alias de compra libre solo tras vínculo. Fecha ticket no subida; observación posterior comparable sustituye aviso pendiente, si vuelve a aceptado cerrar obsoleto. No alertar por peso variable o promociones no comparables. Promoción explícita se conserva como observación real y no sustituye precio habitual; duda a revisión. Aceptación masiva valida vigencia/base por alerta y conserva fallidas.

## Plan y puertas de aceptación
G1: aprobación conjunta doc 13 y autorización expresa de fase 2. Fase 2: organizar Drive sin borrar originales; diccionario privado de columnas/IDs, pruebas ficticias de permisos, serialización, reintentos y cierre antes de ingesta. G2: esquema y permisos verificados, concurrencia real sin pérdida ni duplicados, recuperación; detener ingesta si falla Sheets y aprobar alternativa. Importar siete muestras una sola vez después de validación, conservar evidencia, candidatos y formatos dudosos sin inventar pesos. Fase 3/G3: prototipo completo PWA, validar controles, contraste, flujo y estimaciones. Fase 4/G4: lector determinista, API, sincronización, push; pruebas independientes/ficticias de totales, excepciones, permisos, revocación, caída de red. Fase 5/G5: revisión seguridad/plan/costes, despliegue privado, instalación en dos móviles reales, compra y notificaciones, backup/exportación y recuperación; autorización de puesta en marcha. No contratar servicios sin permiso; no declarar pruebas ejecutadas antes de realizarlas.

## Referencias públicas consultadas
- Google Sheets batch: https://developers.google.com/workspace/sheets/api/guides/batch
- Cuotas y errores Sheets: https://developers.google.com/workspace/sheets/api/limits ; https://developers.google.com/workspace/sheets/api/troubleshoot-api-errors
- Apps Script LockService: https://developers.google.com/apps-script/reference/lock/lock-service
- Drive API, propiedad y cuota: https://developers.google.com/workspace/drive/api/guides/handle-errors
- Vercel Functions, tamaño de payload: https://vercel.com/docs/errors/function_payload_too_large
- Vercel Cron Jobs: https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing

Consulta 2026-12-02. No se han probado servicios, permisos ni plan real; no se han creado hojas, código, infraestructura ni despliegues.
