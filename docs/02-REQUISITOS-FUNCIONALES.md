# 02 — Requisitos funcionales

Estado: borrador. R = requisito expresado; P = propuesta pendiente.
| ID | Tipo | Requisito y aceptación |
|---|---|---|
| RF-01 | R | Buscar por nombre habitual o denominación de ticket; obtener candidatos seleccionables. |
| RF-02 | R | Elegir un producto y especificar cantidad; añadirlo al carrito. |
| RF-03 | R | Mostrar precio registrado, subtotal y total estimado al cambiar cantidades. |
| RF-04 | R | Mantener catálogo a partir de tickets y equivalencias en MongoDB. |
| RF-05 | R/P | R: editar cantidades al confirmar recogida, por destino, y recalcular importes. P: edición/eliminación general fuera de la recogida, pendiente de concretar. |
| RF-06 | R | Confirmar recogida de un producto: retirarlo de PENDIENTES y mostrarlo en EN EL CARRO; conservar datos y destinos elegidos; el presupuesto total solo cambia si se ajustan cantidades o precios. Sincronizar ambos móviles. Sustituye el tachado. |
| RF-07 | R | Persistir una sola lista compartida en servidor y recuperarla al abrir desde cualquiera de los dos móviles. |
| RF-08 | P | Crear una nueva compra con confirmación antes de borrar. |
| RF-09 | R | Mantener una única compra compartida, con ambos destinos CASA y ABUELA visibles en cada vista según estado, subtotales por destino y total general. No mezclar cantidades entre destinos. |
| RF-10 | R/P | R: permitir producto de nombre libre si no figura en catálogo. P: precio de estantería opcional; mostrar precio pendiente y total parcial si no hay precio. |
| RF-11 | P | Mostrar fecha del precio y distinguir unidad, kg y estimación por paquete. |
| RF-12 | P | Buscar sin exigir tildes o mayúsculas; evitar elegir automáticamente variantes ambiguas. |
| RF-13 | R | Abrir directamente la lista sin registro, usuario, contraseña ni pantalla de login. |
| RF-14 | R | Sincronizar automáticamente las incorporaciones de ambos móviles; ambos muestran la misma lista y total sin acción manual. |
| RF-15 | P | Gestionar cambios simultáneos sin pérdidas ni duplicaciones por reintento; informar cuando una operación no se haya guardado. |
| RF-16 | R | Antes de añadir productos, elegir CASA o ABUELA en un selector persistente durante la incorporación. Todos los nuevos artículos se asignan al destino seleccionado hasta que se cambie; el selector no filtra por destino ninguna vista. |
| RF-17 | R/P | R: devolver cantidades del carro a pendientes o descartarlas según elección, sincronizar; al recoger menos, mantener la diferencia pendiente o descartarla (v0.16/v0.17). P: al añadir nuevas cantidades de un producto recogido, conservar las recogidas y añadir solo las nuevas a pendientes; concretar transiciones mixtas. |
| RF-18 | P | Mantener selección de destino independiente en cada móvil, para que ambos puedan añadir a destinos diferentes sin interferirse. |

| RF-19 | R | Pulsar + en un producto existente añade una unidad (o cantidad en su modalidad de venta) al destino activo. Si no había asignación en ese destino, crearla; nunca modificar la cantidad del otro destino. No requiere buscar el producto otra vez. |
| RF-20 | R | En productos a granel permitir introducir peso en kg o número entero de piezas con peso medio documentado. El importe por piezas se identifica como estimado; si falta peso medio no inventar valor. |
| RF-21 | P | Mostrar un único renglón visual por producto, con cantidades e importes CASA y ABUELA; botón − afecta solo al destino activo y se desactiva si su cantidad es cero. |

| RF-22 | R | Dos pantallas o vistas seleccionables, PENDIENTES y EN EL CARRO, de la misma compra. La primera solo muestra lo que falta por recoger; la segunda lo ya recogido. |
| RF-23 | P | Mostrar importe estimado pendiente, importe estimado en el carro y presupuesto global constante al cambiar de estado sin modificar cantidades o precios, con contador de progreso; distinguir coste estimado de importe pagado. |

| RF-24 | R | Al seleccionar un producto para recogerlo, poder aumentar o disminuir la cantidad efectivamente recogida de CASA y ABUELA, incluida asignación nueva a un destino con cero. Confirmar las cantidades elegidas, no las originalmente previstas. Recalcular importes y sincronizar el resultado. |
| RF-25 | R/P | R: controles de cantidades y confirmación desplegables, elegir si descartar el resto o mantenerlo pendiente al recoger menos; cero recogido no genera línea en el carro. P: panel precargado y cancelación sin cambios; detalles de interfaz y operaciones mixtas. |
| RF-26 | R | Editar cantidades ya recogidas desde EN EL CARRO mediante desplegable por CASA/ABUELA; respetar modalidad de venta y precio aplicable, confirmar y sincronizar. |

