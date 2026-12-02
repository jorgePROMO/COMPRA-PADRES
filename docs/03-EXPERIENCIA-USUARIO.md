# 03 — Experiencia de usuario

Propuesta de diseño móvil, no implementación.

## Acceso acordado
Ambos móviles muestran la misma lista al abrir la aplicación, sin cuentas, usuario, contraseña ni inicio de sesión. Las incorporaciones realizadas en un móvil aparecen automáticamente en el otro. La instalación o configuración inicial, si hace falta, la realiza el responsable, no los usuarios en cada visita.

## Pantalla principal
- Total estimado general visible y subtotales CASA y ABUELA; ubicación exacta propuesta en cabecera, pendiente de diseño final.
- Selector de dos botones CASA / ABUELA antes del buscador, con destino activo claramente señalado. Exigir una selección inicial antes de la primera incorporación; conservarla hasta que el usuario la cambie. Propuesta: selección local independiente por móvil, no sincronizar el selector.
- Total estimado visible y búsqueda con la pregunta «¿Qué necesitas comprar?».
- Resultados con nombre familiar, formato diferenciador, precio y unidad; lista corta y seleccionable.
- Al pulsar un producto: cantidad inicial 1 para unidades; en venta a granel elegir kg o piezas (peso medio documentado), con importe aproximado visible. Confirmar con «Añadir».
- Regla aprobada: el botón + de cualquier producto ya incluido añade al destino activo, aunque ese destino tenga cero unidades; no hace falta volver al buscador. No modifica la asignación del otro destino.
- Propuesta de presentación: una fila por producto con total de unidades y desglose CASA/ABUELA; el botón − restaría únicamente del destino activo y se desactiva si no hay cantidad en ese destino. Para peso, definir incremento adecuado y selector de cantidad/modalidad, sin sumar una unidad a un valor en kg por error.
- Dos vistas de la misma compra: PENDIENTES (solo lo que falta recoger, pantalla principal propuesta) y EN EL CARRO (lo ya recogido). Selector de destino no oculta productos del otro destino dentro de cada vista.
- En pendientes, botón visible de confirmación de recogida: el producto sale inmediatamente de esa vista y aparece en el carro al confirmarse la operación. No usar tachados. Mantener nombre, cantidad, destino e importe en el carro. Propuestas: botón de devolver a pendientes, contadores y barra de progreso, importes pendientes y en el carro, total general visible en ambas vistas. Antes de confirmar, mostrar las cantidades que se van a recoger por destino y permitir ajustarlas; si coinciden con la lista, basta con confirmar. Panel desplegable aprobado (no diálogo permanente ni modal obligatorio); fila cerrada muestra solo nombre, precio unitario y cantidad prevista, con indicador de expansión. Al pulsar, mostrar controles +/− independientes, precargados con cantidades pendientes de CASA y ABUELA, y subtotal actualizado. Al reducir cantidad, distinguir «no voy a comprar el resto» de «lo recogeré después»; la primera retira el resto del presupuesto y la segunda lo conserva pendiente. Si ambas cantidades son cero, ofrecer «No hay / No comprar» sin crear artículo en el carro, con alternativa de mantener pendiente. Diseño exacto y gestión de diferencias por validar.
- Total, productos pendientes de precio y botón de nueva compra con confirmación.

## Añadir imprevistos
Botón + AÑADIR PRODUCTO accesible durante la compra. Buscar por nombre habitual o de ticket; elegir referencia si aparece. Si no existe, permitir nombre libre, destino y cantidad sin exigir alta de catálogo. Propuesta: botón directo al carro cuando ya se ha cogido, alternativa a pendientes; precio pendiente visible y precio de estantería opcional. No mostrar un total incompleto como definitivo.

## Subida del ticket
Después de cada compra, botón SUBIR TICKET desde la aplicación, asociado a la compra correspondiente. Propuesta: adjuntar PDF o foto desde móvil, mostrar estado recibido/procesado/pendiente de revisión/error, permitir reintentar sin duplicar; no exigir trabajo técnico a los padres. El cierre y si es obligatorio adjuntar antes de finalizar quedan por decidir.

## Flujo
Elegir destino → buscar → seleccionar → indicar cantidad → añadir → consultar total → repetir; cambiar destino cuando se desee. Durante la compra, seleccionar el producto → revisar o ajustar cantidades por destino → confirmar recogida para mover el producto de PENDIENTES a EN EL CARRO. Cambiar de vista con dos botones claramente visibles. No crear dos compras independientes.

## Accesibilidad propuesta
Tipografía legible, contraste suficiente, botones amplios (objetivo 44 × 44 px), texto además de iconos, sin depender solo del color. Español de España, euros con coma decimal y cantidades explícitas. Confirmar con usuarios antes de fijar tamaños, colores y comportamiento.

## Pendiente
Aprobado permitir kg o piezas estimadas. Pendiente definir origen y actualización de pesos medios, paso de incremento de kg, tratamiento de cantidades restantes y correcciones en el carro, ubicación exacta de subtotales y presentación consolidada. Los destinos y las dos vistas con traslado de recogidos están aprobados; sustituyen el tachado. Aprobado ajustar cantidades en el momento de recogida. Pendiente aprobar devolución, tratamiento explícito de diferencias y presentación exacta de importes. Propuesta: mostrar discretamente el estado de conexión y guardado, sin exigir un botón de sincronización; si hay desconexión, no afirmar que un cambio no confirmado está guardado.

## Cierre e histórico (propuesta v0.8, pendiente de aprobación)
Botón FINALIZAR COMPRA al pie de EN EL CARRO. Mostrar resumen estimado de lo recogido, CASA y ABUELA y número de pendientes. Si quedan pendientes, decidir conservarlos para próxima compra o descartarlos; no obligar a resolverlos si no hay ninguno. Confirmar cierre, archivar compra y mostrar SUBIR TICKET. Propuesta: adjuntar en ese momento o más tarde desde histórico, con indicador visible de ticket pendiente; no afirmar que se leyó solo por recibirlo. Si falla lectura, conservar original y estado de revisión. Nueva lista disponible desde ambos móviles. Histórico sencillo por fecha, con detalle opcional y sumas semanales/mensuales; no añadir estadísticas complejas por defecto. Diferenciar estimación, total de caja verificado y reparto por destino no conciliado. No mostrar datos ficticios como compras reales.
