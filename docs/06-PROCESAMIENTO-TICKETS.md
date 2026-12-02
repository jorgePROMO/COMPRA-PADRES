# 06 — Procesamiento de tickets

Protocolo propuesto para futuras ingestas, no automatización activa.

1. Recibir PDF/foto en Drive privado; asignar ID interno y comprobar si ya se procesó.
2. Leer visualmente y extraer todas las líneas de producto, incluidas las continuaciones de peso y EUR/kg. Conservar descripción literal, cantidad, importe, fecha y peso cuando conste.
3. Conciliar suma de líneas con total del ticket; si no cuadra, dejar pendiente sin publicar precios.
4. Vincular con producto existente mediante nombre, formato y fuente; si no hay certeza, crear candidato pendiente.
5. Calcular precio unitario solo cuando la base sea inequívoca (importe/cantidad en unidades), o registrar EUR/kg explícito. Para paquetes posiblemente variables guardar importe observado, sin afirmar EUR/kg.
6. Registrar cada observación de precio, evitando duplicar la misma línea; actualizar precio actual solo si es más reciente, válido y comparable.
7. Vincular nombres familiares como propuestas; validar dudas con responsable.
8. Registrar estado y resultado de ingesta, conservar original privado. No mover ni borrar originales hasta que se apruebe el flujo.

## Primer ticket: aprendizajes
Hay líneas con varias unidades y precio unitario impreso, líneas de una unidad con importe único, productos con peso y tarifa/kg explícitos y descripciones repetidas con distintos importes. La lista manuscrita no coincide necesariamente con todo lo comprado. No deducir que un artículo ausente no existe en Mercadona.

No publicar originales, identificadores de pago ni un volcado de la cesta en GitHub. El control de conciliación detallado pertenece a Drive/Sheets.
