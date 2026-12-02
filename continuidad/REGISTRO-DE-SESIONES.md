# Registro cronológico de avances

Registro acumulativo. Añadir una entrada por avance sustantivo, no borrar el historial. No incluir datos personales, conversaciones literales, tickets, enlaces privados ni secretos. Consultar ESTADO-ACTUAL.md para el punto vigente.

## 2026-12-02 — v0.1 — Arranque
- Repositorio público COMPRA-PADRES creado por el responsable; acceso comprobado.
- Documentación inicial: README, AGENTS y 12 documentos temáticos; primer análisis de lista y ticket con equivalencias pendientes y reglas de precio.
- Commit bc4db14. Fase documental abierta; ninguna implementación.

## 2026-12-02 — v0.2 — Lista compartida y acceso directo
- Aprobado: una lista sincronizada y persistente entre ambos móviles; sin cuentas, usuario, contraseña ni login.
- Documentadas alternativas de almacenamiento y protección sin interacción cotidiana; pendientes de validación.
- Commit cdb7d6f. Fase documental abierta.

## 2026-12-02 — v0.3 — Destinos, recogida y continuidad
- Aprobado: selector CASA / ABUELA antes de añadir, activo hasta cambiarlo; una sola lista visible con destinos y subtotales.
- Aprobado: marcar producto recogido y tacharlo, manteniendo presupuesto y sincronizando estado.
- Aprobado: carpeta continuidad con estado, registro acumulativo y mensaje para chats nuevos. AGENTS exige mantenerla al día.
- Propuestas diferenciadas: selector independiente en cada móvil, subtotales en cabecera, reversión y aumento de cantidad de recogidos.
- Documentos funcionales, datos, arquitectura, reglas, pruebas y decisiones actualizados. No hay código ni despliegue.
- Siguiente: cantidades a granel y reglas de recogida/cierre, salvo nueva prioridad del responsable.

## 2026-12-02 — v0.4 — Incremento por destino y granel
- Aprobado: + en producto existente añade al destino activo, creando asignación si antes era cero. Ejemplo: un kéfir CASA y luego + con ABUELA produce una unidad por destino, total dos.
- Aprobado: granel por kg o piezas estimadas con peso medio documentado y aviso de aproximación; no inventar pesos.
- Propuestas: fila visual por producto con desglose, − por destino activo; falta concretar marcado parcial, pesos de referencia, paso de incremento y paquetes variables.
- Requisitos, reglas, modelo, arquitectura, pruebas y continuidad actualizados. Demostración local corregida; no se ha implementado app ni infraestructura.
- Siguiente: recogida de varias unidades/destinos y cierre de compra.
