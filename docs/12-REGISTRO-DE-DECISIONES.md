# 12 — Registro de decisiones

Fecha de arranque documental: 2026-12-02. Estados: APROBADA (expresada por responsable), PROPUESTA (no aprobada), PENDIENTE (requiere decisión), SUSTITUIDA (antecedente no vigente).

| ID | Estado | Decisión |
|---|---|---|
| D-001 | APROBADA | Aplicación familiar de lista y presupuesto de Mercadona, sencilla. |
| D-002 | APROBADA | Catálogo basado en tickets reales y nombres familiares. |
| D-003 | SUSTITUIDA | Tecnología inicial de persistencia retirada por D-078. Se mantiene Vercel. |
| D-004 | APROBADA | Trabajar documentación en GitHub público COMPRA-PADRES. |
| D-005 | APROBADA | Permanecer en fase documental hasta nueva autorización. |
| D-006 | APROBADA | PWA móvil instalable (confirmado v0.23); capacidad Web Push en D-068. Caché local auxiliar y detalles técnicos pendientes. |
| D-007 | APROBADA | Una única lista persistente y sincronizada automáticamente entre ambos móviles. |
| D-008 | APROBADA | CASA y ABUELA como destinos en una única lista compartida; subtotales de ambos y total general. Selector de destino antes de añadir, activo hasta cambiarlo. |
| D-009 | APROBADA | Productos a granel: permitir kg o piezas con peso medio documentado e importe aproximado. |
| D-010 | SUSTITUIDA | Tachado de recogidos dentro de la lista; reemplazada por D-024, se conserva como antecedente. |
| D-011 | SUSTITUIDA | Propuesta inicial de cuatro hojas, ampliada y aprobada en D-066. |
| D-012 | PENDIENTE | Validar correspondencias, formatos y productos sin identificar. |
| D-013 | PROPUESTA | Catálogo privado, endpoint limitado y no publicar originales ni secretos. |
| D-014 | PENDIENTE | Elegir mecanismo técnico de acceso sin login cotidiano, almacenamiento central, concurrencia, frecuencia de sincronización, caché y mantenimiento antes de desarrollo. |
| D-015 | APROBADA | Sin cuentas de usuario, registro, contraseña ni pantalla de login; abrir directamente la lista. |
| D-016 | PROPUESTA | Hoja LISTA_COMPRA privada con API de servidor y sincronización periódica, condicionada a validar concurrencia y límites. |
| D-017 | PROPUESTA | Configuración inicial de ambos móviles por el responsable mediante enlace secreto revocable y sesión técnica persistente, sin interacción cotidiana de los usuarios. |
| D-018 | APROBADA | Mantener una carpeta de continuidad en GitHub con estado actual, registro de sesiones y mensaje de reanudación; actualizar con cada avance sustantivo. |
| D-019 | PROPUESTA | Selector CASA/ABUELA local e independiente por móvil; etiqueta de destino por línea y subtotales visibles en cabecera. |
| D-020 | PROPUESTA | Edición/eliminación y nueva compra con confirmación; reglas antiguas de desmarcado reemplazadas por propuestas D-025. |

| D-021 | APROBADA | El botón + añade al destino activo aunque el producto ya exista para el otro; crear o incrementar su asignación sin alterar la anterior. |
| D-022 | PROPUESTA | Una sola fila visual por producto con desglose de destinos; botón − resta exclusivamente del destino activo. |
| D-023 | PENDIENTE | Fuentes concretas/muestras de peso medio, pasos de incremento a granel y detalles estadísticos. Estrategia de peso medio aprobada D-064; media de paquetes variables aprobada D-062. |

| D-024 | APROBADA | Dos pantallas de una única compra: PENDIENTES y EN EL CARRO. Confirmar recogida retira el producto de pendientes y lo muestra en el carro, sin tachado ni pérdida de datos; sincronización y presupuesto general conservados si las cantidades/precios no cambian. Complementada por D-026. Sustituye D-010. |
| D-025 | PROPUESTA | Importes estimados pendientes y en carro, contador, progreso, devolución por error, nuevas unidades pendientes sin alterar recogidas; confirmar tratamiento de cantidades restantes tras ajuste (ver D-027). |

