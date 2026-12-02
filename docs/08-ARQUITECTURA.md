# 08 — Arquitectura preliminar

Acordado: Google Sheets, GitHub y Vercel. Propuesta técnica pendiente de aprobación y verificación previa a desarrollo.

```text
Tickets privados en Drive
    -> revisión y actualización supervisada
    -> Google Sheets privado
    -> futura API servidor en Vercel (catálogo + operaciones de lista)
    <-> interfaz web en ambos móviles
    <-> almacenamiento central de lista compartida (ubicación por decidir)
```

- GitHub público: documentación y futuro código; no datos privados.
- Google Sheets: fuente de catálogo, equivalencias e histórico; el histórico no necesita exponerse al cliente.
- Vercel: futura web y capa servidor; credenciales de servicio únicamente en entorno servidor. Permisos mínimos: lectura del catálogo y escritura limitada a la lista, si se elige Sheets como almacén. No publicar Sheets como CSV público.
- Cliente: PWA instalable con Web Push (aprobado v0.23); estado central como fuente de verdad, caché local solo auxiliar. Sin registro ni pantalla de login.
- Propuesta de mínima complejidad: hoja LISTA_COMPRA privada en Sheets, operaciones de servidor y consulta periódica mientras la aplicación esté abierta, actualización inmediata tras operación propia y al recuperar foco. Verificar límites y concurrencia antes de elegirla definitivamente; no garantizar tiempo real instantáneo.
- Alternativa si Sheets no satisface concurrencia: almacenamiento transaccional pequeño para carrito, manteniendo Sheets para catálogo.
- Una sola lista central con destino obligatorio por línea (CASA/ABUELA) y estado de recogida sincronizado, del que se derivan las vistas PENDIENTES y EN EL CARRO. Operaciones de incorporación y de incremento (+) incluyen producto y destino activo explícito, incluso si se pulsan en un producto previamente asignado a otro destino. Crear la asignación si falta, sin modificar otras; la modalidad de cantidad debe ser explícita para granel. Confirmar recogida realiza una transición atómica con las cantidades efectivas elegidas explícitamente por destino y modalidad, sin borrado silencioso ni duplicación. Puede modificar las cantidades previstas; recalcular presupuesto, mantener las recogidas anteriores y detectar conflictos con cambios concurrentes mediante versión/operación idempotente. Propuesta: distinguir cantidades pendientes, recogidas y descartadas; decisión sobre resto no recogido pendiente de validación. Las nuevas incorporaciones de un producto ya recogido no deben perder el estado anterior (propuesta). Propuesta: conservar el selector activo local a cada móvil y calcular subtotales a partir del mismo estado compartido.
- Protección propuesta: enlace familiar de configuración inicial con secreto aleatorio, canjeado por cookie de acceso persistente segura; nunca poner secreto en repo ni exponerlo al código del cliente. El responsable configura ambos móviles; acceso diario sin login. Revocación y recuperación a definir.

## Pendiente de diseño técnico
Framework, método de autorización del catálogo, mecanismo técnico de acceso sin login cotidiano, almacenamiento central, consistencia de escrituras, frecuencia de sincronización, caché y actualización, modo sin conexión, límites y costes reales de servicios. No se han creado proyectos, claves, despliegues ni servicios.

## Ingesta futura desde móvil, sin agentes IA
El flujo de subida por compra es requisito aprobado. Diseño propuesto: móvil -> endpoint de carga protegido en Vercel -> Drive privado -> extracción PDF/texto o OCR convencional -> parser determinista -> validación -> Sheets privado. Evaluar límites de tamaño y tiempo de ejecución, opciones de subida y ejecución de OCR antes de elegir tecnología. No usar LLM/agentes en runtime; ChatGPT puede ayudar externamente a diseñar reglas y revisar muestras durante el desarrollo. Conservar ticket_id desde recepción, compra_id nullable hasta selección confirmada y estado de lectura/vínculo; excepciones a revisión privada. No publicar archivos ni claves; no entregar URLs de Drive al cliente. Permisos de escritura de tickets y catálogo deben separarse y limitarse; comprobar que acceso técnico sin login diario protege también la carga. No asumir resultados automáticos sin probar muestras.

## Cierre persistente (propuesta v0.8)
Operación de cierre con compra_id, version y clave idempotente; snapshot de cantidades recogidas, decisión explícita de pendientes y apertura de nueva compra coordinadas en servidor. No asumir que Sheets proporciona transacciones concurrentes; validar mecanismo antes de implementación. Subida posterior no requiere compra_id inicialmente (aprobado v0.9); analizar/validar primero y ofrecer compras realizadas como candidatas, vincular mediante identificador persistente solo tras selección confirmada. No asociar automáticamente a la lista activa. Histórico privado accesible desde ambos móviles sin exponer originales ni información de pago. No implementar hasta aprobación de fase y diseño.

