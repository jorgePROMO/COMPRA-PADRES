# Registro cronológico de avances

Registro acumulativo. Añadir una entrada por avance sustantivo, no borrar el historial. No incluir datos personales, conversaciones literales, tickets, enlaces privados ni secretos. Consultar ESTADO-ACTUAL.md para el punto vigente.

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
- Se revisaron únicamente los siete tickets de las fuentes, y se cotejaron nombres/tamaños con carpeta de referencia de Drive (sin comparación binaria). No se modificó Drive ni se consultaron nuevas listas.
- Ensayo local de extracción de texto y sumas: 225 líneas de producto, 133 denominaciones candidatas, 40 repetidas en compras distintas, 18 líneas de granel, 4 servicios; 7/7 sumas y 52/52 multiplicaciones explícitas correctas. No se verificó identidad individual ni lector operativo.
- Documentadas propuestas D-060/D-061 y casos CP-139 a CP-147: granel sin cantidad, servicios, formatos variables, precio comparable, deduplicación y revisión de excepciones. Sin publicar originales ni cestas completas. No desarrollo, ingesta ni creación de Sheets.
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
- D-067 propuesta: PWA/API Vercel, Drive y Sheets privados; validar serialización, idempotencia, versiones, cierre, sincronización y acceso por dispositivo. Almacén transaccional alternativo solo si se justifica y aprueba. CP-160 a CP-164 documentados, no ejecutados.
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
- Nuevo doc 13: arquitectura condicionada a pruebas, parámetros iniciales, interacción, precios, excepciones, push y puertas de aceptación. D-073 a D-076 propuestas; D-077 pendiente aprobación y autorización expresa. Consultadas referencias públicas Google/Vercel; no pruebas de servicios ni permisos reales.
- CP-180 a CP-191 escenarios no ejecutados. Documentación, índice y continuidad actualizados. No crear código, hojas, ingesta, infraestructura ni costes. Siguiente: aprobación conjunta y cierre expreso antes de fase 2.

## 2026-12-02 — v0.26 — Cierre fase 1, inicio fase 2
- Autorización expresa del responsable: propuesta consolidada aprobada, fase documental cerrada y fase 2 autorizada. D-073 a D-077 aprobadas. G1 superada.
- Fase 2 limitada a base de datos y comprobaciones; ingesta real tras G2. No infraestructura adicional ni fases posteriores sin autorización. Pendiente diccionario físico, creación privada y pruebas de permisos/concurrencia.

## 2026-12-02 — v0.27 — Base física creada
- Base nativa BASE DE DATOS - MERCADONA creada en carpeta autorizada, privada; 10 pestañas, esquema 0.1, 14 parámetros y zona Europe/Madrid. Carpeta TICKETS RECIBIDOS privada creada; 7 originales intactos. Doc 14 documenta columnas y evidencia, no IDs privados.
- Importación XLSX devolvió INVALID_ARGUMENT dos veces; alternativa nativa verificada. 279 peticiones batchUpdate correctas; lectura de cabeceras/config, permisos y formatos de cabeceras comprobados. Escritura agrupada de dos filas ficticias en LISTA_ACTIVA/COMPRAS, readback correcto y limpieza verificada. No registros reales ni ficticios persistentes en tablas de negocio.
- G2 no superada: falta configurar ruta serializada, idempotencia, cierre, recuperación y autorización del futuro backend. No herramienta directa para Apps Script disponible. ingesta_habilitada=false, no importar tickets reales ni comenzar fase 3. Siguiente: preparar y ejecutar pruebas de G2 en entorno aislado.

## 2026-12-02 — v0.28 — Banco aislado de concurrencia
- Creada y verificada hoja privada PRUEBA COMPRA PADRES. No se alteró base real.
- Añadidos script piloto y guía doc 15. Instalación/ejecución manual pendiente; no se ha probado Apps Script ni superado G2. Siguiente: ejecutar y examinar resultados, después completar ruta autenticada y pruebas de integridad de producción.

