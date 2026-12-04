# 09 — Casos de prueba

Escenarios documentales de aceptación futura. No ejecutados contra una aplicación.

| ID | Entrada | Resultado esperado |
|---|---|---|
| CP-01 | Buscar kéfir / kefir | Candidatos equivalentes, conservando variante |
| CP-02 | 4 envases a 1,10 EUR | 4,40 EUR |
| CP-03 | 0,900 kg a 2,90 EUR/kg | 2,61 EUR |
| CP-04 | 1,818 kg a 2,20 EUR/kg | 4,00 EUR tras redondeo |
| CP-05 | Paquete sin peso ni tarifa | No inventar EUR/kg |
| CP-06 | Producto sin precio | Total parcial, aviso visible |
| CP-07 | Misma referencia para CASA y ABUELA | Líneas diferenciadas y subtotales correctos dentro de una sola lista visible |
| CP-08 | Confirmar recogida completa de un producto sin ajustar cantidad | Desaparece de PENDIENTES y aparece en EN EL CARRO; conserva destino, cantidad e importe; presupuesto global sin cambios |
| CP-09 | Reingestar mismo ticket y línea | No duplicar observación |
| CP-10 | Ingestar ticket antiguo | No sobrescribir último precio válido |
| CP-11 | Nombre ambiguo o formato no confirmado | Mostrar candidatos o solicitar revisión |
| CP-12 | Cerrar y abrir app | Recuperar la lista compartida persistente |
| CP-13 | Borrar lista | Solicitar confirmación si se aprueba función |
| CP-14 | Cantidad cero, negativa o inválida | Rechazo o eliminación explícita |
| CP-15 | Suma de ticket no conciliada | Ingesta pendiente; no actualizar catálogo |
| CP-16 | A abre y B abre desde móviles configurados | Misma lista sin registro, usuario ni contraseña |
| CP-17 | A añade un producto mientras B tiene la app abierta | B ve el cambio automáticamente; ambos totales coinciden |
| CP-18 | A y B añaden referencias distintas simultáneamente | Se conservan ambas incorporaciones |
| CP-19 | Reintento de una operación ya confirmada | No duplicar la incorporación |
| CP-20 | B vuelve a abrir después de cambios de A | Recupera estado central sin sincronización manual |
| CP-21 | Petición sin acceso autorizado al endpoint de lista | Rechazo; no se lee ni modifica la lista (propuesta de seguridad) |
| CP-22 | Elegir CASA y añadir dos productos distintos | Ambos reciben destino CASA sin volver a elegir |
| CP-23 | Cambiar a ABUELA y añadir otro | Nuevo artículo ABUELA; los anteriores siguen visibles y conservan destino |
| CP-24 | 2 envases CASA y 1 ABUELA a 1,10 EUR | CASA 2,20; ABUELA 1,10; total 3,30 EUR |
| CP-25 | A confirma recogida completa sin ajustes mientras B tiene pendientes abiertos | El producto desaparece de pendientes en B y aparece en su carro; presupuesto intacto |
| CP-26 | A tiene CASA seleccionado y B ABUELA | Cada incorporación usa su destino explícito (selección local propuesta) |
| CP-27 | Abrir nuevo chat con mensaje de reanudación | Agente consulta main, estado, registro de sesiones, reglas y decisiones; continúa desde siguiente paso sin inventar historial |
| CP-28 | Añadir más cantidad de producto recogido o devolverlo a pendientes | Nuevas unidades pendientes y antiguas recogidas, o devolución según propuesta pendiente de validación |

| CP-29 | CASA: añadir 1 kéfir; cambiar a ABUELA y pulsar + sobre el mismo producto | CASA 1 (1,10 EUR), ABUELA 1 (1,10 EUR), total 2 (2,20 EUR); no volver a buscar |
| CP-30 | Con CASA 1 y ABUELA 1, pulsar + con ABUELA activo | CASA 1, ABUELA 2, total 3,30 EUR |
| CP-31 | Cambiar a CASA y pulsar + | Incrementar solo CASA; ABUELA queda intacta |
| CP-32 | Pulsar − con destino activo sin cantidad | No restar de otro destino; control desactivado (propuesta) |
| CP-33 | Introducir 0,850 kg de mango a 2,90 EUR/kg | 2,47 EUR con redondeo monetario a céntimos |
| CP-34 | Introducir 2 mangos con peso medio hipotético de 0,425 kg/pieza y 2,90 EUR/kg | Peso estimado 0,850 kg, importe aproximado 2,47 EUR; peso solo de prueba |
| CP-35 | Producto a granel sin peso medio fiable; elegir piezas | No inventar peso ni precio; ofrecer kg o importe pendiente |
| CP-36 | Dos móviles incrementan el mismo producto hacia destinos distintos | Se conservan ambas asignaciones, sin cruces de destino ni pérdida de cambios |

