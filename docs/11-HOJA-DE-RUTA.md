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
- [ ] Crear cuenta, proyecto y clúster Free M0 en región europea disponible; verificar cuota y ausencia de contratación.
- [ ] Crear colecciones, validadores, índices, usuario restringido y configuración con ingesta deshabilitada.
- [ ] Validar conexión segura, transacciones, idempotencia, cierre, concurrencia, permisos y recuperación con datos ficticios (G2).
- [ ] Validar almacenamiento privado de originales y respaldo/restauración.
- [ ] Ingestar siete tickets de referencia tras G2 y verificar importes/catálogo.

## Fase 3 — Diseño (PENDIENTE)
Prototipo móvil, validar con usuarios, fijar diseño y reglas de interacción.

## Fase 4 — Desarrollo (PENDIENTE)
Implementar, conectar catálogo, ejecutar pruebas y verificar privacidad.

## Fase 5 — Puesta en marcha (PENDIENTE)
Desplegar Vercel, instalar acceso móvil, probar compras reales, definir mantenimiento.

La secuencia puede ajustarse previa aprobación. No iniciar las fases 2–5 por el mero hecho de terminar un borrador de documentación.

## Orden de trabajo actualizado D-082 (2026-12-04)
Desarrollo real desde ahora en main, validación integrada sobre la aplicación con datos ficticios. Primero lista/catálogo/destinos/carro/presupuesto/cierre, después tickets/avisos/histórico completo/push. Reutilizar infraestructura existente. No exigir completar pruebas aisladas antes de escribir UI; G2 sigue condición para datos reales, G5 para puesta en marcha. Despliegue de prueba cuando exista versión funcional, no prototipo desechable.
