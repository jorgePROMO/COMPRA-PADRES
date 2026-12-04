# COMPRA-PADRES
Aplicación familiar para gestionar la lista de la compra de Mercadona, con catálogo personalizado, equivalencias de productos y estimación del gasto.

**Estado:** fase 1 cerrada; fase 2 — base de datos autorizada (v0.41, 2026-12-04). No existe todavía una aplicación operativa.

## Objetivo
Que los usuarios puedan escribir los nombres que utilizan habitualmente, elegir un producto, indicar su cantidad y conocer el importe aproximado antes y durante la compra.

## Decisiones iniciales
- GitHub público para documentación y futuro código.
- Google Sheets como catálogo inicial; tickets originales en Google Drive privado.
- Vercel como destino previsto para el futuro despliegue.
- Una única lista familiar persistente y sincronizada entre ambos móviles. Acceso directo sin cuentas, registro, usuario ni contraseña; la protección técnica no debe exigir login cotidiano.
- Catálogo construido a partir de tickets reales y nombres aportados por la familia; no es un catálogo oficial ni un servicio de compra de Mercadona.
- No iniciar desarrollo, integración ni despliegue hasta autorización expresa de cierre de la fase documental.

- Destinos CASA y ABUELA mediante selector de incorporación; una sola lista visible, con subtotales y total general estimados.
- El botón + de un producto ya incluido añade al destino activo, aunque antes solo existiera en el otro destino; no reasigna cantidades anteriores.
- Productos a granel: elegir kg o piezas con peso medio documentado; señalar las estimaciones y no inventar pesos.
- Dos vistas de una única compra: PENDIENTES y EN EL CARRO. Al confirmar recogida, desaparece de pendientes y aparece en el carro, sin borrar datos; transición sincronizada. Antes de confirmar, permitir ajustar las cantidades efectivamente recogidas para CASA y ABUELA (menos, más o ninguna); recalcular el presupuesto si cambian cantidades, no por el mero traslado de estado. Mostrar importes estimados pendientes y recogidos (propuesta de presentación).

- Filas de producto compactas con controles de recogida y cantidades desplegables, ocultos hasta seleccionar el producto.
- Añadir productos imprevistos en tienda: buscar catálogo o escribir nombre libre si no existe; conservar destino, cantidad y estado de recogida. No inventar precio.
- Subir el ticket de Mercadona desde la app después de cada compra; conservarlo en Drive privado y utilizarlo para actualizar el catálogo mediante extracción y reglas verificadas, sin agentes IA dentro de la app. Estudiar 4–5 tickets de muestra antes de cerrar el diseño del lector. La extracción automática y las equivalencias ambiguas requieren validación.

## Histórico, menú y tratamiento de pendientes aprobados
Botón FINALIZAR COMPRA desde EN EL CARRO, resolver pendientes no comprados, archivar compra con identificador estable, dejar una nueva lista lista para usar y adjuntar ticket a la compra cerrada. Histórico privado con estimación y total de caja verificado; reparto CASA/ABUELA real solo si conciliado. Aprobado en v0.9: permitir subir el ticket posteriormente sin seleccionar primero la compra; analizarlo y validar sus datos antes de preguntar a qué compra realizada corresponde. El usuario elige y confirma el vínculo; no asociar automáticamente a la lista activa. Sugerencia por fecha/hora/importe pendiente de validar. Ver D-036 a D-041; el histórico de compras y el menú de tres apartados quedan aprobados en v0.10 (D-037 y D-042). Aprobado v0.12: al finalizar, conservar los productos no comprados para la siguiente compra o eliminarlos, según elección explícita. Los detalles técnicos de cierre, filtros y conciliación siguen pendientes.

Menú principal: HACER LA COMPRA, SUBIR TICKET y MIS COMPRAS. El histórico permite consultar compras realizadas, productos adquiridos y gastos, con desglose por destino cuando sea posible. Diferenciar estimación y total real verificado; no atribuir importes no conciliados.

## Productos habituales (aprobado v0.11)
Dentro de HACER LA COMPRA, mostrar automáticamente productos comprados con frecuencia a partir del histórico, sin agentes IA ni configuración manual de favoritos. Permitir añadir al destino activo mediante controles habituales, con precio de referencia vigente y modalidades de cantidad ya definidas. Nunca añadir sin acción del usuario. La ventana temporal, orden y número de sugerencias quedan como propuestas.