| D-026 | APROBADA | Ajustar cantidades efectivamente recogidas por CASA y ABUELA al seleccionar un producto para el carro; permitir más, menos y asignación nueva a otro destino. Recalcular importes según cantidades efectivas. |
| D-027 | PROPUESTA | Panel precargado con +/− por destino y cancelación sin cambios. Desplegable aprobado D-029; elección de conservar/descartar diferencia y cero recogido aprobados D-058. |
| D-028 | PROPUESTA | Editar cantidades ya recogidas, ajustes de granel en recogida y protección contra conflictos concurrentes en la confirmación. |

| D-029 | APROBADA | Fila compacta de producto por defecto; desplegar controles de recogida y cantidades al seleccionarla. |
| D-030 | APROBADA | Añadir productos imprevistos durante la compra, mediante buscador o nombre libre si no existe; conservar destino/cantidad. |
| D-031 | APROBADA | Los usuarios pueden subir ticket de Mercadona desde la aplicación tras cada compra. |
| D-032 | APROBADA | No incorporar agentes IA a la app. Estudiar 4–5 tickets aportados para diseñar lector y búsqueda basados en reglas y catálogo. |
| D-033 | PROPUESTA | Imprevisto directo al carro o a pendientes, precio de estantería opcional, precio pendiente y total parcial; vincular nombre libre a catálogo tras ticket validado. |
| D-034 | PROPUESTA | PDF/foto, extracción texto u OCR convencional, parser determinista, validación, almacenamiento privado y revisión de excepciones; asociar ticket a compra, sin inferir destino. |
| D-035 | PENDIENTE | Política de cierre/histórico, obligación temporal de adjuntar ticket, resolución de diferencias, revisión de imprevistos y elección técnica del lector tras muestras. |

| D-036 | APROBADA | Al finalizar compra, elegir conservar pendientes para la próxima compra o eliminarlos; archivar lo adquirido sin contabilizar pendientes. Detalles técnicos de apertura/cierre siguen pendientes. |
| D-037 | APROBADA | Histórico privado de compras por fecha, consultar productos adquiridos y gastos, importes estimados y total real cuando verificado. Los filtros y sumas concretas quedan como propuesta D-043. |
| D-038 | SUSTITUIDA | Propuesta anterior de adjuntar desde compra/histórico; sustituida por D-040. La recuperación de fallos y no bloquear nueva compra sigue como propuesta D-041. |
| D-039 | PROPUESTA | Conciliar estimación con total de caja, separar diferencia e importes sin asignar; desglose real CASA/ABUELA únicamente cuando hay evidencia suficiente. |

| D-040 | APROBADA | Subir ticket tras la compra, también al llegar a casa, sin elegir compra primero. Analizar y validar todos los productos/datos; preguntar a qué compra realizada corresponde; el usuario elige y confirma vínculo. Requiere conservar compras realizadas para selección. |
| D-041 | PROPUESTA | Sugerir compra por fecha/hora/importe, mostrar candidatas y permitir dejar ticket sin vincular. Mantener estados separados, detectar duplicados/vínculos previos, gestionar error o corrección sin bloquear nueva lista. |

| D-042 | APROBADA | Menú principal con tres apartados: HACER LA COMPRA, SUBIR TICKET y MIS COMPRAS; sin perfiles ni administración para los padres. |
| D-043 | PROPUESTA | Histórico con filtros semana/mes/año, detalle desplegable y subtotales CASA/ABUELA, separando gasto verificado de estimación y no asignado. |

| D-044 | APROBADA | Mostrar productos habituales automáticamente dentro de HACER LA COMPRA, según frecuencia de compras anteriores, sin IA ni configurar favoritos; incorporación voluntaria al destino activo. |
| D-045 | PROPUESTA | Ranking por compras distintas y recencia, deduplicación compra/ticket, lista corta desplegable, ventana temporal y umbral por definir; no contar no comprados ni referencias ambiguas. |

| D-046 | APROBADA | Detectar cambios de precio comparable en tickets validados y ofrecer apartado de alertas mostrando precio anterior y nuevo. Actualizar precio de referencia solo al aceptar explícitamente; sincronizar catálogo, preservar precios reales e históricos. |
| D-047 | PROPUESTA | Campana en cabecera manteniendo tres apartados principales; diferencias absoluta/porcentual, aceptación individual y conjunta, gestión de alertas obsoletas, duplicados y concurrencia. |
| D-048 | PENDIENTE | Política de primera alta, promociones/formatos variables, momento de generar alerta respecto al vínculo del ticket; recálculo de lista activa aprobado en D-052. |

