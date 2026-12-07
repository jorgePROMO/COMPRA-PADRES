# Registro cronológico de avances

Registro activo de avances. Historial técnico completo de v0.1–v0.41 conservado en rama de archivo; se mantienen hitos funcionales hasta v0.26. Añadir una entrada por avance sustantivo. No incluir datos personales, conversaciones literales, tickets, enlaces privados ni secretos. Consultar ESTADO-ACTUAL.md para el punto vigente.

## 2026-12-02 — v0.1 — Arranque
- Repositorio público COMPRA-PADRES creado por el responsable; acceso comprobado.
- Documentación inicial: README, AGENTS y 12 documentos temáticos; primer análisis de lista y ticket con equivalencias pendientes y reglas de precio.
- Commit bc4db14. Fase documental abierta; ninguna implementación.

## 2026-12-02 — v0.2 — Lista compartida y acceso directo
- Aprobado: una lista sincronizada y persistente entre ambos móviles; sin cuentas, usuario, contraseña ni login.
- Documentadas alternativas de almacenamiento y protección sin interacción cotidiana; pendientes de validación.
- Commit cdb7d6f. Fase documental abierta.

## 2026-12-02 — v0.3 — Destinos, recogida y continuidad
- Aprobado: selector CASA / ABUELA antes de añadir, activo hasta cambiarlo; una sola lista visible con destinos y subtotales.
- Aprobado: marcar producto recogido y tacharlo, manteniendo presupuesto y sincronizando estado.
- Aprobado: carpeta continuidad con estado, registro acumulativo y mensaje para chats nuevos. AGENTS exige mantenerla al día.
- Propuestas diferenciadas: selector independiente en cada móvil, subtotales en cabecera, reversión y aumento de cantidad de recogidos.
- Documentos funcionales, datos, arquitectura, reglas, pruebas y decisiones actualizados. No hay código ni despliegue.
- Siguiente: cantidades a granel y reglas de recogida/cierre, salvo nueva prioridad del responsable.

## 2026-12-02 — v0.4 — Incremento por destino y granel
- Aprobado: + en producto existente añade al destino activo, creando asignación si antes era cero. Ejemplo: un kéfir CASA y luego + con ABUELA produce una unidad por destino, total dos.
- Aprobado: granel por kg o piezas estimadas con peso medio documentado y aviso de aproximación; no inventar pesos.
- Propuestas: fila visual por producto con desglose, − por destino activo; falta concretar marcado parcial, pesos de referencia, paso de incremento y paquetes variables.
- Requisitos, reglas, modelo, arquitectura, pruebas y continuidad actualizados. Demostración local corregida; no se ha implementado app ni infraestructura.
- Siguiente: recogida de varias unidades/destinos y cierre de compra.

## 2026-12-02 — v0.5 — Pendientes y en el carro
- Aprobado: sustituir tachado por dos pantallas de una única compra. Confirmar recogida retira producto de pendientes y lo muestra en el carro; conserva información, destino y presupuesto; sincroniza ambos móviles.
- D-010 sustituida por D-024; no seguir implementando tachados. Historial de decisiones anteriores conservado.
- Propuestas: importe pendiente y en carro, contador/progreso, devolución por error, conservar cantidades recogidas al añadir nuevas. Demostración local traslada todas las unidades de un producto; granularidad parcial no confirmada.
- Requisitos, reglas, modelo, arquitectura, pruebas y continuidad actualizados. Ninguna aplicación ni infraestructura creada.
- Siguiente: cierre de compra y nueva compra, y validar granularidad/devolución.

## 2026-12-02 — v0.6 — Ajustar cantidades al recoger
- Aprobado: al seleccionar un producto para meterlo en el carro, poder reducir o aumentar cantidades efectivas por destino, incluso añadir para ABUELA cuando solo estaba previsto CASA. Recalcular importes y sincronizar.
- Propuestas: diálogo precargado con controles +/− separados; si se recoge menos, distinguir diferencia descartada de pendiente, cero sin artículo en carro, cancelar sin cambios, editar recogidos y resolver conflictos. Demostración local, no app.
- Actualizadas reglas, modelo, experiencia, arquitectura, pruebas y continuidad. El presupuesto se mantiene solo en traslado sin ajuste; ninguna implementación.
- Siguiente: validar tratamiento de cantidades no recogidas y luego cierre/histórico.

## 2026-12-02 — v0.7 — Desplegables, imprevistos y tickets
- Aprobado: fila de producto compacta; desplegar cantidades y confirmación al seleccionar.
- Aprobado: añadir imprevistos durante compra desde buscador o nombre libre si no existe; subir ticket desde la app tras cada compra.
- Aprobado: no integrar agentes IA en la app; estudiar 4–5 tickets para lector y búsqueda por reglas y catálogo. Solo un ticket revisado hasta ahora; no se ha verificado el lector.
- Propuestas: directo al carro o pendientes, precio opcional de estantería y total parcial, PDF/foto, extracción de texto/OCR convencional, parser determinista, revisión de excepciones y vínculo privado compra-ticket. No inferir destinos de ticket.
- Documentación y continuidad actualizadas. No hay código ni infraestructura.
- Siguiente: cierre/subida/histórico, cantidades restantes, conciliación de imprevistos y estudio de nuevas muestras.

## 2026-12-02 — v0.8 — Propuesta de cierre e histórico
- Se retomó desde continuidad. El responsable pidió seguir, sin aprobar todavía decisiones nuevas.
- Documentadas D-036 a D-039 como propuestas: finalizar compra desde carro, conservar o descartar pendientes, archivar lo recogido y abrir nueva lista; histórico sencillo, ticket al cierre o posterior, conciliación con importe real y reparto por destino solo con evidencia.
- Requisitos, experiencia, datos, arquitectura, reglas, pruebas y continuidad actualizados. Datos de demostración ficticios. No se ha iniciado desarrollo ni infraestructura.
- Siguiente: validar estas propuestas con el responsable; continuar con tratamiento de diferencias y nuevas muestras de tickets.

## 2026-12-02 — v0.9 — Subir, analizar y vincular ticket
- Aprobado: subir ticket después de comprar (p. ej., al llegar a casa), sin seleccionar compra previamente. Analizar y validar datos y productos primero; después preguntar qué compra realizada corresponde y confirmar elección. D-040 reemplaza propuesta D-038; conservar compras seleccionables.
- Propuestas D-041: sugerir por fecha/hora/importe, sin asociación automática; gestionar tickets no vinculados, duplicados, errores y correcciones sin perder datos. Cierre detallado, histórico de gastos y conciliación siguen pendientes de aprobación explícita.
- Actualizadas reglas, requisitos, experiencia, datos, arquitectura, ingesta, pruebas y continuidad. No implementación ni servicios. Siguiente: cerrar reglas de pendientes/nueva compra e histórico, excepciones y estudio de muestras.

## 2026-12-02 — v0.10 — Menú e histórico aprobados
- El responsable aprueba el histórico de compras, consulta de productos y gastos (D-037), y la distribución de tres apartados HACER LA COMPRA, SUBIR TICKET, MIS COMPRAS (D-042).
- Filtros semana/mes/año y detalles de presentación son propuesta D-043; distinguir importes verificados de estimados. No se aprueba implícitamente el cierre, traslado de pendientes, excepciones ni arquitectura.
- Documentación, pruebas y continuidad actualizadas; no implementación. Siguiente: resolver pendientes al finalizar compra y apertura de siguiente lista.

## 2026-12-02 — v0.11 — Productos habituales
- Aprobado incorporar productos habituales a HACER LA COMPRA, basados en frecuencia de compras anteriores sin IA ni configurar favoritos, incorporación voluntaria al destino activo (D-044).
- Propuestas D-045: conteo por compra distinta, recencia, lista corta, evitar duplicados e incluir solo productos comprados e identificados; ventana/umbral y presentación pendientes.
- Actualizadas documentación, pruebas y continuidad. No se ha iniciado desarrollo ni infraestructura. Siguiente: cerrar reglas de pendientes al finalizar y apertura de siguiente compra; después excepciones, conciliación y muestras adicionales.

## 2026-12-02 — v0.12 — Alertas de precios y pendientes al finalizar
- Aprobado D-046: detectar diferencias de precio comparable en ticket validado, mostrar anterior/nuevo y actualizar referencia solo cuando los padres aceptan. Registro observado real separado del aceptado, histórico intacto.
- Aprobado D-036: al finalizar elegir conservar pendientes para siguiente compra o eliminarlos, sin contarlos como comprados.
- Propuestas D-047 y pendientes D-048: campana sin cuarto apartado principal, aceptar todos, alertas obsoletas/duplicadas, concurrencia, promociones, alta inicial y efecto en lista activa. Ejemplos ficticios.
- Documentación, pruebas y continuidad actualizadas. No implementación ni infraestructura. Siguiente: conciliación de nombres libres con ticket y revisión de casos restantes; estudiar nuevas muestras cuando se aporten.

## 2026-12-02 — v0.13 — Avisos unificados y altas de catálogo
- Aprobado D-049: centralizar cambios de precio y productos nuevos en AVISOS.
- Aprobado D-050: incorporar productos mediante aviso de ticket validado, literal de caja, precio observado y nombre familiar editable, con aceptación y alias reutilizable.
- Propuestas D-051: campana/contador, candidatos y resolución de identidad, precio inicial válido al aceptar, deduplicación y control de concurrencia. Mantener históricos y no inventar datos.
- Documentación, pruebas y continuidad actualizadas. No implementación. Siguiente: efecto de aceptar nuevo precio en lista activa y promociones; revisar cantidades no recogidas y muestras de tickets.

## 2026-12-02 — v0.14 — Presupuesto activo actualizado
- Aprobado D-052: aceptar variación de precio recalcula automáticamente presupuesto de lista activa y subtotales por destino en ambos móviles, sin reincorporar productos ni alterar compras finalizadas.
- Propuesta D-053: resolver estimaciones de unidades en carro mientras compra abierta, precios de estantería y consistencia concurrente; distinguir importes reales de estimados.
- Documentos, pruebas y continuidad actualizados. Ninguna implementación. Siguiente: promociones y diferencias de cantidad durante recogida/devolución; estudiar tickets adicionales cuando se aporten.

## 2026-12-02 — v0.15 — Precio provisional en tienda
- Aprobado D-054: edición opcional de precio en desplegable durante compra; afecta solo a estimación de esa compra, no al catálogo. Ticket validado y aceptación de alerta para cambio definitivo.
- Propuestas D-055: etiqueta, reversión, base, precedencia, alcance y no trasladar ajuste temporal a otra compra. No se modifica gasto real ni histórico.
- Documentación, pruebas y continuidad actualizadas. No implementación. Siguiente: validar diferencia de cantidades durante recogida y devolución; revisar promociones/lector con tickets adicionales.

## 2026-12-02 — v0.16 — Edición de cantidades desde carro
- Aprobado D-056: editar cantidades y destinos desde EN EL CARRO mediante desplegable; al retirar unidades, elegir devolver a pendientes o no comprarlas. Recalcular importes, sincronizar y conservar destinos/modalidades.
- Propuestas D-057: distinguir reasignaciones y retiradas físicas, aumentos de pendientes y extras; cancelación y control de concurrencia. La reducción en primera recogida D-027 sigue pendiente de confirmación específica.
- Documentación, pruebas y continuidad actualizadas. No implementación. Siguiente: validar diferencia no recogida inicialmente y consolidar requisitos antes de analizar nuevas muestras.

## 2026-12-02 — v0.17 — Recogida parcial unificada
- Aprobado D-058: al recoger menos de lo previsto, elegir mantener diferencia pendiente o descartarla, igual que al retirar del carro. Conservar destino/modalidad, recalcular y sincronizar; no crear recogida de cero.
- Actualizados requisitos, reglas, experiencia, datos, pruebas y continuidad. Operaciones mixtas y concurrencia pendientes de diseño; no implementación.
- Siguiente: consolidar decisiones y revisar pendientes agrupados; estudiar muestras adicionales de tickets cuando se aporten. Mantener fase documental.

## 2026-12-02 — v0.18 — Catálogo progresivo sin listas antiguas
- El responsable puede aportar más tickets, pero no más listas antiguas porque las borran. Confirmado D-059: catálogo inicial parcial de tickets y ampliación progresiva, con texto libre desde preparación en casa y durante compra.
- Mantener cantidad/destino y precio opcional; confirmar equivalencias desde AVISOS tras vincular ticket, sin inventar datos ni duplicar referencias. No exigir listas históricas para analizar muestras.
- Documentación, pruebas y continuidad actualizadas. No se han recibido nuevos tickets en este turno ni se ha iniciado ingesta/desarrollo. Siguiente: analizar tickets adicionales y consolidar requisitos pendientes.

## 2026-12-02 — v0.19 — Estudio de tickets de referencia
- Se revisaron únicamente los siete tickets de las fuentes, y se cotejaron nombres/tamaños con carpeta de referencia de infraestructura inicial (retirada) (sin comparación binaria). No se modificó infraestructura inicial (retirada) ni se consultaron nuevas listas.
- Ensayo local de extracción de texto y sumas: 225 líneas de producto, 133 denominaciones candidatas, 40 repetidas en compras distintas, 18 líneas de granel, 4 servicios; 7/7 sumas y 52/52 multiplicaciones explícitas correctas. No se verificó identidad individual ni lector operativo.
- Documentadas propuestas D-060/D-061 y casos CP-139 a CP-147: granel sin cantidad, servicios, formatos variables, precio comparable, deduplicación y revisión de excepciones. Sin publicar originales ni cestas completas. No desarrollo, ingesta ni creación de infraestructura inicial (retirada).
- Siguiente: decidir estimación de paquetes variables y peso medio, consolidar esquema, arquitectura y privacidad; cierre documental solo con autorización.

