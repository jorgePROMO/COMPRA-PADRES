# 11 — Hoja de ruta

## Fase 1 — Documentación (CERRADA, 2026-12-02)
- [x] Definir objetivo y herramientas previstas.
- [x] Revisar primera lista y ticket, detectar casos especiales.
- [x] Crear repositorio y documentación inicial.
- [x] Aprobar lista compartida sin login, destinos CASA/ABUELA y traslado sincronizado entre pendientes y carro (sustituye tachado).
- [x] Aprobar incremento según destino activo y modalidades de granel (kg o piezas estimadas).
- [x] Aprobar ajuste de cantidades reales por destino al confirmar recogida.
- [x] Aprobar desplegables, productos imprevistos de nombre libre y subida de tickets sin agentes IA.
- [x] Estudiar siete tickets de muestra; ensayo de extracción y cuadre correctos, reglas documentadas.
- [ ] Validar lector de producción con muestras independientes y casos de error; OCR pendiente.
- [x] Aprobar menú de tres apartados e histórico de productos y gastos.
- [x] Aprobar productos habituales automáticos sin IA ni favoritos manuales.
- [x] Aprobar alertas de cambios de precio con aceptación explícita y elección de pendientes al finalizar compra.
- [x] Aprobar apartado AVISOS unificado y alta de nuevos productos con nombre familiar editable.
- [x] Aprobar recálculo automático del presupuesto activo tras aceptar cambios de precio.
- [x] Aprobar edición opcional de precio provisional durante compra, separada del catálogo.
- [x] Aprobar edición de cantidades desde EN EL CARRO, devolución a pendientes o descarte.
- [x] Aprobar elección unificada de mantener o descartar diferencia al recoger menos o retirar del carro.
- [x] Confirmar arranque con tickets sin más listas antiguas y entrada libre durante preparación de lista y compra.
- [x] Aprobar estimación de paquetes de peso variable con importe medio de últimos paquetes adquiridos.
- [x] Aprobar fuentes fiables de peso medio por pieza y afinado con peso/recuento real sin datos adicionales obligatorios.
- [x] Aprobar organización lógica de diez tablas y habituales derivados del histórico.
- [x] Aprobar arquitectura y puertas de aceptación; sustitución de persistencia autorizada v0.42.
- [x] Aprobar PWA instalable con soporte Web Push.
- [x] Aprobar cuatro tipos de notificaciones y configuración para seleccionarlos; excluir notificaciones por edición de lista.
- [ ] Concretar preferencias por dispositivo, defaults, agrupación, cadencia de recordatorios y almacenamiento; validar permisos/compatibilidad en ambos móviles durante pruebas.
- [x] Crear protocolo de continuidad entre conversaciones; mantenerlo actualizado durante todas las fases.
- [ ] Validar equivalencias y decisiones pendientes.
- [ ] Aprobar requisitos, datos, privacidad y experiencia.
- [x] Preparar propuesta consolidada de cierre, doc 13 (v0.25).
- [x] Aprobar propuesta consolidada D-073 a D-077 y autorización explícita de cierre/fase 2.

## Fase 2 — Base de datos (EN CURSO, reinicio técnico v0.42)
- [x] Aprobar cambio a MongoDB Atlas Free y limpiar documentación activa.
- [x] Crear cuenta, proyecto y clúster Free M0 en región europea disponible; verificar cuota y ausencia de contratación.
- [x] Crear colecciones, validadores, índices, usuario restringido y configuración con ingesta deshabilitada (entorno ficticio).
- [x] Validar conexión segura, transacciones, idempotencia, cierre, concurrencia, permisos y recuperación con datos ficticios (G2 superada 2026-12-07).
- [x] Validar almacenamiento privado de originales y respaldo/restauración con datos ficticios.
- [x] Preparar namespace real separado, importador y respaldo, obtener autorización expresa, ingestar tickets de referencia y verificar importes.
- [ ] Verificar respaldo inicial real y catálogo (candidatos aún no aprobados).

## Fase 3 — Diseño (PENDIENTE)
Prototipo móvil, validar con usuarios, fijar diseño y reglas de interacción.

## Fase 4 — Desarrollo (PENDIENTE)
Implementar, conectar catálogo, ejecutar pruebas y verificar privacidad.

## Fase 5 — Puesta en marcha (PENDIENTE)
Desplegar Vercel, instalar acceso móvil, probar compras reales, definir mantenimiento.

La secuencia puede ajustarse previa aprobación. No iniciar las fases 2–5 por el mero hecho de terminar un borrador de documentación.

