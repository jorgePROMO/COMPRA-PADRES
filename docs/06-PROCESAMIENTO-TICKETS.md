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

## Subida desde la aplicación (requisito v0.7)
Tras cada compra los usuarios deben poder subir el ticket desde el móvil. Propuesta: PDF digital o foto, API privada de carga, guardar original en Drive y asociar compra_id; estado RECIBIDO separado de PROCESADO/REVISAR/ERROR. Reintento idempotente y detección de duplicados; la subida no equivale a validación.

## Diseño del lector sin agentes IA
El responsable aportará 4–5 tickets de muestra (por ahora se ha revisado uno). Estudiar formatos y variantes, líneas continuadas de peso, cantidades, IVA, descuentos/devoluciones si aparecen y separadores decimales; no asumir que todos los tickets son idénticos. Propuesta: extraer texto embebido de PDF digital, reglas deterministas/expresiones regulares para descripción, cantidad, precio y peso; OCR convencional si una foto o escaneo no tiene texto. No LLM ni agente IA en tiempo de ejecución. Validar con las muestras, idealmente reservar tickets para prueba; conciliación de sumas y controles por línea no garantizan identidad correcta de todos los artículos. Ante formato nuevo, OCR dudoso, suma no conciliada o coincidencias ambiguas, conservar original y poner en revisión sin actualizar precios dudosos. El responsable podrá resolver excepciones fuera del flujo diario de los padres.

## Conciliación con productos libres
Al procesar ticket de una compra, buscar correspondencias entre productos previstos/recogidos (incluidos imprevistos escritos) y líneas del ticket. Comparar nombre, formato, cantidad y precio si existe; un candidato único no implica certeza si faltan datos. No convertir toda la diferencia del ticket en un único producto por eliminación. Validar vínculo y guardar alias + precio observado con fecha. Los artículos del ticket que no consten en la lista son candidatos a catálogo, sin atribuirles CASA/ABUELA automáticamente. El total de caja es un dato observado separado del total estimado del carro; el reparto por destino depende de las asignaciones de la app y de resolver diferencias. Política de cierre y conciliación definitiva por aprobar.

## Cierre y conciliación (propuesta v0.8)
Tras cierre, adjuntar ticket a compra_id de esa compra, inmediatamente o después desde histórico. Conservar instantánea del estimado de lo recogido. Extraer y validar total de caja y líneas; solo registrar total real verificado cuando exista evidencia suficiente. Comparar estimado al cierre con total real; si estimación parcial, indicar que la diferencia no es una desviación comparable completa. Conciliar productos y destinos solo cuando cantidades, formatos y precios sean compatibles. El ticket no separa destinatarios: mantener importes sin asignar si hay líneas o ajustes ambiguos, no atribuirlos automáticamente a CASA o ABUELA. No bloquear siguiente compra por error de extracción; conservar original privado y estado de revisión. Propuesta, no aprobación del cierre ni del mecanismo de cálculo.