## Cambios de precios (aprobado v0.12)
Detectar diferencias de precio comparable en tickets validados y mostrar alertas con precio anterior y nuevo. Registrar el precio observado en el histórico de precios, pero mantener el precio de referencia aceptado del catálogo hasta que cualquiera de los padres confirme el cambio. Sincronizar aceptación y catálogo. No alterar compras anteriores. Propuesta: campana de avisos en inicio sin añadir cuarto apartado principal, aceptación individual o conjunta; resolver alertas obsoletas y promociones antes de implementar. Aprobado v0.14: aceptar un cambio recalcula automáticamente el presupuesto de la lista activa y los subtotales CASA/ABUELA, sin alterar compras cerradas.

## Avisos centralizados y nuevos productos (aprobado v0.13)
Un único apartado AVISOS reúne cambios de precio y nuevos productos/equivalencias por confirmar. A partir de ticket validado, mostrar denominación literal, precio observado y nombre familiar candidato editable; el usuario acepta para incorporar al catálogo y guardar alias reutilizable. Conservar precio/unidad/formato verificados y resolver identidad dudosa antes de alta definitiva. No duplicar referencias conocidas ni inferir destinatarios. Mantener tres apartados principales; campana de cabecera y diseño exacto siguen como propuesta visual. Ver D-049/D-050.

## Precio provisional en tienda (aprobado v0.15)
Permitir introducir voluntariamente el precio de estantería dentro del desplegable de producto. Afecta exclusivamente al presupuesto de esa compra, no al catálogo general ni a compras cerradas. El ticket validado registra el importe real y genera alerta si difiere del precio aceptado del catálogo; el cambio definitivo requiere aceptación explícita. Distinguir referencia aceptada, precio provisional y precio real. Ver D-054/D-055.

## Edición desde el carro (aprobada v0.16)
Permitir desplegar un producto en EN EL CARRO y aumentar o reducir cantidades por CASA/ABUELA, corregir reparto y decidir si unidades retiradas se devuelven a pendientes o se eliminan de esta compra. Recalcular importes y sincronizar ambos móviles. Conservar destino y modalidad de las devueltas. No alterar catálogo ni compras cerradas. Ver D-056. Desde v0.17 se aplica la misma elección al recoger inicialmente menos que lo previsto: mantener la diferencia pendiente o descartarla. Conservar destino/modalidad, recalcular y sincronizar (D-058).

## Catálogo progresivo sin listas históricas (v0.18)
No exigir más listas antiguas: los usuarios las borran y solo aportarán tickets adicionales. Sembrar catálogo inicial a partir de tickets validados; los nombres familiares no demostrados quedan por confirmar. Permitir añadir texto libre tanto al preparar la lista en casa como durante la compra, sin exigir precio ni alta previa. Conservar cantidad/destino y nombre provisional; tras vincular ticket, proponer identificación desde AVISOS y guardar alias confirmado. El catálogo familiar crece por uso; no buscar cobertura completa de Mercadona ni prometer reconocimiento universal. No se ha iniciado ingesta operativa.

## Estudio de tickets (v0.19)
Revisados siete PDF de texto extraíble, con representación visual disponible; coinciden nombre y tamaño con los siete archivos de la carpeta de referencia privada en Drive (no comparación binaria). Extracción de estudio: 225 líneas de productos, 133 denominaciones literales distintas, 40 repetidas en compras distintas, 18 líneas de peso explícito, 4 cargos PARKING de importe cero excluidos del catálogo. Todos los totales y las 52 multiplicaciones con tarifa explícita cuadran a céntimos. No se ha generado catálogo operativo ni lector productivo. Ver especificación de lectura en doc 06. Sin listas nuevas, no inferir destinos, variantes, pesos por pieza ni alias familiares. Las reglas técnicas siguen como propuestas; no publicar datos completos, totales individuales ni identificadores privados.

## Paquetes de peso variable (aprobado v0.20)
Estimar importe por paquete mediante media de los últimos paquetes comprados de una misma referencia identificada y comparable. Mostrar como aproximación, no tarifa fija ni EUR/kg. Permitir ajustar provisionalmente al importe de etiqueta durante la compra (D-054). Las diferencias de importe de paquetes sin peso no son alertas de variación de tarifa. Ventana de observaciones, mínimo de muestras, redondeo, actualización y captura de varios paquetes distintos por concretar. Ver D-062/D-063.

