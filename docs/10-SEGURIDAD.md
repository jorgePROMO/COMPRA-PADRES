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
