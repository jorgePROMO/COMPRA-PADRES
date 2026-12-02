# 02 — Requisitos funcionales

Estado: borrador. R = requisito expresado; P = propuesta pendiente.
| ID | Tipo | Requisito y aceptación |
|---|---|---|
| RF-01 | R | Buscar por nombre habitual o denominación de ticket; obtener candidatos seleccionables. |
| RF-02 | R | Elegir un producto y especificar cantidad; añadirlo al carrito. |
| RF-03 | R | Mostrar precio registrado, subtotal y total estimado al cambiar cantidades. |
| RF-04 | R | Mantener catálogo a partir de tickets y equivalencias en Sheets. |
| RF-05 | P | Editar cantidad y quitar artículo; recalcular sin recargar la vista. |
| RF-06 | P | Marcar recogido sin eliminar ni alterar el presupuesto. |
| RF-07 | R | Persistir una sola lista compartida en servidor y recuperarla al abrir desde cualquiera de los dos móviles. |
| RF-08 | P | Crear una nueva compra con confirmación antes de borrar. |
| RF-09 | P | Separar grupos de compra, subtotales y total; no mezclar cantidades entre grupos. |
| RF-10 | P | Permitir productos sin precio confirmado, indicando que el total es parcial. |
| RF-11 | P | Mostrar fecha del precio y distinguir unidad, kg y estimación por paquete. |
| RF-12 | P | Buscar sin exigir tildes o mayúsculas; evitar elegir automáticamente variantes ambiguas. |

| RF-13 | R | Abrir directamente la lista sin registro, usuario, contraseña ni pantalla de login. |
| RF-14 | R | Sincronizar automáticamente las incorporaciones de ambos móviles; ambos muestran la misma lista y total sin acción manual. |
| RF-15 | P | Gestionar cambios simultáneos sin pérdidas ni duplicaciones por reintento; informar cuando una operación no se haya guardado. |

No hay compra, pago ni pedido en línea. Las funciones P requieren validación.
