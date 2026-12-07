# 19 — Preparación de la incorporación de siete tickets originales (pendiente de ejecución)

## Puertas de aceptación
1. Cerrar G2 con evidencias, parche de dependencia validado y prueba autenticada de almacenamiento privado en preview. No leer ni subir originales durante G2.
2. Obtener autorización expresa para la incorporación real en Fase 2; no equivale a autorizar producción ni Fase 5. No enviar originales a GitHub, CI, logs, servicios de IA, ni entornos de prueba públicos.
3. Preparar base real nueva, separada del namespace ficticio y restaurado, con las 13 colecciones, índices/validadores, una lista vacía, rol runtime dedicado por base/colección y credencial administrativa separada. No copiar dispositivos, sesiones, compras, alertas, productos ni datos sintéticos. Mantener el dominio preview ficticio y ningún acceso real desde él. Originales en namespace privado propio; definir token de acceso limitado al almacén y confirmar coste dentro de presupuesto existente. No reutilizar guardias g2 ni simplemente cambiar ingesta_habilitada: el backend actual deniega DB fuera de g2 y admite uploads solo de prueba.
4. Revisar/adaptar una vía de importación privada local de operador (no endpoint abierto), con guardias explícitas de entorno real nuevo, sin push ni vinculación automática; original SHA-256, deduplicación de factura, transacciones, errores recuperables, cifrado/respaldo adaptados a namespace real y pausa de escrituras. Validar primero con fixture sintético en entorno aislado. No crear servicios adicionales ni borrar recursos existentes.

## Prevalidación privada
Tras G2 y autorización, comprobar exactamente siete PDF originales aportados, tamaño/tipo, hash único y factura distinta; extracción determinista local con lector PDF.js revisado; comprobar fecha, total impreso, suma por línea, cantidad, unidades, granel y servicios. Comprobar manualmente los originales; no confundir base desconocida con precio unitario fijo. Cualquier documento discrepante va a REVISAR, no se publica precio. Mantener un informe privado sin datos de pago ni identificadores personales. No almacenar nombres, importes, hashes, textos ni rutas de originales en este repositorio público.

## Orden y reglas del catálogo inicial
- Ordenar por fecha efectiva del ticket (no por nombre de archivo), del más antiguo al más reciente.
- Confirmar cada referencia y base de venta (unidad, EUR/kg, paquete variable o desconocida) y nombres familiares/alias con responsable. No unificar productos solo por similitud ni inferir peso medio sin evidencia.
- Conservar todas las observaciones válidas de precio, incluidas las repetidas. Revisar resolución de altas pendientes entre tickets o reconciliación retroactiva explícita: el flujo actual evita duplicar avisos por literal, pero no identifica automáticamente líneas históricas sin producto tras un alta; no cargar los siete de golpe suponiendo catálogo completo.
- No convertir servicios como PARKING en productos. No inferir destino CASA/ABUELA, ni inventar lista antigua o compra cerrada. Tickets iniciales sin vínculo salvo decisión explícita; gasto de ticket distinto de total conciliado por destino.
- Cambios de precio posteriores comparables se aceptan explícitamente por aviso; no sobrescribir histórico, ni retroceder precio vigente, ni confundir paquetes de importe variable con tarifa.
- Validar siete archivos íntegros, sumas individuales y total agregado, cero duplicados de factura, todas las líneas contabilizadas, incertidumbres separadas, catálogo validado y una compra abierta vacía. Backup conjunto cifrado inicial verificado antes de activar acceso familiar.

## Estado
Solo preparación documental. Los siete archivos no se han leído, subido ni importado en esta sesión; ningún recurso real creado. G2 aún sujeto a verificación final. No activar producción ni cron hasta autorización correspondiente.
