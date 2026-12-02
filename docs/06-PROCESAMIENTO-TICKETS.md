# 06 — Procesamiento de tickets

Protocolo propuesto para futuras ingestas, no automatización activa.

1. Recibir PDF/foto en Drive privado; asignar ID interno y comprobar si ya se procesó.
2. Leer visualmente y extraer todas las líneas de producto, incluidas las continuaciones de peso y EUR/kg. Conservar descripción literal, cantidad, importe, fecha y peso cuando conste.
3. Conciliar suma de líneas con total del ticket; si no cuadra, dejar pendiente sin publicar precios.
4. Vincular con producto existente mediante nombre, formato y fuente; si no hay certeza, crear candidato pendiente.
5. Calcular precio unitario solo cuando la base sea inequívoca (importe/cantidad en unidades), o registrar EUR/kg explícito. Para paquetes posiblemente variables guardar importe observado, sin afirmar EUR/kg.
6. Registrar cada observación de precio, evitando duplicar la misma línea; si una observación más reciente, válida y comparable difiere del precio aceptado, crear alerta; actualizar referencia existente solo tras aceptación explícita (v0.12).
7. Vincular nombres familiares como propuestas; validar dudas con responsable.
8. Registrar estado y resultado de ingesta, conservar original privado. No mover ni borrar originales hasta que se apruebe el flujo.

## Primer ticket: aprendizajes
Hay líneas con varias unidades y precio unitario impreso, líneas de una unidad con importe único, productos con peso y tarifa/kg explícitos y descripciones repetidas con distintos importes. La lista manuscrita no coincide necesariamente con todo lo comprado. No deducir que un artículo ausente no existe en Mercadona.

No publicar originales, identificadores de pago ni un volcado de la cesta en GitHub. El control de conciliación detallado pertenece a Drive/Sheets.

## Subida desde la aplicación (requisito v0.7)
Tras cada compra los usuarios deben poder subir el ticket desde el móvil. Propuesta: PDF digital o foto, API privada de carga, guardar original en Drive con ticket_id propio; compra_id se asigna tras validar lectura y confirmar elección; estado RECIBIDO separado de PROCESADO/REVISAR/ERROR. Reintento idempotente y detección de duplicados; la subida no equivale a validación.

## Diseño del lector sin agentes IA
El responsable aportará 4–5 tickets de muestra (por ahora se ha revisado uno). Estudiar formatos y variantes, líneas continuadas de peso, cantidades, IVA, descuentos/devoluciones si aparecen y separadores decimales; no asumir que todos los tickets son idénticos. Propuesta: extraer texto embebido de PDF digital, reglas deterministas/expresiones regulares para descripción, cantidad, precio y peso; OCR convencional si una foto o escaneo no tiene texto. No LLM ni agente IA en tiempo de ejecución. Validar con las muestras, idealmente reservar tickets para prueba; conciliación de sumas y controles por línea no garantizan identidad correcta de todos los artículos. Ante formato nuevo, OCR dudoso, suma no conciliada o coincidencias ambiguas, conservar original y poner en revisión sin actualizar precios dudosos. El responsable podrá resolver excepciones fuera del flujo diario de los padres.

## Conciliación con productos libres
Al procesar ticket de una compra, buscar correspondencias entre productos previstos/recogidos (incluidos imprevistos escritos) y líneas del ticket. Comparar nombre, formato, cantidad y precio si existe; un candidato único no implica certeza si faltan datos. No convertir toda la diferencia del ticket en un único producto por eliminación. Validar vínculo y guardar alias + precio observado con fecha. Los artículos del ticket que no consten en la lista son candidatos a catálogo, sin atribuirles CASA/ABUELA automáticamente. El total de caja es un dato observado separado del total estimado del carro; el reparto por destino depende de las asignaciones de la app y de resolver diferencias. Política de cierre y conciliación definitiva por aprobar.

## Cierre y conciliación (propuesta v0.8)
Aprobado v0.9: tras realizar la compra, subir ticket en ese momento o después sin elegir compra primero. Guardar original y extraer/validar las líneas; preguntar a cuál de las compras realizadas corresponde y vincular solo tras confirmación explícita. Conservar instantánea del estimado de lo recogido. Extraer y validar total de caja y líneas; solo registrar total real verificado cuando exista evidencia suficiente. Comparar estimado al cierre con total real; si estimación parcial, indicar que la diferencia no es una desviación comparable completa. Conciliar productos y destinos solo cuando cantidades, formatos y precios sean compatibles. El ticket no separa destinatarios: mantener importes sin asignar si hay líneas o ajustes ambiguos, no atribuirlos automáticamente a CASA o ABUELA. No bloquear siguiente compra por error de extracción; conservar original privado y estado de revisión. Propuesta, no aprobación del cierre ni del mecanismo de cálculo.