| D-049 | APROBADA | Centralizar cambios de precios y productos nuevos pendientes de identificar/incorporar en un único apartado AVISOS. |
| D-050 | APROBADA | Incorporar nuevos productos desde ticket validado: mostrar literal de caja, precio observado y nombre familiar editable, aceptar y guardar en catálogo/equivalencias reutilizables. |
| D-051 | PROPUESTA | Campana con contador conjunto, clasificación de avisos, candidatos de alias a referencias existentes, precio inicial válido al aceptar alta, revisión de ambigüedades e idempotencia. |

| D-052 | APROBADA | Al aceptar cambio de precio, recalcular automáticamente presupuesto de lista activa y subtotales CASA/ABUELA en ambos móviles, conservar cantidades/destinos y compras finalizadas. |
| D-053 | PROPUESTA | Aplicar nueva referencia también a estimaciones de unidades ya recogidas mientras la compra siga abierta, distinguir precios reales conocidos y resolver precedencia de precio de estantería (edición aprobada en D-054) y sincronización consistente. |

| D-054 | APROBADA | Permitir introducir voluntariamente precio de estantería en desplegable durante compra; afecta solo al presupuesto de esa compra, se sincroniza y no cambia catálogo. Verificar con ticket y exigir aceptación de aviso para cambio definitivo. |
| D-055 | PROPUESTA | Etiquetar provisional, restaurar referencia, validar precio/base, conservar ajuste explícito frente a cambios de catálogo, definir alcance por producto/destino y no trasladarlo a nueva compra. |

| D-056 | APROBADA | Editar cantidades y reparto CASA/ABUELA desde EN EL CARRO con desplegables. Al retirar unidades elegir devolver a pendientes o no comprarlas; recalcular importes y sincronizar ambos móviles. |
| D-057 | PROPUESTA | Distinguir reasignación de destino, retirada física, recogida de pendientes y extras; definir confirmación de operaciones mixtas, cancelación y concurrencia. Reducción en primera recogida aprobada D-058; operaciones mixtas siguen pendientes. |

| D-058 | APROBADA | Al recoger inicialmente menos de lo previsto, elegir conservar la diferencia pendiente o no comprarla, igual que al retirar del carro. Conservar destino/modalidad, recalcular y sincronizar; cero recogido no crea línea de carro. |

| D-059 | APROBADA | Arrancar con catálogo parcial de tickets, sin exigir más listas antiguas (se borran); permitir entrada libre tanto al preparar lista como en tienda, y ampliar catálogo/equivalencias con confirmaciones durante uso habitual. No garantizar cobertura total. |

| D-060 | PROPUESTA | Especificación de lector derivada de siete PDF: delimitar bloque de artículos, separar líneas simples/múltiples/granel/servicios, admitir cantidad nula en granel, validar todos los importes y gestionar desconocidos. Evidencia de estudio registrada en doc 06, no implementación. |
| D-061 | PROPUESTA | Diferenciar tarifa fija, granel, paquete de importe variable y base pendiente antes de alertar; no deducir peso por pieza ni precio/kg sin datos. Estimación de paquete variable aprobada D-062; clasificación técnica y uso inicial de tickets en habituales por aprobar. |

| D-062 | APROBADA | Usar importe medio de últimos paquetes comprados de referencia de peso variable comparable como estimación por paquete; mostrar aproximación, permitir ajuste provisional de etiqueta y no generar falsas alertas de tarifa por diferencias de importe sin peso. |
| D-063 | PROPUESTA | Calcular media con observaciones validadas, deduplicadas y ponderadas por cantidad de paquetes verificable; definir ventana, mínimo, redondeo, actualización y múltiples importes manuales. Sin datos fiables, precio pendiente. |

| D-064 | APROBADA | Usar pesos medios iniciales aproximados de fuentes fiables y afinarlos con peso real y número real de piezas correspondientes cuando consten. No exigir pesaje individual ni datos adicionales; permitir añadir piezas sin valoración si falta peso fiable. |
| D-065 | PROPUESTA | Validar fuentes por referencia/variedad y documentar procedencia, fecha y muestra. Calcular peso medio ponderado por piezas reales, deduplicar observaciones y definir mínimo, ventana, redondeo, paso kg y actualización. No inferir recuento de un ticket de peso agregado ni usar cantidad prevista. |

