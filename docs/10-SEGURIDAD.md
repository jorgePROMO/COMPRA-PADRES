# 10 — Seguridad y privacidad (v0.42)

Repositorio público: no publicar tickets originales, fotos familiares, listas completas, datos de pago, IDs privados, sesiones, claves VAPID ni URI de conexión. Ejemplos ficticios o aislados anonimizados. Los siete originales permanecen privados.

## Acceso a datos
- MongoDB Atlas solo desde backend autorizado con TLS y credencial de mínimo privilegio sobre la base de esta aplicación. Separar cuenta Atlas de usuario de base y credencial de inicialización. No enviar URI ni contraseña por chat, GitHub o frontend; configurar secretos en entorno privado. No permitir acceso global de red por defecto; probar alternativa compatible con Vercel Hobby. No usar credencial de propietario como runtime.
- Alta de móvil por token de un uso, breve, hash y canje seguro; cookie HttpOnly/Secure/SameSite, sesiones revocables por instalación, CSRF, control de origen, límites, validación de datos y autorización en todas las rutas. Padres sin cuenta ni contraseña cotidiana. Administrar accesos/revocación restringidos al responsable. Caché privada/no-store para datos sensibles; no compartir por CDN ni service worker de forma insegura.
- Registrar operaciones idempotentes, auditar cambios sin datos innecesarios. Revisar que servidor no opere sobre compra obsoleta ni otro dispositivo sin autorización. Logs sin URI, token, ticket bruto o datos de pago.

## Tickets y datos personales
Originales privados por ID, acceso vía servidor autorizado, no URLs públicas. Validar tamaño, MIME/firma, nombres y contenido. Tratar texto como datos; no transmitir a agentes IA. No inferir destino ni publicar precios no validados. Conservar huella, evidencia y estados; controlar pérdida o fallo entre almacenamiento y base. Exportación, eliminación y recuperación privadas, con retención a definir y aprobación antes de activar.

## Push
Suscripciones y claves privadas, preferencias independientes por instalación. Permiso explícito; notificaciones genéricas sin importe/datos sensibles en pantalla bloqueada, deduplicación y revocación. Enlace al contenido solo si sesión autorizada.

## Backups y costes
No activar servicios de pago. Diseñar respaldo exportado privado, cifrado/protegido y prueba de restauración con datos ficticios; no asumir backup automático en Free. Comprobar cuotas y detener ingestión si no hay capacidad o seguridad. Revisar prácticas reales y política de privacidad antes de puesta en marcha.

## G2
Verificar permisos de base, acceso red y TLS, rechazo no autorizado, aislamiento, revocación, escrituras/transacciones, integridad, reintentos, recuperación y originales privados con datos ficticios. No declarar superada hasta evidencia. No importar, desplegar funcionalidad ni activar notificaciones reales antes de las puertas aprobadas.

## Hallazgo de seguridad 2026-12-04
Inspección directa de Atlas: único usuario técnico de inicialización con atlasAdmin, regla global IPv4 existente y bases ficticias sin datos reales. No usar esa cuenta como runtime. La integración estándar Vercel usa IP dinámica según documentación de Atlas (https://www.mongodb.com/docs/atlas/reference/partner-integrations/vercel/); la apertura global no equivale a acceso anónimo pero amplía exposición. Evaluar alternativa gratuita o excepción explícitamente aprobada con mitigaciones antes de ingesta/producción. No modificar red sin comprobar impacto en conexión del responsable y conector. Usuario readWrite limitado para ensayo de aislamiento, no rol definitivo (puede conceder acciones adicionales a CRUD); estudiar rol personalizado mínimo. No registrar contraseñas ni URI.

## Aislamiento y respaldo de prueba (2026-12-04)
Usuario separado readWrite limitado a una base ficticia: 8/8 controles superados; servidor rechazó lectura y escritura ajenas (código Atlas 8000). El usuario de prueba no es runtime definitivo. Copia manual propuesta con Database Tools, sin escrituras durante exportación; guardar fuera del repositorio y no incluir credenciales en argumentos. Restaurar a namespace ficticio nuevo sin --drop; verificar documentos, índices y validadores. Free no admite oplog para esta copia; no afirmar snapshot consistente si hay escrituras concurrentes. Para datos reales definir pausa de escrituras, protección/cifrado, retención y copia de archivos privados. Ver https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/ y https://www.mongodb.com/docs/database-tools/mongodump/. No backup contratado.

## Restauración comprobada (2026-12-04)
18 documentos restaurados sin error; comparación 09 superó 37 controles (BSON, índices, opciones/validadores y estado). Las cuentas de inicialización y ensayo ahora tienen contraseñas distintas tras rotación por responsable. Falta respaldar el esquema técnico definitivo y archivos privados, definir protección y retención, y cerrar acceso de red. No guardar archivos de respaldo en el repositorio.

## Rol de ensayo más restrictivo (propuesto)
Atlas Free admite roles personalizados gestionados por UI/API/CLI (https://www.mongodb.com/docs/atlas/security-add-mongodb-roles/). Ensayar FIND, INSERT, UPDATE, REMOVE sobre una sola base ficticia de 13 colecciones, sin permisos heredados, globales ni DDL; sustituir readWrite del usuario de prueba, no acumular. Probar CRUD y transacción, denegación de otras bases y de creación de índices/alteración de validadores, sin operaciones destructivas. Este rol permite CRUD en todas las colecciones de esa base y no es el contrato final: reducir por colección según rutas reales (p. ej. histórico/operaciones sin eliminación ni modificación rutinaria). Sin modificar cuenta de inicialización ni red. Vercel Static IPs se ofrece a Pro/Enterprise, no asumir egress fijo en Hobby; red pendiente de decisión sin costes adicionales.

Rol CRUD de ensayo creado por UI (cuatro acciones sobre una base ficticia) y asignación única verificada por conector; readWrite anterior retirado. Banco 12 pendiente de ejecución. Comandos DDL de prueba solicitan únicamente índice existente y nivel de validación vigente; no ensayar drop ni modificar estructura. G2-01/14 parciales.
