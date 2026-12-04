# Estado actual del proyecto — v0.42

Actualizado 2026-12-04. Rama main. Fase 1 CERRADA; fase 2 BASE DE DATOS EN CURSO. D-078 aprobada, D-079/080 propuestas técnicas pendientes de validar.

## Requisitos que permanecen
Todos los aprobados en doc 13: lista única sincronizada, CASA/ABUELA, cantidades por destino y modalidad, pendientes/carro, precios aceptados y provisionales, catálogo/alias progresivos, habituales, cierre consistente, tickets validados y vinculación explícita, histórico, avisos y cuatro push configurables, PWA sin login cotidiano. Diez entidades lógicas y 191 escenarios de prueba funcionales. No pedir más listas antiguas. Siete PDF de referencia estudiados; extracción de muestra cuadró totales, no lector independiente probado.

## Arquitectura vigente
MongoDB Atlas Free (M0), Vercel y almacenamiento privado separado (Blob privado candidato). Sin Supabase ni suscripciones nuevas. Atlas: `Cluster0` (Free M0, AWS París) accesible desde el conector. El listado actual solo muestra `admin` y `local`. No hay bases de usuario visibles. Pendientes el esquema, el usuario de ejecución, la conexión desde Vercel y G2. Esquema propuesto doc 14; G2 doc 15. No hay base operativa ni ingesta real. Originales intactos. Se conserva respaldo de v0.41 en rama `archivo-arquitectura-anterior-v0.41`, no usar sus instrucciones en nuevas sesiones.

## Próximo paso concreto
2026-12-04 — v0.42: responsable aprueba migrar a MongoDB Atlas gratuito y limpiar rama activa, sin Supabase ni nuevas suscripciones. Preservados requisitos, 10 entidades, parámetros, 191 casos y estudio de siete tickets. Infraestructura previa, scripts de pruebas, páginas auxiliares de autorización y registros completos conservados en rama archivo-arquitectura-anterior-v0.41 (v0.41), retirados de main. No borrar recursos externos ni originales. Contrato MongoDB y G2 adaptados; no clúster, colecciones, credenciales, despliegues ni ingesta verificados. Vercel Blob privado candidato, sin contratar. Siguiente: revisar el contrato MongoDB y preparar el esquema idempotente y el usuario de ejecución. G2 no superada en esta arquitectura.
Verificar cuenta y plan Free, seleccionar región europea si disponible, definir usuario runtime limitado y acceso de red sin abrir globalmente por defecto. Crear esquema idempotente, validar transacciones, reintentos, versiones, permisos, respaldo y almacenamiento privado. Confirmar G2 antes de importar tickets.

## Bloqueos
Quedan pendientes la conectividad desde Vercel y el almacenamiento privado. Riesgo de pausa Free tras inactividad y límites; diseñar backup manual. G2 pendiente; no ingesta, despliegue ni compra de dominio.

## Regla de actualización
Actualizar este archivo y añadir entrada en REGISTRO-DE-SESIONES.md en mismo commit que cada avance; verificar main. No registrar secretos ni datos privados.

## Preparación del esquema
Preparado `db/01-indices.mongodb.js` con índices únicos de negocio y parciales. Pendientes validadores BSON, configuración inicial y ejecución aislada en Atlas. La exclusión producto/provisional requiere el validador. G2 sigue pendiente.

Preparado `db/02-validadores-configuracion.mongodb.js` para ejecutar después de los índices. Incluye validadores de las diez colecciones y 14 valores iniciales mediante inserción condicional, con ingesta desactivada en una base nueva. Validación de sintaxis realizada. Pendientes ejecución en Atlas aislado, pruebas de escritura, permisos y G2.

Banco reproducible para G2-02 y parte de G2-13 en una base ficticia única. Los tres scripts pasan `node --check`. Pendiente ejecución real: el conector no ofrece `collMod` ni ejecución de mongosh y el entorno no dispone de mongosh.

## Conexión local y corrección de nombre de prueba (2026-12-04)
El responsable verificó desde Windows mongosh 2.14.3, servidor 8.0.39, autenticación del usuario técnico y ping `{ ok: 1 }`; `show dbs` solo mostró admin y local. Primer intento de ejecutar el banco llegó al servidor pero falló por el límite de 38 bytes del nombre de base en este Atlas. Se acortó el sufijo hexadecimal de 24 a 20 caracteres en los tres scripts (37 caracteres ASCII totales). Pendiente repetir banco G2-02 y parte G2-13 en Atlas; no hay resultado positivo del esquema ni autorización de ingesta. G2-01 completa (runtime, TLS y permisos) sigue pendiente.

## Compatibilidad con mongosh 2.14.3 (2026-12-04)
Segundo intento del banco: superado el rechazo de longitud; ejecución detenida por `TypeError: assert.commandWorked is not a function`. Se retiraron todas las llamadas a `assert.commandWorked` y `assert.eq` de los scripts, sustituidas por comprobaciones JS explícitas, mensajes de progreso y espera explícita de escrituras que deben ser rechazadas. Puede quedar una base ficticia parcial del intento anterior; no se elimina automáticamente. Pendiente repetir y comprobar el resultado del esquema en Atlas. G2 e ingesta siguen bloqueadas.

## Tercer intento del banco (2026-12-04)
El archivo de prueba fue rechazado al analizar `await` en el nivel superior de un script `mongosh --file`. Se eliminó el helper asíncrono y se ejecutan las siete escrituras negativas directamente en el ámbito del script, con `try/catch` y comprobación exacta del código. Los cinco casos de validación usan identificadores distintos para no enmascarar el rechazo con índices únicos. No se modifican los índices ni validadores en esta corrección. Sintaxis JS de script comprobada; pendiente ejecución real en Atlas. G2 pendiente; no ingesta.