| D-066 | APROBADA | Organización lógica de diez tablas: PRODUCTOS, EQUIVALENCIAS, HISTORICO_PRECIOS, LISTA_ACTIVA, COMPRAS, DETALLE_COMPRAS, TICKETS, DETALLE_TICKETS, AVISOS y CONFIGURACION. Habituales derivados del histórico, sin tabla independiente. Diez entidades de negocio, sin acceso cotidiano de padres a la base; representación física adaptada a MongoDB en D-078. |
| D-067 | SUSTITUIDA | Diseño inicial de persistencia reemplazado por D-073 y D-078. Conservar principios de idempotencia, versiones, sincronización y acceso privado. |

| D-068 | APROBADA | La aplicación será una PWA móvil instalable con capacidad de recibir notificaciones push, condicionada a compatibilidad y permiso del dispositivo. No depender de push para funciones principales. |
| D-069 | PROPUESTA | Web Push estándar con service worker y claves VAPID, suscripciones privadas por dispositivo, permiso en instalación, resumen de avisos relevantes, apertura autorizada de sección, contenido genérico y deduplicación. Tipos aprobados D-070; destinatarios concretos, cadencia y almacenamiento técnico pendientes. |

| D-070 | APROBADA | Notificaciones de cambios de precios, nuevos productos, tickets pendientes y compra finalizada desde otro teléfono; no notificar cada incorporación a lista ni modificación de cantidad. |
| D-071 | APROBADA | Apartado de CONFIGURACION para que los padres seleccionen qué tipos de notificación quieren recibir. Mantener avisos internos independientemente de preferencias push. |
| D-072 | APROBADA | Conformidad con diseño de configuración: rueda dentada auxiliar, preferencias independientes por instalación, interruptores por tipo y maestro, guardado automático confirmado, sin perfiles. Defaults, frecuencia, agrupación y persistencia técnica pendientes en D-075. |

| D-073 | APROBADA (actualizada por D-078) | Arquitectura y puertas doc 13: Vercel, PWA privada, acceso inicial revocable y refresco 10 s en primer plano. Persistencia sustituida; permanecen controles de permisos, concurrencia, idempotencia y cierre. |
| D-074 | APROBADA | Parámetros doc 13: paso granel 0,1 kg, media últimos 10 paquetes, criterio de pesos medios reales, habituales top 20 en 90 días, histórico semana/mes/año, precisión decimal. |
| D-075 | APROBADA | Política push doc 13: cuatro tipos propuestos inicialmente activos tras permiso, agrupación, cierre al otro móvil, recordatorio desde 24 h y máximo diario, almacenamiento técnico privado. |
| D-076 | APROBADA | Reglas de interacción, precedencia provisional, cierre, alta/alias, alertas, vínculo, conciliación y excepciones doc 13; no inventar destinos, formatos ni precios. |
| D-077 | APROBADA | Aprobación conjunta propuesta de cierre doc 13 y autorización explícita fase 2; no contratar ni añadir servicios sin permiso. |

El registro se actualiza al recibir instrucciones explícitas; no interpretar el silencio como aprobación.

Aprobación expresa 2026-12-02: «APRUEBO LA PROPUESTA CONSOLIDADA, DOY POR CERRADA LA FASE DOCUMENTAL Y AUTORIZO EL INICIO DE LA FASE 2: BASE DE DATOS.» D-073 a D-077 aprobadas; parámetros iniciales sujetos a validación y ajustes documentados. No implica superar pruebas ni autorizar fases posteriores.

| D-078 | APROBADA | 2026-12-04: sustituir persistencia por MongoDB Atlas gratuito, limpiar referencias e implementaciones anteriores de rama activa, excluir Supabase. Conservar requisitos, datos originales y pruebas funcionales. No contratar servicios. |
| D-079 | PROPUESTA | Vercel Blob privado para originales, sujeto a validar cuotas, permisos, carga y recuperación; alternativa privada sin coste si no encaja. No almacenar PDF/fotos dentro del clúster gratuito. |
| D-080 | PROPUESTA | Colecciones e índices de doc 14, transacciones con registro idempotente, validación de versiones, permisos por aplicación/dispositivo y respaldo manual verificable. Validar en G2 antes de ingesta. |

La rama de archivo conserva las decisiones históricas completas y evidencias anteriores; D-078 sustituye únicamente la infraestructura, no reabre fase 1 ni autoriza puesta en marcha.

| D-081 | APROBADA | 2026-12-04: opción A, mantener Atlas Free y Vercel Hobby sin coste adicional, conexión manual con excepción de acceso IPv4 global preexistente. Aplicar y verificar todas las mitigaciones de doc 10 antes de datos reales; no aceptar permisos globales de base ni integración automática amplia. No autoriza producción, superar G2 ni fases siguientes. |

