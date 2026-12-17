# Recordatorio diario: preparación sin activación (candidato)

> Actualización: la política de recordatorio y la compatibilidad con el
> cron nativo están revisadas en docs/25-RECORDATORIO-DIA-SIGUIENTE.md.
> Los requisitos de activación siguen vigentes; nada se activa aquí.


D-075 y documentos 17, 20 y 21: avisar si existe una compra cerrada sin
ticket desde hace al menos 24 horas, como máximo una entrada de cola diaria
por dispositivo elegible, con día Europe/Madrid. Sin trabajo cuando no
existe una compra elegible. No se modifican compras, fechas ni preferencias.

El módulo reutiliza el contexto de push autorizado y la deduplicación de
la cola existente. La ruta diaria drena únicamente el tipo TICKET_PENDIENTE
y el identificador de recordatorio del día Madrid, no otros avisos.
La clave única de cola no garantiza exactamente una entrega al dispositivo
si se pierde la confirmación del proveedor. El lote existente está limitado
a seis entregas por invocación; no presupone más de seis destinatarios.

## Programación propuesta e inactiva

- Una ejecución diaria a las 09:00 UTC (10:00 Madrid en invierno y 11:00
  en verano), según el documento 17. El responsable puede elegir otra hora.
- Destino lógico: GET /api/push?route=daily, autenticado mediante secreto
  de programación del contexto correspondiente; el secreto Preview existente
  no se compartirá con producción.
- Candidato cron tradicional: expresión `0 9 * * *`. No añadir aún a
  vercel.json ni crear una tarea en la plataforma.
- Vercel Cron Jobs se considera legacy y Vercel Schedules está en beta
  pública desde 2026-11-05, con programación también en Preview. Antes de
  elegir, verificar configuración de destino (incluido soporte del path y
  query), autenticación, tarifa/cuotas y estado de soporte. No activar ni
  contratar un servicio nuevo por esta propuesta.
  Referencias oficiales:
  https://vercel.com/changelog/vercel-schedules-is-now-in-public-beta
  https://vercel.com/changelog/cron-jobs-now-support-100-per-project-on-every-plan
  https://vercel.com/docs/build-output-api/configuration

## Puertas de activación

El control de contexto, cron y el adaptador siguen rechazando producción,
incluso candidato real. Actualmente solo está disponible la comprobación
manual autenticada Preview ya ensayada en G2. Este parche no implementa
la selección de claves reales ni una credencial real de cron. No habilita
el lanzamiento de una tarea autónoma.

Antes de activar hay que revisar de forma separada la selección de claves
y rol de producción, elegir el programador y confirmar cobertura, revisar
el presupuesto, terminar la comprobación acotada de entrega de avisos y
obtener el OK expreso de lanzamiento y programación. El bloqueo previo
de escritura GitHub no se repite ni se elude. No usar secretos, dispositivos
ni datos de Preview en producción.