| CP-37 | Cambiar de PENDIENTES a EN EL CARRO | Solo aparecen los productos correspondientes al estado; ambos destinos conservados |
| CP-38 | Recoger producto de 2,20 EUR de una compra de 10 EUR sin otros recogidos | Pendiente 7,80 EUR, carro 2,20 EUR, presupuesto 10 EUR (propuesta de visualización) |
| CP-39 | Recoger todos los pendientes | Vista pendiente vacía; carro conserva todos los productos y total |
| CP-40 | Reintentar confirmación de recogida ya aplicada | No duplicar producto ni importe |
| CP-41 | Recoger producto asignado a CASA y ABUELA | Conservar o actualizar cantidades de cada destino según elección explícita; recalcular subtotales |
| CP-42 | Devolver producto del carro a pendientes | Desaparece del carro y reaparece en pendientes sin alterar presupuesto (propuesta) |

| CP-43 | 2 leches CASA previstas; confirmar 1 CASA por falta de existencias | En carro 1 (0,83 EUR), nunca 2; decidir explícitamente si la restante se descarta o sigue pendiente (propuesta) |
| CP-44 | 2 leches CASA previstas; confirmar 4 CASA | En carro 4, subtotal CASA 3,32 EUR; no queda cantidad pendiente si se confirma compra completa |
| CP-45 | 2 leches CASA previstas; añadir 1 ABUELA al recoger | En carro 2 CASA y 1 ABUELA; 1,66 y 0,83 EUR; total 2,49 EUR |
| CP-46 | Reducir ambas cantidades a cero | No generar recogida ni coste en carro; resolver si se descarta o queda pendiente (propuesta) |
| CP-47 | Cancelar diálogo de ajuste | Sin cambio de cantidades, estado ni presupuesto (propuesta) |
| CP-48 | A ajusta recogida mientras B añade más del mismo producto | No perder ni duplicar cantidades; detectar conflicto y volver a confirmar con estado actualizado (propuesta) |
| CP-49 | Ajustar cantidad de granel antes de recoger | Recalcular según kg o piezas estimadas sin mezclar modalidades (propuesta) |

| CP-50 | Abrir lista de pendientes | Fila compacta con nombre, precio y cantidad prevista; controles ocultos |
| CP-51 | Pulsar leche y desplegar cantidades | Controles CASA/ABUELA y confirmación visibles; al cerrar no se pierden cambios confirmados |
| CP-52 | Añadir producto conocido no previsto durante la compra | Incorporación con cantidad y destino, precio de catálogo; opción de carro directo propuesta |
| CP-53 | Buscar nombre inexistente y escribirlo libremente | Registrar provisional con literal, cantidad y destino; no inventar precio ni SKU |
| CP-54 | Producto de precio desconocido | Total conocido marcado parcial; no contabilizar precio cero como confirmado (propuesta) |
| CP-55 | Subir ticket al acabar la compra | Original privado recibido sin compra previa; lectura y validación antes de elegir y confirmar compra |
| CP-56 | Subir otra vez mismo ticket | Detectar duplicado; no repetir observaciones de precio (propuesta) |
| CP-57 | PDF digital con líneas a granel y varias unidades | Extraer con reglas y validar importes/total; pendiente probar muestras |
| CP-58 | Foto borrosa o ticket no conciliado | Conservar original y dejar revisión; no actualizar catálogo dudoso (propuesta) |
| CP-59 | Nombre libre con correspondencia de ticket ambigua | Mantener provisional; solicitar revisión, no asignar precio arbitrariamente |
| CP-60 | Vínculo de provisional validado | Alias reutilizable, conservar destino y cantidades y registrar precio observado |
| CP-61 | Ticket sin reparto CASA/ABUELA | No atribuir destinatarios automáticamente; mantener asignaciones registradas |
| CP-62 | Comprobar arquitectura de ingesta | Sin llamadas LLM ni agentes IA en ejecución; validar reglas con tickets de muestra |