## 2026-12-02 — v0.20 — Importe medio de paquetes variables
- Aprobado D-062: estimar presupuesto de paquete variable con media de últimos paquetes adquiridos de misma referencia comparable, etiqueta de aproximación y ajuste provisional de etiqueta; no inferir tarifa/kg ni alertar por diferencias de importe sin peso.
- Propuestas D-063: ventana, mínimo, cálculo ponderado, deduplicación, actualización, redondeo y representación de varios importes de etiqueta. No se ha iniciado catálogo operativo ni desarrollo.
- Documentos, casos CP-148 a CP-153 y continuidad actualizados. Siguiente: peso medio por pieza, detalles pendientes y consolidación antes de cerrar fase documental.

## 2026-12-02 — v0.21 — Peso medio por pieza
- Aprobado D-064: pesos medios iniciales aproximados procedentes de fuentes fiables y afinado con peso real y recuento real correspondiente cuando consten. Sin pesaje individual ni datos adicionales obligatorios; permitir piezas sin valoración si falta referencia fiable.
- Propuestas D-065: fuentes concretas por variedad, cálculo ponderado, deduplicación, mínimo, ventana, paso kg, redondeo y actualización. No inferir número de piezas de cantidad de línea o cantidad prevista. Peso ilustrativo anterior no es dato verificado.
- Documentación, CP-154 a CP-159 y continuidad actualizadas. No implementación ni consulta de fuentes externas de peso. Siguiente: agrupar decisiones pendientes y consolidar esquema, arquitectura y privacidad antes de solicitar cierre documental.

## 2026-12-02 — v0.22 — Organización lógica de datos
- Aprobado D-066: diez tablas propuestas y habituales calculados del histórico; padres no acceden a las hojas. D-011 sustituida. El esquema físico y columnas exactas no se han cerrado.
- D-067 propuesta: PWA/API Vercel, infraestructura inicial (retirada) y infraestructura inicial (retirada) privados; validar serialización, idempotencia, versiones, cierre, sincronización y acceso por dispositivo. Almacén transaccional alternativo solo si se justifica y aprueba. CP-160 a CP-164 documentados, no ejecutados.
- Actualizados documentos y continuidad. No creación de hojas, infraestructura, ingesta ni implementación. Siguiente: validar arquitectura y agrupar decisiones pendientes antes de autorización de cierre.

## 2026-12-02 — v0.23 — PWA y notificaciones push
- Aprobado D-006/D-068: PWA instalable con capacidad Web Push. Se contrastó documentación pública WebKit/MDN: iOS/iPadOS desde 16.4, PWA en inicio y permiso solicitado por interacción. Entrega no garantizada; funciones y avisos internos independientes del permiso.
- Propuesta D-069: Web Push estándar, service worker, VAPID, suscripciones privadas por dispositivo, resumen de novedades y contenido genérico, revocación y deduplicación. Tipos, destinatarios, frecuencia y almacén técnico pendientes. D-067 sigue pendiente, no se interpreta aprobación de arquitectura completa.
- Documentos, casos CP-165 a CP-171 y continuidad actualizados. No código, hojas, despliegues ni pruebas push. Siguiente: cerrar política de notificaciones y arquitectura antes de autorización expresa de fase 2.

## 2026-12-02 — v0.24 — Configuración de notificaciones
- Aprobados D-070/D-071: cuatro tipos push (precios, nuevos productos, ticket pendiente, cierre desde otro teléfono), no avisar cada edición de lista; apartado de configuración para seleccionar tipos.
- Propuestas D-072: rueda dentada auxiliar, preferencias independientes por instalación, control general e individual y persistencia confirmada; defaults, cadencia, destinatarios y almacenamiento por concretar. No perfiles, avisos internos intactos, permiso del sistema adicional.
- Actualizados documentos, casos CP-172 a CP-179 y continuidad. No implementación, servicios ni pruebas. Arquitectura D-067 sigue pendiente. Siguiente: cerrar arquitectura y agrupar parámetros restantes antes de autorización expresa de fase 2.

## 2026-12-02 — v0.25 — Propuesta consolidada de cierre documental
- Conformidad con configuración de notificaciones por instalación (D-072). Solicitud de continuar; no se presume autorización explícita fase 2.
- Nuevo doc 13: arquitectura condicionada a pruebas, parámetros iniciales, interacción, precios, excepciones, push y puertas de aceptación. D-073 a D-076 propuestas; D-077 pendiente aprobación y autorización expresa. Consultadas referencias públicas infraestructura inicial (retirada)/Vercel; no pruebas de servicios ni permisos reales.
- CP-180 a CP-191 escenarios no ejecutados. Documentación, índice y continuidad actualizados. No crear código, hojas, ingesta, infraestructura ni costes. Siguiente: aprobación conjunta y cierre expreso antes de fase 2.

## 2026-12-02 — v0.26 — Cierre fase 1, inicio fase 2
- Autorización expresa del responsable: propuesta consolidada aprobada, fase documental cerrada y fase 2 autorizada. D-073 a D-077 aprobadas. G1 superada.
- Fase 2 limitada a base de datos y comprobaciones; ingesta real tras G2. No infraestructura adicional ni fases posteriores sin autorización. Pendiente diccionario físico, creación privada y pruebas de permisos/concurrencia.

## 2026-12-04 — v0.42 — Cambio de arquitectura y limpieza
- 2026-12-04 — v0.42: responsable aprueba migrar a MongoDB Atlas gratuito y limpiar rama activa, sin Supabase ni nuevas suscripciones. Preservados requisitos, 10 entidades, parámetros, 191 casos y estudio de siete tickets. Infraestructura previa, scripts de pruebas, páginas auxiliares de autorización y registros completos conservados en rama archivo-arquitectura-anterior-v0.41 (v0.41), retirados de main. No borrar recursos externos ni originales. Contrato MongoDB y G2 adaptados; no clúster, colecciones, credenciales, despliegues ni ingesta verificados. Vercel Blob privado candidato, sin contratar. Siguiente: registro del responsable y clúster Free M0 en región europea disponible; revisar plan y acceso antes de configurar. G2 no superada en esta arquitectura.

## 2026-12-04 — Verificación de Atlas
- Atlas: `Cluster0` (Free M0, AWS París) accesible desde el conector. El listado actual solo muestra `admin` y `local`. No hay bases de usuario visibles. Pendientes el esquema, el usuario de ejecución, la conexión desde Vercel y G2.

## 2026-12-04 — Índices MongoDB
- Preparado `db/01-indices.mongodb.js` con índices únicos de negocio y parciales. Pendientes validadores BSON, configuración inicial y ejecución aislada en Atlas. La exclusión producto/provisional requiere el validador. G2 sigue pendiente.

## 2026-12-04 — Validadores y configuración MongoDB
- Preparado `db/02-validadores-configuracion.mongodb.js` para ejecutar después de los índices. Incluye validadores de las diez colecciones y 14 valores iniciales mediante inserción condicional, con ingesta desactivada en una base nueva. Validación de sintaxis realizada. Pendientes ejecución en Atlas aislado, pruebas de escritura, permisos y G2.

## 2026-12-04 — Banco de pruebas del esquema
- Banco reproducible para G2-02 y parte de G2-13 en una base ficticia única. Los tres scripts pasan `node --check`. Pendiente ejecución real: el conector no ofrece `collMod` ni ejecución de mongosh y el entorno no dispone de mongosh.

## 2026-12-04 — Conexión local y límite de nombres Atlas
- Evidencia aportada por el responsable: mongosh 2.14.3, servidor 8.0.39, autenticación correcta, ping ok: 1 y solo admin/local visibles. Descarga correcta de los tres scripts. Primer ensayo rechazado por nombre de 41 bytes frente a máximo de 38; no acredita el esquema.
- Corregidos generador de nombre de pruebas y ambas expresiones de validación a sufijo de 20 caracteres (nombre de 37 bytes). Comprobación estática del formato y longitud; pendiente ejecución real. Sin ingesta ni base definitiva creada. G2 pendiente.

## 2026-12-04 — Compatibilidad de scripts con mongosh
- Segundo ensayo llegó a la inicialización, pero falló por `assert.commandWorked is not a function`. No se acredita G2-02 ni G2-13. Posible base de prueba parcialmente inicializada, pendiente inventario.
- Sustituidas todas las aserciones heredadas por controles JavaScript explícitos y diagnóstico de cada validador/prueba; los rechazos esperados esperan la escritura. Revisadas referencias a aserciones heredadas. Pendiente ejecución real con mongosh 2.14.3. Sin datos reales ni cambios en arquitectura.

## 2026-12-04 — Corrección de await de nivel superior
- Tercer ensayo rechazado por el parser antes de ejecutar el archivo de prueba (`await` de nivel superior). No es un fallo de autenticación ni evidencia del esquema.
- Banco adaptado a llamadas directas de mongosh con try/catch, siete rechazos esperados y claves independientes para cinco documentos inválidos. Sintaxis de script comprobada. Pendiente ejecutar en Atlas; sin ingesta, sin base definitiva ni eliminación automática de pruebas anteriores.

## 2026-12-04 — Esquema básico superado y ensayo transaccional preparado
- Cuarto ensayo real, salida del responsable para commit 2020ba4a433a81c0cd1f2e701cf95f9a61b73f33: Schema checks passed. 10 colecciones, 14 parámetros, ingesta deshabilitada, siete rechazos y tres controles de conservación; diez validadores instalados dos veces. G2-02 básico superado; G2-13 parcial. No se afirma que todas las reglas de negocio ni G2 estén superadas.
- Añadido db/04-prueba-transacciones.mongodb.js con base ficticia separada, aborto intencional de cuatro escrituras, confirmación de recogida/registro y rechazo por versión obsoleta. Sintaxis JS comprobada, ejecución Atlas pendiente. No prueba concurrencia, idempotencia de aplicación ni ruta backend. Sin ingesta ni producción.

## 2026-12-04 — Primitivas de transacciones superadas
- Salida del responsable para commit 334f1665d1f8721c1f487c0dbbc86124d465e7ee: Transaction primitive checks passed, 11/11 controles; 24 controles acumulados con esquema. Aborto y confirmación multidocumento, recogida parcial y versión obsoleta verificados. G2-06/07/08 con evidencia de primitivas, pendientes pruebas de ruta real.
- Añadido banco 05 con transacciones de dos sesiones solapadas y lecturas iniciales antes de confirmar A, conflicto esperado de B y reintento, reenvíos con registro persistente simplificado, respuesta descartada simulada y reinicialización. Sintaxis comprobada, ejecución pendiente. No prueba red simultánea ni backend definitivo; no ingesta, producción ni limpieza automática.

## 2026-12-04 — Concurrencia controlada superada
- Salida del responsable para commit a501823d4d6282c87e02b665145dc45c87bf127a: Controlled concurrency checks passed, 14/14; 38 controles acumulados. Conflicto real 112 en sesiones solapadas, reintento sin pérdida, reenvíos sin duplicación, operación persistida y reinicialización. Evidencia de banco G2-03/04/05/09/13; no prueba de API ni de recuperación de confirmación incierta real.
- Añadido db/06-prueba-cierre.mongodb.js para G2-10/11 (fixture controlado, dos sesiones, cierre y siguiente compra, pendientes por destino, histórico, precio provisional, reintento y edición tardía). Sintaxis verificada, pendiente ejecución. No modificar requisitos, no ingesta ni producción.

## 2026-12-04 — Cierre controlado superado
- Salida del responsable para commit ca2da8b16c00dda623815781bb3d290875741eee: Controlled close checks passed, 13/13; 51 controles acumulados. Evidencia G2-10/11: cierre solapado, snapshot, traslado de pendientes, provisional no trasladado, reenvío y edición tardía sin duplicación. Banco fijo, no algoritmo general.
- Añadido db/07-prueba-precios.mongodb.js (G2-12): aviso comparable vigente, precio aceptado, dos destinos, provisional, recálculo decimal, conflicto real esperado con incorporación, histórico inalterado. Sintaxis comprobada, ejecución pendiente. No prueba ingesta, detección de avisos ni otras modalidades. Sin datos reales, producción o nuevos servicios.

## 2026-12-04 — Precios controlados superados y seguridad
- Salida del responsable para commit 7ee72b3b65c41b39d7659ed90c5f243a04d39204: Controlled price checks passed, 18/18; total 69 controles. Evidencia G2-12 de banco, no ruta real ni otras modalidades.
- Conector Atlas: seis bases ficticias, solo usuario de inicialización atlasAdmin, regla global IPv4 existente. Sin modificaciones de red, usuarios, datos o costes. No guardar credenciales ni identificadores de bases concretas en repositorio público.
- Añadido db/08-prueba-permisos.mongodb.js: lectura/escritura permitida sobre una base de prueba y denegación sobre otra, con documento efímero propio, código 13 y conservación de ingesta desactivada. Sintaxis comprobada; pendiente cuenta separada readWrite específica y ejecución. El rol definitivo y seguridad HTTP quedan pendientes; no ingesta.

## 2026-12-04 — Usuario restringido y primer ensayo parcial
- Usuario de prueba creado por responsable; conector confirmó readWrite sobre una sola base ficticia, sin roles adicionales. Primer ensayo 08: lectura autorizada OK, servidor rechazó lectura ajena; banco se detuvo por formato de error Atlas no reconocido. Escritura y resto de CRUD no ejecutados.
- Corregido reconocimiento de rechazo: MongoServerError con código 13 o mensaje exacto de acción/namespace; se imprime código para diagnóstico. Sintaxis y siete casos unitarios de reconocimiento correctos, pendiente ejecución real. No se tocaron roles ni red ni datos reales.

## 2026-12-04 — Aislamiento de permisos superado
- Salida del responsable para commit 878a6cbf99b4e593350fd5c1ddaed8762e445ed5: Database scope checks passed, 8/8, total 77. Atlas código 8000 para find/update no autorizados; CRUD de prueba y configuración original correctos. G2-01/14 parciales; rol final, red y autorización/revocación HTTP pendientes.
- Preparado db/09-verificar-restauracion.mongodb.js, comparación de 11 colecciones de prueba, documentos BSON, índices, opciones y validadores, cantidad y registros idempotentes. Sintaxis comprobada, no ejecutado. Próximo comprobar Database Tools local y hacer copia/restauración aislada sin --drop. No ingesta ni servicios de pago.

