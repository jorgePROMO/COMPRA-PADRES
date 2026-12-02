# Instrucciones permanentes para agentes

## Fase y autorización
Este repositorio es la fuente de verdad documental. La fase documental está abierta. No implementar código de aplicación, crear infraestructura, modificar Drive/Sheets ni desplegar sin autorización del responsable. Una propuesta no equivale a aprobación. Consultar README, continuidad/ESTADO-ACTUAL.md, continuidad/REGISTRO-DE-SESIONES.md y docs/12-REGISTRO-DE-DECISIONES.md antes de actuar. Si hay discrepancias, contrastar las decisiones más recientes y los archivos vigentes; no suponer que un chat anterior está disponible.

## Experiencia aprobada
Una única lista compartida y persistente entre ambos teléfonos, con cambios sincronizados automáticamente. No introducir registro, cuentas, usuario, contraseña ni pasos de inicio de sesión para la familia. La protección transparente del acceso y su configuración inicial se documentarán antes de implementar. No confundir ausencia de login con permiso público de escritura. Seleccionar CASA o ABUELA antes de incorporar productos; mantener una sola lista visible con ambos destinos y sus importes separados. El botón + de cualquier producto añade al destino seleccionado en ese momento y nunca al destino anterior por defecto; no mover unidades ya añadidas. Para granel admitir kg o piezas con peso medio documentado y estimación explícita. El producto confirmado como recogido sale de PENDIENTES y aparece en EN EL CARRO; no mostrar tachados en pendientes ni borrar sus datos. Ambas vistas pertenecen a la misma compra y se sincronizan. Permitir ajustar cantidades de cada destino en el momento de confirmar recogida; el presupuesto solo permanece constante si no cambian cantidades o precios. Distinguir lo previsto de lo recogido; no marcar cantidades no disponibles como recogidas ni reasignar entre destinos sin acción explícita. No suponer que la diferencia entre lo previsto y recogido sigue pendiente o queda descartada sin resolver esa intención. Esta regla sustituye el tachado anterior.

## Datos
- Transcribir literalmente las denominaciones de ticket en el catálogo privado y conservar la fuente y fecha allí.
- No inventar precios, cantidades, pesos, formatos, identificadores de comercio ni equivalencias.
- Una coincidencia de nombre abre una candidatura: confirmar variante y formato cuando puedan diferir.
- Separar precio por unidad, por kg e importe de un paquete de peso variable. No deducir peso si no se imprime.
- Conciliar importes de líneas con total antes de aprobar la ingesta. Evitar duplicar tickets y observaciones.
- Mantener históricos y no sustituir un precio reciente por uno antiguo.
- No publicar tickets originales, datos bancarios, enlaces privados, listas completas, información familiar ni secretos. Usar solo ejemplos aislados y anonimizados en este repositorio público.

## Método
Actualizar documentación y registro de decisiones juntos cuando proceda. En cada avance sustantivo, actualizar continuidad/ESTADO-ACTUAL.md y añadir entrada fechada a continuidad/REGISTRO-DE-SESIONES.md en el mismo commit que la documentación. Registrar fase, decisiones, trabajos ejecutados y verificados, pendientes, bloqueos y próximo paso concreto. Mantener el mensaje de reanudación vigente si cambian rutas. Nunca incluir secretos, vínculos privados ni tickets originales en continuidad. Verificar los cambios en main antes de comunicar que están guardados. Distinguir requisitos aprobados, propuestas, supuestos y bloqueos. No declarar tareas realizadas sin verificación. Preferir la solución más simple que cumpla los requisitos; evitar dependencias y funcionalidades no solicitadas.