| CP-63 | Finalizar con todos los productos recogidos | Archivar una sola compra y abrir nueva lista vacía (propuesta) |
| CP-64 | Finalizar con pendientes y elegir conservar | Trasladar solo pendientes a nueva lista con cantidades/destinos; excluirlos de adquiridos de compra cerrada |
| CP-65 | Finalizar con pendientes y elegir descartar | No trasladar ni contabilizar pendientes como comprados |
| CP-66 | Ambos móviles intentan finalizar simultáneamente | Una sola compra cerrada y una nueva activa; no duplicar ni perder cambios (propuesta) |
| CP-67 | Adjuntar ticket de compra anterior después de empezar otra | Analizar primero; elegir y confirmar compra realizada anterior; no alterar lista activa |
| CP-68 | Ticket falla lectura | Original privado conservado, revisión pendiente, sin actualizar precios dudosos ni bloquear nueva lista (propuesta) |
| CP-69 | Estimado 96,90 EUR y ticket verificado 98,15 EUR | Diferencia 1,25 EUR; no repartir diferencia sin evidencia (propuesta, datos ficticios) |
| CP-70 | Cambiar precio del catálogo tras cierre | Histórico conserva instantánea de estimado y total real originales (propuesta) |
| CP-71 | Ticket con destinos no conciliados | Mostrar total real global y desglose estimado/no asignado, sin inventar reparto (propuesta) |

| CP-72 | Subir ticket sin indicar compra | Guardar recibido con ticket_id, analizar; no asociar aún a compra |
| CP-73 | Lectura correcta y validada | Preguntar a qué compra realizada corresponde; permitir elección y confirmación |
| CP-74 | Hay dos compras del mismo día | Permitir elegir la correcta; sugerencia por hora/importe solo orientativa (propuesta) |
| CP-75 | Lectura no validada | Conservar sin vincular definitivamente; revisión/reintento (propuesta) |
| CP-76 | Usuario no confirma vínculo o ninguna coincide | No modificar compras; conservar ticket pendiente (propuesta) |
| CP-77 | Ticket ya vinculado o compra ya tiene ticket | No duplicar ni sobrescribir silenciosamente; resolver excepción (propuesta) |
| CP-78 | Selección de una compra antigua y confirmación | Guardar vínculo explícito; no modificar la lista activa; preservar asignaciones |

| CP-79 | Abrir pantalla de inicio | Tres apartados HACER LA COMPRA, SUBIR TICKET y MIS COMPRAS sin login ni administración |
| CP-80 | Abrir MIS COMPRAS y seleccionar compra anterior | Consultar productos comprados, cantidades, destinos e importes registrados |
| CP-81 | Consultar compra con ticket pendiente y otra validada | Distinguir estimación de gasto real verificado |
| CP-82 | Consultar gastos de un periodo | Resumen sin duplicar compra y ticket; separar importes estimados/no asignados (filtros propuestos) |
| CP-83 | Actualizar precio de catálogo de un artículo ya comprado | Detalle histórico conserva precio de referencia y datos conciliados originales |

| CP-84 | Producto adquirido en varias compras realizadas | Aparece en sugerencias habituales según frecuencia, sin configuración manual |
| CP-85 | Pulsar + de habitual con ABUELA activa | Añadir al destino ABUELA, conservar CASA |
| CP-86 | Habitual vendido al peso | Respetar modalidad kg/piezas y cantidad confirmada |
| CP-87 | Compra y ticket vinculado contienen el mismo producto | No duplicar frecuencia (propuesta de conteo por compra distinta) |
| CP-88 | Producto previsto pero no comprado | No incrementar frecuencia |
| CP-89 | Abrir habituales sin pulsar ningún producto | Lista compartida no cambia |
| CP-90 | Catálogo cambia precio de un habitual | Mostrar precio de referencia actual; histórico no se modifica |
| CP-91 | Historial vacío o escaso | Estado vacío o sección oculta, buscador disponible (propuesta) |

