# 09 — Casos de prueba

Escenarios documentales de aceptación futura. No ejecutados contra una aplicación.

| ID | Entrada | Resultado esperado |
|---|---|---|
| CP-01 | Buscar kéfir / kefir | Candidatos equivalentes, conservando variante |
| CP-02 | 4 envases a 1,10 EUR | 4,40 EUR |
| CP-03 | 0,900 kg a 2,90 EUR/kg | 2,61 EUR |
| CP-04 | 1,818 kg a 2,20 EUR/kg | 4,00 EUR tras redondeo |
| CP-05 | Paquete sin peso ni tarifa | No inventar EUR/kg |
| CP-06 | Producto sin precio | Total parcial, aviso visible |
| CP-07 | Misma referencia en dos grupos | Líneas y subtotales independientes |
| CP-08 | Marcar recogido | Total sin cambios |
| CP-09 | Reingestar mismo ticket y línea | No duplicar observación |
| CP-10 | Ingestar ticket antiguo | No sobrescribir último precio válido |
| CP-11 | Nombre ambiguo o formato no confirmado | Mostrar candidatos o solicitar revisión |
| CP-12 | Cerrar y abrir app | Recuperar la lista compartida persistente |
| CP-13 | Borrar lista | Solicitar confirmación si se aprueba función |
| CP-14 | Cantidad cero, negativa o inválida | Rechazo o eliminación explícita |
| CP-15 | Suma de ticket no conciliada | Ingesta pendiente; no actualizar catálogo |

| CP-16 | A abre y B abre desde móviles configurados | Misma lista sin registro, usuario ni contraseña |
| CP-17 | A añade un producto mientras B tiene la app abierta | B ve el cambio automáticamente; ambos totales coinciden |
| CP-18 | A y B añaden referencias distintas simultáneamente | Se conservan ambas incorporaciones |
| CP-19 | Reintento de una operación ya confirmada | No duplicar la incorporación |
| CP-20 | B vuelve a abrir después de cambios de A | Recupera estado central sin sincronización manual |
| CP-21 | Petición sin acceso autorizado al endpoint de lista | Rechazo; no se lee ni modifica la lista (propuesta de seguridad) |

Los precios usados en ejemplos no garantizan la tarifa vigente. Revisión privada de la primera fuente: 49 líneas de producto, 45 descripciones distintas, varias unidades y productos a peso. No se incluye el original.
