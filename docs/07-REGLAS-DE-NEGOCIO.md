# 07 — Reglas de negocio

Reglas acordadas de lista única, destinos, incrementos, granel y traslado al carro, junto con propuestas de cantidades y precios.

## Cantidades y precios
- Unidad: subtotal = cantidad entera positiva × precio/envase. Si el envase trae 24 huevos, una unidad corresponde al envase completo.
- KG: subtotal = peso positivo en kg × EUR/kg. Aprobadas dos modalidades de introducción: peso en kg o número entero positivo de piezas. En piezas, peso estimado = piezas × peso medio documentado por pieza en kg; subtotal estimado = peso estimado × EUR/kg. Mostrar carácter aproximado y no inventar peso medio; si no existe referencia fiable, permitir kg o dejar importe pendiente. Conservar fuente, fecha y muestra del peso cuando consten. Un peso de línea de ticket no demuestra peso por pieza si se desconoce cuántas piezas incluye.
- PAQUETE_VARIABLE: registrar importes observados y distinguir estimación por paquete de tarifa real. Sin peso o tarifa no inferir EUR/kg. Si se usa media, indicar muestra y fecha.
- Precio desconocido: no tratar como cero; mostrar subtotal desconocido y total parcial de artículos valorados.
- Redondear el subtotal monetario a céntimos y sumar subtotales; contrastar posibles diferencias de redondeo con tickets.
- Mostrar último precio observado, no garantizar precio en tienda. No reemplazar un precio más reciente con uno antiguo.

## Duplicados y listas
No fusionar variantes distintas. Un alias repetido no crea un producto nuevo. En una única lista, CASA y ABUELA son destinos de cada línea. El selector asigna únicamente nuevas incorporaciones; cambiarlo no mueve ni oculta artículos existentes. Al pulsar + sobre una referencia existente, incrementar exclusivamente la asignación al destino activo; si no existe, crearla. Cambiar selector y pulsar + nunca aumenta ni traslada la cantidad del otro destino. Ejemplo: kéfir CASA 1, cambiar a ABUELA y pulsar +, resultado CASA 1 y ABUELA 1 (total 2). Si se repite + con ABUELA, CASA 1 y ABUELA 2. Mantener asignaciones distintas en datos aunque se agrupen visualmente en un único producto. Propuesta: botón − resta solo del destino activo y no permite negativos; si su asignación queda a cero, conservar la otra si existe. Para granel, no mezclar modalidades ni asumir paso de incremento sin definirlo. Subtotal CASA = suma de importes CASA; subtotal ABUELA = suma de importes ABUELA; total general = ambos subtotales. Incluir recogidos; si faltan precios, indicar importes parciales. Propuesta: selector independiente por dispositivo para evitar interferencias. Ante texto importado ambiguo, no sumar automáticamente menciones repetidas sin confirmar.

## Sincronización compartida
Requisito acordado: ambos dispositivos leen y escriben en la misma lista persistente. Propuesta técnica: operaciones individuales (añadir, incrementar, editar, eliminar) en vez de reemplazar la lista completa; control de versión o serialización de escrituras y deduplicación de reintentos. Cambios confirmados no deben perderse si ambos añaden a la vez. Ante conflicto de edición o desconexión, informar y recuperar estado central; nunca prometer guardado antes de confirmación. La latencia objetivo se fijará en el diseño.

## Pendientes y en el carro
Aprobado: confirmar recogida retira el producto de PENDIENTES y lo muestra en EN EL CARRO; no queda tachado en pendientes ni se elimina de la compra. Son dos vistas del mismo estado central, no dos listas físicas independientes. Mantener destino, cantidad y precio de referencia cuando no se ajustan; al confirmar recogida se puede modificar cantidad por destino, y recalcular presupuesto vigente. Sincronizar la transición entre móviles. No equivale a pago en caja.
Propuesta: mostrar total pendiente y total en carro, cuya suma es el total estimado general; conservar también subtotales CASA/ABUELA, incluidos ambos estados. Permitir devolver al pendiente si se recoge por error. Nuevas cantidades de un producto ya recogido se añaden a pendientes sin devolver las unidades ya recogidas. La demostración anterior de traslado directo se sustituye por ajuste de cantidades al confirmar. Devolución y tratamiento exacto de las cantidades no recogidas quedan por confirmar. Evitar contar dos veces o perder unidades durante una transición.

## Ajustar cantidades al recoger (aprobado)
Antes de confirmar, se pueden aumentar o reducir las cantidades que realmente se meterán en el carro para cada destino. No limitar la recogida a lo previsto ni incrementar automáticamente el otro destino. Ejemplo: 2 leches CASA previstas a 0,83 EUR; confirmar 1 CASA si solo queda una (0,83 EUR recogido); o 4 CASA (3,32 EUR), o 2 CASA y 1 ABUELA (2,49 EUR total recogido: 1,66 CASA y 0,83 ABUELA). Los importes son estimados, no pagos verificados.

Propuesta pendiente: precargar cantidades pendientes, confirmar ajustes de forma atómica; cuando se recoge menos, distinguir resto descartado (reduce presupuesto) de resto pendiente (no lo reduce). Nunca transferir unidades inexistentes al carro; cero puede dejar pendiente o descartar explícitamente, no crear recogida de cero. Conservar recogidas anteriores al añadir nuevas. Si no queda ninguna cantidad pendiente para el producto, retirarlo de PENDIENTES. Concurrencia: revisar versión y no sobrescribir incorporaciones de otro móvil ni duplicar recogidas; ante conflicto, mostrar cantidades actuales y solicitar nueva confirmación. Ajustar kg/piezas según modalidad y permitir editar carro son propuestas.

## Valores observados aislados
KÉFIR: 1,10 EUR/envase; MANGO: 2,90 EUR/kg; TOMATE PERA: 2,20 EUR/kg. Son observaciones de una fuente de ejemplo, no precios actuales garantizados. No publicar la cesta completa.