Aprobación expresa del responsable: «Autorizo la opción A. Mantén el coste de 0 € y aplica todas las medidas de seguridad propuestas antes de introducir datos reales.»

| D-082 | APROBADA | 2026-12-04: iniciar código de aplicación real en GitHub inmediatamente, no prototipo; integrar pruebas de base y desarrollo, desplegar en Vercel cuando lista para probar. Mantener funcionalidad acordada, coste cero, seguridad esencial y prohibición de datos reales antes de G2. No implica autorización de puesta en producción. |

| D-083 | CONFIRMADA | 2026-12-04: los tickets de Mercadona llegan por correo y los usuarios adjuntarán el PDF manualmente; conservar opción futura de fotografía/OCR para tickets de otros supermercados. Prioridad de implementación: PDF digital Mercadona; captura/OCR multicomercio como mejora secundaria, no bloqueo de primera entrega. No acceder al correo automáticamente ni contratar servicios. |

| D-084 | APROBADA | 2026-12-05: usar «Pareja sonriente con lista de compras.webp» como icono móvil, favicon e imagen de bienvenida breve (1 s visible y 0,5 s de fundido). Mantener arte original, generar tamaños y optimizar, omitir animación si carga lenta. |

| D-085 | APROBADA | 2026-12-05: productos plegados por defecto con resumen de cantidades por destino y controles al desplegar. Permitir quitar producto de pendientes. Implementación: retirada por destino con confirmación, sin alterar carro ni otro destino; se mantiene reducción parcial. |

| D-086 | APROBADA | 2026-12-05: recoger todas las cantidades pendientes del mismo producto de ambos destinos de una vez; un precio provisional común por referencia y base comparable en la compra activa, sin cambiar catálogo/histórico. Conservar recogida individual y suma específica de etiquetas de paquetes variables. |

| D-087 | APROBADA (compra y conexión); detalle técnico adoptado | 2026-12-06: responsable elige y compra micompra.casa en Vercel, autoriza conexión al proyecto. Se reserva raíz para producción tras G2; pruebas.micompra.casa asociado solo a pruebas-vercel. DNS y HTTPS pendientes. Mantener autorización propia y no alterar protección global ni activar producción. |

| D-088 | DETALLE TÉCNICO EJECUTADO | 2026-12-06: excepción de protección Vercel solo en pruebas.micompra.casa para conseguir acceso PWA estable, comprobación 17/17 sin sesión, sistema propio de autorización intacto. Sin desactivar protección global ni publicar datos reales. |

| D-089 | APROBADA | 2026-12-06: responsable autoriza tarifa WAF mostrada 0,50 USD/millón de peticiones permitidas, bloqueadas gratis. Regla exclusiva API pruebas.micompra.casa 120/60s/IP, 429. No autoriza otros servicios ni producción. |

| D-090 | APROBADA | 2026-12-07: mantener Vercel Pro, presupuesto proyecto 5 USD con avisos y pausa de producción al 100%, global 10 USD intacto; bloquear builds automáticos de main. No autoriza otros servicios ni producción. |
| D-091 | APROBADA | 2026-12-07: respaldo manual semanal y antes de cambios importantes, conservar cuatro semanales y tres mensuales, AES-256-GCM, dos ubicaciones independientes, prueba de restauración trimestral, sin nuevos servicios. |

| D-092 | APROBADA | 2026-12-07: responsable autoriza incorporación de los siete tickets reales de Mercadona y preparación de base definitiva. No autoriza producción ni fases posteriores. |

| D-093 | APROBADA | 2026-12-07: alta conjunta del primer bloque de catálogo revisado y sus observaciones históricas, tras superar pruebas; conservar excepciones pendientes. No autoriza producción. |
| D-094 | APROBADA (simplificación; modifica D-091) | 2026-12-10: lanzamiento familiar de mantenimiento mínimo, manteniendo las cuatro notificaciones configurables desde el primer día. No tercer almacén, ni respaldo periódico ni ensayo de recuperación remota como requisito. Conservar copias existentes y catálogo inicial; no trasladar datos de pruebas ni borrar información sin autorización específica. Reutilizar código y pruebas, mantener privacidad, integridad, separación de entornos y presupuesto. Priorizar conexión definitiva, notificaciones, prueba integrada breve, instalación y primera compra. No eludir el rechazo previo ni activar antes de cumplir los requisitos indispensables. |
