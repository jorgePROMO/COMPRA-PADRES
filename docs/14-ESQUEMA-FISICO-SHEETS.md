# 14 — Esquema físico inicial de Google Sheets (v0.27)

2026-12-02. Fase 2 en curso, G1 superada, G2 pendiente. Esquema 0.1 creado y comprobado mediante lectura nativa. No contiene datos reales todavía.

## Ubicación y privacidad
En la carpeta privada COMPRA PADRES de Drive: BASE DE DATOS - MERCADONA (Google Sheets nativo), TICKETS REFERENCIA (originales existentes, no alterados) y TICKETS RECIBIDOS (carpeta nueva, privada). Permisos de carpeta principal, base y carpeta nueva comprobados: no compartidos, propietario único. No publicar enlaces/IDs privados en este repositorio. Localizar por nombre dentro de carpeta previamente autorizada. No se modificaron permisos ni originales.

## Columnas físicas verificadas
152 columnas de negocio en diez pestañas, 1000 filas iniciales por pestaña, cabecera congelada. Locale es_ES, zona Europe/Madrid. Orden exacto de cabeceras:

### PRODUCTOS (18 columnas, sheetId 0)

```text
producto_id | nombre_ticket | nombre_visible | formato | categoria | tipo_venta | base_precio | precio_actual | fecha_precio | observacion_precio_id | peso_medio_pieza_kg | fuente_peso_medio | fecha_peso_medio | muestra_peso_piezas | muestra_paquetes | estado | version | actualizado_en
```

### EQUIVALENCIAS (10 columnas, sheetId 1)

```text
equivalencia_id | producto_id | alias_original | alias_normalizado | estado | fuente_ticket_id | fuente_linea_id | observacion | actualizado_en | version
```

### HISTORICO_PRECIOS (13 columnas, sheetId 2)

```text
observacion_id | producto_id | ticket_id | linea_id | fecha | descripcion_literal | cantidad_ticket | peso_kg | precio_unitario_observado | base_precio | importe_linea | es_promocion | estado
```

### LISTA_ACTIVA (22 columnas, sheetId 3)

```text
linea_id | compra_id | producto_id | provisional_id | nombre_libre | destino | modalidad | cantidad_prevista | cantidad_pendiente | cantidad_recogida | cantidad_descartada | base_precio | precio_referencia | precio_provisional | importe_provisional | peso_medio_pieza_kg | peso_estimado_kg | subtotal_pendiente | subtotal_recogido | estimacion_parcial | version | actualizado_en
```

### COMPRAS (18 columnas, sheetId 4)

```text
compra_id | estado | fecha_apertura | fecha_cierre | version | estimado_cierre_casa | estimado_cierre_abuela | estimado_cierre_total | estimacion_parcial | total_ticket | real_casa | real_abuela | importe_no_asignado | estado_ticket | estado_conciliacion | ticket_id | decision_pendientes | compra_siguiente_id
```

### DETALLE_COMPRAS (18 columnas, sheetId 5)

```text
detalle_id | compra_id | producto_id | provisional_id | nombre_visible | destino | modalidad | cantidad_recogida | peso_medio_pieza_kg | peso_estimado_kg | base_precio | precio_referencia | precio_provisional | importe_provisional | importe_estimado_cierre | estimacion_parcial | importe_real_asignado | estado_conciliacion
```

### TICKETS (17 columnas, sheetId 6)

```text
ticket_id | archivo_drive_id | huella_sha256 | clave_factura | fecha_compra | total_ticket | total_calculado | diferencia | estado_subida | estado_lectura | estado_vinculacion | estado_conciliacion | compra_id | origen | fecha_recepcion | observacion | version
```

### DETALLE_TICKETS (14 columnas, sheetId 7)

```text
linea_id | ticket_id | orden | tipo_linea | descripcion_literal | cantidad_ticket | peso_kg | precio_unitario_observado | base_precio | importe_linea | producto_id | estado_identificacion | es_promocion | observacion
```

### AVISOS (17 columnas, sheetId 8)

```text
aviso_id | tipo | estado | producto_id | provisional_id | ticket_id | linea_id | observacion_id | nombre_ticket | nombre_familiar_candidato | base_precio | precio_anterior | precio_nuevo | fecha_observacion | fecha_resolucion | version | observacion
```

### CONFIGURACION (5 columnas, sheetId 9)

```text
clave | valor | tipo | unidad | descripcion
```

