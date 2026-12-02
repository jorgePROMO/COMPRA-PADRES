# 10 — Seguridad y privacidad

Repositorio público por decisión del responsable. Separar rigurosamente documentación y datos privados.

- No subir tickets originales ni imágenes, números de operación, referencias bancarias, códigos de barras, datos personales o listas familiares completas.
- Mantener Google Drive y Sheets privados; no publicar enlaces de acceso ni datos de credenciales.
- La capa servidor futura tendrá mínimos permisos, preferiblemente lectura del catálogo; nunca enviar claves al navegador.
- No incluir tokens, archivos .env, claves privadas ni secretos en commits, ejemplos o logs. Definir .gitignore antes de iniciar código.
- Si se utiliza carrito local, comunicar que no sincroniza y que puede perderse al limpiar datos del navegador; no incluir datos personales.
- No exponer historial de compras ni documentos privados mediante la futura API.
- En caso de filtración: restringir accesos, revocar/rotar secretos, revisar historial y eliminar exposición; borrar un archivo del último commit no borra el historial.

No hay infraestructura ni mecanismos de seguridad implementados todavía.
