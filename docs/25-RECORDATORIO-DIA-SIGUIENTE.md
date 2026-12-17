# Recordatorio único al día siguiente y compatibilidad cron — INACTIVOS

Revisión de los candidatos 22–24, solicitada el 16/12/2026.
Sustituye el criterio anterior de 24 horas por el día natural anterior en
Europe/Madrid. Ejemplo: compra cerrada el lunes por la tarde sin ticket:
recordatorio el martes por la mañana, nunca el lunes ni el miércoles por
esa misma compra. Varias compras elegibles producen un aviso genérico por
dispositivo y día, no uno por compra. El intervalo es [inicio de ayer,
inicio de hoy), calculado con zona Madrid, incluso en cambios de hora.
Se vuelve a comprobar al entregar, por si el ticket ya se adjuntó.
Se conserva la prueba manual Preview, que permite una compra cerrada hoy.
No se cambian fechas, documentos, roles, índices ni preferencias.

El programador candidato es Vercel Cron Jobs (legacy, solo Production),
GET /api/push?route=daily, 0 9 * * * UTC (10:00 invierno / 11:00 verano).
Se prefiere frente a Schedules en beta, que puede programar en Preview.
La hora es una propuesta, revisable antes de activar. La sintaxis del
path y su configuración deberán verificarse en la revisión de lanzamiento.
El programador clásico envía Authorization: Bearer con CRON_SECRET.
El código admite en Production CRON_SECRET únicamente como copia exacta
del CP_REAL_CRON_SECRET canónico de 32 bytes; no es una credencial nueva.
Debe permanecer separado del CRON_SECRET de Preview. Si no está presente,
el resto de servicios candidatos conserva sus puertas, pero el diario real
queda denegado aunque su indicador esté habilitado. Una copia desigual,
vacía o malformada deniega el contexto real. Los demás requisitos siguen:
liberación explícita, rol mínimo, identidad, contexto real, push y puerta
independiente CP_REAL_REMINDER_ENABLED. El Bearer se compara con el
secreto dedicado, sin fallback a Preview.

No registrar ningún cron/schedule en vercel.json ni en el panel ahora.
No establecer CRON_SECRET de Production ni activar indicadores hasta
revisión/autorización del lanzamiento. No desplegar ni tocar GitHub.
No enviar notificaciones reales, no modificar Atlas ni Vercel.
El fallo de una ejecución no produce recordatorio tardío otro día por
esa compra: prioridad a no insistir. La deduplicación de la cola no
garantiza entrega exactamente una vez si se pierde la confirmación del
proveedor. Se conserva límite de seis entregas por invocación.
Referencia: https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs
