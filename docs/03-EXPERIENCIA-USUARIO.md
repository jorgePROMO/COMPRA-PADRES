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
Después de cada compra, botón SUBIR TICKET accesible desde la aplicación sin necesidad de seleccionar antes la compra. Flujo aprobado: subir, analizar y validar, preguntar a qué compra realizada corresponde, seleccionar y confirmar vínculo. Propuesta: adjuntar PDF o foto desde móvil, mostrar estado recibido/procesado/pendiente de revisión/error, permitir reintentar sin duplicar; no exigir trabajo técnico a los padres. El cierre y si es obligatorio adjuntar antes de finalizar quedan por decidir.

## Flujo
Elegir destino → buscar → seleccionar → indicar cantidad → añadir → consultar total → repetir; cambiar destino cuando se desee. Durante la compra, seleccionar el producto → revisar o ajustar cantidades por destino → confirmar recogida para mover el producto de PENDIENTES a EN EL CARRO. Cambiar de vista con dos botones claramente visibles. No crear dos compras independientes.

## Accesibilidad propuesta
Tipografía legible, contraste suficiente, botones amplios (objetivo 44 × 44 px), texto además de iconos, sin depender solo del color. Español de España, euros con coma decimal y cantidades explícitas. Confirmar con usuarios antes de fijar tamaños, colores y comportamiento.

## Pendiente
Aprobado permitir kg o piezas estimadas. Pendiente definir origen y actualización de pesos medios, paso de incremento de kg, tratamiento de cantidades restantes y correcciones en el carro, ubicación exacta de subtotales y presentación consolidada. Los destinos y las dos vistas con traslado de recogidos están aprobados; sustituyen el tachado. Aprobado ajustar cantidades en el momento de recogida. Pendiente aprobar devolución, tratamiento explícito de diferencias y presentación exacta de importes. Propuesta: mostrar discretamente el estado de conexión y guardado, sin exigir un botón de sincronización; si hay desconexión, no afirmar que un cambio no confirmado está guardado.

## Cierre (pendiente) e histórico (aprobado v0.10)
Botón FINALIZAR COMPRA al pie de EN EL CARRO. Mostrar resumen estimado de lo recogido, CASA y ABUELA y número de pendientes. Si quedan pendientes, decidir conservarlos para próxima compra o descartarlos; no obligar a resolverlos si no hay ninguno. Confirmar cierre, archivar compra y mostrar SUBIR TICKET. Aprobado v0.9: adjuntar también más tarde desde una entrada general SUBIR TICKET, sin elegir antes una compra. Tras análisis y validación, elegir compra realizada y confirmar. Propuesta: mostrar indicador de ticket pendiente; no afirmar que se leyó solo por recibirlo. Si falla lectura, conservar original y estado de revisión. Nueva lista disponible desde ambos móviles. Histórico sencillo por fecha, con detalle opcional y sumas semanales/mensuales; no añadir estadísticas complejas por defecto. Diferenciar estimación, total de caja verificado y reparto por destino no conciliado. No mostrar datos ficticios como compras reales.

## Seleccionar compra después de leer ticket (v0.9)
1. Pulsar SUBIR TICKET desde la aplicación (por ejemplo, al llegar a casa).
2. Adjuntar archivo y analizar todos los productos y datos del ticket; solo avanzar si la lectura es válida.
3. Preguntar «¿A qué compra corresponde este ticket?»; mostrar compras realizadas guardadas y permitir elegir.
4. Confirmar vínculo explícitamente. Requisito: no imponer selección anterior a la subida ni asociar por defecto a la compra activa.
Propuesta de interfaz: resumen del ticket con fecha/hora/importe y número de líneas, lista de compras sin ticket con fecha/hora e importe estimado; sugerir la más probable sin confirmar por el usuario. Incluir opción «Ninguna de estas compras» para dejarlo pendiente y retomar más tarde. Mostrar resultado de vínculo y diferencia de importe si comparable. Si falla lectura, informar y permitir revisar/reintentar, no avanzar como validado. No mostrar éxito definitivo antes de guardar. El histórico y sus objetivos están aprobados desde v0.10; filtros y detalles visuales, así como reglas de cierre, siguen pendientes.