## 2026-12-04 — Exportación ficticia realizada
- Database Tools 100.20.1 operativas en Windows; tras errores de autenticación en mongodump, el responsable rotó la credencial de inicialización y confirmó ping y exportación correcta. No se conoce causa exacta de errores previos; no se modificaron roles.
- Archivo local comprimido: 11 colecciones, 18 documentos ficticios. Falta restauración en namespace nuevo y verificación 09. G2-16 parcial; sin datos reales ni copias de pago.

## 2026-12-04 — Restauración comprobada y esquema técnico candidato
- Responsable aporta salida mongorestore: 18 documentos, cero fallos; comparación 09 de commit 1c677981b74650a18cc836d8dcdd3cd5cf7b7efe: 37/37, acumulado 114. Coinciden documentos, índices, opciones y validadores, estado de ingesta, operaciones, cantidad y versión. G2-16 parcial por esquema final, archivos y protección de copias reales pendientes.
- Añadidos db/10-esquema-tecnico.mongodb.js y db/11-prueba-esquema-tecnico.mongodb.js, solo bases ficticias. Contrato candidato de operaciones, dispositivos y entregas; validadores e índices únicos, ensayo de canje/revocación, reinicio. Sintaxis correcta, ejecución pendiente. No prueba seguridad HTTP, criptografía, envío push ni idempotencia general; no TTL o nuevos defaults aprobados.

## 2026-12-04 — Esquema técnico candidato probado
- Salida del responsable para commit 6fa07644056d05f34be99fa333e660988cfa098f: Technical schema checks passed, 19/19, total 133. Trece colecciones y validadores, unicidad, canje/revocación controlados, reinicio e ingesta desactivada.
- Siguiente: rol personalizado de ensayo CRUD en una sola base ficticia de 13 colecciones, sin roles adicionales ni DDL; sustituir readWrite del usuario de ensayo tras crear rol. Conector no expone gestión de roles personalizados; UI Atlas. Permisos finales por colección, red y backend pendientes. Sin ingesta ni costes adicionales.

## 2026-12-04 — Rol personalizado asignado
- UI muestra cuatro acciones CRUD en una sola base ficticia; conector confirmó usuario de ensayo con un único rol personalizado, sin readWrite; administrador conserva atlasAdmin. No cambios de contraseña/red en este paso.
- Añadido db/12-prueba-rol-crud.mongodb.js: banco 08 más denegación de dos comandos DDL no destructivos y transacciones con dos registros ficticios y limpieza. Sintaxis comprobada, pendiente ejecución. No prueba DROP; rol final por colección y G2 pendientes.

## 2026-12-04 — Rol CRUD validado y revisión de conectividad
- Salida del responsable commit 99600cc85fc91244dfdf88726cc28982a6abbe51: 16/16, total 149. Aislamiento repetido con nuevo rol, DDL createIndex/collMod denegado, CRUD y transacción positiva, aborto, limpieza. G2-01/14 parciales, no prueba DROP ni rol por colección ni rutas.
- Conector confirma regla global IPv4 preexistente; sin cambios. Revisadas fuentes oficiales Atlas/Vercel: integración estándar exige apertura IP dinámica y crea usuario amplio, IP estática es opción de pago, Blob privado disponible dentro de cuota Hobby. Proponer conexión manual con credencial restringida, no integración automática; excepción de red requiere decisión explícita y mitigaciones antes de producción. No contratar ni desplegar.

## 2026-12-04 — Autorización de excepción de red y banco HTTP
- D-081 aprobada explícitamente: coste adicional cero, conservar acceso IPv4 global condicionado a verificar todas las mitigaciones antes de datos reales. Sin integración automática amplia, cambios de red ni despliegue.
- Doc 16 matriz candidata por colección y banco local g2-http con driver fijado 6.22.0, TLS, canje, lectura y revocación de dispositivos ficticios por HTTP. Sintaxis comprobada; pendiente instalar dependencia, lockfile/auditoría y ejecución real. No prueba HTTPS de navegador/Vercel, seguridad distribuida o rutas de negocio completas. 149 controles anteriores conservados.

## 2026-12-04 — Inicio de código real, D-082
- Responsable ordena abandonar prototipos y construir directamente en GitHub; probar aplicación integrada en Vercel cuando lista. Sin ingesta ni producción, coste cero.
- Añadida primera implementación api/compra.js, lib/ y tests/, con dominio fijo, conexión TLS a base ficticia, canje, sesión, búsqueda, lista, cierre, histórico y registro idempotente. Sintaxis y 18 pruebas puras verificadas en JS; pendiente ejecución Node/driver y Atlas, interfaz y módulos restantes. No despliegue.

## 2026-12-04 — Interfaz de aplicación real
- Incorporados public/index.html, app.css, app.js, manifest, service worker e icono SVG y vercel.json. API real sin datos ficticios incrustados ni almacenamiento local de compras. Alta, búsqueda, lista, destino, cantidades, recogida/devolución, precios provisionales, cierre/histórico y consulta de avisos. Reintento con ID estable en memoria. Corregida base provisional desconocida. Sintaxis verificada, no navegador/Atlas/Vercel. Tickets/resolución avisos/push y otras interacciones avanzadas pendientes. No despliegue ni ingesta.

## 2026-12-04 — Catálogo y avisos reales
- Añadido lib/catalog.cjs y rutas/controles de avisos y habituales. Aceptación individual transaccional, precios verificables, alta explícita, alias y actualización del presupuesto derivado; habituales por compras distintas últimos 90 días y tickets validados deduplicados. Sintaxis verificada. Pendientes generación de avisos por lector y pruebas integradas; sin datos reales ni despliegue.

## 2026-12-04 — Núcleo lector de tickets
- lib/ticket-parser.cjs y tests/ticket-parser.test.cjs: lector determinista de texto con columnas, líneas simples/múltiples, peso, servicio, fecha y conciliación. 14 pruebas sintéticas superadas en JS. Se conserva base desconocida cuando no consta peso explícito; cualquier fallo a REVISAR. No extracción PDF integrada, persistencia ni despliegue. No datos reales en repositorio.

## 2026-12-04 — Integración de subida y vínculo PDF
- lib/pdf-text.cjs, lib/tickets.cjs, api/ticket.js y UI: PDF.js, Blob privado, reserva SHA-256, factura hasheada, validación y avisos, vínculo explícito sin reparto inferido. TICKET_TEST_UPLOADS desactivado por defecto y namespace ficticio. 2 controles sintéticos de geometría y sintaxis correctos; no dependencias instaladas ni prueba real PDF.js, Blob, Atlas o navegador. Pendientes conciliación y alias, medias, OCR, recuperación, pruebas y push. Sin recursos nuevos ni datos reales.

## 2026-12-04 — Conciliación y medias
- Añadido lib/finance.cjs y 14 pruebas puras (14/14 en JS), conciliación conservadora, medias por paquetes observados, aceptación conjunta de precios con IDs independientes y UI de resultados. Versión 0.4.0; sintaxis verificada. Pendientes prueba integrada, resolución de casos dudosos, alias, pesos medios y push. No despliegue ni ingesta real.

## 2026-12-04 — Web Push
- v0.5.0: preferencias, alta explícita, cifrado, cola transaccional, deduplicación, entrega posterior, servicio diario protegido sin cron activado, SW y UI. Primer ensayo se detuvo por URL no disponible en entorno JS; corregido y 12 pruebas puras de política superadas; sintaxis correcta. Desactivado por defecto y sin claves/configuración de proveedores. Pendientes prueba integrada, cron en Hobby, móviles y módulos restantes. No despliegue ni ingesta real.

## 2026-12-04 — Operaciones avanzadas de compra
- v0.6.0: extras al carro, traslado por destino/estado con versiones, +/−, progreso y suma de importes de paquetes variables en carro, invalidación al cambiar cantidades. 7 nuevos controles de dominio superados; total 25 de dominio y 67 controles puros de aplicación acumulados (no Atlas). Sintaxis verificada. Sin despliegue ni ingesta real.

## 2026-12-04 — Alias y pesos reales
- v0.7.0: nombre libre vinculado por confirmación, referencia conciliada separada, promoción activa sin colisión, recuento real opcional y media ponderada con muestra mínima y filtro de atípicos. 9 pruebas puras nuevas, 23 finanzas, total 76. Validadores preparados, aún no migrados. Pendiente integración y revisión de casos ambiguos. Sin despliegue ni datos reales.

## 2026-12-04 — Validación automática de aplicación
- Preparados workflow GitHub Actions de solo lectura y prueba PDF binaria ficticia: instalación de dependencias, sintaxis, tests Node y cuatro comprobaciones de PDF.js. No usa secretos ni servicios de pago. Sintaxis de nuevos tests verificada; ejecución del workflow pendiente de resultado. Entorno local sin conexión a GitHub. Sin despliegue.

## 2026-12-04 — Resultado CI Node/PDF.js
- Run 47399902762, job 145275209593, commit 3be37dcd9ab768935ccb703ea3b24334c4c945ca, confirmado por estado y logs: Node v22.23.5, instalación 63 paquetes, build y 80 comprobaciones correctas, incluidas 4 PDF.js binarias. Advertencias de fuentes estándar y PDF inválido sin fallo. Próximo paso prueba integrada real Vercel/Atlas/Blob con datos ficticios. Sin despliegue, secretos, ingesta real ni coste.

## 2026-12-04 — Prioridad de tickets D-083
- Responsable confirma adjunto manual de PDF recibido por email de Mercadona. Prioridad PDF digital ya implementado; foto/OCR de otros supermercados queda como mejora secundaria sin retrasar entrega. Sin acceso a buzón, cambio de código, despliegue ni ingesta real. Actualizada continuidad y registro de decisiones.

## 2026-12-04 — Preparación Vercel y lista inicial
- Verificadas 13 colecciones, ingesta desactivada, usuario restringido y ausencia de compras en base ficticia; creada y comprobada compra abierta inicial sin artículos. Vercel no contiene proyecto compra-padres en espacio comprobado; conector no informa plan. Pendiente confirmar Hobby antes de crear proyecto, configurar secretos y validar conexión. Sin despliegue, gasto o ingesta real.

## 2026-12-04 — Primer despliegue y acceso de prueba
- Hobby confirmado por responsable. Creado proyecto Vercel vinculado al repositorio; primer build main READY clasificado producción sin secretos de conexión ni datos. Separada rama pruebas-vercel, preview READY con código c96feceb1519ac7bb65aba465e150ff0ae8d2ea7; variables MongoDB solo preview, origen rama exacto, usuario restringido dedicado creado y contraseña transferida al servidor sin publicar. GET raíz 200 y ruta state 401 de aplicación sin sesión. Alta ficticia de un solo uso preparada (hash, caducidad, sin código en repo). Pendiente navegador, alta, escritura y sincronización; Blob/push no activados. Sin datos reales ni servicios contratados.

## 2026-12-05 — Identidad visual D-084
- Original aprobado conservado como asset; generación de iconos PNG, maskable, WebP de introducción, favicon, Apple touch, manifest, notificaciones, caché y bienvenida de 1 s + 0,5 s. Dependencia de compilación fijada; sintaxis verificada, pendiente CI y preview. Sin datos reales.

## 2026-12-05 — Verificación identidad visual y preparación móvil
- CI run 47497623074, job 145604195875, commit a782e0e911b52046af0c79973fa0426250e359fe: éxito, generación de cinco tamaños PNG, maskable y WebP confirmada en logs; pruebas unitarias y PDF sintético correctas. Preview de pruebas-vercel del mismo commit READY, dpl_GdvzntEPkrYchYRpLaNDS99tf7pV; URL estable https://compra-padres-git-pruebas-vercel-jorgepromos-projects.vercel.app. Verificación HTTP 200 para raíz, manifest, intro.js, sw.js y siete imágenes (intro WebP 70966 bytes); state sin sesión devuelve 401 JSON y no-store. Atlas: base ficticia de 13 colecciones, una compra ABIERTA sin líneas, ingesta false. Nueva autorización individual ficticia para prueba iPhone, pendiente, de un solo uso, caduca 2026-12-05T20:00Z; solo hash en base, no código ni enlace temporal en repo. No se ha comprobado renderizado visual, instalación móvil, canje, escritura, sincronización, Blob ni push. Sin cambios de código o permisos, sin datos reales y sin contratación.
- Próximo: prueba en iPhone sobre preview estable, instalar antes de canjear el código si es posible, alta y sesión persistente; segunda instalación para sincronización. Mantener G2 pendiente.

## 2026-12-05 — Primera prueba iPhone y corrección selector destino
- Capturas del responsable acreditan acceso a lista y lectura, con defecto de renderizado de selector. Corregido array no expandido en replaceChildren; estado accesible aria-pressed, cache v4 y prueba DOM con jsdom fijado para prevenir regresión. v0.8.1; CI/preview y nueva comprobación móvil pendientes. No datos reales ni cambios en permisos.

## 2026-12-05 — Corrección de selector desplegada
- CI run 47499976455, job 145611561906, commit 93b3db8fec1d3ca3d16ccbea0b845c0277550c4f: éxito incluidas pruebas DOM de ambos botones, selección y destino en diálogo de alta libre. Preview pruebas-vercel dpl_21rK7qEL8d7qSRuoTZw2a3kuNBS5 READY del mismo commit; HTTP 200 app.js corregido y sw.js cache v4, API state 401 sin sesión. Pendiente recarga y prueba física de escritura, segunda sesión, PWA, Blob y push. No datos reales ni cambios en permisos.

## 2026-12-05 — Lista compacta y retirada explícita
- Responsable confirma retirada de pendientes y plegado por defecto (D-085). v0.8.2 implementa acordeones, resumen, confirmación por destino, cache v5 y prueba DOM de refresco/retirada/aislamiento. CI y preview pendientes. No se modifican datos ni permisos.

- Primer CI falló por alcance del eval del test DOM; corregido usando evento online, pendiente nueva ejecución.

