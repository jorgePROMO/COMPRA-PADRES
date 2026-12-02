# 04 — Modelo de datos

Organización lógica de diez tablas aprobada v0.22; columnas y almacenamiento físico pendientes de diseño y validación. Todavía no se ha creado la hoja. Google Sheets privado. Encabezados estables, IDs sin significado comercial, precio numérico en EUR, fechas ISO 8601. Una fila por entidad.

## PRODUCTOS
| Campo | Descripción |
|---|---|
| producto_id | ID interno estable, único |
| nombre_ticket | Literal de caja, no necesariamente único |
| nombre_visible | Nombre familiar validado |
| formato | Envase, presentación o variedad si se conoce |
| categoria | Agrupación opcional |
| tipo_venta | UNIDAD / KG / PAQUETE_VARIABLE / PENDIENTE |
| precio_actual | Precio de referencia aceptado para estimaciones; vacío si desconocido. No sustituir por observación nueva sin aceptación si existe diferencia. |
| base_precio | EUR_UD / EUR_KG / EUR_PAQUETE_ESTIMADO / DESCONOCIDA |
| fecha_precio | Fecha de observación |
| peso_medio_pieza_kg | Peso medio documentado por pieza de granel; vacío si no hay evidencia |
| fuente_peso_medio | Referencia privada a observación, muestra o especificación verificable |
| fecha_peso_medio | Fecha de referencia del peso medio |
| estado | ACTIVO / PENDIENTE / INACTIVO |

## EQUIVALENCIAS
equivalencia_id, producto_id, alias_original, alias_normalizado, estado (PROPUESTA/VALIDADA/RECHAZADA), observacion. Un alias puede devolver varios candidatos. No duplicar producto por sinónimo.

## HISTORICO_PRECIOS
observacion_id, producto_id, ticket_id, linea_id, fecha, descripcion_literal, cantidad_ticket, peso_kg (si consta), precio_unitario_observado, base_precio, importe_linea, estado. Conservar observaciones distintas, incluso si coinciden los importes; nunca deducir EUR/kg de un paquete sin peso.

## TICKETS (control de ingesta propuesto)
ticket_id interno, identificador de archivo privado, fecha, total_ticket, total_calculado, estado, observaciones. Una clave estable por ticket y línea impide reingestas duplicadas. No guardar datos bancarios.

## Productos provisionales e ingesta (propuesta)
Una entrada manual tiene provisional_id estable, nombre_libre literal, destino, cantidad/modalidad y precio_estanteria opcional separado de precio confirmado, estado de identificación y referencia a compra. No crear una referencia comercial validada automáticamente. Una línea de lista puede vincular producto_id confirmado o provisional_id. Tras revisión, vincular a producto canónico y alias sin duplicar observaciones ni perder cantidades/destinos. La reconciliación puede producir varios candidatos y requiere confirmación cuando no es inequívoca.
Ampliar TICKETS con compra_id inicialmente nulo, estado_subida/lectura/vinculacion/conciliación, huella de archivo y referencia privada a original; distinguir ticket recibido de ticket procesado. Asociar a identificador de compra persistente aunque se inicie otra. No almacenar datos bancarios en tablas extraídas. El ticket no separa CASA de ABUELA; conservar asignaciones de la app y no repartir importes ambiguos sin confirmación. Política de histórico y cierre pendiente.

