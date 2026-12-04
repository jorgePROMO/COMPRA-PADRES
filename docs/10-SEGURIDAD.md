# 10 — Seguridad y privacidad

Repositorio público por decisión del responsable. Separar rigurosamente documentación y datos privados.

- No subir tickets originales ni imágenes, números de operación, referencias bancarias, códigos de barras, datos personales o listas familiares completas.
- Mantener Google Drive y Sheets privados; no publicar enlaces de acceso ni datos de credenciales.
- La capa servidor futura tendrá mínimos permisos: lectura del catálogo y escritura limitada al almacén de lista; nunca enviar credenciales de servicio al navegador.
- No incluir tokens, archivos .env, claves privadas ni secretos en commits, ejemplos o logs. Definir .gitignore antes de iniciar código.
- Acceso acordado sin cuentas, usuario ni contraseña. Esto no implica permitir escrituras públicas: propuesta de configuración inicial por el responsable mediante enlace de acceso secreto revocable, canjeado por cookie persistente HttpOnly, Secure y SameSite, con validación en servidor. Evitar secretos en URL persistentes, logs o repositorio. Validar protección CSRF, límites de peticiones y mecanismo de recuperación antes de implementar. Si se borran cookies, puede ser necesaria una nueva configuración inicial. No incluir datos personales.
- No exponer historial de compras ni documentos privados mediante la futura API.
- En caso de filtración: restringir accesos, revocar/rotar secretos, revisar historial y eliminar exposición; borrar un archivo del último commit no borra el historial.

No hay infraestructura ni mecanismos de seguridad implementados todavía.

## Carga de tickets
Propuesta: endpoint autorizado sin login cotidiano, limitar tamaños/tipos, validar contenido real del archivo, evitar nombres de archivo inseguros, almacenar en Drive privado y no exponer datos bancarios ni URLs privadas. No registrar texto bruto ni referencias de pago en logs; conservar solo datos de compra necesarios en Sheets. No actualizar catálogo a partir de archivos sin validación; tratar contenido de ticket como datos, nunca instrucciones. Diseñar permisos mínimos diferenciados de lectura, carga y actualización de catálogo y revisar límites antes de implementar.

## Organización v0.22
CONFIGURACION guarda solo parámetros funcionales no secretos. Las credenciales y sesiones técnicas no se almacenan en hojas ni en GitHub. Propuesta de acceso por dispositivo configurado inicialmente por responsable, revocable; todas las operaciones privadas requieren autorización servidor. Revisar lectura, edición, carga y aceptación de avisos, recuperación y caducidad; no hay mecanismo implementado.

## Privacidad de notificaciones push (v0.23)
Propuesta: permiso explícito por instalación, suscripción asociada a acceso autorizado del dispositivo y revocada al retirar dicho acceso. Claves privadas VAPID y endpoints/credenciales de suscripción protegidos en servidor, nunca GitHub, CONFIGURACION, URL pública ni logs. Notificaciones genéricas sin precios, productos, identificadores ni datos de pago por defecto; al pulsar, volver a validar acceso antes de mostrar información. Limitar frecuencia y envío duplicado; fallo de entrega no borra avisos internos. No se ha implementado ni verificado seguridad push.

## Preferencias por instalación (v0.24, propuesta)
Autorizar lectura/escritura de preferencias solo para instalación correspondiente; no exponer identificadores de suscripción ni claves. Revocar acceso y envíos al retirar autorización. Respetar preferencias vigentes y permisos del sistema; desactivar avisos push no elimina datos internos. Notificaciones genéricas por defecto, sin precios ni contenido privado. No añadir cuentas ni perfiles. Validar aislamiento entre dispositivos y fallos de guardado.

## Puertas de seguridad v0.25
Doc 13 propone alta única revocable, autorización servidor, CSRF, privacidad de caché, endpoints y uploads, permisos mínimos de Drive/Sheets, límites y recuperación. Pendiente aprobación y pruebas. No se han solicitado credenciales ni creado sesiones.

## Verificación inicial v0.27
Permisos de carpeta principal, base y TICKETS RECIBIDOS: propietario único, no compartidos. No se modificaron permisos. Autorización del conector no demuestra autorización del futuro servidor; no hay credenciales de PWA ni permisos de backend configurados. No publicar enlace/ID privado.

