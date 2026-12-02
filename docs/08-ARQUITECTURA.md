# 08 — Arquitectura preliminar

Acordado: Google Sheets, GitHub y Vercel. Propuesta técnica pendiente de aprobación y verificación previa a desarrollo.

```text
Tickets privados en Drive
    -> revisión y actualización supervisada
    -> Google Sheets privado
    -> futuro endpoint servidor en Vercel (solo catálogo permitido)
    -> interfaz web móvil
```

- GitHub público: documentación y futuro código; no datos privados.
- Google Sheets: fuente de catálogo, equivalencias e histórico; el histórico no necesita exponerse al cliente.
- Vercel: futura web y capa servidor; credenciales de servicio únicamente en entorno servidor, acceso de solo lectura al catálogo si es suficiente. No publicar Sheets como CSV público.
- Cliente: propuesta de PWA instalable y carrito en almacenamiento local. Sin sincronización entre dispositivos en ese caso.
- Si se decide compartir carrito, diseñar acceso y persistencia antes de implementar; no usar hojas públicas como almacén de listas.

## Pendiente de diseño técnico
Framework, método de autorización del catálogo, forma de autenticación de la API si procede, caché y actualización, modo sin conexión, límites y costes reales de servicios. No se han creado proyectos, claves, despliegues ni servicios.