| CP-92 | Ticket validado registra 1,20 EUR frente a 1,10 aceptado (ejemplo ficticio) | Alerta anterior/nuevo; catálogo permanece 1,10 hasta aceptar; ticket registra 1,20 |
| CP-93 | Aceptar alerta vigente | Precio de referencia pasa a 1,20; ambos móviles sincronizados; no altera histórico |
| CP-94 | Observación igual a referencia aceptada | No generar nueva alerta de cambio |
| CP-95 | Mango pesa más pero conserva EUR/kg | No generar alerta por cambio de importe total debido al peso |
| CP-96 | Ticket antiguo o duplicado | No retroceder referencia ni duplicar alertas (propuesta técnica) |
| CP-97 | Precio observado más reciente sustituye alerta previa | Impedir aceptar alerta obsoleta; revisar propuesta vigente (propuesta) |
| CP-98 | Aceptar todos | Validar cada alerta vigente, informar resultado y mantener las no válidas sin actualización (propuesta) |
| CP-99 | Cerrar compra sin pendientes | No preguntar qué hacer con pendientes; histórico conserva recogidos |
| CP-100 | Reingestar ticket o ambos móviles aceptan misma alerta | No duplicar observaciones ni aplicar dos veces el cambio (propuesta técnica) |

| CP-101 | Existen alertas de precio y productos nuevos | Ambos tipos accesibles en un único apartado AVISOS |
| CP-102 | Ticket validado contiene producto nuevo | Mostrar literal, precio observado/base y nombre familiar editable para confirmar alta |
| CP-103 | Confirmar nombre familiar e incorporación | Producto/alias disponible en búsquedas de ambos móviles |
| CP-104 | Nombre familiar nuevo corresponde a producto existente | Vincular alias confirmado sin crear referencia duplicada (propuesta) |
| CP-105 | Coincidencia de nombre ambigua o precio no verificable | No inventar equivalencia ni precio; dejar pendiente (propuesta) |
| CP-106 | Reintentar ticket o aceptar alta simultáneamente | No duplicar producto, alias ni observación (propuesta técnica) |
| CP-107 | Resolver provisional de compra realizada | Conservar cantidades y destinos; no alterar histórico sin conciliación explícita (propuesta) |
| CP-108 | Aceptar alta con precio inicial verificable | Registrar referencia inicial aceptada; cambios futuros requieren alerta (propuesta) |

| CP-109 | Lista activa tiene 4 envases a 1,10 EUR; aceptar 1,20 EUR | Total pasa de 4,40 a 4,80 sin reincorporarlos; ejemplo ficticio |
| CP-110 | 3 envases CASA y 1 ABUELA; aceptar 1,20 EUR | CASA 3,60 EUR, ABUELA 1,20 EUR; cantidades y destinos intactos |
| CP-111 | A acepta precio con B consultando lista | Ambos ven referencia y presupuesto recalculados automáticamente |
| CP-112 | Hay compras cerradas con precio anterior | Conservar estimados históricos y precios reales |
| CP-113 | Ticket leído pero alerta aún no aceptada | Presupuesto sigue usando referencia aceptada anterior |
| CP-114 | Aceptación durante cierre o edición simultánea | No perder cambios ni modificar compras cerradas; consistencia de versiones (propuesta técnica) |

| CP-115 | Introducir precio provisional 1,20 para 4 envases con referencia 1,10 | Estimado de esa compra 4,80 EUR; referencia de catálogo sigue 1,10 (datos ficticios) |
| CP-116 | No introducir precio en tienda | Usar referencia aceptada o precio pendiente; no impedir recogida |
| CP-117 | A confirma precio provisional mientras B consulta lista | Ambos ven estimación actualizada; catálogo intacto |
| CP-118 | Ticket validado coincide con provisional y difiere de referencia | Registrar gasto real y generar alerta frente al precio aceptado; no publicar sin aceptación |
| CP-119 | Precio provisional con modalidad kg | Validar base y calcular con peso; no confundir precio/kg con importe de línea |
| CP-120 | Iniciar siguiente compra tras cierre con provisional | No arrastrar precio temporal; usar referencia aceptada (propuesta) |
| CP-121 | Aceptar alerta de catálogo mientras hay ajuste provisional | Resolver precedencia explícita sin perder ajuste ni alterar histórico (propuesta) |