## 2026-12-03 — v0.29 — Primer ensayo superado
- Captura del usuario acredita contador esperado y real 8, 10 solicitudes correctas, 2 reintentos, 0 fallos, solapamiento observado y 8 IDs únicos. Primer piloto Apps Script superado; no prueba de producción.
- Script actualizado con segundo piloto aislado mediante servicio avanzado Sheets y batchUpdate atómico: 11 comprobaciones de incrementos, replay, ID reutilizado, versión, recogida, lote inválido, respuesta perdida, cierre y edición tardía. Preparado, no ejecutado. Sin alterar base real, sin despliegue. G2 pendiente.

## 2026-12-03 — v0.30 — Segundo piloto funcional superado
- Captura del responsable: resultado CORRECTO - sin solapamiento observado, 11/11 comprobaciones funcionales correctas. Lectura directa de TEST_G2_LISTA, TEST_G2_COMPRAS y TEST_G2_OPERACIONES confirma compra B, versión 0, 4 pendientes y carro 0; único cierre de A con 2 recogidos, versión de cierre 5; cinco operaciones aceptadas (a, b, recoger, perdida, cerrar), sin registros duplicados ni de operaciones rechazadas. Las comprobaciones de rechazo de lote y respuesta perdida corresponden a simulaciones del banco, no a fallo de red real. El ensayo no demuestra concurrencia de batchUpdate porque solapamiento_observado=false; el piloto anterior sí observó solapamiento con contador de una fila. No se ha modificado la base real. G2 pendiente de solapamiento con escritura agrupada, ruta autenticada real y pruebas de producción.
- Siguiente: repetir ensayo de integridad de forma separada hasta dos veces sin cambiar código, y acreditar solapamiento. Si no se observa, preparar prueba específica. No declarar G2 superada.

## 2026-12-03 — v0.31 — Piloto de integridad con concurrencia superado
- Nueva ejecución del segundo piloto, 2026-12-03: captura ampliada del responsable muestra CORRECTO - solapamiento observado, 11/11 comprobaciones correctas y solapamiento_observado=true. Lectura directa de TEST_G2_LISTA, TEST_G2_COMPRAS y TEST_G2_OPERACIONES confirma B, versión 0, 4 pendientes y carro 0; único cierre A con 2 recogidos, versión de cierre 5; cinco operaciones aceptadas (b, a, recoger, perdida, cerrar), sin duplicados. Orden de incrementos inverso al ensayo anterior, resultado idéntico. Superado piloto de integridad con solapamiento observado, no prueba de la futura API ni fallo de red real. No modificar código ni repetir piloto. G2 pendiente de acceso autenticado y operaciones de negocio reales. Base real intacta; ingesta deshabilitada.
- Siguiente: revisar proyecto Google Cloud en Apps Script de pruebas y validar acceso remoto privado; propuesta scripts.run con OAuth de propietario, proyecto estándar común y renovación verificada. No se ha configurado ni desplegado; no divulgar secretos ni cambiar permisos.

## 2026-12-03 — v0.32 — Configuración Google Cloud
- Proyecto estándar de Google Cloud dedicado creado y seleccionado (captura del responsable); tres API habilitadas según confirmación del responsable: Apps Script, Sheets y Drive. Configuración de consentimiento OAuth y usuario de prueba único comprobados mediante capturas; vinculación del proyecto estándar a Apps Script de hoja aislada confirmada por el responsable, pendiente de verificar configuración y permisos tras el cambio. No se han recibido credenciales ni creado cliente por parte del asistente. Siguiente paso: cliente OAuth de tipo escritorio para ensayo local desde Windows mediante PKCE/redirect loopback, guardar JSON y tokens exclusivamente en equipo privado, fuera de repo/chat. Verificar scopes de script y preparar función remota sin dependencia de interfaz antes de desplegar como ejecutable API restringido al propietario. No usar credencial de escritorio como diseño definitivo del servidor; OAuth de servidor y renovación persistente pendientes. Autorización en pruebas puede caducar a 7 días. No publicar aplicación ni activar facturación. G2 pendiente; ingesta deshabilitada.

