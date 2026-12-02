# 02 — Requisitos funcionales

Estado: borrador. R = requisito expresado; P = propuesta pendiente.
| ID | Tipo | Requisito y aceptación |
|---|---|---|
| RF-01 | R | Buscar por nombre habitual o denominación de ticket; obtener candidatos seleccionables. |
| RF-02 | R | Elegir un producto y especificar cantidad; añadirlo al carrito. |
| RF-03 | R | Mostrar precio registrado, subtotal y total estimado al cambiar cantidades. |
| RF-04 | R | Mantener catálogo a partir de tickets y equivalencias en Sheets. |
| RF-05 | P | Editar cantidad y quitar artículo; recalcular sin recargar la vista. |
| RF-06 | R | Marcar producto recogido mediante casilla; tacharlo sin eliminarlo ni alterar el presupuesto y sincronizar el estado entre móviles. |
| RF-07 | R | Persistir una sola lista compartida en servidor y recuperarla al abrir desde cualquiera de los dos móviles. |
| RF-08 | P | Crear una nueva compra con confirmación antes de borrar. |
| RF-09 | R | Mantener una única lista visible con destinos CASA y ABUELA, subtotales por destino y total general. No mezclar cantidades entre destinos. |
| RF-10 | P | Permitir productos sin precio confirmado, indicando que el total es parcial. |
| RF-11 | P | Mostrar fecha del precio y distinguir unidad, kg y estimación por paquete. |
| RF-12 | P | Buscar sin exigir tildes o mayúsculas; evitar elegir automáticamente variantes ambiguas. |
| RF-13 | R | Abrir directamente la lista sin registro, usuario, contraseña ni pantalla de login. |
| RF-14 | R | Sincronizar automáticamente las incorporaciones de ambos móviles; ambos muestran la misma lista y total sin acción manual. |
| RF-15 | P | Gestionar cambios simultáneos sin pérdidas ni duplicaciones por reintento; informar cuando una operación no se haya guardado. |
| RF-16 | R | Antes de añadir productos, elegir CASA o ABUELA en un selector persistente durante la incorporación. Todos los nuevos artículos se asignan al destino seleccionado hasta que se cambie; el selector no filtra la lista. |
| RF-17 | P | Permitir destachar un artículo por error y sincronizarlo. Si aumenta la cantidad de una línea ya recogida, volver a pendiente (detalle por validar). |
| RF-18 | P | Mantener selección de destino independiente en cada móvil, para que ambos puedan añadir a destinos diferentes sin interferirse. |

| RF-19 | R | Pulsar + en un producto existente añade una unidad (o cantidad en su modalidad de venta) al destino activo. Si no había asignación en ese destino, crearla; nunca modificar la cantidad del otro destino. No requiere buscar el producto otra vez. |
| RF-20 | R | En productos a granel permitir introducir peso en kg o número entero de piezas con peso medio documentado. El importe por piezas se identifica como estimado; si falta peso medio no inventar valor. |
| RF-21 | P | Mostrar un único renglón visual por producto, con cantidades e importes CASA y ABUELA; botón − afecta solo al destino activo y se desactiva si su cantidad es cero. |

No hay compra, pago ni pedido en línea. Las funciones P requieren validación.
