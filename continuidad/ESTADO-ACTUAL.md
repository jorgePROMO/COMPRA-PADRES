# Estado actual del proyecto — v0.42

Actualizado 2026-12-04. Rama main. Fase 1 CERRADA; fase 2 BASE DE DATOS EN CURSO. D-078 aprobada, D-079/080 propuestas técnicas pendientes de validar.

## Requisitos que permanecen
Todos los aprobados en doc 13: lista única sincronizada, CASA/ABUELA, cantidades por destino y modalidad, pendientes/carro, precios aceptados y provisionales, catálogo/alias progresivos, habituales, cierre consistente, tickets validados y vinculación explícita, histórico, avisos y cuatro push configurables, PWA sin login cotidiano. Diez entidades lógicas y 191 escenarios de prueba funcionales. No pedir más listas antiguas. Siete PDF de referencia estudiados; extracción de muestra cuadró totales, no lector independiente probado.

## Arquitectura vigente
MongoDB Atlas Free (M0), Vercel y almacenamiento privado separado (Blob privado candidato). Sin Supabase ni suscripciones nuevas. Cuenta, clúster, región, red, credenciales, colecciones e índices aún no verificados. Esquema propuesto doc 14; G2 doc 15. No hay base operativa ni ingesta real. Originales intactos. Se conserva respaldo de v0.41 en rama `archivo-arquitectura-anterior-v0.41`, no usar sus instrucciones en nuevas sesiones.

## Próximo paso concreto
2026-12-04 — v0.42: responsable aprueba migrar a MongoDB Atlas gratuito y limpiar rama activa, sin Supabase ni nuevas suscripciones. Preservados requisitos, 10 entidades, parámetros, 191 casos y estudio de siete tickets. Infraestructura previa, scripts de pruebas, páginas auxiliares de autorización y registros completos conservados en rama archivo-arquitectura-anterior-v0.41 (v0.41), retirados de main. No borrar recursos externos ni originales. Contrato MongoDB y G2 adaptados; no clúster, colecciones, credenciales, despliegues ni ingesta verificados. Vercel Blob privado candidato, sin contratar. Siguiente: registro del responsable y clúster Free M0 en región europea disponible; revisar plan y acceso antes de configurar. G2 no superada en esta arquitectura.
Verificar cuenta y plan Free, seleccionar región europea si disponible, definir usuario runtime limitado y acceso de red sin abrir globalmente por defecto. Crear esquema idempotente, validar transacciones, reintentos, versiones, permisos, respaldo y almacenamiento privado. Confirmar G2 antes de importar tickets.

## Bloqueos
No se ha comprobado cuenta/clúster Atlas, conectividad Vercel, plan real ni Blob. Riesgo de pausa Free tras inactividad y límites; diseñar backup manual. G2 pendiente; no ingesta, despliegue ni compra de dominio.

## Regla de actualización
Actualizar este archivo y añadir entrada en REGISTRO-DE-SESIONES.md en mismo commit que cada avance; verificar main. No registrar secretos ni datos privados.