## 2026-12-05 — v0.8.2 verificada y desplegada
- CI 47504726022, job 145626312953, commit 2d0dc460e476c4fbcd97918cd9c931742aecb963: éxito, regresión DOM de plegado, refresco, cancelación, payload reduce por destino y conservación de carro/otro destino con API simulada. Preview dpl_ARk1cqvNZnrTAU1h5jYVzcTWbevL READY del mismo commit. HTTP 200 para app.js, app.css y sw.js v5, 401 sin sesión. Pendiente comprobar retirada persistente y diseño físico en iPhone, sincronización entre dispositivos, Blob y push. No se modificaron datos ni permisos.

## 2026-12-05 — Escrituras desde iPhone y ordenador
- Responsable confirma acceso desde ordenador. Consulta de Atlas en base ficticia: dos dispositivos de prueba ACTIVO, ambos con versión 2; seis operaciones confirmadas atribuibles a ambas sesiones (dos móvil y cuatro ordenador, versiones de compra 2–7), dos líneas del mismo nombre libre en destinos separados, una unidad pendiente en cada destino, cero recogidas y una unidad descartada en uno de ellos. Evidencia de autorización y escritura persistente desde ambas sesiones, no de propagación visual ni concurrencia simultánea. Sin modificar datos ni permisos en esta comprobación; no datos reales. Próximo comprobar cambio visible entre dispositivos y recogida/devolución antes de cierre.

## 2026-12-05 — Sincronización real de ordenador y PWA
- Responsable confirma cuatro operaciones secuenciales: añadir dos unidades desde ordenador visibles en PWA iPhone en cinco segundos; recoger una desde iPhone visible en ordenador; devolver desde ordenador visible en ambos; quitar pendientes y desaparición en ambos. Atlas confirma PWA y ordenador ACTIVO y cuatro nuevas operaciones de las respectivas sesiones alternadas, versiones 8–11, línea ficticia final con 0 pendientes, 0 recogidas, 2 descartadas y versión 4. Las dos líneas previas permanecen sin cambios (una unidad pendiente por destino). G2-07 evidencia integrada positiva del recorrido parcial y devolución; no acredita toda la matriz de destinos/modalidades. Sincronización visual secuencial confirmada por responsable, no medición independiente de latencia ni prueba de concurrencia simultánea. No se modificaron datos ni permisos en esta comprobación.

## 2026-12-05 — Recogida conjunta y precio común
- D-086: el responsable detectó en preview v0.8.2 que no existe recogida de ambos destinos y el precio provisional solo afecta a una línea. v0.8.3 incorpora Recoger todo con confirmación, grupo por referencia/modalidad, validación de versión de compra y líneas, una transacción idempotente; precio común para referencia y bases comparables en compra activa (unidad separada de kg/piezas), incluye carro y nuevas líneas, restauración común. Mantener suma de etiquetas de paquetes variables separada por destino; no cambiar catálogo/histórico ni trasladar tarifa a siguiente compra. Precios antiguos divergentes se corrigen al volver a guardar, no migración silenciosa. Tests dominio y DOM añadidos, CI/preview pendientes. Sin datos reales ni cambios de permisos.

- Añadida prueba de backend con MongoDB simulado para precio compartido y recogida conjunta; no acredita transacción real Atlas.

## 2026-12-05 — Cierre real y siguiente bloqueo Blob
- CI 47510798077, job 145645394098, commit 56c127b3c142b6501f9323e73bbfd4ac210694ae: éxito (29 controles dominio, regresiones DOM, manejador de compra con MongoDB simulado, PDF sintético); preview dpl_9uCSRc5fTX3g6YoRWxaAV2NFoVxR READY y recursos v6 verificados HTTP. Responsable confirma precio 1,20 por unidad en los dos destinos y ambos dispositivos, recogida solo CASA, cierre conservando ABUELA, y aporta capturas de nueva lista e histórico. Atlas: compra anterior CERRADA versión 15, estimado CASA 1,20, ABUELA 0,00, total 1,20, estimación completa, ticket pendiente, decisión CONSERVAR; detalle histórico solo 1 unidad CASA con provisional 1,20. Nueva compra ABIERTA versión 1 con una unidad ABUELA pendiente sin provisional. Recogida conjunta todavía sin prueba física; evidencia positiva de cierre secuencial G2-10, no concurrencia. Intento crear almacén privado Blob de ensayo región París rechazado 403; sin almacén ni variables nuevas confirmadas. Documentación oficial Hobby incluye 1 GB y no cobra sobreconsumo, sino que suspende acceso al exceder límites. No se modificaron datos ni permisos, ni se importaron originales.

## 2026-12-05 — Configuración Blob y preparación de subida ficticia
- Responsable crea desde dashboard compra-padres-tickets-pruebas, acceso Private, región París cdg1, uso inicial 0 B en captura. Variables BLOB_READ_WRITE_TOKEN (sensible), BLOB_STORE_ID y BLOB_WEBHOOK_PUBLIC_KEY inicialmente Production/Preview; editadas y verificadas las tres exclusivamente Preview rama pruebas-vercel. TICKET_TEST_UPLOADS=enabled exclusivamente en dicha rama, verificada por metadata. No se consultaron ni registraron valores secretos. Lectura metadata del almacén por conector devuelve 404; verificación de escritura y privacidad efectiva pendiente. Preparado PDF sintético de 1 unidad y total 1,20, sin datos reales, para probar subida/vínculo con compra ficticia existente. Pendiente redeploy y prueba física. Sin contratación adicional.

## 2026-12-05 — Primera subida ficticia y lector v0.8.4
- Primera subida PDF ficticio v0.8.3: Atlas estado GUARDADO/REVISAR, motivo No se pudo leer el PDF digital, sin fecha/importes ni detalle; huella del archivo local coincide, extracción independiente pdftotext legible (una unidad 1,20). Logs Vercel indican falta @napi-rs/canvas y avisos DOMMatrix/Path2D; excepción exacta no registrada. v0.8.4 fija dependencia explícita, globals oficiales de canvas, resolución de worker, includeFiles para función ticket y diagnóstico sanitizado. Repetir el mismo PDF tras fallo técnico reutiliza reserva/Blob y no duplica; REVISAR por datos incoherentes, VALIDADO y DUPLICADO permanecen terminales. CI y preview pendientes; no se modificaron registros ni datos reales.

## 2026-12-05 — Reprocesamiento y validación del primer PDF
- CI 47513637808 job 145654260710 éxito, dependencia canvas y worker resueltos, extracción PDF sintética correcta; preview dpl_Pg5e6X8acRskfkLyhRPHgEq5o4oy READY de commit 388cdb425374e0f63660517f34a854309be8ebb5. Responsable aporta captura VALIDADO, 05/12/2026, 1,20. Atlas: un único ticket, mismo ID que anterior fallo técnico, versión 3, GUARDADO/VALIDADO/SIN_VINCULAR, fecha reconocida, suma 1,20, total 1,20, diferencia 0,00; una única línea LECHE FICTICIA, cantidad 1, tarifa observada 1,20, importe 1,20, identidad de catálogo pendiente; un único aviso ALTA_PRODUCTO pendiente. Compra cerrada sigue sin ticket. Evidencia positiva de reintento tras fallo técnico, no de privacidad directa ni de reintento de ticket ya validado. Sin escrituras de datos ni cambios de permisos en esta comprobación.

## 2026-12-05 — Vínculo de ticket y corrección de modales
- Responsable confirma reenvío de ticket validado sin duplicado y vínculo explícito; capturas de histórico real 1,20 y detalle. Atlas confirma único ticket VALIDADO/VINCULADO, versión 4, compra cerrada vinculada con total real 1,20, CASA/ABUELA real 0,00 y sin asignar 1,20, conciliación PENDIENTE y único aviso de alta pendiente. v0.8.5 filtra null/undefined en modal genérico, actualiza cache v7 y añade regresión DOM del detalle vinculado; CI/preview pendientes. Sin modificación de datos ni permisos.

## 2026-12-05 — Alta de catálogo verificada
- CI 47517983733 éxito y preview dpl_13s42kbwfXcBc36HifiLXeXMP2fs READY. Atlas confirma aviso de alta ACEPTADO, una referencia activa LECHE con literal LECHE FICTICIA y tarifa 1,20 por unidad, alias normalizado leche y línea de ticket identificada. Detalle cerrado sigue sin producto_conciliado_id, compra sin asignar 1,20, pendiente ABUELA aún libre. No consta confirmación explícita de equivalencia de compra; indicar al responsable volver a abrir detalle de ticket y confirmar mismo producto. No se modifican datos ni permisos.

## 2026-12-05 — Conciliación y aprendizaje del catálogo
- Responsable aporta captura de conciliación completa. Atlas confirma compra y ticket CONCILIADA, total 1,20, CASA real 1,20, ABUELA 0,00, no asignado 0,00, detalle con producto_conciliado_id y estimación congelada intacta. Alias leche validado, línea pendiente ABUELA promovida a la referencia canónica activa de 1,20/unidad, sin provisional. Preparado segundo PDF ficticio de una unidad del mismo literal, fecha posterior y factura distinta, precio 1,50; probar aviso y cambio de referencia sin vincular segundo ticket. No se modificaron datos ni permisos. Evidencia de caso simple; no acredita conciliación compleja ni concurrencia.

## 2026-12-05 — Cambio de precio y recálculo de presupuesto
- Responsable aporta capturas antes y después de aceptar aviso: presupuesto ABUELA y total 1,20→1,50, habituales y línea pendiente actualizados, contador de aviso desaparece. Atlas confirma referencia activa versión 2 con precio 1,50 y observación posterior vinculada; dos observaciones validadas 1,20 y 1,50 conservadas; aviso CAMBIO_PRECIO ACEPTADO versión 2; primer ticket y compra cerrada conciliados por 1,20 sin alteración; segundo ticket validado 1,50 sin vincular, compra abierta versión 7 y una unidad pendiente ABUELA sin provisional. G2-12 recorrido secuencial positivo, no acredita concurrencia HTTP ni provisionales durante aceptación. Sin modificar datos ni permisos. Próximo: recogida conjunta física y devolución separada; no cerrar compra hasta verificar ambos destinos. Detalle menor de presentación: aviso muestra símbolo € redundante antes de €/ud.; no afecta a cálculo.

## 2026-12-05 — Recogida conjunta física
- Responsable aporta capturas de recogida conjunta: presupuesto 4,50, CASA 3,00 y ABUELA 1,50, carro 4,50, pendientes 0, dos líneas completas. Atlas confirma misma referencia canónica, CASA 2 recogidas y ABUELA 1 recogida, cero pendientes y descartadas; compra abierta versión 9 y operaciones confirmadas desde ordenador versiones 8 y 9. Ambas líneas actualizadas en recogida conjunta. No consta todavía devolución posterior de ABUELA ni comprobación de visibilidad simultánea en iPhone para este caso. G2-07 evidencia adicional de recogida agrupada física; no acredita toda matriz ni concurrencia. Consulta de solo lectura, sin modificar datos ni permisos.

## 2026-12-05 — Devolución y preparación de push
- Responsable aporta capturas de devolución individual ABUELA tras recogida conjunta: presupuesto 4,50, pendientes 1,50 y carro 3,00. Atlas confirma ABUELA 1 pendiente, 0 recogida, CASA 2 recogidas, 0 pendientes, cero descartes. G2-07 caso de unidades y destinos verificado; no toda matriz. Tres sesiones activas, preferencias push inicialmente desactivadas. Generadas claves criptográficas de ensayo VAPID P-256 y AES-256, configuradas variables VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, PUSH_ENCRYPTION_KEY, PUSH_TEST_ENABLED exclusivamente Preview/pruebas-vercel; privadas de tipo sensible, sin registrar valores. No se modificaron compras ni preferencias; no se envió notificación ni se programó cron. Despliegue y permiso/entrega físicos pendientes. Rotar claves de ensayo para producción.

## 2026-12-05 — Primer envío fallido y diagnóstico
- Responsable confirma permiso iOS, suscripción y preferencias visibles activadas, pero no recibe aviso. Atlas: suscripción cifrada existente en PWA, cierre de segunda compra ficticia 3,00 registrado, evento COMPRA_FINALIZADA en REINTENTAR con un intento; sin logs de causa (catch previo silencioso). Preferencia general true y cuatro categorías false en consulta posterior; no se presume causa. v0.8.6 añade diagnóstico sanitizado por etapa, status, razón Apple permitida y código de red permitido, sin datos privados; acción de reintento limitada a sesión propia, aviso existente vencido, un intento por petición, mantiene preferencia y límites existentes. No se modificaron compras, preferencias, suscripciones ni cola manualmente. CI/preview pendientes.