## Separación de operaciones de ticket (propuesta técnica v0.9)
Recepción con ticket_id y archivo privado, extracción/validación por ticket_id, consulta de candidatas a partir de datos validados y operación explícita de vinculación ticket_id + compra_id + control de versión/idempotencia. Confirmar que la compra existe y fue realizada; evitar duplicados o sobrescrituras concurrentes. Conciliación por separado; no asumir que el enlace valida todas las líneas. No requiere IA ni elección de compra previa a la subida. Las tecnologías y controles concretos permanecen pendientes.

## Sugerencias de habituales (v0.11)
Requisito de sugerencias deterministas a partir de histórico. Propuesta: agregación por producto canónico y compra distinta en capa servidor, reutilizar catálogo y endpoint de incorporación existente; caché opcional invalidada al cambiar historial o reconciliar ticket. No servicios IA ni nuevas credenciales por esta función. Validar estrategia de almacenamiento y rendimiento en diseño.

## Alertas de precios (v0.12)
Propuesta técnica: generar candidatos de cambio desde observaciones validadas; persistir alertas y exponer lectura/aceptación autorizada en API de lista compartida. Actualizar precio de referencia y estado de alerta con control de versión/idempotencia; no aceptar observación desactualizada ni cambiar históricos. Aceptación masiva propuesta con validación individual y resultado por alerta. No agentes IA ni servicios adicionales necesariamente. Verificar consistencia de Sheets o almacén transaccional antes de implementación.

## Avisos unificados (v0.13)
Propuesta: lectura conjunta de avisos pendientes de precios y altas/alias; operación de aceptación autorizada y consistente en servidor, con control de versión, deduplicación y validación de referencia/observación. Reutilizar catálogo, histórico y provisionales. No confiar en nombres libres como identificadores ni permitir sobreescritura silenciosa de producto existente. No requiere servicios IA. Interfaz de tres apartados con acceso auxiliar a avisos.

## Sincronización de precio y presupuesto (v0.14)
Propuesta: tras aceptación confirmada, publicar referencia y versión de catálogo coherentes; derivar o recalcular estimaciones activas en servidor y actualizar ambos clientes. Evitar nuevo precio con total antiguo; manejar concurrencia con cierre, edición y alertas. No modificar snapshots cerrados ni precios observados. Requisito aprobado, mecanismo por validar.

## Ajuste provisional de precio (v0.15)
Propuesta: operación autorizada sobre compra activa y referencia/modalidad, con versión y validación de precio/base; recalcular presupuesto y sincronizar desde servidor. Almacenar ajuste separado de catálogo e histórico de observaciones; no permitir modificación de referencia por esta ruta. Resolver concurrencia con cierre, edición y aceptación de alertas, y precedencia de provisional frente a catálogo. No requiere IA ni infraestructura adicional necesariamente.

## Edición de carro (v0.16)
Propuesta: confirmar operación de cantidades/reparto y traslado o descarte desde EN EL CARRO en servidor, con control de versión e idempotencia. Garantizar coherencia de cantidades, estados, destinos y estimaciones en ambos móviles, incluso ante cambios concurrentes. No usar mera diferencia de cantidades por destino como retirada física cuando hay reasignación explícita. Requisito aprobado; mecanismo por validar.

## Recogida parcial unificada (v0.17)
Requisito de conservar o descartar diferencia en primera recogida y retirada desde carro. Propuesta: confirmar cantidades, decisión y destino/modalidad en una sola operación consistente; evitar duplicados, pérdida de recogidas previas y sobrescritura concurrente. Mecanismo por validar.

## Evidencia de viabilidad del lector (v0.19)
Los siete PDF de muestra contienen texto extraíble y un ensayo local de extracción por reglas cuadró todos los totales y multiplicaciones explícitas. No existe lector desplegado ni se han ejecutado pruebas de la aplicación. Propuesta: priorizar PDF digital con extractor de texto preservando columnas; implementar parser de estados con continuaciones y revisión de desconocidos. OCR convencional queda por validar con fotos/escaneos reales. Preparar pruebas independientes y sintéticas de errores/variantes. No usar IA en ejecución. No modificar Drive/Sheets hasta autorización.

## Media de paquetes variables (v0.20)
Propuesta: cálculo determinista a partir de observaciones privadas validadas por referencia y base comparable, con ventana definida y deduplicación; no IA. Diferenciar estimación por paquete de precio de tarifa aceptado. Guardar versión y procedencia para estimaciones reproducibles y snapshots cerrados. Actualización del cálculo y sincronización de compra activa pendientes de definir.