## Carrito compartido (estructura futura)
Persistencia central acordada; almacenamiento físico todavía por decidir. Propuesta: hoja LISTA_COMPRA privada con lista_id fijo, linea_id, producto_id, cantidad, unidad, precio_referencia, subtotal (calculado), estado_recogida (PENDIENTE / EN_CARRO, inicialmente PENDIENTE), destino (obligatorio, CASA o ABUELA), actualizado_en y version. Una única lista activa, sin tabla de usuarios. El destino pertenece a cada línea, no a la lista completa. Subtotales por destino y total general derivados de todas las líneas, incluidas las recogidas; no mantener listas físicas independientes. Las dos vistas se derivan de estado_recogida (o cantidades pendientes/recogidas si se aprueba recogida parcial); mover al carro es una transición, no borrado. Conservar producto, destino y precio de referencia; la cantidad recogida puede diferir de la prevista por ajuste explícito. Propuesta de modelo: cantidad_prevista (referencia inicial), cantidad_pendiente, cantidad_recogida, cantidad_descartada o registro de ajustes; estas últimas deben permitir reconstruir el resultado sin contar dos veces ni crear importes para cantidades no compradas. Guardar cada ajuste por destino y modalidad, con versión y operación idempotente. El presupuesto vigente se deriva de cantidades pendientes + recogidas, excluyendo descartadas; el presupuesto inicial, si se conserva, es solo referencia. Propuesta: cantidades separadas por estado para conservar unidades ya recogidas al añadir más, y cálculo de total_pendiente y total_en_carro cuya suma es el total general. No tratar recogido como pagado. El incremento se identifica por producto_id y destino activo; crear asignación en el destino si no existe. Mantener cantidades separadas por destino. Propuesta lógica: clave lista_id + producto_id + destino + modalidad de cantidad (UD / KG / PIEZAS_ESTIMADAS), cantidad introducida, peso_referencia_kg cuando corresponda, peso_estimado_kg, indicador_estimacion; no sumar kg con piezas sin conversión explícita. Presentación agrupada por producto sin perder asignaciones ni estados de recogida. Selector activo local a cada móvil, no persistido como estado común (propuesta). Mantener el estado compartido separado del catálogo histórico; posible caché local solo auxiliar. Definir control de concurrencia e identificadores de operación idempotentes antes de implementar. El identificador de lista no sustituye al mecanismo de protección de acceso.

Validar valores, referencias e importes; no confiar en el texto de un ticket como identificador de producto. Los cambios de esquema se documentan antes de aplicarlos.

## Cierre e histórico de compras (propuesta pendiente)
COMPRA: compra_id único, estado ABIERTA/CERRADA, fecha_apertura, fecha_cierre, version, estimado_cierre_casa, estimado_cierre_abuela, estimado_cierre_total, indicador_estimacion_parcial, total_ticket (nullable), estado_ticket y estado_conciliacion; importes reales CASA/ABUELA solo si identificados, importe_no_asignado y motivo. Detalle cerrado: snapshot de cantidades recogidas por producto/provisional, destino, modalidad, precio de referencia e importe; mantener estimaciones históricas aunque catálogo cambie. Registrar pendientes descartados o trasladados sin incluirlos como comprados. Ticket inicialmente independiente de compra_id; solo vincular al identificador persistente de la compra realizada elegida tras lectura validada y confirmación. Una sola lista activa pero identificador nuevo por ciclo. Cierre y creación de siguiente lista deben ser atómicos/idempotentes o recuperables sin duplicados. Política y soporte de almacenamiento pendientes de aprobación.

## Vínculo posterior al análisis (v0.9)
Separar recepción/lectura de la vinculación. Propuesta: TICKETS incluye ticket_id, compra_id nullable, fecha_hora_ticket, importe_total, estado_lectura, estado_vinculacion, huella y referencia privada. Guardar líneas extraídas bajo ticket_id antes de asignar compra. Tras validación, presentar candidatas desde compras realizadas persistidas; confirmar vínculo en servidor con control de versión y operación idempotente. Propuesta de una asociación única activa por ticket y evitar sobrescribir ticket existente; si surge más de un ticket legítimo para la misma compra, resolver política antes de implementarlo. El requisito de recordar compras realizadas para elegir y consultar histórico de productos y gastos está aprobado en v0.10; el esquema físico y diseño detallado siguen pendientes. No publicar referencias privadas.