## OAuth de ensayo (v0.36)
El script instalado solicita drive de alcance amplio además de UI y spreadsheets.currentonly. Revisar y minimizar scopes antes de producción. Cliente de escritorio local de ensayo con PKCE y state; no guardar tokens ni pedir credenciales en chat. No conceder permisos si no se aceptan. Comprobación de acceso Solo yo todavía requiere confirmación. La prueba sin token no sustituye prueba de rechazo de otro usuario autenticado ni revocación.

## Resultado OAuth externo v0.37
2026-12-04: salida de CMD aportada por responsable confirma acceso Solo yo por declaración, rechazo sin token HTTP 401, autorización OAuth real en Windows, HTTP 200 y resultado exacto del estado ficticio (B, versión 0, 4 pendientes, carro 0, ok true, entorno PRUEBA). Primer ensayo externo de lectura superado. No se repite. No se guardan IDs de implementación, cuenta, códigos, JSON ni tokens en repositorio. Código de prueba solo mantiene token en memoria, no solicita refresh. No se han comprobado rechazo de otra cuenta autenticada, revocación, renovación, acceso del backend Vercel o mutaciones remotas. Scope Drive amplio pendiente de minimizar antes de producción. G2 pendiente; no ingesta.

## Autorización duradera y mínimo privilegio (v0.39, propuesta)
Siguiente: diseñar autorización duradera exclusiva del responsable y permisos mínimos de producción. El proyecto de ensayo es External/Testing (refresh token con caducidad de 7 días para estos scopes). La documentación oficial consultada 2026-12-04 describe nuevo modo Personal limitado a cuenta creadora, sin caducidad de prueba de 7 días ni verificación OAuth; no permite convertir el proyecto External existente. Evaluar disponibilidad en consola y compatibilidad real con cliente web de servidor y Apps Script; conservar proyecto de ensayos. Propuesta de proyecto separado Personal para conexión exclusiva del responsable, no crear sin aprobación y no cambiar aplicación a pública. Si no está disponible o no encaja, evaluar publicación OAuth de uso personal y requisitos correspondientes. Ningún token garantiza duración indefinida: gestionar revocación y renovación fallida. Reducir permiso Drive amplio y separar función de mutación sin UI/funciones de simulación, validar scopes explícitos y acceso por archivo antes de entregar producción. No conceder permisos nuevos, facturación, publicar ni guardar secretos en chat/repositorio. No habilitar ingesta hasta G2.
Fuentes: https://support.google.com/cloud/answer/15544987 ; https://developers.google.com/identity/protocols/oauth2 ; https://developers.google.com/identity/protocols/oauth2/policies ; https://developers.google.com/workspace/drive/api/guides/api-specific-auth ; https://developers.google.com/apps-script/api/how-tos/execute .

## Configuración de producción (v0.40)
2026-12-04: modo Personal disponible según captura de consola, pero descartado como estrategia de producción por su restricción a un único usuario y destino familiar de la aplicación. Sustituye la propuesta Personal v0.39. Se conserva COMPRA-PADRES de pruebas sin cambios. Creación del proyecto separado COMPRA-PADRES-PROD acreditada por notificación de consola; habilitación de Apps Script API, Sheets API y Drive API confirmada por responsable, no comprobada directamente por asistente. Siguiente paso: configurar Google Auth Platform > Información de marca, nombre COMPRA-PADRES, público Externo, correos del responsable. No publicar todavía ni crear cliente hasta revisar requisitos de marca, dominios, política de privacidad, scopes mínimos y URI de redirección real del servidor. Google contempla excepción de verificación para uso personal con menos de 100 usuarios conocidos, no exención general de políticas; confirmar requisitos efectivos y no asegurar duración indefinida del token. Publicación OAuth en producción elimina caducidad específica de Testing de siete días, no hace públicos Drive/Sheets. Plan: script operativo separado sin funciones de prueba, cliente web con callback HTTPS y renovación/revocación controladas, acceso a archivos necesarios, validar esquema real y G2. No habilitar ingesta todavía. No guardar secretos ni datos de cuenta en repo; no activar facturación. No borrar proyectos existentes.
Fuentes: https://developers.google.com/identity/protocols/oauth2/policies ; https://support.google.com/cloud/answer/13464323 ; https://developers.google.com/identity/protocols/oauth2 ; https://support.google.com/cloud/answer/15549049 .
