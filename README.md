# COMPRA-PADRES

Aplicación familiar para gestionar la lista de la compra de Mercadona, con catálogo personalizado, equivalencias, estimaciones e histórico.

**Estado:** aplicación v0.8.12 validada en preview con datos ficticios. Fase 1 cerrada; fase 2 en curso, G2 superada 17/17. Importación inicial y primer lote de catálogo real verificados en base aislada. Ingesta y producción desactivadas. Respaldo poscatálogo cifrado y cotejado con Drive; restauración aislada de BSON y PDF locales verificada el 2026-12-09; no reconstrucción de Blob remoto. Aislamiento y almacenamiento del runtime preparados y validados en CI; contexto push real y ensayo de rol definitivo pendientes. Las notas históricas inferiores se subordinan a la cabecera de continuidad.

## Objetivo
Una lista persistente compartida entre dos móviles, sin login cotidiano, destinos CASA/ABUELA, PENDIENTES/EN EL CARRO, importes estimados, avisos de precio y nuevos productos, habituales, tickets e histórico. PWA instalable y notificaciones configurables. Sin agentes IA en ejecución ni compras/pagos online.

## Infraestructura
- MongoDB Atlas Free: esquema de trece colecciones validado; base real aislada con importación inicial y catálogo autorizado.
- Vercel Pro: PWA y API validadas en preview; almacenes Blob privados separados, producción desactivada.
- GitHub: documentación y código sin secretos ni datos familiares. Coste objetivo 0 €, no contratar servicios ni dominio sin autorización.

## Documentación vigente
- [Visión](docs/01-VISION.md), [requisitos](docs/02-REQUISITOS-FUNCIONALES.md), [UX](docs/03-EXPERIENCIA-USUARIO.md).
- [Datos](docs/04-MODELO-DE-DATOS.md), [equivalencias](docs/05-EQUIVALENCIAS.md), [tickets](docs/06-PROCESAMIENTO-TICKETS.md), [reglas](docs/07-REGLAS-DE-NEGOCIO.md).
- [Arquitectura](docs/08-ARQUITECTURA.md), [pruebas](docs/09-CASOS-DE-PRUEBA.md), [seguridad](docs/10-SEGURIDAD.md), [hoja de ruta](docs/11-HOJA-DE-RUTA.md).
- [Decisiones](docs/12-REGISTRO-DE-DECISIONES.md), [consolidación](docs/13-PROPUESTA-CIERRE-DOCUMENTAL.md), [esquema MongoDB](docs/14-ESQUEMA-FISICO-MONGODB.md), [banco G2](docs/15-BANCO-PRUEBAS-CONCURRENCIA.md).

## Continuidad
Leer [AGENTS.md](AGENTS.md), [estado actual](continuidad/ESTADO-ACTUAL.md), [sesiones](continuidad/REGISTRO-DE-SESIONES.md) y [mensaje de reanudación](continuidad/MENSAJE-REANUDACION.md). El historial técnico previo está en rama `archivo-arquitectura-anterior-v0.41`; no es guía de implementación vigente.

Siguiente: completar la adaptación segura del contexto push y el ensayo de rol definitivo con pruebas ficticias según [doc 20](docs/20-ADAPTACION-RUNTIME-DEFINITIVO.md). Consultar también [lista previa a puesta en servicio](docs/21-LISTA-PREVIA-PRODUCCION.md). No activar producción ni avanzar fases sin autorización.

## Historial de implementación (D-082)

Las anotaciones siguientes son históricas, no tareas vigentes. Consultar continuidad para el estado actual.
Código real en construcción: API Vercel `api/compra.js`, dominio y MongoDB en `lib/`, `npm test` para dominio. Configuración de prueba requiere `MONGODB_URI`, `MONGODB_DB` (solo namespace ficticio) y `APP_ORIGIN` HTTPS; no publicar valores. Pendiente interfaz, módulos restantes, instalación de dependencias y pruebas Atlas/Vercel. No desplegar ni usar datos reales aún.

Interfaz móvil real en `public/`, API en `api/compra.js`, configuración Vercel en `vercel.json`. La lista depende exclusivamente de MongoDB vía API: no se almacenan compras en el navegador. `npm run build` comprueba sintaxis; `npm test` comprueba dominio. Falta prueba integrada, configuración secreta y alta de dispositivos de prueba. Tickets, resolución de avisos y push aún no implementados; no desplegado.

Módulo de tickets: PDF.js y Blob privado, `api/ticket.js`, `lib/ticket-parser.cjs`, `lib/pdf-text.cjs`, `lib/tickets.cjs`. Subida ficticia requiere `TICKET_TEST_UPLOADS=enabled` y `BLOB_READ_WRITE_TOKEN` privado; por defecto bloqueada. No activar con originales reales antes de G2. PDF digital de una página hasta 4 MB; OCR y conciliación por destino pendientes. Dependencias aún sin instalar/probar en Vercel.

Push: `api/push.js`, `lib/push.cjs`, `lib/push-policy.cjs`. Desactivado por defecto. Activar solo en pruebas con `PUSH_TEST_ENABLED=true`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (contacto válido), `PUSH_ENCRYPTION_KEY` (32 bytes aleatorios base64url), `CRON_SECRET` aleatorio mínimo 32 caracteres. No publicar secretos. Ruta diaria `/api/push?route=daily` protegida; aún no configurada en vercel.json. Pruebas reales y control de cuotas pendientes. No activar producción antes de G2.

Validación automática: `.github/workflows/validate.yml` ejecuta Node 22, instalación, `npm run build`, `npm test` y `npm run test:pdf` en runner estándar para cambios de código en main. No usa credenciales ni datos de familia; la prueba PDF genera un recibo ficticio en memoria. No realiza despliegues ni acceso a Atlas/Blob. Resultados en Actions. Lockfile pendiente de generar con npm.

Prioridad D-083: adjuntar manualmente PDF digital de Mercadona recibido por correo; no se necesita acceso al correo ni OCR para ese flujo. La lectura por foto de otros supermercados queda como mejora adicional no implementada; no mezclar referencias de comercios ni aceptar precios ambiguos automáticamente. No bloquea primera entrega de Mercadona.