## Productos habituales (propuesta lógica v0.11)
Derivar estadísticas de compras realizadas del detalle histórico y tickets validados vinculados, conciliados por producto_id. Propuesta: producto_id, numero_compras_distintas, ultima_compra, ventana de cálculo; utilizar destino solo si se decide ranking por destino y existen asignaciones fiables. No contabilizar dos veces una compra por existir en histórico y ticket, ni contar varias líneas o destinos del mismo producto como compras distintas. Excluir no comprados y referencias ambiguas hasta identificar. No crear tablas de usuarios ni favoritos; agregación calculada o caché reconstruible según diseño. No cambiar precios históricos; sugerencia usa último precio utilizable del catálogo.

## Alertas de precios (propuesta lógica v0.12)
Separar precio_actual aceptado, fecha_observacion_precio_aceptado, fecha_aceptacion y ultima_observacion comparable validada (derivable de HISTORICO_PRECIOS). Propuesta de entidad ALERTAS_PRECIOS: alerta_id, producto_id, observacion_id, precio_anterior, precio_nuevo, base_precio, fecha_observacion, estado (PENDIENTE/ACEPTADA/SUSTITUIDA), fecha_aceptacion, version. No duplicar observaciones o alertas por reingesta; comprobar que propuesta sigue vigente al aceptar, y actualizar referencia + estado de forma consistente. Guardar evidencia de ticket privado sin datos bancarios. Los totales reales de ticket y snapshots de compras cerradas no se recalculan por aceptar alertas. Tratamiento de primera referencia, promoción y paquete variable pendiente. Recálculo de lista abierta aprobado en v0.14; precio provisional aprobado v0.15. Al cerrar con pendientes, trasladarlos según decisión explícita, preservando cantidad/destino sin incluirlos en detalle de adquiridos.

## Avisos de alta y equivalencias (propuesta lógica v0.13)
Reutilizar vista de avisos para ALERTAS_PRECIOS y candidaturas de alta/equivalencia. Candidatura: aviso_id, tipo (ALTA_PRODUCTO / VINCULAR_ALIAS), ticket_id, linea_id/observacion_id, provisional_id opcional, nombre_ticket, nombre_familiar_candidato, producto_id candidato opcional, formato/base/precio observado si verificable, estado PENDIENTE/ACEPTADO/REVISAR/SUSTITUIDO, version y fecha_resolucion. Confirmación crea producto canónico y alias o vincula alias a uno existente, preservando evidencia y líneas de compra; nunca duplicar referencia ni precio observado. Precio inicial mostrado en alta y aceptado con ella si válido y comparable; si no es inequívoco, dejar precio/base pendiente. Distinguir alta inicial de cambio de precio de producto existente, que sigue D-046. Diseño físico, idempotencia/concurrencia y tratamiento de múltiples candidatos pendientes de verificación.

## Recálculo de lista activa (v0.14)
Requisito: al publicar una referencia aceptada, actualizar automáticamente presupuesto activo y subtotales por destino conservando cantidades, unidades, destinos y estados. Propuesta: derivar estimaciones de referencia aceptada vigente por producto_id/base con versión de catálogo; congelar estimación al cerrar y conservar precio real de ticket separado. Definir estimaciones ya recogidas y eventuales precios de estantería introducidos explícitamente antes de implementar. No reescribir históricos.

## Precio provisional por compra (v0.15)
Separar precio_referencia aceptado, precio_provisional manual opcional y precio_real observado de ticket. Propuesta: ajuste por compra_id + producto_id + base_precio comparable, importe numérico, fecha, versión y origen MANUAL_TIENDA; aplicar al subtotal de cantidades correspondientes de la compra activa, incluidas CASA/ABUELA si se acuerda alcance común. Conservar instantánea del estimado al cierre y evidencia de ticket separada. No registrar entrada manual como precio validado ni actualizar PRODUCTOS. No transferir ajuste temporal a siguiente compra. Precedencia ante aceptación concurrente, alcance exacto y reversión pendientes de concretar.

