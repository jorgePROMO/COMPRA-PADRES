# Estado actual del proyecto — v0.3

Última actualización: 2026-12-02. Rama de referencia: main.
**Fase 1: DOCUMENTACIÓN ABIERTA.** No iniciar código, infraestructura, Google Sheets, Vercel ni procesamiento operativo sin autorización expresa.

## Leer primero
1. [AGENTS.md](../AGENTS.md)
2. [Registro de decisiones](../docs/12-REGISTRO-DE-DECISIONES.md)
3. [Registro de sesiones](REGISTRO-DE-SESIONES.md)
4. [README e índice](../README.md)
Consultar los documentos específicos antes de modificarlos y verificar el estado real de main. No depender de conversaciones previas.

## Objetivo y requisitos aprobados
- Aplicación familiar móvil para buscar productos habituales de Mercadona por nombres cotidianos, cantidades y total estimado.
- Catálogo a partir de tickets reales y equivalencias; Google Sheets previsto como base inicial, Vercel como despliegue futuro, GitHub público como fuente documental.
- Una sola lista central persistente, compartida entre dos móviles, sin cuentas, usuario, contraseña ni registro; cambios sincronizados automáticamente.
- Selector CASA/ABUELA antes de añadir: cada producto recibe destino activo hasta que se cambie. Una lista visible con ambos destinos, subtotales separados y total general.
- Casilla de recogido: tachado de cada línea, sin quitarla ni descontar importes, sincronizado.
- Continuidad entre conversaciones: mantener esta carpeta al día con cada avance.

## Trabajo realizado
- Acceso a carpeta Drive comprobado cuando se facilitó; en ese momento vacía. No se ha vuelto a comprobar.
- Revisado un ejemplo de lista y un ticket; se identificaron candidatos de equivalencias y casos de venta por unidad, peso y paquete variable. No se ha hecho ingesta operativa. Original y datos privados fuera del repo público.
- Repositorio y documentación inicial creados (commit bc4db14).
- Lista compartida y ausencia de login documentadas (commit cdb7d6f).
- En v0.3: destinos, tachado y protocolo de continuidad documentados. Verificar commit vigente en main.

## Pendientes / propuestas no aprobadas
- Confirmar equivalencias, formatos y productos sin identificar.
- Decidir tratamiento de cantidades de fruta/verdura por peso o piezas y paquetes variables.
- Definir nueva compra, reversión de tachado, marcado parcial y edición; selector independiente por móvil y ubicación de subtotales son propuestas.
- Validar arquitectura: Google Sheets como catálogo, posible pestaña de lista compartida o almacenamiento transaccional alternativo, sincronización y concurrencia; protección transparente sin login cotidiano.
- Cerrar requisitos, diseño y privacidad antes de aprobar cambio de fase. No hay app operativa ni pruebas de software ejecutadas.

## Próximo paso concreto
Continuar fase documental definiendo cómo seleccionarán cantidades de productos a granel (kg o piezas con peso medio estimado), salvo nueva prioridad del responsable. Registrar cada respuesta y decisión. Después revisar comportamiento de cantidades y recogida parcial y cierre de compra.

## Bloqueos
Ninguno de acceso a GitHub detectado al inicio de esta sesión; las propuestas técnicas aún no están verificadas. No se han creado hojas, servicios ni despliegues. Si falta un ticket o acceso privado, pedir solo ese dato; no reconstruirlo ni exponer enlaces privados.

## Regla de actualización
Actualizar este archivo y añadir entrada en REGISTRO-DE-SESIONES.md junto con cualquier cambio sustantivo de requisitos, documentos, implementación o estado, en el mismo commit cuando sea posible. Registrar resultados verificados, límites y siguiente paso. No registrar información personal ni credenciales.
