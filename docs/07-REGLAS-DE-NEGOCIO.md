# 07 — Reglas de negocio

Reglas acordadas de lista única, destinos y tachado, junto con propuestas iniciales de cantidades y precios.

## Cantidades y precios
- Unidad: subtotal = cantidad entera positiva × precio/envase. Si el envase trae 24 huevos, una unidad corresponde al envase completo.
- KG: subtotal = peso positivo en kg × EUR/kg. Si el usuario indica piezas, pedir peso o usar un peso medio documentado marcado como estimación; nunca convertir automáticamente sin referencia.
- PAQUETE_VARIABLE: registrar importes observados y distinguir estimación por paquete de tarifa real. Sin peso o tarifa no inferir EUR/kg. Si se usa media, indicar muestra y fecha.
- Precio desconocido: no tratar como cero; mostrar subtotal desconocido y total parcial de artículos valorados.
- Redondear el subtotal monetario a céntimos y sumar subtotales; contrastar posibles diferencias de redondeo con tickets.
- Mostrar último precio observado, no garantizar precio en tienda. No reemplazar un precio más reciente con uno antiguo.

## Duplicados y listas
No fusionar variantes distintas. Un alias repetido no crea un producto nuevo. En una única lista, CASA y ABUELA son destinos de cada línea. El selector asigna únicamente nuevas incorporaciones; cambiarlo no mueve ni oculta artículos existentes. Si se consolida la misma referencia y destino (propuesta), acumular cantidad; destinos diferentes mantienen líneas diferenciadas aunque el producto sea idéntico. Subtotal CASA = suma de importes CASA; subtotal ABUELA = suma de importes ABUELA; total general = ambos subtotales. Incluir recogidos; si faltan precios, indicar importes parciales. Propuesta: selector independiente por dispositivo para evitar interferencias. Ante texto importado ambiguo, no sumar automáticamente menciones repetidas sin confirmar.

## Sincronización compartida
Requisito acordado: ambos dispositivos leen y escriben en la misma lista persistente. Propuesta técnica: operaciones individuales (añadir, incrementar, editar, eliminar) en vez de reemplazar la lista completa; control de versión o serialización de escrituras y deduplicación de reintentos. Cambios confirmados no deben perderse si ambos añaden a la vez. Ante conflicto de edición o desconexión, informar y recuperar estado central; nunca prometer guardado antes de confirmación. La latencia objetivo se fijará en el diseño.

## Recogido
Una casilla marcada indica estado de recogida y tacha la línea, no una eliminación ni una segunda compra. Mantener el coste en subtotal de destino y total general. Sincronizar la marca en ambos móviles. Propuesta: casilla reversible; si aumenta la cantidad de una línea recogida, devolverla a pendiente para evitar olvidar unidades nuevas. El marcado parcial de cantidades queda por decidir; no descontar productos tachados.

## Valores observados aislados
KÉFIR: 1,10 EUR/envase; MANGO: 2,90 EUR/kg; TOMATE PERA: 2,20 EUR/kg. Son observaciones de una fuente de ejemplo, no precios actuales garantizados. No publicar la cesta completa.
