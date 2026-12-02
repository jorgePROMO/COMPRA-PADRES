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
- [ ] Aprobar arquitectura propuesta y plan de validación de concurrencia/seguridad antes de crear almacenamiento operativo.
- [x] Aprobar PWA instalable con soporte Web Push.
- [x] Aprobar cuatro tipos de notificaciones y configuración para seleccionarlos; excluir notificaciones por edición de lista.
- [ ] Concretar preferencias por dispositivo, defaults, agrupación, cadencia de recordatorios y almacenamiento; validar permisos/compatibilidad en ambos móviles durante pruebas.
- [x] Crear protocolo de continuidad entre conversaciones; mantenerlo actualizado durante todas las fases.
- [ ] Validar equivalencias y decisiones pendientes.
- [ ] Aprobar requisitos, datos, privacidad y experiencia.
- [x] Preparar propuesta consolidada de cierre, doc 13 (v0.25).
- [x] Aprobar propuesta consolidada D-073 a D-077 y autorización explícita de cierre/fase 2.

## Fase 2 — Base de datos (EN CURSO)
Organizar Drive sin mover/borrar originales, definir columnas, crear Sheets privado, validar permisos y concurrencia con datos ficticios. Ingestar tickets únicamente tras superar G2. Pruebas pendientes de fase 1 se trasladan a las fases correspondientes; no se consideran ejecutadas.

- [x] Definir y crear esquema físico inicial (10 pestañas, 14 parámetros).
- [x] Comprobar permisos de carpeta y base y lectura/escritura reversible con datos ficticios.
- [x] Crear TICKETS RECIBIDOS sin alterar originales.
- [ ] Configurar y probar ruta serializada, idempotencia, cierre y recuperación (G2).
- [ ] Ingestar siete tickets de referencia tras G2 y validar catálogo.

## Fase 3 — Diseño (PENDIENTE)
Prototipo móvil, validar con usuarios, fijar diseño y reglas de interacción.

## Fase 4 — Desarrollo (PENDIENTE)
Implementar, conectar catálogo, ejecutar pruebas y verificar privacidad.

## Fase 5 — Puesta en marcha (PENDIENTE)
Desplegar Vercel, instalar acceso móvil, probar compras reales, definir mantenimiento.

La secuencia puede ajustarse previa aprobación. No iniciar las fases 2–5 por el mero hecho de terminar un borrador de documentación.