## Peso medio por pieza (aprobado v0.21)
Para productos a granel, permitir elegir kg o piezas. Inicializar pesos medios aproximados solo con fuentes fiables, documentadas y compatibles con la referencia y variedad; afinarlos cuando se disponga de peso total real y número real de piezas correspondientes, sin exigir pesaje individual ni entrada adicional obligatoria. Si no hay peso medio fiable, permitir añadir piezas y dejar importe pendiente. No inferir recuento de piezas de un peso agregado ni usar ejemplos ilustrativos como datos. Ver D-064/D-065.

## Organización lógica de datos (aprobada v0.22)
Diez tablas: PRODUCTOS, EQUIVALENCIAS, HISTORICO_PRECIOS, LISTA_ACTIVA, COMPRAS, DETALLE_COMPRAS, TICKETS, DETALLE_TICKETS, AVISOS y CONFIGURACION. Google Sheets privado como base inicial prevista; nombres técnicos sin tildes y con guiones bajos como convención propuesta. Habituales calculados desde histórico sin tabla independiente. Padres no acceden a hojas. El almacenamiento físico de operaciones concurrentes, esquema exacto y mecanismo de sincronización requieren validación técnica; no se ha creado ninguna hoja.

## PWA y notificaciones push (aprobado v0.23)
La aplicación será una PWA móvil instalable con capacidad de recibir notificaciones push en dispositivos compatibles, con permiso del usuario. Mantener acceso cotidiano sin login y avisos internos aunque el permiso esté denegado. En iOS/iPadOS desde 16.4, Web Push requiere añadir la aplicación web a la pantalla de inicio y solicitar permiso mediante interacción del usuario. Propuesta: notificar novedades relevantes de AVISOS (precios y productos nuevos), agruparlas, evitar datos sensibles en pantalla bloqueada y no notificar cada edición de lista. Tipos aprobados v0.24: cambios de precio, nuevos productos, recordatorio de ticket pendiente y compra finalizada desde el otro dispositivo; no notificar incorporaciones individuales ni modificaciones de cantidad. Apartado CONFIGURACION para elegir tipos de notificación. Propuesta: acceso auxiliar mediante rueda dentada, preferencias independientes por instalación, interruptores individuales y generales, guardado automático, sin login. Cadencia, valores iniciales y almacenamiento técnico pendientes; no implica aprobar el resto de D-067 ni iniciar implementación.

## Propuesta consolidada de cierre (v0.25)
Consultar [13 — Propuesta de cierre documental](docs/13-PROPUESTA-CIERRE-DOCUMENTAL.md): arquitectura condicionada a pruebas, parámetros iniciales, interacción, excepciones y puertas de aceptación. Conformidad con configuración de notificaciones registrada. Aprobación expresa D-073 a D-077 recibida; fase 2 autorizada. Crear esquema privado y validar permisos, serialización e idempotencia con datos ficticios antes de ingesta real. No iniciar fases 3–5 ni contratar servicios sin autorización.

## Base física creada (v0.27)
Google Sheets privado BASE DE DATOS - MERCADONA con diez pestañas y 14 parámetros, en carpeta autorizada COMPRA PADRES. Carpeta TICKETS RECIBIDOS creada; originales TICKETS REFERENCIA intactos. Escritura/lectura y limpieza de datos ficticios verificadas; no se ha probado ruta concurrente de servidor. Ingesta deshabilitada hasta G2. Ver [14 — Esquema físico](docs/14-ESQUEMA-FISICO-SHEETS.md).

## Retomar el proyecto en otra conversación
Empezar siempre por [continuidad/ESTADO-ACTUAL.md](continuidad/ESTADO-ACTUAL.md), [continuidad/REGISTRO-DE-SESIONES.md](continuidad/REGISTRO-DE-SESIONES.md) y [continuidad/MENSAJE-REANUDACION.md](continuidad/MENSAJE-REANUDACION.md). El responsable puede copiar el mensaje de reanudación a un chat nuevo; el agente debe leer la rama main vigente, no asumir que conserva la conversación anterior. Actualizar continuidad con cada cambio sustantivo.

