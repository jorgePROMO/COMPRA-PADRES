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
- Una sola lista central con destino obligatorio por línea (CASA/ABUELA) y booleano de recogida sincronizado. Operaciones de incorporación y de incremento (+) incluyen producto y destino activo explícito, incluso si se pulsan en un producto previamente asignado a otro destino. Crear la asignación si falta, sin modificar otras; la modalidad de cantidad debe ser explícita para granel. Marcar recogido modifica solo la asignación o conjunto de asignaciones que corresponda según diseño de marcado pendiente. Propuesta: conservar el selector activo local a cada móvil y calcular subtotales a partir del mismo estado compartido.
- Protección propuesta: enlace familiar de configuración inicial con secreto aleatorio, canjeado por cookie de acceso persistente segura; nunca poner secreto en repo ni exponerlo al código del cliente. El responsable configura ambos móviles; acceso diario sin login. Revocación y recuperación a definir.

## Pendiente de diseño técnico
Framework, método de autorización del catálogo, mecanismo técnico de acceso sin login cotidiano, almacenamiento central, consistencia de escrituras, frecuencia de sincronización, caché y actualización, modo sin conexión, límites y costes reales de servicios. No se han creado proyectos, claves, despliegues ni servicios.
