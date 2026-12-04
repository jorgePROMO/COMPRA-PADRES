# Estado actual del proyecto — v0.39

Última actualización: 2026-12-02. Rama de referencia: main.
**Fase 1: CERRADA. Fase 2: BASE DE DATOS EN CURSO.** Autorización expresa recibida. Diseñar y crear base privada, validar permisos y concurrencia con datos ficticios antes de ingesta real. No iniciar fases 3–5 ni añadir servicios/costes sin aprobación.

## Leer primero
1. [AGENTS.md](../AGENTS.md)
2. [Registro de decisiones](../docs/12-REGISTRO-DE-DECISIONES.md)
3. [Registro de sesiones](REGISTRO-DE-SESIONES.md)
4. [README e índice](../README.md)
Consultar los documentos específicos antes de modificarlos y verificar el estado real de main. No depender de conversaciones previas.

## Objetivo y requisitos aprobados
- Aplicación familiar móvil para buscar productos habituales de Mercadona por nombres cotidianos, cantidades y total estimado.
- Catálogo a partir de tickets reales y equivalencias; Google Sheets previsto como base inicial, Vercel como despliegue futuro, GitHub público como fuente documental.
- Una sola lista central persistente, compartida entre dos móviles, sin cuentas, usuario, contraseña ni registro; cambios sincronizados automáticamente.
- Selector CASA/ABUELA antes de añadir: cada producto recibe destino activo hasta que se cambie. Una lista visible con ambos destinos, subtotales separados y total general.
- Botón + de un producto existente: añadir al destino activo, aunque su cantidad sea cero; no reasignar ni aumentar el otro destino.
- Granel: elegir kg o piezas con peso medio documentado; importe por piezas aproximado, nunca inventar peso.
- Dos pantallas: PENDIENTES y EN EL CARRO. Confirmar recogida mueve el producto de la primera a la segunda; no tachar ni eliminar datos. Destino y presupuesto conservados cuando no cambian cantidades; cambio sincronizado. Sustituye la decisión anterior de tachar.
- Ajuste al recoger: cambiar cantidades efectivas por CASA y ABUELA (más, menos o nueva asignación); recalcular importes. No asumir cantidades recogidas iguales a las previstas.
- Filas compactas con cantidades/recogida desplegables al seleccionar producto.
- Añadir imprevistos durante compra: buscar producto o escribir nombre libre si no existe. Mantener destino y cantidad.
- Subir ticket desde la app tras cada compra. No integrar agentes IA en runtime; estudiar 4–5 tickets para reglas de extracción y búsqueda.
- Subida posterior de ticket independiente de compra: analizar y validar primero; después preguntar cuál de las compras realizadas corresponde y vincular solo tras elección confirmada. Conservar compras realizadas seleccionables.
- Menú principal con tres apartados: HACER LA COMPRA, SUBIR TICKET y MIS COMPRAS.
- Histórico privado aprobado: consultar compras anteriores, productos adquiridos y gastos, distinguir total real y estimado.
- Productos habituales automáticos dentro de HACER LA COMPRA, basados en frecuencia del histórico, sin IA ni favoritos manuales; añadir voluntariamente al destino activo.
- Alertas de cambios de precio: comparar precio aceptado y observación nueva válida/comparable; aceptar explícitamente para actualizar referencia compartida. Mantener gasto real e histórico independientes.
- Al finalizar, elegir conservar pendientes para próxima compra o eliminarlos; no registrarlos como adquiridos.
- AVISOS unificado para cambios de precios y productos nuevos. Alta confirmada con nombre de ticket, precio observado y nombre familiar editable; guardar equivalencias reutilizables.
- Aceptar cambio de precio recalcula automáticamente presupuesto activo y subtotales CASA/ABUELA en ambos móviles; compras cerradas e importes reales no se modifican.
- Precio provisional opcional en desplegable durante compra: recalcula exclusivamente esa compra, sin alterar catálogo; ticket y aceptación de aviso determinan cambio definitivo.
- Editar desde EN EL CARRO cantidades/reparto CASA y ABUELA con desplegables; elegir devolver unidades retiradas a pendientes o eliminarlas de esa compra, recalcular y sincronizar.
- Recogida parcial unificada: al recoger menos de lo previsto o retirar del carro, elegir conservar diferencia pendiente o descartarla; mantener destinos/modalidades, recalcular y sincronizar.
- Arranque con catálogo parcial de tickets; no hay más listas históricas disponibles. Entrada libre desde preparación de lista y durante compra, con cantidad/destino y precio opcional; ampliación progresiva mediante AVISOS.
- Paquetes de peso variable: importe medio de últimos paquetes comprados como estimación aproximada, ajuste provisional de etiqueta permitido; no generar falsas alertas de tarifa ni inferir EUR/kg sin peso.
- Peso medio por pieza: fuentes fiables iniciales, afinado con peso y número real de piezas correspondientes cuando consten; no exigir pesaje individual ni datos adicionales; permitir piezas sin importe si falta peso fiable.
- Organización lógica aprobada de diez tablas: PRODUCTOS, EQUIVALENCIAS, HISTORICO_PRECIOS, LISTA_ACTIVA, COMPRAS, DETALLE_COMPRAS, TICKETS, DETALLE_TICKETS, AVISOS y CONFIGURACION. Habituales derivados del histórico; acceso a hojas innecesario para padres. Almacenamiento físico concurrente pendiente.
- PWA móvil instalable con soporte de notificaciones push aprobado; requiere compatibilidad y permiso explícito, sin bloquear funciones ni avisos internos si no se concede.
- Política push aprobada: cambios de precio, nuevos productos, ticket pendiente, compra finalizada desde otro teléfono; no notificar ediciones de lista. Apartado CONFIGURACION para elegir tipos; preferencias por dispositivo y rueda dentada conformes según v0.25. Avisos internos independientes.
- Continuidad entre conversaciones: mantener esta carpeta al día con cada avance.

