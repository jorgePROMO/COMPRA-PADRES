# Candidato de activación condicionada — SOLO PARA REVISIÓN

> Actualización: la política de recordatorio y la compatibilidad con el
> cron nativo están revisadas en docs/25-RECORDATORIO-DIA-SIGUIENTE.md.
> Los requisitos de activación siguen vigentes; nada se activa aquí.


Parche incremental sobre los cuatro parches locales (MongoDB, Web Push,
recordatorio y configuración candidata). Este documento no autoriza aplicar
el parche, subirlo, habilitar variables, desplegar ni cambiar datos/roles.

## Puertas de seguridad propuestas

1. El selector puro de docs 23 conserva el contrato candidato e inactivo.
2. Una liberación real exige simultáneamente:
   - VERCEL_ENV production; MONGODB_DB compra_padres; APP_ORIGIN https://micompra.casa.
   - CP_REAL_RUNTIME según el contrato candidato, CP_REAL_PUSH_ENABLED true.
   - Configuración completa de docs 23, incluida pareja VAPID P-256 válida,
     claves separadas y secreto de cron de 32 bytes, sin variables de Preview.
   - CP_REAL_ACTIVATION con valor explícito AUTHORIZED_REAL_RUNTIME.
   - Host exacto cluster0.3mw6oe2.mongodb.net, usuario restringido,
     y CP_REAL_VAPID_SUBJECT igual al contacto definitivo https://micompra.casa.
3. Solo si se cumplen todas las puertas se construye el MongoClient real.
   Se mantiene TLS y el verificador de privilegios exactos: el cliente no se
   entrega a los endpoints hasta acreditar la propia identidad autenticada y
   la matriz completa en connectionStatus. Un fallo cierra el cliente.
   La puerta se vuelve a evaluar antes de entregar una conexión en caché;
   no equivale a revocación instantánea de invocaciones ya en vuelo.
4. Web Push usa el contexto real únicamente con liberación completa;
   cifra suscripciones con CP_REAL_PUSH_ENCRYPTION_KEY, envía con el par
   real; no usa las claves Preview. Conserva autorización de dispositivo,
   preferencias y restricciones de endpoints. El botón y ruta de
   recordatorio manual de prueba permanecen exclusivos de Preview.
5. La autorización del diario real exige además CP_REAL_REMINDER_ENABLED
   con valor true, y Bearer de CP_REAL_CRON_SECRET. No usa CRON_SECRET de
   Preview. Se conserva GET, comparación de secreto en tiempo constante,
   la edad mínima de 24 horas y clave del día Europe/Madrid. Sin la puerta
   del diario no se reclaman recordatorios reales desde el drenaje general.
   El trabajador diario selecciona solo su tipo y evento, nunca los demás.

Los dos nuevos indicadores NO están configurados. Los valores anteriores
son un contrato de revisión, no instrucciones para activarlos ahora.
vercel.json, git.deploymentEnabled.main=false, auth, role-audit, reglas de
tickets y almacen privado permanecen intactos. No hay cron ni schedules
registrados. CP_REAL_CRON_SECRET requiere un programador que pueda
proporcionar ese Bearer específico; el cron clásico reservado de Vercel
no se integra automáticamente. Pendiente decisión del mecanismo y coste.

## Qué NO queda acreditado para publicar

- Se acreditó solo la propia cuenta/rol Atlas real por connectionStatus
  desde el PC. No se han leído documentos reales ni comprobado esquema,
  índices o estado operativo de la base real en este paso.
- La recepción real de una notificación en el iPhone se acreditó en
  Preview. Las cuatro categorías se ejercitan en este parche con una
  cola y proveedor ficticios; no acreditan el proveedor, suscripción ni
  dispositivos de producción. Hay que inscribir dispositivos reales de
  forma autorizada con el nuevo par y comprobar entrega cuando corresponda.
- CAMBIO_PRECIO y ALTA_PRODUCTO nacen de la ingesta real de tickets.
  El código actual requiere CP_REAL_TICKET_UPLOADS, CP_REAL_BLOB_STORE_ID,
  CP_REAL_BLOB_TOKEN, almacen_referencias_id coincidente,
  ingesta_referencia_estado IMPORTADA e ingesta_habilitada true.
  Este parche NO cambia ni declara completados esos requisitos. La
  preparación del almacenamiento privado y el estado de ingesta merecen
  aprobación independiente antes de prometer avisos desde tickets reales.
- Falta elegir y autorizar el programador, probar su autenticación y
  alcance; no se han programado avisos automáticos.
- Falta aprobación de revisión/aplicación local del diff, y después una
  decisión explícita de publicación. La escritura GitHub anteriormente
  rechazada no se repite ni se elude; esperar confirmación de soporte.