## Peso medio documentado (v0.21)
Propuesta: mantener peso medio nullable y trazable por referencia, separado de tarifa y peso observado. Calcular estimaciones deterministas sin IA, actualizar con observaciones validadas de peso y piezas reales, no exigir nuevas entradas a padres. No rellenar automáticamente a partir de peso agregado del ticket. Validar fuentes concretas y política estadística antes de desarrollo; preservar snapshots cerrados.

## Propuesta de validación técnica v0.22
Las diez tablas lógicas y el cálculo de habituales sin tabla adicional quedan aprobados; no implica que Sheets sea seguro como almacén concurrente sin controles. Proponer PWA móvil servida por Vercel, API privada de servidor, Drive privado para originales y Google Sheets privado como base inicial. Probar primero escrituras serializadas, operaciones idempotentes, validación de versiones, cierre consistente y recuperación de fallos con datos ficticios. El cliente consulta periódicamente mientras está abierto y refresca tras cambios propios y al recuperar foco; intervalo a validar. No usar bloqueo en memoria de una instancia serverless como garantía entre instancias; no asumir que leer y escribir celdas por separado es una transacción. Si no se puede garantizar integridad de operaciones compartidas, proponer almacén transaccional para entidades relacionadas con una única fuente de verdad, manteniendo Sheets para catálogo/consulta según diseño revisado; solicitar aprobación antes de añadir servicios. Acceso inicial privado por dispositivo, sin login cotidiano, revocable y con autorización en servidor. No crear servicios ni implementar hasta autorización de fase. Costes, límites, librerías y mecanismo de escritura pendientes de verificación.

## PWA y Web Push (v0.23)
Requisito aprobado de formato PWA instalable y notificaciones push. Propuesta de implementación estándar: HTTPS, manifiesto, iconos, service worker, Push API y Notifications API; envío desde servidor con Web Push y claves VAPID protegidas, suscripciones privadas por instalación, gestionar revocación y endpoints caducados. No depende de agente IA. En iOS/iPadOS desde 16.4, Web Push para aplicaciones añadidas a pantalla de inicio; solicitud de permiso como respuesta a interacción del usuario. Validar en ambos móviles reales y navegadores compatibles, incluidas app cerrada, denegación, caducidad y apertura de destino. No prometer entrega inmediata/garantizada ni usar push silencioso como mecanismo de sincronización de lista. Los avisos internos siguen disponibles y se refrescan por mecanismo de datos. Propuesta de enviar resumen de novedades relevantes tras persistirlas, con deduplicación, sin datos sensibles en payload visible, y gestionar fallos sin perder avisos. Tipos de notificación, destinatarios, cadencia, persistencia técnica, librerías y costes pendientes; no se ha aprobado el resto de D-067.

Referencias públicas consultadas 2026-12-02: WebKit, Web Push for Web Apps on iOS and iPadOS (https://webkit.org/blog/13878/); MDN, Push API (https://developer.mozilla.org/en-US/docs/Web/API/Push_API); MDN, Offline and background operation (https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation). Compatibilidad concreta se verificará en fase de pruebas.

## Preferencias y eventos push (v0.24)
Tipos aprobados y configuración seleccionable. Propuesta: persistir preferencias por instalación autorizada, endpoint privado de lectura/escritura restringido a instalación, seleccionar destinatarios consultando preferencias vigentes justo antes de envío. Identificar dispositivo iniciador de cierre sin perfil de usuario y excluirlo del aviso de cierre; emitir solo tras cierre persistido. Generar lotes de cambios de precio/altas tras validación y persistencia; recordatorios de ticket solo para compras cerradas que sigan pendientes; revalidar estado antes de enviar, deduplicar y limitar frecuencia. Permiso del sistema y suscripción válida son condiciones adicionales. Cadencia, mecanismo de tareas, defaults, almacenamiento técnico y entrega pendiente de validar; no contratar servicios. No usar push como fuente de verdad ni mecanismo único de sincronización.

## Consolidación técnica v0.25
Ver doc 13: Sheets primera opción condicionada a prueba de ruta única de escritura, serialización e idempotencia; Apps Script LockService candidato, no garantía sin validación; API Vercel y polling 10 s en primer plano propuestos. Validar permisos Drive mediante autorización humana o equivalente; no asumir propiedad de cuenta de servicio. Validar límites, cron, plan y costes. No servicios alternativos ni implementación sin aprobación. Fuentes oficiales y criterios en doc 13.

## Evidencia fase 2 v0.27
Creación, lectura y escritura agrupada reversible verificadas con conector Google autorizado; no equivalen a ruta única autenticada de futura PWA ni prueba de concurrencia. Doc 14 define puerta G2. No hay acceso directo de herramientas a creación/ejecución Apps Script; configurar proyecto de prueba autorizado, comprobar bloqueo, idempotencia y fallos antes de ingesta. No crear otra fuente de verdad.