| CP-122 | Editar desde carro 3 CASA y 1 ABUELA, retirar 2 CASA y descartar | Carro 1 CASA y 1 ABUELA; total de estos artículos 2,20 EUR a 1,10 EUR/ud. |
| CP-123 | Mismo ejemplo, devolver 2 CASA a pendientes | Carro 2,20 EUR, pendientes 2,20 EUR CASA; total 4,40 EUR; sin duplicados |
| CP-124 | Cambiar reparto de una unidad del carro de CASA a ABUELA | Mantener cantidad total, recalcular subtotales sin crear pendiente por mera reasignación |
| CP-125 | Retirar todas las unidades del carro | No mostrar fila vacía; conservar pendientes si se elige devolver |
| CP-126 | Aumentar cantidad recogida desde carro | Actualizar presupuesto y destinos; distinguir pendientes existentes de extras (detalle propuesto) |
| CP-127 | Ambos móviles editan el mismo producto simultáneamente | Evitar pérdida/duplicación; control de conflicto propuesto |
| CP-128 | Cancelar edición sin confirmar | Mantener estado, cantidades y presupuesto (propuesta) |

| CP-129 | 4 botellas a 0,83 EUR, recoger 2 y conservar diferencia | Carro 1,66 EUR, pendientes 1,66 EUR, total 3,32 EUR |
| CP-130 | Mismo ejemplo y descartar diferencia | Carro 1,66 EUR, pendientes cero, total 1,66 EUR |
| CP-131 | Recoger cero y conservar o descartar | No crear línea de carro; mantener o retirar pendientes según elección |
| CP-132 | Recogida parcial con CASA/ABUELA | Conservar destinos y modalidad de las diferencias; no duplicar unidades; sincronizar |
| CP-133 | Recoger cantidad prevista completa sin faltantes | No preguntar qué hacer con diferencia inexistente |
| CP-134 | Recogida parcial de producto con recogidas anteriores | Conservar recogidas previas y cantidades pendientes correspondientes, sin doble conteo |

| CP-135 | Catálogo inicial parcial, usuario prepara lista en casa y no encuentra producto | Puede añadir nombre libre con cantidad/destino, sin precio obligatorio |
| CP-136 | Solo se aportan tickets históricos, sin listas correspondientes | Analizar referencias y precios verificables; no inventar destinos ni nombres familiares |
| CP-137 | Ticket vinculado a compra con nombre libre, equivalencia confirmada | Guardar alias reutilizable; siguiente búsqueda encuentra producto y precio aceptado si consta |
| CP-138 | Nombre libre sin correspondencia inequívoca en ticket | Conservar pendiente de identificar; no forzar equivalencia ni precio |

| CP-139 | Bloque de artículos con cantidades múltiples y nombre con números | Separar cantidad de venta de formato; validar tarifa por cantidad |
| CP-140 | Granel con y sin cantidad impresa | Extraer kg/tarifa/importe; conservar cantidad nula si no figura |
| CP-141 | PARKING seguido de horas dentro del bloque | Incluir importe en cuadre; excluir servicio de catálogo y habituales |
| CP-142 | Una descripción con varios paquetes de diferente importe sin peso | Conservar líneas independientes; no generar falsa alerta de tarifa |
| CP-143 | Granel cambia peso pero no tarifa | No generar cambio de precio por kg |
| CP-144 | Dos tickets comparten número de operación | No deduplicar por operación sola; comprobar identidad de factura privada |
| CP-145 | Precio de una unidad cambia con formato no verificado | Dejar revisión de base/identidad, no actualizar automáticamente |
| CP-146 | Formato desconocido, descuento o devolución no soportados | Bloquear publicación dudosa; revisión conservando original |
| CP-147 | Línea de peso agregado sin recuento de piezas | No estimar peso por pieza a partir del agregado |

| CP-148 | Tres paquetes comparables de 3,31; 3,10; 3,25 EUR | Media aproximada 3,22 EUR/paquete; dos estimados 6,44 EUR si esas son las muestras elegidas |
| CP-149 | Paquetes de peso variable con diferentes importes sin peso | No alertar por cambio de tarifa ni inventar EUR/kg |
| CP-150 | Introducir importe provisional de etiqueta en paquete | Ajustar estimación de compra concreta; no cambiar tarifa general ni histórico |
| CP-151 | No hay observaciones fiables o cantidades verificables | Precio pendiente; no inventar media; permitir añadir |
| CP-152 | Observación duplicada, variante diferente o devolución | Excluir del cálculo según reglas propuestas; mantener evidencia |
| CP-153 | Varios paquetes con distintos importes de etiqueta | Permitir representar importes diferentes sin duplicar cantidades ni alterar destino (propuesta) |