## Orden de trabajo actualizado D-082 (2026-12-04)
Desarrollo real desde ahora en main, validación integrada sobre la aplicación con datos ficticios. Primero lista/catálogo/destinos/carro/presupuesto/cierre, después tickets/avisos/histórico completo/push. Reutilizar infraestructura existente. No exigir completar pruebas aisladas antes de escribir UI; G2 sigue condición para datos reales, G5 para puesta en marcha. Despliegue de prueba cuando exista versión funcional, no prototipo desechable.

## Cierre técnico G2 (2026-12-07)
2026-12-07: responsable confirma descarga y apertura correcta del PDF original ficticio tras parche de Zod. Verificación independiente: dpl_7Hv4xQ42tv8UNzqnbJdtQEaTGR8G READY preview commit 0faf8f6593ee3c997c9c2965a577782f9505dc08, alias correcto; variables visibles solo Preview, cero Production visibles; Atlas Cluster0 FREE IDLE AWS EU_WEST_3, 7.757.824 bytes asignados sumando bases visibles, nueve namespaces no sistema exclusivamente ficticios, siete tickets GUARDADO/VALIDADO, compra abierta v3, ingesta false, recordatorio diario ENVIADO intento 1. CI completo 216/216 y npm audit cero. CIERRE TÉCNICO G2: 17/17 acreditados para entorno ficticio, con limitaciones documentadas: caída simulada no real, no prueba de carga máxima, excepción IPv4 global autorizada D-081, no garantía entrega exactamente una vez ante pérdida ACK, presupuesto no techo absoluto. No confundir cierre G2 con autorización de fase posterior ni producción. No leer/importar originales hasta autorización expresa de incorporación real en Fase 2; preparar namespace real separado, credenciales mínimas, guardias de importación, respaldo adaptado, validar con fixtures, sin push ni vinculación automática. Fase 2 permanece abierta por ingesta inicial. Cron autónomo pendiente producción; conservar datos ficticios, no borrar recursos ni contratar servicios.

## Importación inicial real completada (2026-12-07)
2026-12-07: incorporación inicial autorizada D-092 completada con importador corregido 5de1119. Operador confirma reutilización de objetos previos sin sobrescritura, subida restante, verificación íntegra de todos los originales y HTTP anónimo 403 en todos, transacción y verificación final correctas. Atlas independiente confirma estado IMPORTADA, ingesta false, almacén separado, todos los tickets de referencia GUARDADO/VALIDADO/SIN_VINCULAR, huellas/facturas únicas, rutas coherentes, sumas individuales y agregadas exactas, líneas y candidatos coinciden con preflight local, una compra ABIERTA v1 y cero productos, equivalencias, históricos de precios, lista, dispositivos, entregas o operaciones. No publicar detalles de cesta, importes, fechas ni identificadores de documentos reales. Próximo: primer respaldo inicial cifrado antes de modificar catálogo; dos manifiestos, mongodump, preflight y AES-GCM, conservar dos copias independientes. Después preparar revisión de candidatos y vinculación histórica explícita (no todos son referencias confirmadas; hay casos ambiguos), verificar catálogo y respaldo actualizado. No repetir importación ni activar producción, cron o acceso familiar. Causa exacta de fallos anteriores no determinada; reanudación corregida superada.

## Prioridad de lanzamiento familiar — D-094 (2026-12-10)
El responsable aprueba simplificar la puesta en marcha y exige expresamente las cuatro notificaciones de D-075 desde el lanzamiento. Reutilizar la funcionalidad probada, sin duplicar módulos ni trasladar datos, credenciales o suscripciones de preview a producción. D-094 sustituye la obligatoriedad de mantenimiento de respaldos de D-091: no crear tercer almacén, no exigir reconstrucción remota Blob, copias periódicas ni ensayos trimestrales como condición de salida. Conservar los respaldos ya existentes, originales y catálogo; no borrar datos ni recursos. Objetivo de arranque: lista activa vacía y sin datos ficticios; conservar los siete tickets de referencia, catálogo aprobado y precios históricos, sin atribuirlos a compras nuevas. Esta interpretación de base limpia no autoriza borrados. Mantener acceso familiar privado, separación de entornos, permisos mínimos, concurrencia, integridad, originales privados y presupuesto D-090. Aprovechar G2 y CI ya acreditados; no repetir auditorías generales. Solo completar los requisitos técnicos indispensables de runtime y push definitivo (incluido recordatorio automático), verificar un recorrido integrado breve con datos ficticios, configurar y publicar el entorno real tras comprobar condiciones de seguridad y confirmar activación. La indicación de avanzar hacia el lanzamiento no autoriza saltar guardas, repetir o eludir la operación de escritura anteriormente rechazada, ni realizar borrados. El bloqueo sigue pendiente de revisión autorizada. No se modifican código ejecutable, datos, credenciales ni infraestructura en este registro.
