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
- Cliente: propuesta de PWA instalable; estado central como fuente de verdad, caché local solo auxiliar. Sin registro ni pantalla de login.
- Propuesta de mínima complejidad: hoja LISTA_COMPRA privada en Sheets, operaciones de servidor y consulta periódica mientras la aplicación esté abierta, actualización inmediata tras operación propia y al recuperar foco. Verificar límites y concurrencia antes de elegirla definitivamente; no garantizar tiempo real instantáneo.
- Alternativa si Sheets no satisface concurrencia: almacenamiento transaccional pequeño para carrito, manteniendo Sheets para catálogo.
- Una sola lista central con destino obligatorio por línea (CASA/ABUELA) y estado de recogida sincronizado, del que se derivan las vistas PENDIENTES y EN EL CARRO. Operaciones de incorporación y de incremento (+) incluyen producto y destino activo explícito, incluso si se pulsan en un producto previamente asignado a otro destino. Crear la asignación si falta, sin modificar otras; la modalidad de cantidad debe ser explícita para granel. Confirmar recogida realiza una transición atómica con las cantidades efectivas elegidas explícitamente por destino y modalidad, sin borrado silencioso ni duplicación. Puede modificar las cantidades previstas; recalcular presupuesto, mantener las recogidas anteriores y detectar conflictos con cambios concurrentes mediante versión/operación idempotente. Propuesta: distinguir cantidades pendientes, recogidas y descartadas; decisión sobre resto no recogido pendiente de validación. Las nuevas incorporaciones de un producto ya recogido no deben perder el estado anterior (propuesta). Propuesta: conservar el selector activo local a cada móvil y calcular subtotales a partir del mismo estado compartido.
- Protección propuesta: enlace familiar de configuración inicial con secreto aleatorio, canjeado por cookie de acceso persistente segura; nunca poner secreto en repo ni exponerlo al código del cliente. El responsable configura ambos móviles; acceso diario sin login. Revocación y recuperación a definir.

## Pendiente de diseño técnico
Framework, método de autorización del catálogo, mecanismo técnico de acceso sin login cotidiano, almacenamiento central, consistencia de escrituras, frecuencia de sincronización, caché y actualización, modo sin conexión, límites y costes reales de servicios. No se han creado proyectos, claves, despliegues ni servicios.

## Ingesta futura desde móvil, sin agentes IA
El flujo de subida por compra es requisito aprobado. Diseño propuesto: móvil -> endpoint de carga protegido en Vercel -> Drive privado -> extracción PDF/texto o OCR convencional -> parser determinista -> validación -> Sheets privado. Evaluar límites de tamaño y tiempo de ejecución, opciones de subida y ejecución de OCR antes de elegir tecnología. No usar LLM/agentes en runtime; ChatGPT puede ayudar externamente a diseñar reglas y revisar muestras durante el desarrollo. Conservar vínculo compra_id y estado de lectura; excepciones a revisión privada. No publicar archivos ni claves; no entregar URLs de Drive al cliente. Permisos de escritura de tickets y catálogo deben separarse y limitarse; comprobar que acceso técnico sin login diario protege también la carga. No asumir resultados automáticos sin probar muestras.

## Cierre persistente (propuesta v0.8)
Operación de cierre con compra_id, version y clave idempotente; snapshot de cantidades recogidas, decisión explícita de pendientes y apertura de nueva compra coordinadas en servidor. No asumir que Sheets proporciona transacciones concurrentes; validar mecanismo antes de implementación. Subida posterior requiere identificador de compra cerrada, no asociar automáticamente a la lista activa. Histórico privado accesible desde ambos móviles sin exponer originales ni información de pago. No implementar hasta aprobación de fase y diseño.