## Edición de carro (v0.16)
Requisito de editar recogidas por destino, devolver o descartar. Propuesta: transición por compra_id, producto_id/provisional_id, destino, modalidad, cantidades recogidas y pendientes, versión e identificador idempotente. Al devolver una cantidad, restarla de recogida y sumarla a pendiente del mismo destino/modalidad; al descartar, restar de recogida y registrar ajuste sin incluirlo en adquiridos. Reasignación explícita transfiere entre destinos sin crear unidades. Al aumentar, consumir pendientes correspondientes si se están recogiendo, o registrar extra si procede; política exacta pendiente. Mantener precio aplicable y trazabilidad sin modificar catálogo ni compras cerradas.

## Recogida parcial (v0.17)
Al confirmar recogida parcial, separar cantidad efectivamente recogida de diferencia conservada pendiente o descartada por destino y modalidad. No duplicar unidades ni generar línea de carro vacía. Propuesta técnica: una transición idempotente por compra y producto con control de versión; mantener recogidas anteriores si existen. Conservar la elección y estimaciones coherentes.

## Arranque parcial y provisionales (v0.18)
La fuente inicial serán tickets, sin nuevas listas históricas. Las entradas libres desde preparación de lista o tienda deben conservar literal, provisional_id, compra_id, destino, cantidad y modalidad; precio nullable. Propuesta de reutilización de provisionales no resueltos sin confundir variantes; vincular a producto_id y alias confirmado cuando exista evidencia, preservando histórico. Un ticket sin lista permite observar referencias y precios, no asignar destinos ni reconstruir vocabulario familiar.

## Ajustes derivados de muestras v0.19 (propuesta)
Cantidad_ticket nullable en granel sin Cnt. explícita, peso_kg Decimal con tres decimales, tarifa EUR/kg y dinero con dos decimales, tipo_linea PRODUCTO/SERVICIO/OTRO_REVISAR. Mantener literal intacto y número de línea interno, base_precio verificada o pendiente, importe_linea observado; separar cantidad de venta de unidades contenidas en envase. No asumir precio fijo por importe de una sola línea. Control de ticket con sumatorio de todos los registros monetarios, excluyendo servicios de catálogo y frecuencia. Referencias candidatas por literal/formato, no SKU inventado; aliases y destinos solo con confirmación. Deduplicación privada por identidad de factura y huella, no solo nombre de archivo. Política física y estimación de paquetes variables pendientes.

## Estimación de paquetes variables (v0.20)
Requisito: media de últimos paquetes adquiridos de misma referencia confirmada y comparable. Mantener observaciones monetarias originales por línea/ticket, base EUR_PAQUETE_ESTIMADO diferenciada de EUR_UD y EUR_KG. Propuesta: media ponderada por número de paquetes verificable (suma importes / suma paquetes), ventana y mínimo configurados en servidor, fecha y número de observaciones, precisión decimal. Excluir duplicados, devoluciones y datos no comparables; no deducir peso. Si se desconoce cantidad de paquetes, no usar esa observación para calcular media por paquete. Guardar estimación de cierre y precio manual temporal separados. Política de redondeo, actualización y múltiples importes de etiqueta pendiente.

## Peso medio por pieza (v0.21)
Requisito: referencia de peso medio documentada por producto/variedad compatible, obtenida inicialmente de fuentes fiables y ajustable con peso real y recuento real correspondientes. Propuesta: peso_medio_pieza_kg nullable, procedencia, fecha, número de piezas observadas, estado de validación y versión; observaciones independientes con peso_total_kg, piezas_reales verificadas, referencia y evidencia privada. No interpretar cantidad_ticket de una línea de granel ni cantidad prevista como recuento de piezas. Si no existe evidencia suficiente, no calcular peso o importe por piezas. Propuesta estadística: suma de kg / suma de piezas de observaciones compatibles, deduplicadas y validadas; mínimo, ventana y actualización pendientes. Preservar estimaciones cerradas y tarifa EUR/kg.

