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
- Lista con nombre, cantidad, subtotal y opción de eliminar; etiqueta de destino y casilla de recogido obligatoria. Mostrar todos los artículos juntos, independientemente del selector. Al marcar, tachar el nombre y mantener cantidad, importe y destino visibles. Propuesta: poder desmarcar y mostrar contador de recogidos; no decidir orden ni ocultar marcados hasta validar diseño.
- Total, productos pendientes de precio y botón de nueva compra con confirmación.

## Flujo
Elegir destino → buscar → seleccionar → indicar cantidad → añadir → consultar total → repetir; cambiar destino cuando se desee. Durante la compra, marcar cada artículo recogido en la misma lista. Evitar navegación entre muchas pantallas.

## Accesibilidad propuesta
Tipografía legible, contraste suficiente, botones amplios (objetivo 44 × 44 px), texto además de iconos, sin depender solo del color. Español de España, euros con coma decimal y cantidades explícitas. Confirmar con usuarios antes de fijar tamaños, colores y comportamiento.

## Pendiente
Aprobado permitir kg o piezas estimadas. Pendiente definir origen y actualización de pesos medios, paso de incremento de kg, comportamiento de marcado parcial, ubicación exacta de subtotales y presentación consolidada. Los destinos y el tachado ya están aprobados. Propuesta: mostrar discretamente el estado de conexión y guardado, sin exigir un botón de sincronización; si hay desconexión, no afirmar que un cambio no confirmado está guardado.