## Menú principal e histórico (v0.10)
Aprobado: tres accesos grandes desde inicio, HACER LA COMPRA (lista compartida, pendientes/carro), SUBIR TICKET (analizar y elegir compra después) y MIS COMPRAS (compras anteriores y gastos). No añadir cuarto apartado principal, perfiles ni administración. Propuesta de histórico: listado cronológico de compras, fecha, total y estado del ticket; pulsar para abrir detalle de productos, cantidades, precios registrados y destinos. Mostrar gastos verificados y estimaciones claramente diferenciados. Filtros semana/mes/año y subtotales CASA/ABUELA son propuesta de presentación; no atribuir importes ambiguos. Diseño visual final pendiente.

## Productos habituales (v0.11)
Dentro de HACER LA COMPRA, acceso compacto a productos comprados frecuentemente. Mostrar nombre familiar y precio registrado (o pendiente). El botón + respeta CASA/ABUELA activo; para productos a granel abrir modalidad y cantidad antes de confirmar. Mantener buscador accesible. No añadir sin pulsación ni pedir configuración de favoritos. Propuesta: lista corta y desplegable bajo buscador, ordenada por frecuencia y recencia; si no hay datos, ocultar sección o explicar brevemente. Ubicación y límites concretos pendientes de diseño.

## Alertas de precios (v0.12)
Requisito aprobado: apartado accesible de avisos al detectar cambio de precio comparable en ticket validado. Mostrar nombre, unidad/base, precio anterior aceptado y nuevo observado; pulsar aceptar para actualizar catálogo. No exigir aceptación para consultar el gasto real del ticket. Propuesta: campana con número de alertas en cabecera de inicio, conservando tres accesos principales; mostrar diferencias de subida/bajada con texto y color, fecha de observación y botones Aceptar precio / Aceptar todos los cambios vigentes. Permitir dejar pendiente sin cambio. No aceptar automáticamente ni ocultar estado de guardado; ambos móviles ven el estado compartido. Definir recálculo de la lista activa y tratamiento de promociones/alertas obsoletas antes de diseño final.

## Pendientes al finalizar (aprobado v0.12)
Si quedan productos por comprar, mostrar listado y elección Conservar para la próxima compra / Eliminar de la lista. Conservar destino y cantidad de pendientes si se trasladan; no trasladar recogidos ni contar pendientes como gasto. Si no quedan, no preguntar. Diseño concreto de confirmación, concurrencia y cancelación pendiente.

## Avisos unificados (v0.13)
Aprobado: un apartado AVISOS para cambios de precios y nuevos productos. Conservar tres accesos principales; propuesta visual de campana en cabecera con contador conjunto, secciones CAMBIOS DE PRECIOS y PRODUCTOS NUEVOS. En nuevo producto mostrar nombre literal del ticket, precio observado con unidad/base si consta y nombre familiar editable (precargado desde texto libre si existe un candidato fiable). Botón Aceptar y guardar producto. Si no está clara la identidad, permitir elegir una referencia existente o dejar pendiente; no obligar a decidir. No ofrecer alta duplicada por sinónimo. Después de guardar, producto/alias disponible en buscador de ambos móviles. El diseño de campana, candidatos y resolución masiva de precios permanece como propuesta.

## Actualización automática del presupuesto (v0.14)
Al aceptar aviso de precio, actualizar referencias del catálogo y habituales, lista activa (incluidos pendientes), total y subtotales por destino en ambos móviles. No exigir borrar ni reincorporar productos. Compras anteriores intactas. Propuesta: aviso breve de actualización confirmada y concretar estimaciones de artículos ya en carro.

## Precio de estantería (v0.15)
Aprobado: campo opcional en desplegable de producto, oculto al cerrar fila; mostrar referencia de catálogo y permitir introducir precio visto en tienda, con unidad/base correspondiente. Al confirmar, recalcular estimación de esa compra en ambos móviles; nunca publicar ese precio en catálogo. Propuesta: etiqueta Precio provisional, acción Usar precio del catálogo para revertir, controles de entrada decimal y subtotal, advertencia si base no comparable. Al subir ticket se registra precio observado y, si difiere de referencia aceptada, se tramita aviso habitual. No exigir que los padres lo introduzcan para recoger productos. Diseño detallado y precedencia pendientes.