## Trabajo realizado
- Drive revisado de nuevo: carpeta privada de referencia contiene siete PDF cuyos nombres/tamaños coinciden con los siete archivos del proyecto. No se verificó igualdad binaria ni se modificó Drive.
- Revisado un ejemplo de lista y un ticket; se identificaron candidatos de equivalencias y casos de venta por unidad, peso y paquete variable. No se ha hecho ingesta operativa. Original y datos privados fuera del repo público.
- Repositorio y documentación inicial creados (commit bc4db14).
- Lista compartida y ausencia de login documentadas (commit cdb7d6f).
- En v0.3: destinos, tachado y protocolo de continuidad documentados (commit 40e48ab).
- En v0.4: incremento + por destino activo y granel por kg o piezas documentados (commit 1f40a8c).
- En v0.5: sustitución de tachado por dos vistas (commit be3e723).
- En v0.6: ajuste de cantidades por destino al recoger documentado (commit ca2dfdf).
- En v0.7: fila desplegable, imprevistos, subida de tickets y ausencia de agentes IA documentados (commit f578545).
- En v0.8: propuesta de cierre e histórico (commit a2d7c4c).
- En v0.9: subida, análisis y elección posterior de compra documentados (commit fc81824).
- En v0.10: histórico y menú de tres apartados aprobados (commit d5083b3).
- En v0.11: habituales automáticos (commit 0772e15).
- En v0.12: alertas de precios y elección de pendientes (commit 9c06864).
- En v0.13: avisos centralizados y alta de productos (commit e2f004a).
- En v0.14: recálculo de presupuesto activo aprobado (commit d82af0b).
- En v0.15: precio provisional en tienda (commit 1175e5e).
- En v0.16: edición desde carro y unidades retiradas (commit bd7ac31).
- En v0.17: recogida parcial unificada (commit 1d1a112).
- En v0.18: catálogo progresivo y entrada libre desde preparación (commit 1fd28c5).
- En v0.19: estudio de siete PDF y reglas propuestas (commit 86a6a5f); sin ingesta ni lector productivo.
- En v0.20: importe medio de paquetes variables aprobado (commit 64c09f7).
- En v0.21: estrategia de peso medio por pieza (commit 7752b57); fuentes concretas no verificadas.
- En v0.22: diez tablas lógicas aprobadas (commit a507fe7); arquitectura D-067 pendiente.
- En v0.23: PWA y Web Push (commit 12488cb).
- En v0.24: tipos push y configuración seleccionable (commit e2fb7b2).
- En v0.25: propuesta consolidada (commit f615162).
- En v0.26: aprobación expresa y transición a fase 2 (commit 73aaef6), G1 superada.
- En v0.27: creada base Sheets privada en carpeta COMPRA PADRES, 10 pestañas y 14 parámetros, doc 14. TICKETS RECIBIDOS creada, originales intactos. Permisos, cabeceras, escritura/lectura ficticia agrupada y limpieza verificados. G2 pendiente. Ingesta false; no tickets reales cargados.

