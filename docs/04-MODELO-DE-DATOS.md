# 04 — Modelo de datos

Diseño lógico propuesto, todavía no se ha creado la hoja. Google Sheets privado. Encabezados estables, IDs sin significado comercial, precio numérico en EUR, fechas ISO 8601. Una fila por entidad.

## PRODUCTOS
| Campo | Descripción |
|---|---|
| producto_id | ID interno estable, único |
| nombre_ticket | Literal de caja, no necesariamente único |
| nombre_visible | Nombre familiar validado |
| formato | Envase, presentación o variedad si se conoce |
| categoria | Agrupación opcional |
| tipo_venta | UNIDAD / KG / PAQUETE_VARIABLE / PENDIENTE |
| precio_actual | Último precio utilizable, vacío si desconocido |
| base_precio | EUR_UD / EUR_KG / EUR_PAQUETE_ESTIMADO / DESCONOCIDA |
| fecha_precio | Fecha de observación |
| estado | ACTIVO / PENDIENTE / INACTIVO |

## EQUIVALENCIAS
equivalencia_id, producto_id, alias_original, alias_normalizado, estado (PROPUESTA/VALIDADA/RECHAZADA), observacion. Un alias puede devolver varios candidatos. No duplicar producto por sinónimo.

## HISTORICO_PRECIOS
observacion_id, producto_id, ticket_id, linea_id, fecha, descripcion_literal, cantidad_ticket, peso_kg (si consta), precio_unitario_observado, base_precio, importe_linea, estado. Conservar observaciones distintas, incluso si coinciden los importes; nunca deducir EUR/kg de un paquete sin peso.

## TICKETS (control de ingesta propuesto)
ticket_id interno, identificador de archivo privado, fecha, total_ticket, total_calculado, estado, observaciones. Una clave estable por ticket y línea impide reingestas duplicadas. No guardar datos bancarios.

## Carrito compartido (estructura futura)
Persistencia central acordada; almacenamiento físico todavía por decidir. Propuesta: hoja LISTA_COMPRA privada con lista_id fijo, linea_id, producto_id, cantidad, unidad, precio_referencia, subtotal (calculado), recogido (booleano, inicialmente falso), destino (obligatorio, CASA o ABUELA), actualizado_en y version. Una única lista activa, sin tabla de usuarios. El destino pertenece a cada línea, no a la lista completa. Subtotales por destino y total general derivados de todas las líneas, incluidas las recogidas; no mantener listas físicas independientes. Propuesta: clave lógica producto_id + destino + unidad si se consolidan cantidades; selector activo local a cada móvil, no persistido como estado común. Mantener el estado compartido separado del catálogo histórico; posible caché local solo auxiliar. Definir control de concurrencia e identificadores de operación idempotentes antes de implementar. El identificador de lista no sustituye al mecanismo de protección de acceso.

Validar valores, referencias e importes; no confiar en el texto de un ticket como identificador de producto. Los cambios de esquema se documentan antes de aplicarlos.