## Inventario lógico aprobado v0.22
| Tabla (nombre técnico propuesto) | Responsabilidad |
|---|---|
| PRODUCTOS | Referencias, nombre visible, formato, base de venta, precio aceptado, pesos medios, estado y procedencia. |
| EQUIVALENCIAS | Alias originales/normalizados y vínculo a referencia confirmada. |
| HISTORICO_PRECIOS | Observaciones por línea/ticket, referencia y base comparable; preservar importes reales. |
| LISTA_ACTIVA | Cantidades pendientes y recogidas por destino, modalidad, provisionales, ajustes y versión. |
| COMPRAS | Identificador, fechas, cierre, totales estimados y reales, estado de ticket y conciliación. |
| DETALLE_COMPRAS | Instantánea de productos y cantidades recogidas, destinos, precios y estimaciones de cierre. |
| TICKETS | Control de archivo privado, deduplicación, lectura, vínculo y total. |
| DETALLE_TICKETS | Líneas literales extraídas, cantidades, pesos, tarifas, importes, tipo de línea y estado. |
| AVISOS | Cambios de precio y nuevas referencias/alias pendientes, aceptación y trazabilidad. |
| CONFIGURACION | Parámetros internos no secretos; nunca contraseñas ni claves. |
Los nombres de tablas anteriores (LISTA_COMPRA, COMPRA, ALERTAS_PRECIOS, candidaturas) son antecedentes lógicos: se integran en LISTA_ACTIVA, COMPRAS, DETALLE_COMPRAS y AVISOS respectivamente. Habituales se calculan a partir de compras/tickets conciliados por compra distinta y referencia, sin tabla independiente ni doble conteo. No inferir destino de tickets históricos. Propuesta: DETALLE_TICKETS conserva evidencia primaria; HISTORICO_PRECIOS referencia observaciones de producto extraídas sin duplicar registros al reintentar. IDs y restricciones de unicidad, mapeo de provisionales, concurrencia, columnas definitivas y backend físico por concretar. No se han creado hojas ni datos operativos.

## Datos técnicos de Web Push (v0.23, propuesta)
Mantener las diez tablas lógicas de negocio aprobadas D-066. Las suscripciones push son datos técnicos privados por instalación/dispositivo: identificador técnico, endpoint, claves de suscripción, estado, fechas y revocación; no son perfiles de usuario. Almacenamiento seguro y separación de datos funcionales pendientes de decidir junto al acceso técnico. No guardar secretos en CONFIGURACION ni publicar endpoints o claves. La fuente de verdad de avisos y su estado sigue siendo AVISOS, no la entrega push; deduplicar notificaciones por evento o lote de avisos. No se ha creado almacenamiento ni suscripción.

## Preferencias push (v0.24, diseño propuesto)
Requisito de configuración de tipos seleccionables. Propuesta de persistencia privada por instalación autorizada: flags cambios_precio, productos_nuevos, tickets_pendientes, compra_finalizada; control maestro derivado de flags o estado global según diseño; versión y fecha de actualización. Asociar a identificador técnico de instalación y suscripción sin datos de identidad personal. No compartir preferencias entre dispositivos ni confundirlas con la tabla interna CONFIGURACION; resolver ubicación junto con almacenamiento de suscripciones y acceso técnico. Validar en servidor antes de enviar; permiso del sistema es adicional y no se puede conceder desde la app sin intervención del usuario. Mantener eventos/avisos funcionales separados de entregas push. Valores iniciales, recuperación al reinstalar y cadencia pendientes.

## Consolidación v0.25
Doc 13 propone parámetros iniciales y puertas de aceptación; diez tablas lógicas aprobadas permanecen. Diccionario físico de columnas, IDs, estados, restricciones, versionado y almacenamiento técnico en fase 2 autorizada. No crear hojas todavía; no guardar credenciales en CONFIGURACION.

## Implementación física inicial v0.27
La base Sheets nativa y diez pestañas existen; doc 14 contiene orden exacto de columnas y formatos. Cabeceras y configuración verificados. No se han importado tickets ni productos reales. IDs y restricciones requieren implementación en ruta de escritura; Sheets no impone claves/relaciones por sí mismo. Almacenamiento técnico de idempotencia y acceso pendiente de G2.