## Pendientes / propuestas no aprobadas
- Estudio de siete tickets completado; validar especificación del lector, clasificación de formatos y equivalencias, casos no observados (OCR, descuentos, devoluciones) y muestras independientes cuando se implemente.
- Definir detalles de conciliación de productos libres (alta desde AVISOS aprobada), precio pendiente y detalles de precedencia del precio provisional aprobado, excepciones de subida/vínculo posterior, reparto de diferencias y flujo de cierre; no inferir destinatarios del ticket.
- Validar fuentes concretas de pesos medios, muestras, cálculo estadístico y paso de incremento de granel; estrategia kg/piezas y fuentes fiables aprobada. Media de paquetes variables aprobada; ventana, mínimo, actualización y entrada de múltiples importes pendientes.
- Definir detalles técnicos de cierre/nueva compra (elección de pendientes aprobada), detalle de transiciones mixtas de carro (edición y devolución aprobadas), detalle de operaciones mixtas y visualización exacta de importes y progreso; selector independiente por móvil, ubicación de subtotales, fila visual agrupada y botón − por destino activo son propuestas.
- Definir alertas obsoletas, promociones, alta inicial, aceptación masiva, detalle de precios estimados en carro y momento de generar alerta respecto al vínculo de ticket.
- Concretar ranking y presentación de habituales, ventana temporal y tratamiento de compras sin ticket o muestras iniciales.
- Validar arquitectura: Google Sheets como catálogo, posible pestaña de lista compartida o almacenamiento transaccional alternativo, sincronización y concurrencia; protección transparente sin login cotidiano.
- Cerrar requisitos, diseño y privacidad antes de aprobar cambio de fase. No hay app operativa ni pruebas de software ejecutadas.

## Próximo paso concreto
2026-12-04: salida CMD aportada por responsable confirma rechazo sin token HTTP 401 y 13/13 comprobaciones de escritura remota correctas, solapamiento observado true. Consulta directa de TEST_API_LISTA/COMPRAS/OPERACIONES agrupada por ID de ejecución confirma compra B, versión 0, 4 pendientes, carro 0, único cierre A con 2 recogidos y versión 5, cinco operaciones únicas (a,b,recoger,perdida,cerrar). Existe además un ensayo parcial aislado A, versión 2, 5 pendientes, 0 carro, dos operaciones a,b y ningún cierre; no interfiere con ejecución completa y no se atribuye causa sin evidencia. No eliminar los ensayos. La pérdida de respuesta y lote inválido fueron simulados intencionalmente. No repetir estos ensayos. No se han escrito datos reales; lectura directa de CONFIGURACION confirma ingesta_habilitada=false. No se publican identificadores, códigos ni tokens. La prueba acredita ruta remota de ensayo, no backend Vercel ni persistencia de autorización ni operaciones de negocio definitivas. G2 pendiente.
Siguiente: diseñar autorización duradera exclusiva del responsable y permisos mínimos de producción. El proyecto de ensayo es External/Testing (refresh token con caducidad de 7 días para estos scopes). La documentación oficial consultada 2026-12-04 describe nuevo modo Personal limitado a cuenta creadora, sin caducidad de prueba de 7 días ni verificación OAuth; no permite convertir el proyecto External existente. Evaluar disponibilidad en consola y compatibilidad real con cliente web de servidor y Apps Script; conservar proyecto de ensayos. Propuesta de proyecto separado Personal para conexión exclusiva del responsable, no crear sin aprobación y no cambiar aplicación a pública. Si no está disponible o no encaja, evaluar publicación OAuth de uso personal y requisitos correspondientes. Ningún token garantiza duración indefinida: gestionar revocación y renovación fallida. Reducir permiso Drive amplio y separar función de mutación sin UI/funciones de simulación, validar scopes explícitos y acceso por archivo antes de entregar producción. No conceder permisos nuevos, facturación, publicar ni guardar secretos en chat/repositorio. No habilitar ingesta hasta G2.