| CP-154 | Granel por piezas con peso medio fiable | Estimar kg y total usando peso medio documentado y tarifa EUR/kg; indicar aproximación |
| CP-155 | Granel por piezas sin peso medio fiable | Permitir añadir cantidad/destino sin valoración, marcar presupuesto parcial |
| CP-156 | Ticket contiene peso agregado y cantidad de línea 1, sin recuento real | No deducir peso por pieza |
| CP-157 | Peso real y recuento real conciliados y compatibles | Admitir observación para afinar peso medio; conservar procedencia |
| CP-158 | Recuento previsto no confirmado, variante distinta o duplicado | No usarlo para afinar media (criterio técnico propuesto) |
| CP-159 | Ajustar referencia de peso medio | No generar aviso de tarifa ni alterar compra cerrada; actualización de estimaciones activas por definir |

| CP-160 | Dos móviles incrementan el mismo producto simultáneamente | Ambos incrementos se conservan; no sobrescribir ni duplicar (prueba técnica pendiente) |
| CP-161 | Un móvil cierra mientras otro edita la misma compra | No perder ni transferir silenciosamente cambios; resolver conflicto según versión |
| CP-162 | Se reintenta aceptar aviso o cerrar tras error de red | Operación idempotente, sin duplicar compra, precio ni observación |
| CP-163 | Consultar habituales tras cargar ticket vinculado a compra existente | Contar referencia una vez por compra distinta; no duplicar histórico |
| CP-164 | Solicitud de lista o subida sin autorización de dispositivo | Rechazar; no exponer datos ni credenciales |

| CP-165 | Instalar PWA en móvil compatible | Icono en pantalla de inicio y apertura como aplicación |
| CP-166 | Activar notificaciones mediante acción y conceder permiso | Suscripción del dispositivo autorizada; recibir aviso de prueba incluso con app cerrada (pendiente de probar) |
| CP-167 | Denegar o revocar permiso | Lista, histórico, subida y AVISOS internos siguen funcionando |
| CP-168 | Pulsar notificación | Abrir destino autorizado; no exponer datos si acceso revocado (propuesta) |
| CP-169 | Varias novedades o reintentos de envío | Agrupar y evitar duplicación según política aprobada; no perder avisos internos (propuesta) |
| CP-170 | Dispositivo incompatible o suscripción caducada | Manejar indisponibilidad sin bloquear uso; recuperar suscripción con permiso cuando proceda |
| CP-171 | Notificación visible en pantalla bloqueada | No mostrar información privada según política propuesta; claves y endpoints protegidos |

| CP-172 | Cambiar preferencia de un tipo en configuración | Guardar elección y filtrar futuros envíos de ese tipo; avisos internos intactos |
| CP-173 | Desactivar cambios de precio en A y mantenerlos en B | A no recibe nuevos push de ese tipo, B puede recibirlos; lista compartida intacta (diseño por dispositivo) |
| CP-174 | Desactivar todos los tipos | No enviar nuevos push; mantener lista, histórico, subida y AVISOS |
| CP-175 | Cerrar compra desde A | Avisar a B si habilitado, no a iniciador (propuesta de destinatario) |
| CP-176 | Añadir producto a lista o modificar cantidad | No generar push por esas acciones |
| CP-177 | Ticket pendiente se vincula antes de recordatorio | No enviar recordatorio obsoleto (propuesta) |
| CP-178 | Preferencia habilitada, permiso del sistema denegado | No prometer entrega; funciones internas intactas |
| CP-179 | Falla guardado de preferencias o se reabre app | No afirmar persistencia hasta confirmación; recuperar preferencias guardadas (propuesta) |