## 2026-12-03 — v0.33 — Cliente de prueba y preparación de consulta remota
- El responsable confirma creación del cliente OAuth de escritorio y descarga del JSON local; no recibido ni inspeccionado por asistente. Preparadas dos funciones en pruebas/CONEXION_REMOTA.gs: prepararConexionRemota se ejecuta una vez desde editor vinculado a hoja aislada, guarda su ID en propiedades privadas y llama a pruebaConexionRemota; esta consulta solo TEST_G2_LISTA mediante servicio avanzado Sheets, sin depender de getActiveSpreadsheet ni aceptar IDs externos. No escribe datos de compra. Pendiente instalación y ejecución manual, comprobación de scopes en descripción general y despliegue como ejecutable API restringido a propietario; después cliente local con OAuth PKCE y prueba remota autorizada/rechazo sin token. Código no ejecutado en Apps Script. No divulgar JSON/token ni IDs privados, no publicar como web app anónima. G2 pendiente, ingesta deshabilitada.

## 2026-12-03 — v0.34 — Preparación local correcta
- Captura del responsable del registro de Apps Script del 2026-12-03: inicio 14:50:36, información 14:50:39 {"ok":true,"entorno":"PRUEBA","compra":"B","version":0,"pendientes":4,"carro":0}, ejecución completada 14:50:40. Preparación local correcta y lectura mediante servicio avanzado de Sheets, según evidencia de usuario. No acredita todavía ejecución externa con OAuth, permisos del backend, mutaciones remotas ni G2. Siguiente paso: revisar permisos OAuth del proyecto en Descripción general; crear implementación de tipo Ejecutable de API restringida a Solo yo (MYSELF), sin web app pública, con descripción PRUEBA CONEXION REMOTA. Registrar únicamente éxito y permisos requeridos, no IDs privados ni credenciales. Si opción Solo yo no disponible, detener configuración y revisar. Luego preparar ensayo local externo con cliente de escritorio y permisos de todo el proyecto, no solo función de lectura. Mantener ingesta deshabilitada.

## 2026-12-03 — v0.35 — Ejecutable de API de prueba creado
- Captura del responsable confirma implementación correcta de tipo Ejecutable de API, versión 1 del 2026-12-03 a las 14:54. No se publica ID ni URL de implementación. La captura de éxito no muestra el nivel de acceso: verificar en Implementar > Administrar implementaciones que sea Solo yo. Consultar Descripción general del proyecto > permisos/alcances OAuth del proyecto; preparar cliente de escritorio local con todos los scopes requeridos por el script, sin añadir permisos no necesarios. Según referencia oficial vigente scripts.run usa POST /v1/scripts/{deploymentId}:run, con devMode=false para ejecutar versión implementada. Probar primero rechazo de solicitud sin token y luego llamada autorizada a pruebaConexionRemota con cliente OAuth del mismo proyecto Cloud. Mantener JSON y tokens locales, no solicitarlos ni guardarlos en GitHub. No se ha ejecutado todavía llamada externa ni verificado autorización, renovación, mutaciones remotas o G2. Ingesta deshabilitada.

## 2026-12-03 — v0.36 — Scopes observados y cliente de ensayo preparado
- Captura ampliada del responsable de Información general confirma tres scopes: https://www.googleapis.com/auth/script.container.ui, https://www.googleapis.com/auth/drive y https://www.googleapis.com/auth/spreadsheets.currentonly. El scope Drive es amplio: revisión y minimización antes de producción, no implica autorización general para consultar archivos. La captura no confirma acceso Solo yo; el programa exige confirmación del responsable antes de comenzar. Se ha preparado pruebas/PRUEBA_CONEXION_COMPRA_PADRES.py para Python 3 con biblioteca estándar, selección local del JSON de escritorio, PKCE S256, state y callback exclusivo 127.0.0.1, token solo en memoria sin pedir refresh, llamada sin token con rechazo esperado HTTP 401/403 y llamada autenticada scripts.run a pruebaConexionRemota, devMode=false. No guarda ni muestra tokens, no modifica compras y no incluye IDs privados. Se comprobó sintaxis y tres escenarios simulados: resultado esperado, ausencia de rechazo sin token y respuesta inesperada. Sin llamada real a Google ni validación Windows todavía. Descargar script y ejecutar desde cmd: py "%USERPROFILE%\Downloads\PRUEBA_CONEXION_COMPRA_PADRES.py". Si falta Python, indicar error y adaptar método. Pegar ID de implementación localmente, autorizar exclusivamente cuenta de prueba si acepta permisos, compartir solo resultado final sin URLs de autorización, secretos o códigos. G2 pendiente, ingesta deshabilitada.