## 2026-12-05 — Corrección probable HTTP 400 push
- Captura del responsable en v0.8.6: permiso concedido, cinco casillas activas, resultado provider HTTP 400. La lista de diagnóstico omitía el motivo oficial BadWebPushTopic. Apple documenta Topic base64url hasta 32 caracteres (https://developer.apple.com/documentation/usernotifications/sending-web-push-notifications-in-web-apps-and-browsers); experiencias de terceros documentan longitud múltiplo de cuatro (https://stackoverflow.com/questions/75685856/what-is-the-cause-of-badwebpushtopic-from-https-web-push-apple-com). Se sustituye tipo literal por SHA-256 truncado a 24 bytes/base64url 32 caracteres, estable y distinto por categoría, urgencia normal; prueba de generación de petición real web-push sin envío y diagnóstico. Hipótesis pendiente de confirmar. No cambio de claves, datos, suscripciones ni cola. CI/preview pendientes.

## 2026-12-05 — Entrega push real confirmada
- CI 47525933914 job 145692361317 éxito; preview dpl_3sAc8nmcyCgvpJ7H8vK9PsKpuqQ6 READY. Responsable confirma recepción física tras pulsar reintento; Atlas COMPRA_FINALIZADA ENVIADO, intentos 3, 2026-12-05 14:01:55.009 UTC (15:01:55 Madrid); cinco preferencias true. Corrección Topic/urgencia resuelve fallo observado, sin aislar cuál de los cambios fue causa exacta. Una unidad ABUELA sigue pendiente. Preparado PDF sintético 03 con leche a 1,70 y pan nuevo 0,90, fecha 05/12/2026 14:50 Madrid y factura ficticia distinta, total 2,60; extracción textual y render local comprobados, pendiente lector real. No modificar datos ni preferencias ni vincular tickets en esta prueba. No se envió nada adicional ni se contrataron servicios.

## 2026-12-05 — Recepción de precio y alta de producto
- Responsable aporta captura 15:05 con iPhone bloqueado y ambas notificaciones visibles, icono correcto. Atlas CAMBIO_PRECIO ENVIADO intento 1 a 14:05:17.633 UTC y ALTA_PRODUCTO ENVIADO intento 1 a 14:05:18.043 UTC. Avisos correspondientes pendientes, precio vigente leche 1,50, propuesto 1,70 y pan nuevo 0,90. Tres sesiones activas, PWA cinco preferencias true; las otras dos con general false. Preparado PDF sintético 04 con fecha 05/12/2026 15:05, factura nueva 0000-000-000104, leche 1,80, arroz nuevo 0,95, total 2,75; extracción y render local comprobados. Prueba negativa propuesta: desactivar solo nuevos productos después de resolver avisos 03, conservar aviso de alta interno pero sin entrega push al iPhone. No se modificaron compras, catálogo, preferencias ni cola desde conector; no acredita recordatorio ni programación autónoma.

## 2026-12-05 — Exclusión de categoría push
- Responsable confirma aceptación de pan desde móvil. Atlas: PAN FICTICIO activo 0,90; leche vigente 1,70; ticket 04 validado 2,75; alta ARROZ FICTICIO 0,95 y cambio leche 1,70→1,80 pendientes. PWA general true, cambios_precio true, nuevos_productos false, otras categorías true. Para ticket 04 solo consta CAMBIO_PRECIO ENVIADO intento 1 a 14:21:23.720 UTC; no entrega ALTA_PRODUCTO del ticket 04. Los dos avisos internos permanecen. Captura muestra notificaciones previas del ticket 03, antigüedad 16 min, no acredita recepción física de la nueva. Aceptación móvil no acredita navegación desde push. Sin escrituras de datos ni cambios de preferencias desde conector.

## 2026-12-05 — Preparación de recordatorio de prueba
- Responsable confirma que eliminó notificación 04 y ve dos avisos internos (LECHE 1,80 y ARROZ 0,95), volvió a activar nuevos productos. Atlas confirma avisos pendientes y cinco preferencias true. v0.8.8 añade testReminder POST autenticado y mismo origen, solo preview/base ficticia/push habilitado, suscripción propia y permiso de categoría, compra cerrada sin ticket; encola evento diario de prueba distinto del real, deduplicado, procesa solo su evento. Reutiliza envío, payload y verificación de relevancia. Excepción de edad solo para prueba explícita; regla real 24h intacta. Cron nativo Vercel ejecuta producción; no habilitar antes de G2 (https://vercel.com/i/event-driven-architecture). Pruebas de filtro/guard añadidas. No se modifican compras, fechas, preferencias ni cola directamente. CI y preview pendientes.

## 2026-12-05 — Recordatorio recibido y navegación confirmada
- CI 47531167403 éxito y preview dpl_JCPFkrWzGfJioFofLYbuCeo8LNYM READY. Responsable confirma recepción del recordatorio de prueba y pulsación abre SUBIR TICKET. Atlas confirma evento reminder_test_2026-12-05, TICKET_PENDIENTE ENVIADO intento 1, 2026-12-05T14:38:36.139Z (15:38:36 Madrid). Cuatro categorías acreditadas físicamente, preferencias negativas verificadas en servidor, navegación ticket confirmada. Prueba manual no acredita programación autónoma, regla temporal en entorno real ni navegación de otras categorías. No se modificaron compras, preferencias ni cola directamente. Siguiente prioridad: G2 HTTP, privacidad/recuperación Blob y demás controles antes de producción.

## 2026-12-05 — Verificación HTTP de acceso anónimo
- Preview v0.8.8: consultas reales GET mediante conector Vercel sin sesión de aplicación a state, history, alerts, /api/ticket, /api/push y /api/push?route=daily: seis HTTP 401 JSON, ninguna lectura de datos ni ejecución diaria autorizada. Se distingue autenticación de plataforma Vercel de la de aplicación. El entorno de ejecución local no resuelve DNS del preview y el conector Vercel permite GET, no POST concurrentes ni cookies personalizadas. Para G2-03/04/05/06/09/10/11/14 usar un cliente HTTP externo con sesiones ficticias separadas, preferiblemente base y preview aislados del ensayo funcional en curso. No se modificaron datos ni permisos. Inspección API ticket confirma rutas GET de metadatos y POST subida, no ruta de recuperación del original; G2-15 requiere recuperación autorizada y comprobación de huella, más denegación directa anónima. No se acredita revocación ni concurrencia con estos GET.

## 2026-12-05 — Banco de concurrencia integrado en CI
- Añadido banco CI G2 con réplica MongoDB desechable local (Docker 8.0.12, puerto solo loopback), esquema real 13 colecciones, API real compra/ticket/push sobre servidor HTTP local, inyección únicamente de conexión local. Sin secretos, sin acceso a Atlas ni Preview; prueba canje simultáneo, origen, cookie, autorización, incrementos, idempotencia, conflicto, rollback, recogida, cierre concurrente, traslado e historial, revocación. Ejecución CI pendiente; no acredita red/TLS Vercel, solapamiento interno medido, Blob ni roles Atlas. No se modifican datos actuales.

## 2026-12-05 — G2 local superado y recuperación de PDF
- CI 47533290276 job 145715055236: 38/38 verificaciones correctas, API real en HTTP local con MongoDB réplica real y esquema de 13 colecciones, canje simultáneo/reuso/caducidad, origen, cookie, autorización, incrementos, idempotencia, conflicto, rollback, recogida, cierre concurrente, traslado e historial, revocación y otra sesión intacta. Solapamiento de transacciones no instrumentado, no acredita red/TLS Vercel ni roles Atlas. v0.8.9 añade GET /api/ticket?route=original&id=... autenticado (revalidación sesión antes de responder), ruta derivada exclusivamente de registro y hash, Blob privado SDK get, límite 4MB, firma y SHA-256 antes de entregar attachment no-store; enlace en detalle, SW v10. Diez pruebas unitarias con Blob simulado, dos controles HTTP local extra y DOM. CI/preview nuevos pendientes; prueba real de Blob y denegación directa aún pendientes. Sin tocar datos ni permisos actuales.

## 2026-12-05 — Validación y despliegue v0.8.9
- CI 47533495132 jobs 145715708051 y 145715708285 éxito; 40/40 controles HTTP local con MongoDB real, 10/10 recuperación e integridad con Blob simulado, regresión DOM correcta. Preview dpl_8WTmTU1oqHbwLze78fC2PrkTbh9k READY commit d8c4dadcd953b599f0b43c2247c1661ddf4a5037; GET original sin sesión devuelve 401, app.js y SW v10 HTTP 200 con cambios. Pendiente descargar original ficticio con sesión autorizada y verificar acceso directo anónimo al Blob, recuperar backup integral y pruebas concurrentes remotas. Sin cambios en datos actuales, preferencias o credenciales.

## 2026-12-05 — Recuperación física y banco de respaldo completo
- Responsable confirma descarga y apertura correcta del PDF original en v0.8.9. La ruta ejecuta verificación SHA-256 antes de entregar; evidencia física de recuperación autorizada Blob, no prueba acceso directo anónimo ni verifica cuatro originales individualmente. Se amplía banco CI con mongodump/mongorestore de la réplica local tras pruebas HTTP; restauración con otro nombre, 13 colecciones y comparación BSON, índices (incluido orden de claves), opciones/validadores, cantidades, histórico, operaciones y estados de dispositivos. Sin exportar artefactos, secretos ni conectar a Atlas. Ejecución CI pendiente. No se modifican datos actuales.

- CI 47533973979: banco HTTP 40/40, mongorestore recupera 28 documentos sin errores; verificador se detuvo por condición incorrecta db.getMongo().host. Sustituida por hello.setName y hello.me de la réplica local, mantenida bandera CI. Se añade semilla exclusivamente sintética en las siete colecciones vacías (incluido registro de entrega), para comparar registros en las 13 colecciones. Referencia PDF ficticia sin bytes en Blob; no equivale a recuperación del archivo. Nuevo CI pendiente.

## 2026-12-05 — Restauración integral superada y fallos de almacenamiento
- CI 47534152273 job 145717721453 éxito: 40/40 HTTP, mongorestore 35/35 documentos, 0 errores, 47/47 comparaciones en 13 colecciones pobladas (BSON, índices, validadores, estados). No copia de archivos ni de Atlas. Nuevo banco `tests/g2-storage-recovery.test.cjs`: inyección opcional de almacenamiento en upload (API sigue utilizando SDK por defecto), ruta devuelta debe coincidir con ruta esperada; lector PDF real, réplica real, almacenamiento simulado con fallo antes/después, sesión inválida antes de publicar, reintento, duplicado misma factura distinta huella, falta/corrupción y recuperación de bytes. CI pendiente, no se desplegó ni tocó datos actuales.

## 2026-12-05 — Fallos de almacenamiento superados
- CI 47534705155, job 145719437278: 40/40 HTTP local, 47/47 restauración y 15/15 fallos/recuperación Blob simulado, incluyendo fallo anterior/posterior a escritura, autorización, reintento, factura distinta huella, objeto perdido/corrupto/restaurado. Nuevo ensayo G2-12 sobre misma réplica: dos sesiones concurrentes, aceptación de 1,20 a 1,50 y aumento de 2 a 5 unidades, provisional 1,30 conservado, reversión a referencia aceptada, repetición/rechazo obsoleto e histórico intacto. Ejecución pendiente. No prueba Blob remoto ni concurrencia Atlas/Vercel. No despliegue ni cambios en datos actuales.

## 2026-12-05 — G2-12 superado en réplica local
- CI 47534855235 job 145719898176: 40/40 HTTP, 47/47 restauración, 15/15 almacenamiento simulado, 10/10 aceptación concurrente de precio, provisional, cantidades e histórico. v0.8.10 incorpora GET /api/ticket?route=auditOriginals, exige sesión y revalidación, preview, base ficticia e ingesta deshabilitada, de 1 a 8 tickets guardados. Recuperación real con huella y GET directo anónimo sin cookies, Authorization ni redirecciones, URL HTTPS privada estricta derivada del SDK, timeout 6s, solo resultados agregados sin URLs ni archivos. 401/403 prueba bloqueo; 404/red/otros inconclusos. Pruebas simuladas y controles HTTP local añadidos, CI/preview pendientes. No se modifican datos actuales.

## 2026-12-05 — Validación y despliegue v0.8.10
- CI 47535141028 jobs 145720769308 y 145720769497 éxito: 42/42 HTTP local, 47/47 restauración, 15/15 recuperación con Blob simulado, 10/10 precio concurrente, auditoría simulada superada. Preview dpl_3X1xcWr6AWo6yGcmN7WSoUjgnw8M READY commit 89a2a1f0818da03c70ff740edcaa88cdd9c34ac7. Consulta sin sesión a auditoría: HTTP 401. Pendiente ejecución autorizada para comprobar privacidad de los originales reales del ensayo. Sin escrituras de datos ni cambios de permisos.

## 2026-12-05 — Auditoría de privacidad física superada
- Responsable aporta captura JSON de auditoría autorizada v0.8.10: total 4, integridad_correcta 4, acceso_anonimo_bloqueado 4, acceso_anonimo_permitido 0, superada true, cuatro HTTP 403. Antes se comprobó 401 sin cookie de aplicación. Atlas inspección de solo lectura: clúster Free activo, cuenta Vercel independiente con rol CRUD de ensayo y alcance Cluster0; cuenta de inicialización administrativa separada. No se modifican permisos ni datos. Matriz doc16 contrastada con rutas shopping/catalog/tickets/push/auth (incluidos upserts); archivo db/16-matriz-rol-minimo.json; banco local reinicia réplica desechable con keyfile y aplica rol exacto, comprueba privilegios efectivos, contraseña inválida, denegaciones por colección/otras bases/DDL, alta, subida ficticia con Blob simulado, catálogo, compra y cierre mediante código real. CI pendiente, no equivale a rol Atlas ni modifica configuración remota.

## 2026-12-05 — Mínimo privilegio probado en MongoDB autenticado
- CI 47537382586 jobs 145727739178 y 145727739351 éxito: 54/54 controles de mínimo privilegio sobre MongoDB local autenticado. connectionStatus confirma exactamente matriz de 13 colecciones, contraseña errónea rechazada, denegadas lectura/escritura ajenas y DDL; solo lista_activa remove, configuración solo find, histórico/operaciones sin update/remove; canje, ingesta con Blob simulado, alta producto/alias/observación, añadir, recoger y cerrar con cuenta restringida reales. No acredita aplicación del rol en Atlas, ni flujo push con ese rol. 114 controles previos también ejecutados en CI. No se modificaron datos ni permisos remotos. Próximo crear rol independiente compra_padres_minimo_test para base ficticia vigente y sustituir únicamente rol de cuenta de Vercel de ensayo, conservar rol CRUD compartido como reversión hasta validar.

## 2026-12-05 — Asignación del rol mínimo en Atlas
- Responsable crea y asigna rol mínimo; capturas de las 13 colecciones y acciones coinciden con matriz; se confirma operaciones_idempotentes completo. Atlas list_db_users verifica único rol compra_padres_minimo_test@admin del usuario Vercel de ensayo y ámbito Cluster0, sin cambios de otras cuentas; clúster FREE IDLE. v0.8.11 añade auditoría temporal POST con origen y sesión, guardia preview/base ficticia/ingesta desactivada, 39 operaciones no coincidentes (find/update/remove, sin upsert, filtro _id inexistente), consulta opcional connectionStatus y salida sanitizada; no inserciones ni DDL remotos. Control local bajo rol mínimo comprueba 39/39 y distingue identidad local. No se modificaron documentos ni contraseñas. CI/preview pendientes. La asignación no acredita por sí sola el runtime.

## 2026-12-05 — Validación y despliegue v0.8.11
- CI 47553163945 jobs 145777221100/145777221310 éxito: 44 HTTP, 47 restauración, 15 almacenamiento, 10 precios concurrentes, 54 mínimo privilegio y 39/39 sondas de auditoría local, identidad local diferenciada. Preview dpl_B4pa1qsNQ7VAZoGzGWV3iJcVBHq9 READY commit 1ce409d445a7dc7742756965cdf1eb080052970a. Verificaciones estáticas/estado anónimo: [{"path":"/app.js","status":200,"verified":true},{"path":"/sw.js","status":200,"verified":true},{"path":"/api/compra?route=state","status":401,"verified":true}]. Pendiente ejecutar auditoría autenticada desde configuración en PWA para confirmar permisos efectivos remotos; no se modificaron compras ni credenciales. Sigue sin ingesta ni producción.

## 2026-12-05 — Auditoría real del rol mínimo superada
- Responsable aporta captura PWA v0.8.11 19:23 Madrid: Comprobación correcta 39/39, Identidad correcta, Privilegios exactos sí. Auditoría ejecutada en preview contra Atlas con cuenta de ejecución efectiva, connectionStatus confirma identidad y recursos/acciones exactas; sondas find/update/remove no coincidentes. No acredita escritura efectiva, inserciones, push o cierre tras cambio de rol ni prueba negativa de credencial remota. Consulta Atlas de solo lectura confirma compra abierta v5 con una leche ABUELA pendiente, leche vigente 1,70, pan 0,90, avisos leche 1,80 y arroz 0,95 pendientes, PWA cinco preferencias true. Siguiente prueba funcional propuesta desde aplicación: aceptar avisos, añadir dos arroz CASA, recoger uno; verificar sin cerrar ni vincular. No se modificaron compras, catálogo, preferencias ni credenciales desde conector.

## 2026-12-05 — Escrituras funcionales con rol mínimo
- Responsable aporta tres capturas PWA 19:28 Madrid, coincidentes con ensayo. Atlas confirma compra abierta 6a9f0b80-7bde-45cd-a7fe-36fbcf26d2fe v9, cuatro operaciones nuevas v6–9 del dispositivo PWA entre 18:26:53.854 y 18:27:49.920 UTC; seis avisos aceptados, LECHE 1,80, ARROZ FICTICIO 0,95, PAN FICTICIO 0,90; arroz CASA 1 pendiente/1 recogida y leche ABUELA 1 pendiente. Estimación 3,70, carro 0,95, pendientes 2,75 corroborados por capturas y cantidades/precios persistidos. Prueba funcional positiva de aceptación de precio, alta de catálogo, añadir y recoger bajo rol mínimo efectivo. Próximo cierre desde PC con pendientes conservados y recepción push en iPhone; no vincular PDF anteriores no correspondientes. Sin escrituras directas del conector.

## 2026-12-05 — Cierre real y push aceptado bajo rol mínimo
- Responsable aporta captura PC 20:09 Madrid, nueva lista 2,75, carro vacío; informa no recibir notificación. Atlas confirma cierre compra 6a9f0b80-7bde-45cd-a7fe-36fbcf26d2fe v10 a 19:09:10.921 UTC, operación PC v10 confirmada 19:09:11.697 UTC; único detalle CASA una unidad arroz 0,95; una nueva compra abierta v2 con arroz CASA y leche ABUELA pendientes, una unidad cada uno, sin recogidos. Evento close_6a9f0b80-7bde-45cd-a7fe-36fbcf26d2fe para PWA estado ENVIADO intento 1 a 19:09:12.283 UTC, cinco preferencias true. Evidencia de aceptación por proveedor, no entrega física; no hay base para atribuir fallo a rol o modo concentración. Revisar centro de notificaciones y configuración iOS; no repetir cierre ni reencolar evento ENVIADO. Sin escrituras directas desde conector.

## 2026-12-05 — Recepción push confirmada y ticket 05 preparado
- Responsable confirma recepción física de COMPRA_FINALIZADA al desbloquear iPhone, con concentración Trabajo activa. Atlas ya registró ENVIADO intento 1 a 19:09:12.283 UTC; se confirma flujo cierre/push con rol mínimo, no se determina causa exacta de retraso de presentación. No repetir cierre ni cambiar preferencias. PDF ficticio 05 preparado exclusivamente para ensayo: factura 0000-000-000105, 05/12/2026 20:08 Madrid, una unidad ARROZ FICTICIO 0,95, total 0,95, SHA-256 7dd5f87911035c156f9ba01b9ed324d40df848fa71ccd77d407b59a4c83f23aa; extracción y render comprobados localmente. Pendiente subir y validar en preview, luego vinculación explícita a compra cerrada correspondiente, no a compra nueva. Sin modificaciones directas de datos ni permisos.

## 2026-12-05 — Ticket 05 validado bajo rol mínimo
- Responsable aporta captura PC 20:15 Madrid con cinco tickets, quinto VALIDADO sin vincular por 0,95. Atlas confirma GUARDADO/VALIDADO/SIN_VINCULAR/PENDIENTE, ticket 1c10ef9a-ffcc-4647-975e-d93b0c55630a, fecha 19:08 UTC, total y calculado 0,95; ARROZ FICTICIO identificado VALIDADA con producto d62e2cc3-8837-435a-90e8-46666a20f4c2, cero avisos pendientes. SHA-256 del archivo local entregado comprobado b8a407a3db2e847a7f24642e6f8fd059df7f0f7288bc2ad9b075e00f6c474b44, coincide con Atlas; corrige huella anotada previamente por error en continuidad (7dd5...). No acredita nueva recuperación física de Blob ni conciliación bajo rol mínimo. Próximo vincular exclusivamente compra cerrada 20:09 de 0,95. Sin escrituras directas desde conector.

## 2026-12-05 — Conciliación de ticket 05 superada
- Responsable aporta capturas de selección explícita de compra por 0,95 y Mis compras con total real CASA 0,95, ABUELA 0, sin asignar 0. Atlas confirma ticket 05 1c10ef9a-ffcc-4647-975e-d93b0c55630a GUARDADO/VALIDADO/VINCULADO/CONCILIADA y compra cerrada correspondiente v11, estimación histórica intacta 0,95, detalle arroz una unidad e importe real 0,95 CONCILIADA. Nueva compra v4 conserva las dos líneas pendientes sin cambios de cantidades. Prueba funcional positiva de vinculación y conciliación de unidad fija bajo rol mínimo; no acredita conciliaciones complejas ni concurrencia. No se modificaron datos directamente. Responsable refiere pantalla al abrir móvil; no se ha establecido defecto de navegación en apertura fría.

## 2026-12-05 — Protección Vercel en iPhone
- Responsable muestra pantalla Log in to Vercel al abrir aplicación en iPhone. get_project confirma SSO de protección de despliegue activo all_except_custom_domains; get_access_to_vercel_url regenera enlace temporal para alias estable de preview. No se desactiva protección, no se cambian permisos, no se modifican datos ni sesiones de aplicación. Se pide abrir enlace en iPhone, volver al icono y confirmar acceso; posible aislamiento de cookies PWA/Safari, causa precisa de pérdida de acceso aún no demostrada. No registrar URL con token. Concurrencia remota pendiente hasta recuperar acceso.

## 2026-12-06 — Dominio adquirido y subdominio de ensayo asociado
- 2026-12-06: responsable compra manualmente micompra.casa en Vercel, captura indica nameserver propagation pendiente; get_domain confirma titularidad equipo, verified=true, fecha compra 2026-12-06T07:13:39Z, caduca 2027-12-06T07:13:39Z, renew=true, intendedNameservers ns1/ns2.vercel-dns.com. Se añade pruebas.micompra.casa al proyecto compra-padres con gitBranch pruebas-vercel, verified=true; raíz reservada para futura producción, sin asignar. get_domain_config detecta aún misconfigured=true, sin CNAME/A resueltos, y fetch HTTPS falla. Zona Vercel ya tiene ALIAS automático raíz y comodín y CAA, por lo que no se sustituyen registros ni se añaden redundantes. No cambiar APP_ORIGIN ni VAPID_SUBJECT hasta verificar resolución y HTTPS; origen actual exige coincidencia estricta y cookie __Host por host, nueva autorización de dispositivos necesaria. No se altera protección global, producción, base ni permisos. Precio previo 1,99 USD + impuestos, importe efectivamente cobrado no comprobado. Renovación automática activa observada; no existe acción de cambio disponible en conector, revisar panel manualmente.

## 2026-12-06 — Banco adicional independiente del DNS
- 2026-12-06: DNS del nuevo subdominio aún sin resolución ni HTTPS operativo, no alterar APP_ORIGIN. Se incorpora banco CI aislado de conciliación compleja con PDF real sintético (unidad fija y granel repartidos, cantidad discrepante, piezas confirmadas), copia BSON real más PDF simulados privados, cifrado AES-256-GCM, comprobación de corrupción, restauración aislada, remapeo de rutas, invalidación de sesiones restauradas y verificación de datos. No utiliza Atlas ni Blob reales, ni costes nuevos. Pendiente resultado CI; no acredita respaldo conjunto remoto ni G2 completo.

## 2026-12-06 — DNS operativo y corrección de comparación de índices
- CI 47622457895: validación unitaria positiva, prueba adicional llega a 12 controles correctos (incluidas las conciliaciones y restauración de 13 colecciones), se detiene por orden no garantizado de enumeración de índices restaurados; las definiciones mostradas son iguales. Corregido comparador ordenando por nombre y conservando orden de campos de índices compuestos. No se relaja comparación BSON ni validadores. Repetir CI completo. DNS pruebas.micompra.casa ya correcto (NS Vercel, misconfigured=false); HTTPS responde 200 shell y 401 JSON API anónima desde conector, aún falta verificar acceso sin ayuda del conector. No se ha cambiado origen ni desplegado nueva versión.

## 2026-12-06 — CI conjunto y migración de origen
- CI 47622587757 éxito completo (44 HTTP local, 47 esquema restaurado, 15 fallos almacenamiento, 10 concurrencia precio, 18 conciliación compleja/recuperación conjunta, 54 permisos). La copia cifrada AES-256-GCM y restauración BSON de 13 colecciones con 2 PDF sintéticos sobre almacenamiento simulado verifican huellas, cambio de namespace y revocación de sesiones restauradas. No acredita respaldo remoto real. DNS nuevo correcto. Vercel APP_ORIGIN y VAPID_SUBJECT modificados exclusivamente en preview rama pruebas-vercel a https://pruebas.micompra.casa. CI validado, rama pruebas-vercel fast-forward be3797457bf614de527446ee3c7c6d6a2ae7b4db, despliegue dpl_9BGxHyxxW5hmhM7ZLgqBPz2t7BD3 READY. No promoción, no cambio de producción ni permisos. Antigua URL ya no es origen de mutaciones autorizado en despliegue nuevo. Banco remoto anónimo independiente, sin credenciales ni datos reales, preparado en workflow separado. Pendiente resultado y enrolamiento de nuevos dispositivos.

## 2026-12-06 — HTTPS público de entrada, API privada y códigos de migración
- 2026-12-06: workflow remoto 47622880883 primer intento falla en GET / sin credenciales debido a protección preview persistente. Se crea excepción alias-protection-override únicamente para pruebas.micompra.casa, verificada por list_aliases (1 excepción en alias nuevo, 0 en resto); protección global no modificada, no se contratan servicios. Reejecución independiente GitHub 17/17, GET / y manifest 200 sin cookies ni bypass, 10 GET privados 401/no-store, POST origen incorrecto 403, token inválido 401, escritura anónima/sonda roles/recordatorio 401. TLS validado por cliente estándar sin bypass. Conector Atlas comprueba ingesta false e inserta únicamente dos altas ficticias PENDIENTE qa_pc_domain_20261206_689aff y qa_pwa_domain_20261206_c25f46 con hashes de token aleatorio de 32 bytes, preferencias general false, caducidad 09:28:50 UTC. No registrar tokens ni hashes. Pendiente intervención responsable para activar ambos dispositivos, instalar PWA en nuevo origen y confirmar acceso real; no revocar antiguas sesiones hasta verificar migración. No se toca compra ni originales. No se deduce aprobación G2 completa.

## 2026-12-06 — Seguridad de sesiones candidata v0.8.12
- 2026-12-06: candidato v0.8.12 aplica caducidad absoluta de sesión en servidor a 365 días desde alta, usa creado_en existente (sin migración ni ampliación de rol), exige nuevo alta para rotar credencial, excluye expirados de push y serializa mutación/conciliación de ticket con documento de dispositivo mediante guardWrite transaccional. Revocación ya confirmada provoca conflicto/reintento de snapshot anterior; no cancela respuestas/envíos externos iniciados ni operaciones confirmadas antes. Nuevo banco HTTP incluye expiración real, rechazo push/ticket y carrera determinista de revocación. Pendiente CI antes de publicar preview. WAF Hobby incluye una regla de rate limit y 1M solicitudes según documentación oficial https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting ; consulta de configuración activa retorna 404 con denegación de acceso, no modificar a ciegas. CLI no disponible en entorno autenticado; no se ha configurado rate limit aún. PC/PWA nuevo origen: última lectura iPhone activo todas preferencias true, PC pendiente. No tocar datos reales ni producción.

## 2026-12-06 — Ajuste de fixtures de seguridad
- CI 47624378728: las cinco comprobaciones HTTP nuevas pasaron en MongoDB real local (incluido conflicto de snapshot revocado); fallaron dos pruebas anteriores por fixtures que no reflejaban creado_en/guardWrite y número de dispositivos tras ampliar el banco. Se actualiza mock con filtro de fechas, operación findOneAndUpdate y estado de transacción; restauración exige dos revocados, dos activos y uno pendiente, además de casos específicos de revocación/caducidad, mantiene comparación integral. No se despliega versión candidata hasta CI completo correcto.

## 2026-12-06 — Protección de entrada y recuperación de conexión
- 2026-12-06: CI 47624519765 correcto tras ajuste de fixtures (v0.8.12 seguridad de sesión). Se amplía candidato sin cambios de esquema: rechazo de cookies ausentes/malformadas y token de alta malformado antes de abrir conexión MongoDB; nuevo banco cuenta llamadas cero. UI: evitar repintar/borrar formulario de alta por polling, focus o reconexión; backoff exponencial de actualización con Retry-After 429, conservar identificador de operación si 429, recuperar lectura al volver conexión, cache shell v12. Se añade prueba DOM de alta y backoff. Pendiente CI completo y despliegue. No sustituye WAF distribuido ni prueba remota de concurrencia.

## 2026-12-06 — Corrección entorno DOM de reconexión
- CI 47624727780: banco MongoDB integrado completo correcto (incluye 51 HTTP con cero llamadas DB en entrada anónima/malformada). Validación DOM anterior falla porque JSDOM simula página oculta por defecto y el ensayo de reconexión espera refresco en primer plano. Se configura ese ensayo como visible, sin modificar lógica ni aserciones. Repetir CI completo; candidato todavía no desplegado.

## 2026-12-06 — v0.8.12 validada y publicada en preview
- 2026-12-06: CI 47624898095 éxito de ambos jobs, incluido DOM de alta y backoff. Se avanza únicamente pruebas-vercel a 3e5b76499e4ca3440254c52611de2be27023fad4; despliegue dpl_ESmCrBMnRwvWjRQL7eAowvf4k4Xm READY. Alias pruebas.micompra.casa apunta al nuevo despliegue y conserva una excepción acotada; SW v12 HTTP 200 no-cache y state/ticket/push 401 no-store vía conector. No prueba autenticada nueva ni prueba independiente nueva todavía. No tocar rol, credenciales, datos reales o raíz. WAF lectura denegada; intervención UI necesaria. Propuesta 120/60s/IP para API del host de pruebas, no activar hasta revisar plan/reglas, verificar 429 con prueba limitada. iPhone nuevo activo; PC pendiente a última lectura.

## 2026-12-06 — Configuración manual WAF
- 2026-12-06: responsable configura manualmente WAF Proteccion API Mi Compra, Request Path starts with /api/ AND Hostname equals pruebas.micompra.casa; fixed window 120/60s/IP, acción 429 sin bloqueo persistente. Captura posterior a Revisar cambios muestra interruptor activo y sin aviso pendiente visible. Plan mostrado Pro; acepta expresamente tarifa mostrada 0,50 USD por millón de solicitudes permitidas, bloqueadas gratuitas; no autorización de otros costes. Lectura API firewall sigue denegada. Se añade verificación independiente acotada (máximo 140 GET sin cookie al estado ficticio, detiene al observar 429, verifica shell y recuperación ventana), pendiente resultado. No cambiar producción ni datos.

## 2026-12-06 — WAF remoto verificado y prueba concurrente preparada
- CI 47630547798 success: 17/17 HTTP anónimos en v0.8.12 y sonda WAF 105 HTTP401 / 5 HTTP429, shell 200 durante bloqueo, API devuelve 401 al resetear ventana. Confirmado Atlas: ambos dispositivos nuevo dominio activos, PWA preferencias todas true; lista inicial v4 2,75. Se han insertado solo dos dispositivos ficticios pendientes de alta, expiración 10:29:09 UTC, sin push. Preparado script privado de prueba agrupada Node desde PC (no publicar tokens ni script con tokens), sintaxis validada; no ejecución remota todavía por falta de DNS de contenedor y ausencia de HTTP autenticado POST disponible. El ensayo cambia solo lista ficticia con pan y genera un único histórico de 0,90, restituye pendientes; tras ejecución verificar ledger, notificación y revocar dispositivos temporales. No alterar otros datos ni producción.

## 2026-12-06 — Concurrencia remota superada y revocación de pruebas
- 2026-12-06: responsable ejecuta script privado remoto y devuelve 22/22 controles correctos (dos sesiones, cinco PDF privados con huellas verificadas, rol 39/39 exacto, +2/+3, idempotencia, conflicto obsoleto, recogida, cierre simultáneo, histórico y nueva lista intacta). Atlas confirma cinco operaciones v5–9, una compra cerrada 0,90 CASA y una abierta 7c7a83c7-447e-444a-b0ae-b9b95c53df39 v1 con arroz y leche 2,75, carro vacío. Ambos PWA antiguo y nuevo ENVIADO intento 1; responsable confirma recepción física en iPhone, no distingue icono. Se revocan exactamente cinco sesiones (dos temporales de ensayo y tres del dominio anterior), se preservan PC/iPhone nuevos ACTIVOS. Atlas Free IDLE, 13 colecciones, 115 docs, base activa 1.80 MiB asignados, ocho bases ficticias 5.97 MiB asignados; no extrapolar cuotas a partir de tamaño de disco. Intento de commit del banco adicional de cola devuelve 422 base_tree inválido; no se acredita implementación. Pendiente reforzar y verificar cola en CI. No cron de producción, no despliegue nuevo, no datos reales.

## 2026-12-06 — Banco de cola push candidato
- 2026-12-06: candidato de banco G2 de cola push sobre réplica MongoDB local aislada, proveedor simulado sin red ni credenciales externas; verifica 24 h, deduplicación diaria/manual, concurrencia de workers, backoff, máximo tres intentos, lease, cancelación por preferencias/revocación y ticket ya vinculado. Se tolera conflicto de índice único en encolado no transaccional del mismo evento/dispositivo solo si la fila existe; errores de transacciones y otras restricciones se propagan. No acredita ejecución CI, entrega física, exactamente una entrega ante pérdida de confirmación del proveedor, respaldo real ni cron. Pendiente resultado CI y recordatorio manual en nuevo icono; no despliegue ni ingesta.

## 2026-12-06 — CI push superada y aislamiento corregido
- 2026-12-06: CI 47634852826 éxito ambos jobs; log confirma 17/17 cola push, 212 controles integrados (51 HTTP, 47 restauración, 15 almacenamiento, 10 precios, 18 conjunto, 17 push, 54 permisos). Revisión posterior detecta que namespace de cola 333... coincide con destino restaurado del banco conjunto; aunque pasó, no acredita aislamiento limpio. Se cambia exclusivamente banco push a 444... y se añade guardia de colecciones técnicas vacías y ninguna compra cerrada previa. Pendiente repetir CI; no cambia código de producción, no despliegue, cron, Atlas ni datos reales.

## 2026-12-06 — CI push aislada superada y lectura Atlas
- 2026-12-06: repetición CI 47635659561 éxito ambos jobs; logs 17/17 push sobre namespace 444... limpio, 212/212 controles integrados. Atlas de solo lectura confirma Cluster0 FREE IDLE, compra abierta conocida v1 intacta, cinco originales guardados, dos dispositivos nuevo origen ACTIVOS, iPhone con cinco preferencias true y PC false; no existe recordatorio de prueba del nuevo dispositivo hoy. No envío físico acreditado, no respaldo remoto conjunto ni cron. Candidato apto para preview, pendiente confirmar despliegue y recordatorio manual en iPhone. No ingesta ni producción.

## 2026-12-06 — Preview actualizada con cola validada
- 2026-12-06: tras CI 47635659561 correcto, pruebas-vercel avanzó sin force al commit validado 42c62e92d4f696785acdbf27c5011f4375634009. Vercel dpl_9LVWyHbVKGtzUiA3q7xu1mFr2vuU READY, target preview, alias pruebas.micompra.casa confirmado con excepción de protección acotada existente. Se conserva versión visible v0.8.12 (cambio de backend y banco, sin cambio de UI/SW). No se repitió sonda HTTPS independiente ni prueba autenticada después del despliegue. Próximo recordatorio manual en iPhone de nuevo dominio, confirmar navegación a SUBIR TICKET y entrega única; respaldo conjunto remoto y restantes G2 pendientes. Sin promoción, cambios de permisos, datos reales ni cron.

## 2026-12-06 — Recepción física de recordatorio en nuevo origen
- 2026-12-06: responsable confirma mensaje «Recordatorio aceptado por el servicio de envío» y recepción física en iPhone. Lectura Atlas confirma una única entrega reminder_test_2026-12-06 al dispositivo PWA del nuevo dominio, tipo TICKET_PENDIENTE, ENVIADO intento 1, 10:00:16.299 UTC, y dos dispositivos nuevos ACTIVOS; compra abierta conocida v1 intacta. Prueba física inequívoca de recepción en nuevo origen superada. No acredita navegación al pulsar la notificación (pendiente confirmación), ausencia absoluta de duplicados físicos, ni cron diario. No repetir envío. Próximo comprobar navegación y preparar respaldo conjunto remoto; resto de G2 vigente. Sin escrituras directas, cambios de permisos, datos reales ni producción.

## 2026-12-06 — Navegación desde notificación confirmada
- 2026-12-06: responsable confirma que al pulsar el recordatorio físico recibido en el nuevo iPhone abre directamente SUBIR TICKET. Navegación y recepción extremo a extremo superadas para recordatorio manual en preview. No repetir envío. No acredita cron diario ni otros tipos de navegación. Siguiente G2-16: preparar copia nativa BSON más originales PDF privados y restauración aislada, sin tocar lista activa ni publicar secretos. Fase 2 sigue abierta.

## 2026-12-06 — Preparación de respaldo conjunto local
- 2026-12-06: inventario Atlas de solo lectura: 13 colecciones, 116 documentos, cinco tickets GUARDADO con SHA-256 distintos y rutas coherentes; cero subidas incompletas, ingesta false. Se prepara manifiesto de huellas BSON/índices/validadores y empaquetado local del archivo mongodump gzip y PDF originales en AES-256-GCM con scrypt; comparación antes/después, rechazo de PDF faltante/duplicado/alterado, clave incorrecta y fichero alterado. Herramientas no usan credenciales en argumentos ni publican datos, salida local privada; CI de utilidad y manifiesto pendiente. El conector no permite mongodump nativo ni recuperación de bytes Blob privados; se requiere PC y descargas autorizadas. No se ha generado respaldo remoto ni restaurado; pendiente CI y ejecución local, luego restauración aislada, remapeo de originales y revocación de sesiones/cola. Sin cambio app, Atlas, Blob, producción o costes.

## 2026-12-06 — CI de respaldo superada y PDF descargados
- 2026-12-06: CI 47637530492 éxito ambos jobs; log confirma 9/9 controles de paquete cifrado, manifiesto sobre fixture de 13 colecciones/47 documentos/2 PDF y 212/212 controles integrados. Responsable confirma haber descargado cinco PDF de preview al PC; no se han inspeccionado localmente ni cotejado aún sus huellas. Próximo ejecutar desde PC exportación BSON y dos manifiestos de estabilidad con usuario administrativo existente y contraseña introducida interactivamente; empaquetar y verificar copia cifrada en carpeta privada, sin subir archivos a GitHub/chat. No hay respaldo remoto generado ni restauración acreditada, no cambio de datos ni fase.

## Diagnóstico de empaquetado local (2026-12-06)
2026-12-06: responsable confirma Database Tools 100.20.1 en PATH temporal, exportación local atlas.gz 13771 bytes y manifiestos 5262 bytes cada uno. Primer seal aborta por validación genérica, no archivo .cpb. Diagnóstico local confirma SHA-256 de manifiestos idénticos, cinco PDF esperados/encontrados/coincidentes/distintos. Causa exacta aún desconocida. Se añade preflight sin contraseña ni escrituras y etiquetas fijas de etapa para identificar fallo sin imprimir secretos, contenido ni rutas; conserva cifrado, comprobación y escritura exclusiva. No repetir exportación salvo cambio/inconsistencia detectada. Pendiente CI, preflight y seal local. No restauración ni cambios de Atlas.

## Entrada de contraseña de respaldo en Windows (2026-12-06)
2026-12-06: preflight local positivo 13 colecciones, 116 documentos, 5 PDF con manifiestos y SHA-256 coincidentes. Segundo seal aborta en longitud mínima de contraseña; no se ha establecido si clave corta o entrada TTY Windows truncada. Se añade alternativa seal-stdin/verify-stdin/extract-stdin para Read-Host -AsSecureString y canal privado stdin, base64 solo transporte ASCII, sin secretos en argumentos, entorno, ficheros ni logs. Mantiene mínimo 16 bytes, confirmación y AES-GCM; pruebas de decodificación incluidas. Pendiente CI y prueba real Windows. No repetir exportación, no respaldo cifrado ni restauración acreditados.

## Copia conjunta cifrada local confirmada (2026-12-06)
2026-12-06: CI 47673123299 completada con éxito. Responsable aporta salida positiva seal-stdin en Windows: 13 colecciones, 116 documentos, 5 PDF, SHA-256 y autenticación AES-GCM correctos, archivo cifrado escrito y releído correctamente. Copia conjunta local acreditada por salida de terminal; no se ha recibido archivo ni contraseña. Pendiente extracción independiente de la copia cifrada, restauración a namespace ficticio nuevo, comparación de los 13 conjuntos de documentos, índices y validadores con manifiesto original, y recuperación de PDF privados aislada sin sesiones/cola activas. Conservar originales hasta verificar restauración. Sin modificación de Atlas ni cambio de fase.

## Extracción del respaldo y preparación de restauración (2026-12-07)
2026-12-07: responsable confirma extract-stdin positivo desde archivo cifrado: 13 colecciones, 116 documentos, 5 PDF, SHA-256 y AES-GCM correctos; extracción independiente local realizada. Lectura Atlas confirma ocho bases ficticias existentes. Se prepara db/18-verificar-respaldo-restaurado.mongodb.js para exigir destino inexistente, comprobar conteos y huellas BSON/índices/validadores contra manifiesto autenticado, referencias a originales, y después revocar sesiones/cancelar cola únicamente en destino. Restauración mediante mongorestore --nsInclude/--nsFrom/--nsTo --stopOnError sin --drop; destino aleatorio nuevo y sin runtime. Pendiente ejecución local y verificación; no se ha restaurado ni modificado Atlas, ni remapeado Blob. No conectar copia restaurada.

## Restauración Atlas exacta y preparación de recuperación Blob (2026-12-07)
2026-12-07: salida PowerShell acredita 116 documentos restaurados, cero fallos, 58/58 controles del verificador, siete sesiones revocadas y una entrega cancelada. Lectura Atlas independiente confirma 13 colecciones destino, cinco tickets en ambos, cero sesiones/credenciales/cola activas en destino, dos dispositivos activos en origen, misma compra abierta v1. PDF restaurados localmente pero referencias aún al origen. Se prepara scripts/g2-restore-private-pdfs.cjs (SDK fijado 2.9.0, entrada token privada, solo namespace destino, sin sobrescritura, readback exacto y HTTP anónimo 401/403) y db/19-remapear-pdf-restaurados.mongodb.js (guardias cuarentena y transacción destino). CI de utilidad simulada pendiente; recuperación real y remapeo aún no ejecutados. No conectar copia restaurada, no tocar origen, no producción.

## CI recuperación PDF y consumo observado (2026-12-07)
2026-12-07: CI 47779664983 ambos jobs SUCCESS, utilidad privada con Blob simulado 6 controles positivos. Captura responsable confirma almacén existente privado compra-padres-tickets-pruebas, CDG1, almacenamiento 176 kB, medio 164 kB, 5 operaciones simples, 7 avanzadas, transferencia 599 kB; espacio de equipo muestra Pro, no acredita facturación total ni coste marginal cero. Próximo PC: SDK fijado 2.9.0 en carpeta local separada, token del almacén solo por entrada privada stdin, recuperar cinco PDF desde extracción autenticada al namespace de restauración y comprobar readback y rechazo anónimo; remapeo posterior. No se han leído secretos ni modificado almacén o Atlas.

## Herramienta local Blob verificada (2026-12-07)
2026-12-07: responsable confirma instalación local SDK Blob 2.9.0 mediante npm.cmd (npm.ps1 bloqueado por política de Windows, no se cambió la política), 31 paquetes y 6/6 controles simulados de recuperación privada. Token existente localizado por responsable sin compartir valor. Próximo ejecutar recuperación efectiva de cinco PDF desde directorio extraído hacia namespace restaurado, usando entrada privada stdin; no sobrescribir origen. Aún no se ha subido ni remapeado ningún PDF.

## Recuperación real de PDF privados verificada (2026-12-07)
2026-12-07: responsable aporta salida positiva de recuperación efectiva desde los PDF extraídos de la copia cifrada: 5/5 objetos privados en namespace destino, lectura exacta SHA-256 y HTTP 403 anónimo para los cinco, informe local generado. No se ha compartido token ni PDF. Referencias en Atlas aún pendientes de remapeo; ejecutar db/19-remapear-pdf-restaurados.mongodb.js únicamente sobre destino en cuarentena, con informe local y manifiesto autenticado. No activar destino ni alterar origen. G2-16 todavía pendiente de verificación final.

## G2-16 — recuperación conjunta de muestra superada (2026-12-07)
2026-12-07: responsable aporta salida PRIVATE PDF REFERENCES VERIFIED: 5 y RECUPERACION CONJUNTA COMPLETADA. Lectura independiente Atlas confirma cinco tickets GUARDADO en origen y destino, coincidencia de los cinco IDs y huellas SHA-256, cinco rutas originales en namespace origen y cinco rutas restauradas en namespace destino, 13 colecciones destino, cero dispositivos no revocados/secretos de sesión/entregas accionables destino, dos dispositivos activos origen, misma compra abierta v1 en ambos e ingesta desactivada. G2-16 criterio de recuperación de muestra SUPERADO: copia local AES-GCM autenticada, extracción, 116 documentos exactos, índices/validadores, cinco PDF privados verificados con 403 anónimo, remapeo y cuarentena. No equivale a política de retención/automatización aprobada, recuperación de datos reales o activación de copia. Mantener .cpb y contraseña separada, limpiar únicamente temporales locales tras verificar copia; decidir conservación de entorno restaurado y política de respaldo antes de producción. No borrar recursos remotos ni tocar origen. G2 global pendiente.

## Preparación de ensayos remotos finales (2026-12-07)
2026-12-07: inicio cierre de controles remotos restantes. Atlas lectura confirma catálogo de tres referencias ficticias (sin BOTE/FRUTA), avisos anteriores resueltos, dos pendientes y cinco tickets. Se prepara script local operador para rechazo de una credencial runtime aleatoria inválida (solo código de autenticación), conexión TLS administrativa positiva, alta/revocación de dos sesiones temporales, operaciones reales HTTPS de dos PDF completamente sintéticos, conciliación por unidad/kg y piezas, carrera de precio e incremento, idempotencia, histórico y conservación de pendientes. Genera dos compras ficticias y dos PDF en preview; puede generar avisos push de prueba a dispositivos activos. No se ha ejecutado ni creado sesiones, no toca base restaurada, no ingesta real ni producción. CI y ejecución responsable pendientes.

## Guardia de aislamiento del ensayo remoto (2026-12-07)
2026-12-07: guardia adicional exige exactamente dos dispositivos activos en origen para impedir ensayar sobre restauración en cuarentena; conserva etiqueta del fallo original tras revocar sesiones. No se han ejecutado ensayos ni cambiado datos.

## Resultado remoto 28/28 y auditoría (2026-12-07)
2026-12-07: salida del operador 28/28 pruebas remotas correctas en preview v0.8.12 (credencial runtime inválida rechazada, TLS positivo, conciliación 6,10 = CASA 3,40 + ABUELA 2,70; 7,00 con 2,50 ABUELA y 4,50 sin asignar tras confirmar piezas; aceptación de precio concurrente 1,50 y provisional 1,30 conserva 5 unidades, reintento y obsolescencia, históricos intactos, dos sesiones temporales revocadas y rechazadas). CI 47782730069 SUCCESS. Atlas independiente: siete PDF sintéticos guardados/validados, cuatro vinculados, cinco productos, cero avisos pendientes, una compra ABIERTA v3 con arroz CASA y leche ABUELA pendientes 1 UD cada uno, carro vacío, dos dispositivos ACTIVOS, cinco altas antiguas PENDIENTE caducadas, ingesta false. G2-01 y G2-12 con criterio remoto acreditado, conciliación avanzada remota acreditada; no confundir petición HTTP simultánea con instrumentación de solapamiento interno. No repetir script. G2 global pendiente.

2026-12-07: Atlas Cluster0 FREE IDLE en EU_WEST_3. Vercel metadata no descifrada confirma variables exclusivamente Preview (MongoDB URI sensible general Preview y resto de pruebas en pruebas-vercel), sin CRON_SECRET ni variables Production visibles. Documentación oficial Vercel: cron nativo solo Production; no activar en preview ni promover despliegue. Para probar ruta diaria protegida, crear CRON_SECRET sensible solo Preview/pruebas-vercel, redeploy exclusivo preview, una llamada sin/incorrecta y dos autorizadas el mismo día, comprobar una entrega por dispositivo elegible y sin duplicados. Hay compras ficticias cerradas sin ticket >24h. Aún no ejecutado. Facturación equipo completo (no atribuible íntegramente a este proyecto), consulta solicitada 1–7 dic UTC, periodo devuelto 30 nov 08:00–6 dic 08:00 UTC: 3,899530 USD billed, 3,892473 USD Pro y 0,007057 USD otros servicios, coste efectivo 5,089405 USD. No garantiza coste marginal cero ni factura final; requisito coste adicional cero y excepción D-089 únicamente WAF. Solicitar decisión expresa sobre costes antes de generar más consumo voluntario/desplegar. No cambios de facturación, permisos, variables ni producción.

## Control de costes de despliegue (2026-12-07)
2026-12-07: responsable acepta mantener Vercel Pro y confirma Add del presupuesto de proyecto compra-padres 5 USD, avisos 50/75/100% y pausa de producción al 100%, sin webhook; se conserva presupuesto global 10 USD. Captura muestra consumo 1,48 USD del proyecto, crédito de equipo 20 USD incluido; 1,33 USD de Build CPU Minutes atribuidos al proyecto en muestra de facturación, billed 0. Últimos 100 despliegues: 83 main etiquetados production y 17 pruebas-vercel preview; 47 commits docs. Se corrige auto-despliegue involuntario: Vercel update_project aceptó commandForIgnoringBuildStep que permite solo VERCEL_ENV=preview y VERCEL_GIT_COMMIT_REF=pruebas-vercel; respuesta resumida no muestra campo, verificación operativa pendiente. Se añade git.deploymentEnabled.main=false en vercel.json como bloqueo adicional versionado. Main es documentación/desarrollo/CI, pruebas-vercel solo se actualiza deliberadamente cuando hay cambios funcionales agrupados que probar; no copiar commits exclusivamente documentales a pruebas-vercel. Preservar preview activo 42c62e92 sin redeploy. Los despliegues históricos etiquetados production no acreditan aplicación de producción operativa ni ingesta real. No modificar otros proyectos, dominios, variables, protección, datos o activar producción. Presupuesto no equivale a techo absoluto por retrasos, cuota Pro y consumos no cubiertos. Próximo comprobar ausencia de build READY para el nuevo commit y preparar prueba diaria.

## Preparación remota del recordatorio diario (2026-12-07)
2026-12-07: responsable crea CRON_SECRET mediante RNG local de 32 bytes, sin compartir valor; tras eliminar duplicado Preview general, lectura metadata confirma una única variable sensible Preview/pruebas-vercel y cero variables Production visibles. Se crea un único despliegue Git del commit validado 42c62e92d4f696785acdbf27c5011f4375634009 en pruebas-vercel con entorno actual, dpl_FsvXFka2b5KjJ7LoyS8YpFPtxquK READY, target preview. Alias pruebas.micompra.casa confirmado apuntando al nuevo despliegue y excepción acotada existente intacta. No cron programado, ni datos reales, ni producción. Próximo operador: GET diario sin secreto y con secreto inválido (401), dos GET autorizados mismo día, corroborar cola Atlas y recepción. No imprimir secreto; conservar temporalmente variable PowerShell hasta terminar. No repetir despliegue.

## Ruta diaria remota superada (2026-12-07)
2026-12-07: operador ejecuta GET diario en preview: sin secreto 401, secreto inválido 401, secreto correcto sent=1, repetición mismo día sent=0; confirma recepción física. Lectura Atlas independiente: exactamente una fila reminder_2026-12-07, TICKET_PENDIENTE ENVIADO intento 1, destinatario activo con preferencias habilitadas; dos dispositivos activos, compra abierta v3 intacta e ingesta desactivada. Ruta diaria remota y deduplicación de repetición acreditadas; no acredita disparo autónomo por cron, ni entrega exactamente una vez ante pérdida de confirmación. Programación Vercel pendiente de autorización de producción. Último commit documental sin despliegue. No repetir envío. Próximo cerrar política respaldo y matriz de aceptación G2, resolver pendientes de seguridad/costes antes de ingesta real.

## Política aprobada y auditoría de cierre (2026-12-07)
2026-12-07: responsable aprueba explícitamente la política de respaldo semanal, 4 copias semanales, 3 mensuales, AES-256-GCM, dos ubicaciones independientes, prueba trimestral, sin nuevos servicios (D-091). D-090 registra aceptación Pro y presupuesto individual 5 USD, global 10 intacto. Auditoría: 15/17 criterios acreditados en pruebas, G2-13 requiere repetir esquema real tras operaciones comparando manifiestos; G2-17 requiere comprobar fallo de conexión, capacidad y dependencias. Herramienta de respaldo ensayada admite 1–8 PDF y 1000 documentos por colección: insuficiente a largo plazo; ampliar y probar antes de producción. No se autoriza ingesta real, ni despliegue, ni cierre de G2. Primer intento de guardar cambios en bloque excedió límite del conector, main intacta.

## Refuerzo de G2-13/17 y respaldo (2026-12-07)
2026-12-07: se amplían las utilidades de respaldo ficticio a 0–256 PDF, 10000 documentos/colección y límite agregado 48 MiB; remapeo por lotes de 16 exclusivamente en destino aislado; formato V1 conservado. Se añaden tests cifrados de 0 y 12 PDF, reinicialización real comparando manifiestos, error de conexión simulado en handler real con 503/no-store y ausencia de cambios, y auditoría npm runtime. CI pendiente. No herramienta de producción ilimitada, no despliegue ni ingesta real.

## Auditoría de dependencias bloqueante (2026-12-07)
2026-12-07: CI 47800524661 validation SUCCESS (incluye paquete cifrado ampliado), g2-local-replica supera 55/55 handlers y manifiestos idénticos antes/después de reinicialización (G2-13 acreditado); cuatro controles de indisponibilidad simulada de conexión 503/no-store/estado intacto correctos. npm audit bloquea el job por GHSA-mrhx-c7xc-m3w5, Zod <4.6.6 vía @vercel/blob 2.9.0 -> @vercel/oidc -> @vercel/cli-config -> zod. No ejecutar npm audit fix --force que propone bajar Blob a 2.4.0. Candidato: override exacto zod 4.6.7, comprobar árbol npm audit, carga real de SDK y repetir CI íntegro. No afirmar corregida en preview hasta desplegar y verificar versión revisada. Sin ingesta ni producción.

## CI de seguridad y preparación de ingesta (2026-12-07)
2026-12-07: CI 47801924182 SUCCESS ambos jobs. npm audit --omit=dev: 0 vulnerabilidades, npm ls zod 4.6.7 overridden, import SDK get/put OK. 216 controles integrados (55 HTTP,47 restore,15 storage,10 precios,18 joint,17 push,54 roles), reinicialización real con manifiestos idénticos, 15 controles utilidad cifrada ampliada, 6 recuperación privada simulada. G2-13 acreditado y auditoría/fallo de conexión de G2-17 acreditados a nivel CI; falta corroborar SDK real en preview parcheado y estado de capacidad/guardias. pruebas-vercel avanzó sin force a commit 0faf8f6593ee3c997c9c2965a577782f9505dc08, Vercel dpl_7Hv4xQ42tv8UNzqnbJdtQEaTGR8G BUILDING al comprobar, único despliegue preview, alias anterior intacto. No producción, ingesta ni uso de siete originales.
Plan de incorporación separado: doc 19. Sin uso de originales antes de G2.