| RF-27 | R | Por defecto mostrar nombre, precio unitario si consta y cantidad prevista, con controles de recogida ocultos. Pulsar fila despliega las cantidades por destino y confirmación; colapsar sin perder datos confirmados. |
| RF-28 | R | Durante la compra, ofrecer + AÑADIR PRODUCTO; buscar catálogo y añadir un producto no previsto con destino/cantidad. Si no existe, permitir escribir nombre libre y conservarlo para identificarlo tras el ticket. |
| RF-29 | R | Permitir subir el ticket de Mercadona desde la aplicación tras cada compra; asociarlo a la compra correspondiente y conservar original en almacenamiento privado. |
| RF-30 | R | No integrar agentes IA en la app. Diseñar lector y buscador basados en reglas y catálogo tras estudiar 4–5 tickets; extraer y validar sin inventar datos. |
| RF-31 | P | Subir PDF o foto, extracción de texto PDF y OCR convencional cuando sea necesario; validar suma, duplicados y correspondencias antes de actualizar catálogo; revisión de excepciones por responsable. |
| RF-32 | P | Para imprevistos en tienda, permitir añadir directamente a EN EL CARRO si ya se cogió, o PENDIENTES si todavía no; precio de estantería voluntario, diferenciado de precio observado en ticket. |

| RF-33 | R | FINALIZAR COMPRA: si hay pendientes, elegir conservarlos para próxima compra o eliminarlos, sin registrarlos como comprados. |
| RF-34 | R/P | R: conservar compra realizada en histórico y trasladar pendientes con destino y cantidad si se elige conservarlos; P: identificador, instantánea y apertura atómica de nueva lista (diseño técnico). |
| RF-35 | R/P | R: permitir subir ticket después de la compra sin elegir compra previamente; analizarlo primero y permitir seleccionar y confirmar una compra realizada. P: no bloquear nueva lista por lectura fallida y definir recuperación de excepciones. |
| RF-36 | R | Histórico privado de compras realizadas por fecha; consultar productos comprados y gastos, con estimación y total real cuando verificado, estado de ticket y desglose CASA/ABUELA confirmado o explícitamente estimado. |
| RF-37 | P | Comparar importe estimado del carro al cierre con total real del ticket; no asignar diferencia no conciliada a un destino por defecto. |

| RF-38 | R | Tras lectura y validación del ticket, mostrar pregunta «¿A qué compra corresponde este ticket?» y permitir elegir una compra realizada anterior. Solo asociar tras confirmación explícita. |
| RF-39 | P | Ordenar compras candidatas por fecha/hora/importe si disponibles, sugerir coincidencia sin imponerla y mostrar estimado/fecha; si ninguna corresponde, permitir dejar ticket sin vincular. |
| RF-40 | P | Mantener estado del ticket recibido, lectura validada y pendiente de vínculo por separado; detectar duplicados, impedir vinculación doble y ofrecer revisión/corrección explícita de errores. |

| RF-41 | R | Pantalla de inicio con tres apartados: HACER LA COMPRA, SUBIR TICKET y MIS COMPRAS; sin registro ni menús de administración. |
| RF-42 | R | Abrir una compra anterior y consultar productos adquiridos y gasto registrado; conservar cantidades, fecha e importes históricos, sin sustituirlos por precios actuales. |
| RF-43 | P | Filtros sencillos de semana, mes y año y resumen por destino; diferenciar gastos verificados de estimaciones y evitar dobles contabilizaciones. |

| RF-44 | R | Mostrar productos habituales automáticamente dentro de HACER LA COMPRA, a partir de compras anteriores mediante conteo convencional, sin IA ni favoritos manuales. |
| RF-45 | R | Incorporar voluntariamente un producto habitual al destino activo, usando precio de referencia, controles y modalidad de cantidad acordados; no añadirlo sin acción del usuario. |
| RF-46 | P | Ordenar sugerencias por frecuencia en compras distintas y recencia, con un número reducido de resultados; excluir pendientes no comprados, referencias no identificadas y duplicados. Mostrar estado vacío si no hay historial suficiente. |

| RF-47 | R | Tras validar ticket, detectar cambio de precio de una referencia existente comparable y mostrar alerta con precio anterior aceptado y nuevo observado. |
| RF-48 | R | Mantener precio de referencia hasta aceptación explícita; aceptar actualiza catálogo compartido y siguientes estimaciones; no modificar precio real observado ni histórico cerrado. |
| RF-49 | P | Campana de avisos en inicio, contador pendiente, variación absoluta/porcentual, aceptar individualmente o todos los cambios vigentes y comparables. |
| RF-50 | P | Controlar observaciones antiguas, duplicadas, alertas sustituidas, promociones y discrepancias de formato; proteger aceptación concurrente; recálculo de lista abierta aprobado en RF-55. |