| CP-180 | Refrescar lista abierta en dos móviles y pasar a segundo plano | Refresco propuesto 10 s solo en primer plano y al volver; manejo de errores y cuotas |
| CP-181 | Escritura concurrente de incrementos y cierre | Conservar operaciones válidas o resolver conflicto; no crear compra duplicada |
| CP-182 | Fallo de escritura tras enviar operación, respuesta perdida | Reintento con mismo ID; no confirmar ni aplicar dos veces |
| CP-183 | Sin conexión durante edición | Mostrar estado no actualizado; no confirmar escritura sin servidor |
| CP-184 | Actualizar precio de catálogo con provisional activo | Respetar provisional en esa compra, no trasladar a siguiente ni alterar cerrada |
| CP-185 | Calcular habituales con ticket inicial y compra vinculada | Contar compra distinta una vez, aplicar ventana y máximo propuestos |
| CP-186 | Observación antigua o nueva revierte a referencia aceptada | No aceptar alerta obsoleta ni retroceder precio; conservar histórico |
| CP-187 | Ticket validado sin destino inequívoco | Mantener importe sin asignar, sin repartir automáticamente |
| CP-188 | Permiso Drive insuficiente o archivo supera límite | Informar y conservar estado recuperable; no exponer archivo ni fingir subida |
| CP-189 | Recordatorio diario con ticket ya vinculado o preferencia desactivada | No enviar nuevo recordatorio; avisos internos intactos |
| CP-190 | Dos paquetes de precio diferente y media disponible | Aplicar importes provisionales exactos confirmados, no tarifa falsa |
| CP-191 | Acceso revocado o enlace de alta reutilizado | Rechazar, no exponer datos; configuración nueva solo autorizada |

Los precios usados en ejemplos no garantizan la tarifa vigente. Revisión privada de la primera fuente: 49 líneas de producto, 45 descripciones distintas, varias unidades y productos a peso. No se incluye el original.

Estudio v0.19: siete PDF revisados, extracción local de estudio de 225 líneas de producto más cuatro servicios, siete sumatorios y 52 multiplicaciones explícitas correctas. Estos resultados no equivalen a ejecución de los casos CP ni a validación independiente de un lector de producción. Fotos/escaneos, descuentos, devoluciones, identidad de productos, concurrencia y seguridad no probados.

## Evidencia ejecutada v0.27 (alcance limitado)
Base nativa: 10 cabeceras y 14 parámetros comprobados, permisos propietario, escritura agrupada de dos filas ficticias LISTA_ACTIVA/COMPRAS, lectura y limpieza verificada. Prueba de infraestructura básica, no ejecución de CP-160/161/162/181/182 de concurrencia, cierre o idempotencia. G2 pendiente; no declarar casos de software superados.

## Evidencia piloto 2026-12-03 v0.29
Captura del responsable de la primera prueba Apps Script: CORRECTO — solapamiento observado, esperado 8, real 8, 10 solicitudes correctas, 2 reintentos detectados, 0 fallos y ocho identificadores únicos. Superado piloto de bloqueo y deduplicación de incrementos en una fila, no CP de producción ni G2. Segundo piloto preparado para 11 comprobaciones de integridad (incluye cierre, lote inválido, versión, respuesta perdida y reintentos), pendiente de ejecución. No confundir resultados de un ensayo aislado con autenticación y ruta de backend reales.

## Evidencia piloto 2026-12-03 v0.30
Captura del responsable: resultado CORRECTO - sin solapamiento observado, 11/11 comprobaciones funcionales correctas. Lectura directa de TEST_G2_LISTA, TEST_G2_COMPRAS y TEST_G2_OPERACIONES confirma compra B, versión 0, 4 pendientes y carro 0; único cierre de A con 2 recogidos, versión de cierre 5; cinco operaciones aceptadas (a, b, recoger, perdida, cerrar), sin registros duplicados ni de operaciones rechazadas. Las comprobaciones de rechazo de lote y respuesta perdida corresponden a simulaciones del banco, no a fallo de red real. El ensayo no demuestra concurrencia de batchUpdate porque solapamiento_observado=false; el piloto anterior sí observó solapamiento con contador de una fila. No se ha modificado la base real. G2 pendiente de solapamiento con escritura agrupada, ruta autenticada real y pruebas de producción.

## Evidencia piloto 2026-12-03 v0.31
Nueva ejecución del segundo piloto, 2026-12-03: captura ampliada del responsable muestra CORRECTO - solapamiento observado, 11/11 comprobaciones correctas y solapamiento_observado=true. Lectura directa de TEST_G2_LISTA, TEST_G2_COMPRAS y TEST_G2_OPERACIONES confirma B, versión 0, 4 pendientes y carro 0; único cierre A con 2 recogidos, versión de cierre 5; cinco operaciones aceptadas (b, a, recoger, perdida, cerrar), sin duplicados. Orden de incrementos inverso al ensayo anterior, resultado idéntico. Superado piloto de integridad con solapamiento observado, no prueba de la futura API ni fallo de red real. No modificar código ni repetir piloto. G2 pendiente de acceso autenticado y operaciones de negocio reales. Base real intacta; ingesta deshabilitada.