## Índice
| Documento | Contenido |
|---|---|
| [AGENTS.md](AGENTS.md) | Reglas permanentes de trabajo |
| [01 - Visión](docs/01-VISION.md) | Propósito y alcance |
| [02 - Requisitos funcionales](docs/02-REQUISITOS-FUNCIONALES.md) | Funciones y criterios de aceptación |
| [03 - Experiencia de usuario](docs/03-EXPERIENCIA-USUARIO.md) | Interacción móvil |
| [04 - Modelo de datos](docs/04-MODELO-DE-DATOS.md) | Propuesta de Google Sheets |
| [05 - Equivalencias](docs/05-EQUIVALENCIAS.md) | Diccionario de nombres |
| [06 - Procesamiento de tickets](docs/06-PROCESAMIENTO-TICKETS.md) | Ingesta y validación |
| [07 - Reglas de negocio](docs/07-REGLAS-DE-NEGOCIO.md) | Precios, peso y duplicados |
| [08 - Arquitectura](docs/08-ARQUITECTURA.md) | Diseño técnico preliminar |
| [09 - Casos de prueba](docs/09-CASOS-DE-PRUEBA.md) | Escenarios de aceptación |
| [10 - Seguridad](docs/10-SEGURIDAD.md) | Privacidad y acceso |
| [11 - Hoja de ruta](docs/11-HOJA-DE-RUTA.md) | Fases e hitos |
| [12 - Registro de decisiones](docs/12-REGISTRO-DE-DECISIONES.md) | Aprobadas y pendientes |

| [13 - Propuesta de cierre documental](docs/13-PROPUESTA-CIERRE-DOCUMENTAL.md) | Parámetros iniciales, arquitectura y puertas de aceptación |

| [14 - Esquema físico Sheets](docs/14-ESQUEMA-FISICO-SHEETS.md) | Columnas creadas, configuración y evidencia de pruebas iniciales |

El repositorio no almacena tickets, listas familiares completas, identificadores de transacción ni credenciales. Los ejemplos documentales no constituyen el catálogo operativo.

## Banco de pruebas aislado v0.28
Hoja privada PRUEBA COMPRA PADRES creada. [Guía](docs/15-BANCO-PRUEBAS-CONCURRENCIA.md) y [script de ensayo](pruebas/CONCURRENCIA.gs). Pendiente instalación y ejecución manual. No es G2 completa.

## Resultado piloto v0.29
Captura aportada por responsable: primer ensayo correcto con solapamiento observado, 8/8 incrementos únicos, 10/10 solicitudes, 2/2 reintentos, 0 fallos. Segundo ensayo de integridad ejecutado (v0.30): 11/11 comprobaciones correctas, estado persistido contrastado mediante lectura de las tres pestañas de prueba. En segundo ensayo no hubo solapamiento observado. Nueva ejecución v0.31: 11/11 y solapamiento true, persistencia verificada; piloto de integridad con concurrencia superado. No repetirlo. Pendiente acceso autenticado desde backend y pruebas de operaciones reales; G2 pendiente, no ingesta.

## Configuración de acceso de prueba (v0.32)
Proyecto estándar de Google Cloud dedicado creado y seleccionado (captura del responsable); tres API habilitadas según confirmación del responsable: Apps Script, Sheets y Drive. Configuración de consentimiento OAuth y usuario de prueba único comprobados mediante capturas; vinculación del proyecto estándar a Apps Script de hoja aislada confirmada por el responsable, pendiente de verificar configuración y permisos tras el cambio. No se han recibido credenciales ni creado cliente por parte del asistente. Siguiente paso: cliente OAuth de tipo escritorio para ensayo local desde Windows mediante PKCE/redirect loopback, guardar JSON y tokens exclusivamente en equipo privado, fuera de repo/chat. Verificar scopes de script y preparar función remota sin dependencia de interfaz antes de desplegar como ejecutable API restringido al propietario. No usar credencial de escritorio como diseño definitivo del servidor; OAuth de servidor y renovación persistente pendientes. Autorización en pruebas puede caducar a 7 días. No publicar aplicación ni activar facturación. G2 pendiente; ingesta deshabilitada.