## Secuencia de subida, análisis y vínculo (aprobada v0.9)
Recepción independiente -> extracción de datos y productos -> validación de lectura -> selección de compra realizada por usuario -> confirmación de vínculo -> conciliación. No exigir compra_id en recepción ni alterar una compra sin selección confirmada. La selección de la compra no demuestra por sí sola la equivalencia de cada producto. La propuesta técnica consiste en guardar ticket_id y original privado, huella y resultados de extracción; si no se valida la lectura, dejar en revisión y ofrecer reintento sin duplicar. Sugerir candidatos usando fecha/hora, importe y, opcionalmente, referencias de productos; nunca asumir certeza por proximidad ni filtrar de forma que impida elegir otra compra válida. Propuesta: dejar ticket sin vincular si ninguna coincide; comprobar duplicado y vínculo previo antes de confirmar. No modificar importes del histórico ni actualizar catálogo por coincidencias dudosas. Desde v0.12, publicar cambios de referencia existente solo tras aceptación explícita; la corrección de vínculos y el momento de crear alertas respecto al vínculo requieren validación.

## Detectar variaciones (v0.12)
Una vez validado el ticket e identificada inequívocamente una referencia, conservar su observación real con fecha, precio y unidad/base. Comparar con el precio de referencia aceptado. Si cambia y es una observación reciente comparable, crear alerta, no sobrescribir precio vigente. La aceptación explícita aplica el nuevo precio para estimaciones. Si no cambia, no generar alerta. No generar cambios falsos por peso, envase, variantes, redondeo o datos dudosos; no inferir precio/kg de importes sin peso. Propuestas: alertas duplicadas idempotentes, sustituir observaciones pendientes antiguas por la última válida, controlar promociones, permitir aceptar todos solo si vigentes. Un ticket validado registra gasto real independientemente de si se acepta el cambio. Primera referencia y promociones se definirán por separado.

## Nuevos productos en avisos (v0.13)
Después de validar ticket, identificar líneas respecto a catálogo y, cuando se haya confirmado vínculo a compra, contrastar nombres libres de esa compra. Crear avisos de alta o alias para candidaturas nuevas, centralizados con cambios de precio. Mostrar literal, precio/base verificados y nombre familiar editable; aceptación explícita incorpora referencia/alias, sin crear duplicados. Si identificación o precio son dudosos, mantener pendiente de revisión; no inventar datos ni asignar destinos desde ticket. Propuesta: separar observación real de publicación, aplicar primera referencia válida con aceptación de alta, conservar provisionales y asignaciones hasta resolver, prevenir doble alta por reingesta o concurrencia. Momento de generación y conciliación exacta pendiente de diseño.

## Efecto de aceptación de cambios (v0.14)
La aceptación explícita de alerta válida actualiza referencia y recalcula automáticamente presupuesto activo y subtotales de ambos destinos. No lo hace la mera recepción o lectura del ticket. Importes reales observados e histórico cerrado permanecen independientes.

## Conciliar precio provisional de tienda (v0.15)
El precio introducido manualmente sirve para estimar la compra concreta; no constituye observación verificada ni sustituye referencia del catálogo. Al validar ticket, registrar precio real y comparar contra referencia aceptada del catálogo (no solo contra provisional). Si difiere y es comparable, generar aviso de cambio conforme D-046, aunque coincida con provisional. El ticket no obliga a modificar referencia ni reescribir estimación histórica. Diferencias de formato/base o lectura dudosa requieren revisión.

## Muestras para arranque (v0.18)
El responsable puede aportar varios tickets adicionales pero no más listas antiguas. Esto no bloquea estudio del formato, extracción y catálogo inicial. No exigir emparejamiento con listas inexistentes ni simular destinos o equivalencias familiares. En compras futuras, conservar listas propias de la aplicación para conciliación con ticket explícitamente vinculado; proponer altas/alias en AVISOS. Mantener muestras privadas y registrar únicamente reglas/ejemplos no identificativos en repo. No realizar ingesta operativa hasta autorización de fase.
