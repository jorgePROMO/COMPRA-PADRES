# 07 — Reglas de negocio

Propuestas iniciales, salvo el objetivo acordado de estimar el gasto.

## Cantidades y precios
- Unidad: subtotal = cantidad entera positiva × precio/envase. Si el envase trae 24 huevos, una unidad corresponde al envase completo.
- KG: subtotal = peso positivo en kg × EUR/kg. Si el usuario indica piezas, pedir peso o usar un peso medio documentado marcado como estimación; nunca convertir automáticamente sin referencia.
- PAQUETE_VARIABLE: registrar importes observados y distinguir estimación por paquete de tarifa real. Sin peso o tarifa no inferir EUR/kg. Si se usa media, indicar muestra y fecha.
- Precio desconocido: no tratar como cero; mostrar subtotal desconocido y total parcial de artículos valorados.
- Redondear el subtotal monetario a céntimos y sumar subtotales; contrastar posibles diferencias de redondeo con tickets.
- Mostrar último precio observado, no garantizar precio en tienda. No reemplazar un precio más reciente con uno antiguo.

## Duplicados y listas
No fusionar variantes distintas. Un alias repetido no crea un producto nuevo. En un carrito, la misma referencia y grupo puede acumular cantidad; grupos diferentes mantienen líneas distintas. Ante texto importado ambiguo, no sumar automáticamente menciones repetidas sin confirmar.

## Sincronización compartida
Requisito acordado: ambos dispositivos leen y escriben en la misma lista persistente. Propuesta técnica: operaciones individuales (añadir, incrementar, editar, eliminar) en vez de reemplazar la lista completa; control de versión o serialización de escrituras y deduplicación de reintentos. Cambios confirmados no deben perderse si ambos añaden a la vez. Ante conflicto de edición o desconexión, informar y recuperar estado central; nunca prometer guardado antes de confirmación. La latencia objetivo se fijará en el diseño.

## Recogido
Una casilla marcada indica estado de recogida, no una eliminación ni una segunda compra. Mantener el coste en el total general.

## Valores observados aislados
KÉFIR: 1,10 EUR/envase; MANGO: 2,90 EUR/kg; TOMATE PERA: 2,20 EUR/kg. Son observaciones de una fuente de ejemplo, no precios actuales garantizados. No publicar la cesta completa.