## 2026-12-04 — v0.37 — Lectura externa OAuth superada
- 2026-12-04: salida de CMD aportada por responsable confirma acceso Solo yo por declaración, rechazo sin token HTTP 401, autorización OAuth real en Windows, HTTP 200 y resultado exacto del estado ficticio (B, versión 0, 4 pendientes, carro 0, ok true, entorno PRUEBA). Primer ensayo externo de lectura superado. No se repite. No se guardan IDs de implementación, cuenta, códigos, JSON ni tokens en repositorio. Código de prueba solo mantiene token en memoria, no solicita refresh. No se han comprobado rechazo de otra cuenta autenticada, revocación, renovación, acceso del backend Vercel o mutaciones remotas. Scope Drive amplio pendiente de minimizar antes de producción. G2 pendiente; no ingesta.
- Siguiente: preparar ensayo remoto de mutaciones con datos ficticios aislados.

## 2026-12-04 — v0.38 — Preparación de escritura remota
- Preparado ensayo externo de escritura v0.38, sin ejecutar en Google. Añadir pruebas/ESCRITURA_REMOTA.gs al proyecto de pruebas existente, guardar y editar implementación API actual para nueva versión, mantener Solo yo y mismo ID. El script utiliza PRUEBA_SHEET_ID ya configurado, verifica título, crea únicamente TEST_API_LISTA/COMPRAS/OPERACIONES si faltan, valida cabeceras, conserva ejecuciones previas mediante ID único, usa ScriptLock y un batchUpdate atómico para estado, historial y operación. Simula lote inválido y respuesta perdida; no se presenta como fallo de red real. 14 comprobaciones secuenciales en simulación JS con API y bloqueo ficticios correctas (incluida separación entre ejecuciones), no validación de concurrencia real. Cliente Python de ensayo local en preparación/entrega, reutiliza cliente OAuth anterior en misma carpeta. Se esperan 13 comprobaciones funcionales, estado B, versión 0, 4 pendientes, 0 carro, 5 operaciones y 1 cierre A con 2 recogidos; informar solapamiento observado por separado. Sin nuevos scopes previstos, sin guardar tokens, sin modificar base real. G2 pendiente de prueba remota efectiva, permisos de backend, renovación y operaciones reales.

Cliente Python de escritura ya entregado y archivado en pruebas/PRUEBA_ESCRITURA_COMPRA_PADRES.py. Reutiliza el archivo de lectura en la misma carpeta, sin instalar dependencias. Sintaxis validada y 13/13 comprobaciones correctas con respuesta simulada local; no es prueba de red real ni de solapamiento real. Ejecutar en CMD: py "%USERPROFILE%\Downloads\PRUEBA_ESCRITURA_COMPRA_PADRES.py". Previamente actualizar despliegue existente de Apps Script. No repetir lectura previa, no compartir secretos, IDs ni URLs de autorización. Pendiente resultado real de CMD y lectura de pestañas TEST_API_*.

