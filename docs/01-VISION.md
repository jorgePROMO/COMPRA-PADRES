# 01 — Visión y alcance

Estado: borrador documental v0.7.

## Problema
Una lista escrita a mano o en notas permite recordar artículos, pero no anticipar el gasto. Los nombres familiares no siempre coinciden con la descripción de caja.

## Objetivo
Buscador de productos de Mercadona basado en compras habituales, selección y cantidades, carrito con importe estimado actualizado. Uso prioritariamente móvil y sencillo para personas que no necesitan conocimientos técnicos.

## Alcance inicial acordado
Catálogo personalizado a partir de tickets y nombres cotidianos, MongoDB Atlas Free como base de datos central, futuro despliegue en Vercel. El sistema es una ayuda para planificar compras físicas, no un comercio electrónico. Ambos móviles abren directamente la misma lista persistente y ven automáticamente las incorporaciones del otro, sin cuentas, registro, usuario ni contraseña. El selector CASA/ABUELA asigna los nuevos artículos a un destino sin dividir la lista; se muestran ambos subtotales y el total general. El incremento de un producto existente siempre usa el destino activo, sin volver a buscarlo ni reasignar cantidades previas. En venta a granel elegir kg o piezas con peso medio documentado. Confirmar un producto recogido lo retira de la vista PENDIENTES y lo muestra en EN EL CARRO, dos pantallas de la misma compra; el cambio se sincroniza sin eliminar datos. Se pueden ajustar las cantidades recogidas para CASA y ABUELA en ese momento, tanto por falta de existencias como por cambio de intención; recalcular importes según cantidades actualizadas. El mero traslado sin cambios conserva el presupuesto. Se busca que la lista pendiente disminuya conforme avanza la compra.

## Nuevas funcionalidades acordadas
Interfaz compacta: desplegar controles de cantidad únicamente al pulsar un producto. Durante la compra permitir añadir imprevistos por búsqueda o texto libre si no existe referencia. Tras cada compra, permitir subir el ticket desde la app para ampliar/actualizar el catálogo. Se estudiarán 4–5 tickets de muestra para definir reglas deterministas de lectura; no integrar agentes de IA en la aplicación. La lectura automática se validará antes de confiar en ella; no inferir destinatarios de un ticket.

## Propuestas a validar
Precio opcional de estantería, revisión de equivalencias y tratamiento de errores de lectura; detalles técnicos de cierre y tratamiento de diferencias durante recogida.

## Fuera de alcance inicial
Pago, pedidos a Mercadona, catálogo completo de la cadena, stock en tiempo real, IA incorporada, cuentas de usuario e inicio de sesión, otros supermercados. No se garantiza el precio vigente en tienda.

## Menú e histórico (aprobados v0.10)
La pantalla principal tiene únicamente HACER LA COMPRA, SUBIR TICKET y MIS COMPRAS. Histórico privado para consultar compras anteriores, productos adquiridos y gastos, sin tareas de administración para los usuarios. El diseño visual, filtros exactos y política de cierre no se han cerrado.

## Productos habituales (aprobado v0.11)
Mostrar automáticamente productos frecuentes dentro de HACER LA COMPRA utilizando historial real, sin IA ni configurar favoritos. Facilitar su incorporación voluntaria a la lista con el destino seleccionado y los controles acordados. El método concreto de ranking queda por validar.

## Avisos de precios y pendientes (aprobados v0.12)
Al detectar variación comparable de precio en un ticket validado, mostrar aviso con precio de referencia anterior y nuevo observado. El usuario acepta el cambio antes de actualizar la referencia de catálogo. Los precios históricos y gastos reales no dependen de la aceptación. Al finalizar, elegir conservar pendientes para la siguiente compra o eliminarlos; nunca registrarlos como adquiridos. Mantener el manejo sencillo y la navegación de tres apartados; campana de alertas propuesta.

## Avisos unificados y catálogo creciente (aprobado v0.13)
El apartado AVISOS centraliza cambios de precios y nuevos productos pendientes de incorporar/identificar. Los padres confirman el nombre familiar y la incorporación a partir de ticket validado; los nombres quedan reutilizables en buscador. Mantener literal de ticket y no duplicar productos conocidos. La app no exige administrar hojas ni usar IA.

## Presupuesto activo (aprobado v0.14)
Aceptar un cambio de precio actualiza automáticamente presupuesto de lista activa y subtotales CASA/ABUELA en ambos móviles. Las compras finalizadas y precios reales observados permanecen intactos.

## Precio provisional en tienda (aprobado v0.15)
Durante la compra, permitir introducir voluntariamente precio de estantería en el desplegable del producto. Recalcular estimación de esa compra, sin modificar catálogo general; verificar posteriormente con ticket y gestionar cambios definitivos por avisos y aceptación.

## Edición de productos recogidos (aprobada v0.16)
Durante compra abierta, permitir modificar cantidades y reparto desde EN EL CARRO mediante desplegables; si se retira producto, decidir devolución a pendientes o eliminación de esa compra. Recalcular presupuesto y sincronizar ambos móviles.

## Cantidades no recogidas (aprobado v0.17)
Unificar el comportamiento al recoger menos de lo previsto y al retirar cantidades del carro: elegir conservar la diferencia pendiente o no comprarla. Mantener destinos y cantidades realmente recogidas; recalcular y sincronizar.

## Arranque con catálogo parcial (v0.18)
El responsable aportará tickets adicionales, no más listas antiguas, porque se borran. El catálogo inicial se construirá con los productos verificables de esos tickets, y se ampliará por uso familiar. Desde el primer día admitir productos escritos manualmente al preparar la compra y en tienda; las equivalencias confirmadas harán que cada vez haya menos entradas desconocidas. No prometer que nunca aparecerán productos nuevos.

## Paquetes de peso variable (aprobado v0.20)
Estimar su presupuesto a partir del importe medio de últimos paquetes comprados de la misma referencia; mostrar aproximación y permitir ajustar el importe provisional según etiqueta. No confundir variación de importe por peso con cambio de tarifa.

## Peso aproximado por pieza (aprobado v0.21)
Usar referencias fiables de peso medio para presupuestar piezas de granel; ajustar cuando haya pesos y recuentos reales compatibles. Permitir piezas sin valoración si falta dato fiable. No exigir pesaje individual ni registros adicionales obligatorios.

## Aplicación web progresiva (v0.23)
Aprobado: PWA instalable con notificaciones push en dispositivos compatibles y con autorización. Mantener sencillez y acceso sin login cotidiano; las funciones principales y avisos internos no dependen de permisos push. Tipos de notificación pendientes.

## Preferencias de notificaciones (v0.24)
Aprobado: apartado de configuración donde elegir notificaciones push. Tipos: cambios de precios, nuevos productos, ticket pendiente y compra finalizada desde otro teléfono. No notificar cada edición de lista. Propuesta: ajustes por instalación sin cuentas, manteniendo tres accesos principales y acceso auxiliar de configuración.
