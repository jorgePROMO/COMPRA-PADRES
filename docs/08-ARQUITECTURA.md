# 08 — Arquitectura aprobada y diseño técnico (v0.42)

D-078: MongoDB Atlas Free como base única de datos; Vercel para PWA/API. Vercel Blob privado candidato para archivos originales, pendiente de comprobar cuota/seguridad. Sin Supabase, suscripciones adicionales ni dependencias de la arquitectura retirada. Fase 2.

```text
PWA (dos instalaciones autorizadas)
   <-> API privada HTTPS en Vercel
       <-> MongoDB Atlas (datos estructurados)
       <-> almacenamiento privado de tickets
       -> envío Web Push (opcional por instalación)
```

## Persistencia y consistencia
- Diez entidades aprobadas y colecciones técnicas privadas propuestas, doc 14. Driver oficial MongoDB para Node.js en servidor, reutilizar MongoClient/pool con límites conservadores; no incluir URI en bundle ni conectar navegador a Atlas. Verificar TLS, región europea disponible, DNS/SRV, conectividad desde Vercel y cuotas. Usuario de base limitado; preferir restricción de red compatible con plan. No abrir acceso global sin evaluación y aprobación explícita. Si IP de salida dinámica, resolver conectividad sin contratar por defecto.
- Una compra abierta, versión y operación idempotente; incrementos acumulativos, conflictos explícitos en cambios absolutos, cierre/snapshot/nueva compra en una transacción. Reintento no duplica ni aplica a otra compra. Aceptación de aviso, catálogo/estimación y vigencia coherentes. Precio provisional prevalece en compra actual, histórico congelado. No confiar en bloqueo de memoria serverless. No efectuar efectos externos dentro de transacciones reintentables.
- PWA sincroniza cada 10 s en primer plano, tras operación propia y al volver al foco; backoff y estado desactualizado sin red. Sin escritura offline confirmada. Una lista y dos destinos, cantidades/estados y subtotales según doc 13. Selector independiente por instalación. Push no sincroniza lista.

## Identidad y seguridad
Alta inicial por token aleatorio de un uso y duración corta, autorización privada por instalación y cookie HttpOnly/Secure/SameSite; sin registro ni login diario. Revocación, recuperación, CSRF, límites, validación y autorización de todas las rutas. No exponer datos privados en web pública, cache/CDN, repositorio ni logs. Separar credenciales de inicialización y runtime. Doc 10.

## Tickets y notificaciones
Carga privada -> original + SHA-256 -> extracción determinista PDF/texto u OCR convencional validado -> conciliación -> selección explícita de compra -> avisos. Nunca agentes IA/LLM de ejecución. No deducir destino de ticket; no fingir identidad ni importe. Blob privado candidato, validar permisos por archivo y reintentos entre servicios, límites y recuperación. Preservar evidencia.
Web Push estándar, service worker, manifest, HTTPS y VAPID; preferencias por dispositivo, cuatro tipos aprobados, deduplicación, sin datos privados en payload. En iOS requiere instalación en pantalla de inicio y permiso explícito en versión compatible. Recordatorios diarios según doc 13; no prometer entrega ni hora exacta. Persistir eventos antes de enviar.

## Límites, coste y mantenimiento
Atlas Free: 512 MB; pausa tras 30 días sin conexiones. Backups gestionados pueden ser de pago: no habilitar; diseñar exportación privada periódica y restauración probada. Archivos separados de base. Vercel Hobby y Blob privado dentro de cuotas gratuitas como objetivo, no garantía: comprobar plan real, consumo agregado y límites; sin comprar dominio por defecto. Registrar métricas de almacenamiento, conexiones y errores. Si falta capacidad, plantear alternativa antes de contratar. No duplicar fuentes de verdad ni desplegar app antes de autorización.

## Referencias oficiales (2026-12-04)
- https://www.mongodb.com/pricing
- https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/
- https://www.mongodb.com/docs/atlas/pause-terminate-cluster/
- https://www.mongodb.com/docs/atlas/backup/cloud-backup/free-cluster-backup/
- https://www.mongodb.com/docs/manual/core/transactions/
- https://vercel.com/docs/vercel-blob/private-storage
- https://vercel.com/docs/vercel-blob/usage-and-pricing

Diseño pendiente de implementación y pruebas reales. No se presupone que existan recursos.

## Excepción autorizada D-081
Mantener regla IPv4 global preexistente para conexión manual de Vercel Hobby con Atlas Free, condicionada a mitigaciones y G2. No es red privada. Prohibir integración automática con usuario amplio; secretos solo en backend y permisos por colección. Doc 16 prepara ensayo local HTTP y matriz candidata. No desplegar funcionalidad ni activar ingesta antes de puertas aprobadas.