## 2026-12-04 — v0.39 — Escritura externa superada
- 2026-12-04: salida CMD aportada por responsable confirma rechazo sin token HTTP 401 y 13/13 comprobaciones de escritura remota correctas, solapamiento observado true. Consulta directa de TEST_API_LISTA/COMPRAS/OPERACIONES agrupada por ID de ejecución confirma compra B, versión 0, 4 pendientes, carro 0, único cierre A con 2 recogidos y versión 5, cinco operaciones únicas (a,b,recoger,perdida,cerrar). Existe además un ensayo parcial aislado A, versión 2, 5 pendientes, 0 carro, dos operaciones a,b y ningún cierre; no interfiere con ejecución completa y no se atribuye causa sin evidencia. No eliminar los ensayos. La pérdida de respuesta y lote inválido fueron simulados intencionalmente. No repetir estos ensayos. No se han escrito datos reales; lectura directa de CONFIGURACION confirma ingesta_habilitada=false. No se publican identificadores, códigos ni tokens. La prueba acredita ruta remota de ensayo, no backend Vercel ni persistencia de autorización ni operaciones de negocio definitivas. G2 pendiente.
- Siguiente: diseñar autorización duradera exclusiva del responsable y permisos mínimos de producción. El proyecto de ensayo es External/Testing (refresh token con caducidad de 7 días para estos scopes). La documentación oficial consultada 2026-12-04 describe nuevo modo Personal limitado a cuenta creadora, sin caducidad de prueba de 7 días ni verificación OAuth; no permite convertir el proyecto External existente. Evaluar disponibilidad en consola y compatibilidad real con cliente web de servidor y Apps Script; conservar proyecto de ensayos. Propuesta de proyecto separado Personal para conexión exclusiva del responsable, no crear sin aprobación y no cambiar aplicación a pública. Si no está disponible o no encaja, evaluar publicación OAuth de uso personal y requisitos correspondientes. Ningún token garantiza duración indefinida: gestionar revocación y renovación fallida. Reducir permiso Drive amplio y separar función de mutación sin UI/funciones de simulación, validar scopes explícitos y acceso por archivo antes de entregar producción. No conceder permisos nuevos, facturación, publicar ni guardar secretos en chat/repositorio. No habilitar ingesta hasta G2.

## 2026-12-04 — v0.40 — Proyecto separado de producción
- 2026-12-04: modo Personal disponible según captura de consola, pero descartado como estrategia de producción por su restricción a un único usuario y destino familiar de la aplicación. Sustituye la propuesta Personal v0.39. Se conserva COMPRA-PADRES de pruebas sin cambios. Creación del proyecto separado COMPRA-PADRES-PROD acreditada por notificación de consola; habilitación de Apps Script API, Sheets API y Drive API confirmada por responsable, no comprobada directamente por asistente. Siguiente paso: configurar Google Auth Platform > Información de marca, nombre COMPRA-PADRES, público Externo, correos del responsable. No publicar todavía ni crear cliente hasta revisar requisitos de marca, dominios, política de privacidad, scopes mínimos y URI de redirección real del servidor. Google contempla excepción de verificación para uso personal con menos de 100 usuarios conocidos, no exención general de políticas; confirmar requisitos efectivos y no asegurar duración indefinida del token. Publicación OAuth en producción elimina caducidad específica de Testing de siete días, no hace públicos Drive/Sheets. Plan: script operativo separado sin funciones de prueba, cliente web con callback HTTPS y renovación/revocación controladas, acceso a archivos necesarios, validar esquema real y G2. No habilitar ingesta todavía. No guardar secretos ni datos de cuenta en repo; no activar facturación. No borrar proyectos existentes.

## 2026-12-04 — v0.41 — Preparación web pública para OAuth
- 2026-12-04: captura confirma consentimiento OAuth de COMPRA-PADRES-PROD creado, tipo Externo y estado Prueba. Publicar app deshabilitado hasta completar marca; nombre y correo configurados, URLs y dominio vacíos. Responsable indica no tener dominio propio y experiencia previa desfavorable con dominio Vercel para OAuth; acuerda valorar dominio de coste reducido cuando sea imprescindible, priorizando renovación, sin comprar todavía. Se adelanta exclusivamente la web informativa estática para resolver el requisito de marca, sin cambio de fase ni datos reales. Código en web-publica/ con inicio, privacidad y condiciones (textos provisionales, distinguir tratamiento actual y previsto); no incluye fotos familiares, formularios, scripts, secretos, acceso a Drive/Sheets ni identificadores. No se ha desplegado aún; cuenta Vercel consultada sin proyecto coincidente, plan no confirmado por API. Revisar textos definitivos, contacto público, prácticas y permisos mínimos antes de OAuth. No usar dominio temporal como autorizado sin aceptación de Google. No publicar OAuth ni activar ingesta; G2 pendiente.