## Prueba remota preparada (v0.33)
Cliente OAuth de escritorio descargado según responsable. [Funciones aisladas](pruebas/CONEXION_REMOTA.gs) preparadas, pendientes de ejecución y despliegue restringido. No G2 completa.

## Preparación remota comprobada (v0.34)
Ejecución local correcta según captura, estado ficticio B, versión 0, 4 pendientes, carro 0. Pendiente implementación API privada y prueba OAuth desde equipo externo. No G2 completa.

## Ejecutable de API de prueba (v0.35)
Implementación versión 1 creada según captura; pendiente confirmar acceso Solo yo y scopes, y ejecutar prueba OAuth externa. G2 pendiente.

## Cliente de prueba local (v0.36)
Scopes observados y [programa Python local](pruebas/PRUEBA_CONEXION_COMPRA_PADRES.py) preparado. Confirmar Solo yo antes de ejecutar. Sintaxis y tres escenarios simulados comprobados; prueba OAuth real pendiente. No G2 completa.

## Lectura externa verificada (v0.37)
2026-12-04: salida de CMD aportada por responsable confirma acceso Solo yo por declaración, rechazo sin token HTTP 401, autorización OAuth real en Windows, HTTP 200 y resultado exacto del estado ficticio (B, versión 0, 4 pendientes, carro 0, ok true, entorno PRUEBA). Primer ensayo externo de lectura superado. No se repite. No se guardan IDs de implementación, cuenta, códigos, JSON ni tokens en repositorio. Código de prueba solo mantiene token en memoria, no solicita refresh. No se han comprobado rechazo de otra cuenta autenticada, revocación, renovación, acceso del backend Vercel o mutaciones remotas. Scope Drive amplio pendiente de minimizar antes de producción. G2 pendiente; no ingesta.

## Escritura remota (v0.38)
Preparado ensayo externo de escritura v0.38, sin ejecutar en Google. Añadir pruebas/ESCRITURA_REMOTA.gs al proyecto de pruebas existente, guardar y editar implementación API actual para nueva versión, mantener Solo yo y mismo ID. El script utiliza PRUEBA_SHEET_ID ya configurado, verifica título, crea únicamente TEST_API_LISTA/COMPRAS/OPERACIONES si faltan, valida cabeceras, conserva ejecuciones previas mediante ID único, usa ScriptLock y un batchUpdate atómico para estado, historial y operación. Simula lote inválido y respuesta perdida; no se presenta como fallo de red real. 14 comprobaciones secuenciales en simulación JS con API y bloqueo ficticios correctas (incluida separación entre ejecuciones), no validación de concurrencia real. Cliente Python de ensayo local en preparación/entrega, reutiliza cliente OAuth anterior en misma carpeta. Se esperan 13 comprobaciones funcionales, estado B, versión 0, 4 pendientes, 0 carro, 5 operaciones y 1 cierre A con 2 recogidos; informar solapamiento observado por separado. Sin nuevos scopes previstos, sin guardar tokens, sin modificar base real. G2 pendiente de prueba remota efectiva, permisos de backend, renovación y operaciones reales.

Cliente Python de escritura ya entregado y archivado en pruebas/PRUEBA_ESCRITURA_COMPRA_PADRES.py. Reutiliza el archivo de lectura en la misma carpeta, sin instalar dependencias. Sintaxis validada y 13/13 comprobaciones correctas con respuesta simulada local; no es prueba de red real ni de solapamiento real. Ejecutar en CMD: py "%USERPROFILE%\Downloads\PRUEBA_ESCRITURA_COMPRA_PADRES.py". Previamente actualizar despliegue existente de Apps Script. No repetir lectura previa, no compartir secretos, IDs ni URLs de autorización. Pendiente resultado real de CMD y lectura de pestañas TEST_API_*.