## Convenciones de integridad (contrato técnico, pendiente de implementar)
- IDs estables de texto, no número de fila; unicidad de primer campo por entidad. Fechas ISO 8601 con offset cuando sean instantes, mantener formato texto para no perder zona. Campos desconocidos vacíos, no cero; no escribir fórmulas provenientes de nombres libres/tickets. Dinero numérico con dos decimales visibles, kg con tres; cálculos en servidor mediante decimal exacto o enteros escalados, no confiar en redondeo de Sheets. No guardar datos bancarios, secretos, tokens de sesión, suscripciones push o claves VAPID en hojas.
- PRODUCTOS: tipo_venta UNIDAD/KG/PAQUETE_VARIABLE/PENDIENTE y base EUR_UD/EUR_KG/EUR_PAQUETE_ESTIMADO/DESCONOCIDA; fecha/observación de tarifa aceptada, referencia de peso y muestra separadas. precio_actual nullable; no aceptar precio de base dudosa. EQUIVALENCIAS: alias puede ofrecer más de una referencia; estado PROPUESTA/VALIDADA/RECHAZADA; validar unicidad lógica de producto+alias normalizado.
- HISTORICO_PRECIOS: observacion_id y par ticket_id+linea_id único para observación atribuida; importe impreso no cambia al aceptar aviso. DETALLE_TICKETS: clave ticket_id+orden, tipo_linea PRODUCTO/SERVICIO/OTRO_REVISAR; cantidad_ticket nullable si no figura, peso explícito; estado de identificación y promoción sin inferencia.
- LISTA_ACTIVA: única compra ABIERTA en COMPRAS una vez inicializada; clave lógica compra + referencia (producto_id o provisional_id, exclusivamente uno) + destino CASA/ABUELA + modalidad UD/KG/PIEZAS_ESTIMADAS; cantidades no negativas por estado, piezas enteras, kg con hasta 3 decimales. Versionado para conflictos; estimación parcial si falta base. Los campos precio_provisional e importe_provisional distinguen referencia provisional por unidad/base o total explícito de paquetes; para múltiples paquetes con importes distintos, la representación detallada se debe resolver antes de operar, sin duplicar cantidades. Los subtotales son valores derivados controlados por servidor, no fórmulas editables en Sheets. No confirmar recogido como pagado.
- COMPRAS: ABIERTA/CERRADA, fecha y versión; congelar estimaciones de cierre y mantener totales reales separados. DETALLE_COMPRAS: snapshot de cantidades recogidas, destino y valoración de cierre; importe_real_asignado nullable. Sin evidencia, importe_no_asignado no se distribuye. decisión de pendientes y siguiente compra conservan trazabilidad; mecanismo consistente de cierre pendiente de G2.
- TICKETS: clave factura privada y huella SHA-256 de archivo, identidad única previa a ingesta, referencia Drive; separar recepción/lectura/vínculo/conciliación; origen REFERENCIA o APP; compra_id nullable hasta vínculo explícito. No reconstruir listas antiguas ni inventar destinatarios. DETALLE_TICKETS evidencia primaria; HISTORICO_PRECIOS proyección de observaciones comparables con enlace a línea.
- AVISOS: tipo CAMBIO_PRECIO/ALTA_PRODUCTO/VINCULAR_ALIAS, estados PENDIENTE/ACEPTADO/REVISAR/SUSTITUIDO, identidad/base comparable y observación vigente; no duplicar ni publicar antes de aceptación; campos no aplicables nulos.
- CONFIGURACION: clave única, valor con tipo, unidad y descripción. No secretos. Preferencias, registros idempotentes, tokens de acceso y suscripciones requieren diseño técnico privado adicional; no se ha creado almacenamiento para ellos. No afirmar G2 superada por cabeceras.

## Configuración inicial escrita y verificada
| clave | valor |
|---|---|
| schema_version | 0.1 (texto) |
| zona_horaria | Europe/Madrid |
| refresco_segundos | 10 |
| paso_granel_kg | 0,1 |
| media_paquetes_max | 10 |
| peso_observaciones_max | 10 |
| peso_observaciones_min | 3 |
| peso_piezas_min | 5 |
| habituales_max | 20 |
| habituales_dias | 90 |
| recordatorio_ticket_horas | 24 |
| recordatorio_max_diario | 1 |
| carga_max_mb | 4 |
| ingesta_habilitada | false |

## Evidencia ejecutada
- Dos intentos de importar un XLSX generado localmente devolvieron INVALID_ARGUMENT. Se verificó que no existía archivo duplicado; se creó directamente hoja nativa en carpeta autorizada y se aplicó mismo esquema mediante batchUpdate (279 peticiones devueltas).
- Metadatos de diez pestañas, nombres, número de columnas, congelación de cabecera, locale/zona horaria, formato de primeras celdas y lectura de cabeceras completos comprobados. Lectura de configuración 14 filas confirmada. Revisión de formato por metadatos; no inspección visual en navegador.
- Prueba reversible con datos ficticios en LISTA_ACTIVA y COMPRAS: escritura agrupada de dos filas, lectura de IDs y subtotal esperado 2,50 EUR; se limpiaron ambas filas y se verificó ausencia de valores. No hay compras o productos ficticios persistentes. Nueve tablas de negocio vacías; configuración presente. ingesta_habilitada=false.
- Creación/lectura/escritura probadas con el conector autorizado de Google del responsable; NO prueba de autenticación de la futura PWA, subida PDF por backend, serialización, idempotencia, cierre, recuperación o revocación. No hay lector ni servicio desplegado.

## Puerta G2 y siguiente paso
Preparar banco de pruebas aislado con datos ficticios y ruta única de escritura serializada mediante Apps Script LockService candidato, batchUpdate y registro idempotente. Validar todas las mutaciones por la misma ruta, autenticación y permisos, incremento simultáneo, conflicto de edición/cierre, reintento tras respuesta perdida, rechazo de versión obsoleta, error parcial y recuperación. Si no supera, detener ingesta y proponer alternativa transaccional con aprobación. Los conectores disponibles no ofrecen creación/ejecución de proyectos Apps Script directamente; hará falta configurar un proyecto de prueba autorizado o usar un entorno que permita ejecutar y verificar esa ruta. No confundir disponibilidad del conector de Google Sheets con credenciales de servidor. No solicitar secretos en chat/repo. Hasta G2, conservar siete PDF originales, no cargar filas reales, no habilitar ingesta ni iniciar fase 3.