## Bloqueos
Pendiente autorización duradera de servidor, reducción de scopes y operaciones de negocio con esquema definitivo. No G2 completa. Ingesta deshabilitada.

## Regla de actualización
Actualizar este archivo y añadir entrada en REGISTRO-DE-SESIONES.md junto con cualquier cambio sustantivo de requisitos, documentos, implementación o estado, en el mismo commit cuando sea posible. Registrar resultados verificados, límites y siguiente paso. No registrar información personal ni credenciales.

- v0.28: hoja privada de prueba creada y verificada. Script y guía preparados; pendientes instalación y ejecución por responsable. Base real intacta, ingesta deshabilitada.

- v0.29 (2026-12-03): primer ensayo de concurrencia correcto con solapamiento, evidencia del usuario; segundo ensayo aislado preparado. G2 pendiente.

- v0.30 (2026-12-03): segundo piloto 11/11, solapamiento false; lectura directa verifica estado final B (4 pendientes, 0 carro), cierre A (2 recogidos), cinco operaciones únicas. No G2 completa.

- v0.31 (2026-12-03): repetición integridad 11/11, solapamiento true, persistencia verificada; no repetir. G2 pendiente de acceso backend autenticado y operaciones reales.

Cliente Python de escritura ya entregado y archivado en pruebas/PRUEBA_ESCRITURA_COMPRA_PADRES.py. Reutiliza el archivo de lectura en la misma carpeta, sin instalar dependencias. Sintaxis validada y 13/13 comprobaciones correctas con respuesta simulada local; no es prueba de red real ni de solapamiento real. Ejecutar en CMD: py "%USERPROFILE%\Downloads\PRUEBA_ESCRITURA_COMPRA_PADRES.py". Previamente actualizar despliegue existente de Apps Script. No repetir lectura previa, no compartir secretos, IDs ni URLs de autorización. Pendiente resultado real de CMD y lectura de pestañas TEST_API_*.

- v0.39: 2026-12-04: salida CMD aportada por responsable confirma rechazo sin token HTTP 401 y 13/13 comprobaciones de escritura remota correctas, solapamiento observado true. Consulta directa de TEST_API_LISTA/COMPRAS/OPERACIONES agrupada por ID de ejecución confirma compra B, versión 0, 4 pendientes, carro 0, único cierre A con 2 recogidos y versión 5, cinco operaciones únicas (a,b,recoger,perdida,cerrar). Existe además un ensayo parcial aislado A, versión 2, 5 pendientes, 0 carro, dos operaciones a,b y ningún cierre; no interfiere con ejecución completa y no se atribuye causa sin evidencia. No eliminar los ensayos. La pérdida de respuesta y lote inválido fueron simulados intencionalmente. No repetir estos ensayos. No se han escrito datos reales; lectura directa de CONFIGURACION confirma ingesta_habilitada=false. No se publican identificadores, códigos ni tokens. La prueba acredita ruta remota de ensayo, no backend Vercel ni persistencia de autorización ni operaciones de negocio definitivas. G2 pendiente.