## Prueba local simulada v0.36
Sintaxis Python validada y tres casos de flujo con respuestas de red y credenciales ficticias sustituidas por mocks: éxito esperado, falta de rechazo sin token y resultado distinto. No se ha ejecutado OAuth ni validado callback con Google real; no acreditar conexión ni G2.

## Evidencia de acceso externo v0.37
2026-12-04: salida de CMD aportada por responsable confirma acceso Solo yo por declaración, rechazo sin token HTTP 401, autorización OAuth real en Windows, HTTP 200 y resultado exacto del estado ficticio (B, versión 0, 4 pendientes, carro 0, ok true, entorno PRUEBA). Primer ensayo externo de lectura superado. No se repite. No se guardan IDs de implementación, cuenta, códigos, JSON ni tokens en repositorio. Código de prueba solo mantiene token en memoria, no solicita refresh. No se han comprobado rechazo de otra cuenta autenticada, revocación, renovación, acceso del backend Vercel o mutaciones remotas. Scope Drive amplio pendiente de minimizar antes de producción. G2 pendiente; no ingesta.

## Preparación de ensayo remoto v0.38
Preparado ensayo externo de escritura v0.38, sin ejecutar en Google. Añadir pruebas/ESCRITURA_REMOTA.gs al proyecto de pruebas existente, guardar y editar implementación API actual para nueva versión, mantener Solo yo y mismo ID. El script utiliza PRUEBA_SHEET_ID ya configurado, verifica título, crea únicamente TEST_API_LISTA/COMPRAS/OPERACIONES si faltan, valida cabeceras, conserva ejecuciones previas mediante ID único, usa ScriptLock y un batchUpdate atómico para estado, historial y operación. Simula lote inválido y respuesta perdida; no se presenta como fallo de red real. 14 comprobaciones secuenciales en simulación JS con API y bloqueo ficticios correctas (incluida separación entre ejecuciones), no validación de concurrencia real. Cliente Python de ensayo local en preparación/entrega, reutiliza cliente OAuth anterior en misma carpeta. Se esperan 13 comprobaciones funcionales, estado B, versión 0, 4 pendientes, 0 carro, 5 operaciones y 1 cierre A con 2 recogidos; informar solapamiento observado por separado. Sin nuevos scopes previstos, sin guardar tokens, sin modificar base real. G2 pendiente de prueba remota efectiva, permisos de backend, renovación y operaciones reales.

Cliente Python de escritura ya entregado y archivado en pruebas/PRUEBA_ESCRITURA_COMPRA_PADRES.py. Reutiliza el archivo de lectura en la misma carpeta, sin instalar dependencias. Sintaxis validada y 13/13 comprobaciones correctas con respuesta simulada local; no es prueba de red real ni de solapamiento real. Ejecutar en CMD: py "%USERPROFILE%\Downloads\PRUEBA_ESCRITURA_COMPRA_PADRES.py". Previamente actualizar despliegue existente de Apps Script. No repetir lectura previa, no compartir secretos, IDs ni URLs de autorización. Pendiente resultado real de CMD y lectura de pestañas TEST_API_*.

## Evidencia de escritura externa v0.39
2026-12-04: salida CMD aportada por responsable confirma rechazo sin token HTTP 401 y 13/13 comprobaciones de escritura remota correctas, solapamiento observado true. Consulta directa de TEST_API_LISTA/COMPRAS/OPERACIONES agrupada por ID de ejecución confirma compra B, versión 0, 4 pendientes, carro 0, único cierre A con 2 recogidos y versión 5, cinco operaciones únicas (a,b,recoger,perdida,cerrar). Existe además un ensayo parcial aislado A, versión 2, 5 pendientes, 0 carro, dos operaciones a,b y ningún cierre; no interfiere con ejecución completa y no se atribuye causa sin evidencia. No eliminar los ensayos. La pérdida de respuesta y lote inválido fueron simulados intencionalmente. No repetir estos ensayos. No se han escrito datos reales; lectura directa de CONFIGURACION confirma ingesta_habilitada=false. No se publican identificadores, códigos ni tokens. La prueba acredita ruta remota de ensayo, no backend Vercel ni persistencia de autorización ni operaciones de negocio definitivas. G2 pendiente.
