# Estado actual del proyecto — v0.42

Actualizado 2026-12-04. Rama main. Fase 1 CERRADA; fase 2 BASE DE DATOS EN CURSO. D-078 aprobada, D-079/080 propuestas técnicas pendientes de validar.

## Requisitos que permanecen
Todos los aprobados en doc 13: lista única sincronizada, CASA/ABUELA, cantidades por destino y modalidad, pendientes/carro, precios aceptados y provisionales, catálogo/alias progresivos, habituales, cierre consistente, tickets validados y vinculación explícita, histórico, avisos y cuatro push configurables, PWA sin login cotidiano. Diez entidades lógicas y 191 escenarios de prueba funcionales. No pedir más listas antiguas. Siete PDF de referencia estudiados; extracción de muestra cuadró totales, no lector independiente probado.

## Arquitectura vigente
MongoDB Atlas Free (M0), Vercel y almacenamiento privado separado (Blob privado candidato). Sin Supabase ni suscripciones nuevas. Atlas: `Cluster0` (Free M0, AWS París) accesible desde el conector. Antes de las pruebas solo se mostraban `admin` y `local`; inventario actual del conector: seis bases ficticias (cinco ensayos superados y una parcial), además de admin/local; ninguna base de producción. Pendientes esquema completo (incluidas colecciones técnicas), usuario de ejecución, conexión desde Vercel y G2. Esquema propuesto doc 14; G2 doc 15. No hay base operativa ni ingesta real. Originales intactos. Se conserva respaldo de v0.41 en rama `archivo-arquitectura-anterior-v0.41`, no usar sus instrucciones en nuevas sesiones.

## Próximo paso concreto
Reejecutar desde Windows `db/08-prueba-permisos.mongodb.js` con el usuario separado readWrite ya creado y verificado por conector, restringido a una base ficticia. Primer intento confirmó lectura autorizada y denegación de lectura ajena; se corrigió el reconocimiento del error de autorización de Atlas. Falta denegación de escritura y CRUD permitido completo. Después definir rol runtime mínimo, resolver red, esquema técnico, respaldo/restauración y almacenamiento privado. No importar tickets ni crear producción antes de G2.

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

## Cuarto intento — esquema básico superado (2026-12-04)
Salida completa aportada por el responsable para commit 2020ba4a433a81c0cd1f2e701cf95f9a61b73f33: `Schema checks passed`. 10 colecciones, 14 parámetros, ingesta desactivada, 7 rechazos esperados y 3 comprobaciones de conservación (13 líneas OK), diez validadores instalados dos veces. G2-02 superado para el esquema básico ensayado; G2-13 parcial (configuración, compra y línea, no registro de operaciones). No prueba el esquema definitivo ni G2 global. Nuevo banco de primitivas transaccionales preparado y sintaxis JS comprobada, pendiente de ejecutar. Sin datos reales, sin base operativa, sin borrar bases de prueba.

## Primitivas transaccionales superadas (2026-12-04)
Salida completa del responsable para commit 334f1665d1f8721c1f487c0dbbc86124d465e7ee: `Transaction primitive checks passed`, 11 líneas OK. Verificado aborto con recuperación de cantidades/versiones y ausencia de detalle/operación, confirmación de recogida 2/pendientes 3 con CASA intacto, registro de operación y rechazo de versión obsoleta. Evidencia de primitivas G2-06/07/08, no aprobación del backend. Acumuladas 24 comprobaciones explícitas OK entre ambos bancos. Preparado `db/05-prueba-concurrencia.mongodb.js`: solapamiento controlado de dos sesiones, conflicto 112, reintento, mismo ID/mismo contenido y distinto contenido, respuesta descartada simulada y reinicialización. Sintaxis JS comprobada, pendiente Atlas; llamadas intercaladas, no solicitudes HTTP simultáneas. Registro de operaciones de prueba simplificado, no implementación final. Sin datos reales, G2 pendiente.

## Concurrencia controlada superada (2026-12-04)
Salida completa del responsable para commit a501823d4d6282c87e02b665145dc45c87bf127a: Controlled concurrency checks passed, 14 líneas OK. Dos sesiones leyeron cero antes de confirmar A; B recibió conflicto 112, no dejó efectos y reintentó desde dos hasta cinco unidades, versión tres. Reenvío mismo contenido devolvió resultado persistido, cambio de cantidad rechazado y reinicialización conservó dos registros y cantidades. Total 38 controles explícitos acumulados. Evidencia G2-03/04/05/09/13 a nivel de banco, no ruta real ni confirmación incierta de red. Nuevo ensayo de cierre 06 preparado, sintaxis JS comprobada, no ejecutado; usa fixture fijo y registro simplificado, no algoritmo final. G2 pendiente, sin ingesta, producción ni limpieza automática.

## Cierre controlado superado (2026-12-04)
Salida completa del responsable para commit ca2da8b16c00dda623815781bb3d290875741eee: Controlled close checks passed, 13 líneas OK; 51 controles acumulados. Cierre solapado, conflicto 112, una compra siguiente, dos unidades CASA archivadas, cuatro pendientes repartidos 3 CASA/1 ABUELA, precio provisional no trasladado, estimación congelada, reenvío y edición tardía sin duplicados. G2-10/11 con evidencia de banco, no implementación final. Preparado banco 07 G2-12 para un producto de precio fijo por unidad, aviso vigente preclasificado, recálculo Decimal128, provisional, incorporación solapada e histórico intacto. Sintaxis JS comprobada, pendiente Atlas. No acredita clasificación de tickets, todas las modalidades ni ruta API. G2 pendiente; sin ingesta, producción ni limpieza automática.

## Precios controlados superados e inventario de seguridad (2026-12-04)
Salida completa del responsable para commit 7ee72b3b65c41b39d7659ed90c5f243a04d39204: Controlled price checks passed, 18/18; 69 controles acumulados. G2-12 con evidencia de banco: aviso vigente, recálculo Decimal128, provisional, conflicto/reintento, histórico intacto. No prueba detección de tickets, modalidades restantes ni API. Inspección directa de Atlas: seis bases ficticias, un único usuario de inicialización con atlasAdmin y regla de acceso global IPv4 presente. No se modificaron usuarios ni red ni se borraron bases. La regla global permite intentos de conexión, no acceso sin autenticación; resolver antes de datos reales. Atlas documenta IP dinámica de Vercel y acceso global para integración estándar; evaluar alternativa gratuita o excepción explícita con mitigaciones antes de producción. Preparado banco 08 de alcance readWrite por base, sintaxis JS comprobada, pendiente crear usuario de prueba y ejecutar. G2 sigue pendiente.

## Aislamiento de permisos: primer ensayo parcial (2026-12-04)
El responsable creó el usuario readWrite de pruebas sobre una única base ficticia; roles verificados por conector. Salida de mongosh: lectura autorizada OK, lectura ajena rechazada por MongoServerError con mensaje explícito `user is not allowed to do action [find] on [...]`; el script anterior solo reconocía código 13 y se detuvo. No se conoce aún el código devuelto por Atlas. Corregido reconocimiento estricto de error de servidor código 13 o mensaje exacto de acción y namespace esperados, con diagnóstico del código; siete comprobaciones unitarias del reconocimiento y sintaxis JS correctas. Pendiente reejecutar las ocho comprobaciones. No se modificaron permisos ni red en esta corrección. G2-01/14 parciales, sin ingesta.