| RF-51 | R | Centralizar cambios de precios y nuevos productos pendientes de identificar/incorporar en un apartado AVISOS, accesible a ambos móviles. |
| RF-52 | R | Mostrar producto nuevo detectado en ticket validado, denominación literal, precio observado y nombre familiar editable; aceptar y guardar incorporación/alias para búsqueda futura. |
| RF-53 | P | Ofrecer candidatos de producto existente o alta nueva, dejar pendientes casos ambiguos, prevenir duplicados y conservar asignaciones de compra al resolver un provisional. |
| RF-54 | P | Mostrar contador conjunto de avisos pendientes en campana de inicio; distinguir tipos y sincronizar resoluciones. |

| RF-55 | R | Aceptar un cambio de precio recalcula automáticamente presupuesto de lista activa y subtotales CASA/ABUELA en ambos móviles; mantener cantidades, destinos y estados, no alterar compras cerradas ni importes de ticket. |
| RF-56 | P | Aplicar también nueva referencia a estimaciones de productos ya en el carro durante compra abierta, distinguiendo importes reales conocidos y estimados; definir política exacta. |

| RF-57 | R | Permitir introducir voluntariamente precio provisional en tienda desde desplegable de producto; confirmarlo, recalcular presupuesto de esa compra y sincronizar ambos móviles, sin alterar referencia del catálogo. |
| RF-58 | R | Diferenciar precio de catálogo, provisional de compra y real observado en ticket. Verificar con ticket y generar alerta comparable si difiere de referencia aceptada; publicar cambio definitivo solo al aceptar. |
| RF-59 | P | Mostrar base de precio y etiqueta de provisional; permitir restaurar referencia, validar entrada, resolver precedencia frente a cambios de catálogo y alcance por producto/destino. No arrastrar provisional a siguiente compra. |

| RF-60 | R | En EN EL CARRO, aumentar/reducir cantidades y corregir reparto CASA/ABUELA; elegir si las unidades retiradas se eliminan de la compra o se devuelven a pendientes. Conservar destino/modalidad al devolver y recalcular presupuesto. |
| RF-61 | P | Definir confirmación de transiciones mixtas (reasignación frente a retirada física, nuevas cantidades frente a pendientes existentes), consistencia concurrente y cancelación sin cambios. |

| RF-62 | R | Aplicar la misma elección de conservar pendientes o no comprar al recoger inicialmente menos de lo previsto y al retirar cantidades del carro; conservar destinos y modalidad de la diferencia, recalcular importes y sincronizar. |

| RF-63 | R | Permitir texto libre para añadir productos no encontrados tanto al preparar la lista como durante la compra, con cantidad y destino, incluso sin precio conocido; conservar provisional para conciliación posterior. |
| RF-64 | R | Arrancar con catálogo parcial de tickets validados, sin exigir listas históricas adicionales; ampliarlo mediante confirmación de nuevas referencias/alias desde AVISOS. |

| RF-65 | R | Para paquete de peso variable identificado, estimar importe por paquete con media de los últimos paquetes comprados de la misma referencia; mostrar aproximación y permitir precio provisional de etiqueta en compra actual. No inferir EUR/kg ni alertar por diferencias de importes sin base comparable. |
| RF-66 | P | Definir ventana de muestras, mínimo, redondeo, deduplicación, actualización de media y representación de distintos importes manuales por paquete. |

| RF-67 | R | Para granel por piezas, usar peso medio aproximado de fuente fiable documentada y afinar con peso real y recuento real de piezas correspondientes cuando estén disponibles. No exigir pesaje individual ni entrada adicional obligatoria; permitir añadir piezas sin importe estimado si falta referencia fiable. |
| RF-68 | P | Definir fuentes específicas, validación de variedad/formato, cálculo ponderado, mínimo de observaciones, ventana, redondeo, actualización y pasos de kg; conservar trazabilidad y estimaciones cerradas. |

| RF-69 | R | La aplicación será una PWA móvil instalable con soporte de notificaciones push, también cuando no esté abierta en dispositivos compatibles y con permiso. |
| RF-70 | R | Mantener acceso y funciones principales, incluidos AVISOS, cuando el permiso push no esté concedido o el dispositivo no sea compatible. |
| RF-71 | P | Solicitar permiso en configuración inicial mediante acción explícita; agrupar notificaciones de novedades relevantes, abrir la sección correspondiente, evitar exposición de datos privados y gestionar suscripciones por dispositivo. Tipos aprobados RF-72; cadencia por aprobar. |

| RF-72 | R | Soportar notificaciones de cambios de precios, nuevos productos, tickets pendientes y compra finalizada desde el otro teléfono; no notificar cada alta de producto en lista ni modificación de cantidad. |
| RF-73 | R | Ofrecer apartado CONFIGURACION para elegir tipos de notificaciones que se desean recibir; mantener acceso sin cuentas y AVISOS internos independientes de preferencias push. |
| RF-74 | P | Preferencias por dispositivo, interruptores individuales y maestro, persistencia automática tras confirmación del servidor, acceso auxiliar mediante rueda dentada; respetar permiso del sistema, definir valores iniciales y cadencia de recordatorios. |

No hay compra, pago ni pedido en línea. Las funciones P requieren validación.