## Editar desde EN EL CARRO (v0.16)
Aprobado: fila compacta y desplegable con +/− por CASA y ABUELA; editar cantidades y reparto y confirmar. Cuando se retiran unidades físicas, ofrecer No comprarlas / Devolverlas a pendientes. Si el carro queda a cero, ocultar fila en esa vista, manteniendo pendientes si los hay. Actualizar total en carro, pendiente y por destino; no contar unidades dos veces. Propuesta: distinguir explícitamente reasignación de destino de retirada física cuando ambas cantidades cambian; al aumentar, distinguir recogida de cantidades pendientes de incorporación de extras para no duplicar. Cancelación y confirmación de operaciones mixtas quedan por diseñar. El tratamiento de diferencias en la primera recogida queda aprobado en v0.17: misma elección Mantener en pendientes / No comprarlas.

## Recogida parcial (v0.17)
Si se confirma una cantidad inferior a la prevista, preguntar qué hacer con la diferencia, igual que al retirar del carro. Si se mantiene pendiente, el mismo producto puede aparecer en ambas vistas con cantidades respectivas, sin duplicarlas. Si se descarta, solo se contabiliza lo recogido y el resto pendiente que exista. Si no se recoge ninguna unidad, no crear línea de carro. No preguntar cuando no falten unidades. Mantener cantidades por CASA/ABUELA, modalidad y presupuesto sincronizado. El diseño de reasignaciones y cambios mixtos requiere concretar la intención explícita.

## Entrada libre también al preparar la lista (v0.18)
Si no se encuentra el producto en el buscador, permitir añadir su nombre tal como lo escribe la familia, cantidad y destino, en cualquier momento de la compra abierta, incluido antes de salir de casa. Precio desconocido no impide añadir; aplicar reglas de estimación parcial y precio provisional. Tras ticket validado y vinculado, proponer equivalencias/altas en AVISOS; confirmarlas para que el nombre vuelva a encontrarse. No exigir administrar catálogo ni volver a escribir toda una lista.

## Paquetes de peso variable (v0.20)
Mostrar cantidad de paquetes e importe medio estimado por paquete, con total aproximado. En desplegable, permitir ajuste provisional al importe de etiqueta de la compra. Si varios paquetes tienen importes distintos, propuesta: introducir cada importe o suma explícita sin asumir todos iguales, conservando destino. Si no existen observaciones fiables, mostrar precio pendiente y no bloquear compra. No presentar cambios de media como subidas/bajadas de tarifa. Diseño concreto de actualización y entrada múltiple pendiente.

## Granel por piezas (v0.21)
Mantener elección Por piezas / Por peso y mostrar tarifa EUR/kg. Por piezas, indicar cantidad y peso total aproximado basado en peso medio fiable; sin ese dato, permitir añadir e indicar importe pendiente. Por kg, usar peso introducido. No pedir obligatoriamente pesar cada pieza ni registrar datos adicionales. Cuando se disponga de peso real y recuento real compatibles, se podrá afinar la referencia. Propuesta visual de incremento 0,1 kg no aprobada específicamente; paso exacto pendiente. No utilizar el peso ilustrativo del prototipo como dato real.

## Instalación y avisos push (v0.23)
Aprobado: PWA instalable con capacidad push. Propuesta: el responsable ayuda a instalarla en pantalla de inicio en ambos móviles y habilitar avisos mediante botón Activar notificaciones, con consentimiento del usuario. No pedir permiso repetidamente. Si no se concede, mostrar AVISOS dentro de aplicación como siempre. Ejemplo ilustrativo de notificación: «MI COMPRA — Tienes 3 avisos nuevos pendientes de revisar». Al pulsar, abrir AVISOS previa validación del acceso. No incluir importes, productos ni datos de tickets en pantalla bloqueada por defecto. Agrupar novedades en lugar de avisar por cada edición de lista. Tipos, destinatarios y frecuencia pendientes de aprobación.

## Configuración de notificaciones (v0.24)
Aprobado: apartado CONFIGURACION para seleccionar los tipos de notificación, que serán cambios de precios, nuevos productos, tickets pendientes y compra finalizada desde el otro móvil. No avisar por cada producto añadido a lista ni cambio de cantidad. Propuesta de UI: mantener los tres botones principales, campana de AVISOS y acceso auxiliar con rueda dentada. En configuración, mostrar solo ajustes de la instalación actual, cuatro interruptores y control maestro; guardar automáticamente una vez confirmada la persistencia, mostrar error/reintento si falla. La demostración del chat permite alternar dos móviles solo para ilustrar independencia: no mostrar selector mamá/papá en app real ni crear perfiles. Los avisos internos permanecen accesibles con push desactivado; indicar estado del permiso del sistema y orientar a ajustes si revocado, sin insistir. Valores iniciales y diseño definitivo por validar.