## Escritura externa superada (v0.39)
2026-12-04: salida CMD aportada por responsable confirma rechazo sin token HTTP 401 y 13/13 comprobaciones de escritura remota correctas, solapamiento observado true. Consulta directa de TEST_API_LISTA/COMPRAS/OPERACIONES agrupada por ID de ejecución confirma compra B, versión 0, 4 pendientes, carro 0, único cierre A con 2 recogidos y versión 5, cinco operaciones únicas (a,b,recoger,perdida,cerrar). Existe además un ensayo parcial aislado A, versión 2, 5 pendientes, 0 carro, dos operaciones a,b y ningún cierre; no interfiere con ejecución completa y no se atribuye causa sin evidencia. No eliminar los ensayos. La pérdida de respuesta y lote inválido fueron simulados intencionalmente. No repetir estos ensayos. No se han escrito datos reales; lectura directa de CONFIGURACION confirma ingesta_habilitada=false. No se publican identificadores, códigos ni tokens. La prueba acredita ruta remota de ensayo, no backend Vercel ni persistencia de autorización ni operaciones de negocio definitivas. G2 pendiente.
Siguiente: diseñar autorización duradera exclusiva del responsable y permisos mínimos de producción. El proyecto de ensayo es External/Testing (refresh token con caducidad de 7 días para estos scopes). La documentación oficial consultada 2026-12-04 describe nuevo modo Personal limitado a cuenta creadora, sin caducidad de prueba de 7 días ni verificación OAuth; no permite convertir el proyecto External existente. Evaluar disponibilidad en consola y compatibilidad real con cliente web de servidor y Apps Script; conservar proyecto de ensayos. Propuesta de proyecto separado Personal para conexión exclusiva del responsable, no crear sin aprobación y no cambiar aplicación a pública. Si no está disponible o no encaja, evaluar publicación OAuth de uso personal y requisitos correspondientes. Ningún token garantiza duración indefinida: gestionar revocación y renovación fallida. Reducir permiso Drive amplio y separar función de mutación sin UI/funciones de simulación, validar scopes explícitos y acceso por archivo antes de entregar producción. No conceder permisos nuevos, facturación, publicar ni guardar secretos en chat/repositorio. No habilitar ingesta hasta G2.

## Entorno definitivo separado (v0.40)
2026-12-04: modo Personal disponible según captura de consola, pero descartado como estrategia de producción por su restricción a un único usuario y destino familiar de la aplicación. Sustituye la propuesta Personal v0.39. Se conserva COMPRA-PADRES de pruebas sin cambios. Creación del proyecto separado COMPRA-PADRES-PROD acreditada por notificación de consola; habilitación de Apps Script API, Sheets API y Drive API confirmada por responsable, no comprobada directamente por asistente. Siguiente paso: configurar Google Auth Platform > Información de marca, nombre COMPRA-PADRES, público Externo, correos del responsable. No publicar todavía ni crear cliente hasta revisar requisitos de marca, dominios, política de privacidad, scopes mínimos y URI de redirección real del servidor. Google contempla excepción de verificación para uso personal con menos de 100 usuarios conocidos, no exención general de políticas; confirmar requisitos efectivos y no asegurar duración indefinida del token. Publicación OAuth en producción elimina caducidad específica de Testing de siete días, no hace públicos Drive/Sheets. Plan: script operativo separado sin funciones de prueba, cliente web con callback HTTPS y renovación/revocación controladas, acceso a archivos necesarios, validar esquema real y G2. No habilitar ingesta todavía. No guardar secretos ni datos de cuenta en repo; no activar facturación. No borrar proyectos existentes.

## Web informativa previa a OAuth (v0.41)
2026-12-04: captura confirma consentimiento OAuth de COMPRA-PADRES-PROD creado, tipo Externo y estado Prueba. Publicar app deshabilitado hasta completar marca; nombre y correo configurados, URLs y dominio vacíos. Responsable indica no tener dominio propio y experiencia previa desfavorable con dominio Vercel para OAuth; acuerda valorar dominio de coste reducido cuando sea imprescindible, priorizando renovación, sin comprar todavía. Se adelanta exclusivamente la web informativa estática para resolver el requisito de marca, sin cambio de fase ni datos reales. Código en web-publica/ con inicio, privacidad y condiciones (textos provisionales, distinguir tratamiento actual y previsto); no incluye fotos familiares, formularios, scripts, secretos, acceso a Drive/Sheets ni identificadores. No se ha desplegado aún; cuenta Vercel consultada sin proyecto coincidente, plan no confirmado por API. Revisar textos definitivos, contacto público, prácticas y permisos mínimos antes de OAuth. No usar dominio temporal como autorizado sin aceptación de Google. No publicar OAuth ni activar ingesta; G2 pendiente.
