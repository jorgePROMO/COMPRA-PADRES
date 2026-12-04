# 14 — Contrato físico MongoDB Atlas (v0.42)

Fase 2. Esquema básico implementado y probado en Atlas ficticio; contrato completo pendiente. Base `compra_padres`, diez colecciones de negocio con nombres en minúsculas derivados de las entidades aprobadas. Campos de negocio conservados y adaptados a BSON; no son cabeceras; existen en la base ficticia. `_id` técnico e IDs de negocio estables. Ingesta deshabilitada.

### PRODUCTOS (18 columnas)

```text
producto_id | nombre_ticket | nombre_visible | formato | categoria | tipo_venta | base_precio | precio_actual | fecha_precio | observacion_precio_id | peso_medio_pieza_kg | fuente_peso_medio | fecha_peso_medio | muestra_peso_piezas | muestra_paquetes | estado | version | actualizado_en
```

### EQUIVALENCIAS (10 columnas)

```text
equivalencia_id | producto_id | alias_original | alias_normalizado | estado | fuente_ticket_id | fuente_linea_id | observacion | actualizado_en | version
```

### HISTORICO_PRECIOS (13 columnas)

```text
observacion_id | producto_id | ticket_id | linea_id | fecha | descripcion_literal | cantidad_ticket | peso_kg | precio_unitario_observado | base_precio | importe_linea | es_promocion | estado
```

### LISTA_ACTIVA (22 columnas)

```text
linea_id | compra_id | producto_id | provisional_id | nombre_libre | destino | modalidad | cantidad_prevista | cantidad_pendiente | cantidad_recogida | cantidad_descartada | base_precio | precio_referencia | precio_provisional | importe_provisional | peso_medio_pieza_kg | peso_estimado_kg | subtotal_pendiente | subtotal_recogido | estimacion_parcial | version | actualizado_en
```

### COMPRAS (18 columnas)

```text
compra_id | estado | fecha_apertura | fecha_cierre | version | estimado_cierre_casa | estimado_cierre_abuela | estimado_cierre_total | estimacion_parcial | total_ticket | real_casa | real_abuela | importe_no_asignado | estado_ticket | estado_conciliacion | ticket_id | decision_pendientes | compra_siguiente_id
```

### DETALLE_COMPRAS (18 columnas)

```text
detalle_id | compra_id | producto_id | provisional_id | nombre_visible | destino | modalidad | cantidad_recogida | peso_medio_pieza_kg | peso_estimado_kg | base_precio | precio_referencia | precio_provisional | importe_provisional | importe_estimado_cierre | estimacion_parcial | importe_real_asignado | estado_conciliacion
```

### TICKETS (17 columnas)

```text
ticket_id | archivo_privado_id | huella_sha256 | clave_factura | fecha_compra | total_ticket | total_calculado | diferencia | estado_subida | estado_lectura | estado_vinculacion | estado_conciliacion | compra_id | origen | fecha_recepcion | observacion | version
```

### DETALLE_TICKETS (14 columnas)

```text
linea_id | ticket_id | orden | tipo_linea | descripcion_literal | cantidad_ticket | peso_kg | precio_unitario_observado | base_precio | importe_linea | producto_id | estado_identificacion | es_promocion | observacion
```

### AVISOS (17 columnas)

```text
aviso_id | tipo | estado | producto_id | provisional_id | ticket_id | linea_id | observacion_id | nombre_ticket | nombre_familiar_candidato | base_precio | precio_anterior | precio_nuevo | fecha_observacion | fecha_resolucion | version | observacion
```

### CONFIGURACION (5 columnas)

```text
clave | valor | tipo | unidad | descripcion
```

## Convenciones de integridad (contrato técnico, pendiente de implementar)
- IDs estables de texto; unicidad del identificador estable por entidad. Fechas BSON Date para instantes UTC; conservar zona Europe/Madrid para interpretación y día local. Campos desconocidos nulos, no cero; validar texto no confiable como datos. Dinero y tarifas BSON Decimal128 o enteros escalados según contrato único; se propone Decimal128 con cálculo decimal exacto en servidor. Kg hasta tres decimales; no usar Number para operaciones monetarias. No guardar datos bancarios, secretos, tokens de sesión, suscripciones push o claves VAPID en documentos de configuración.
- PRODUCTOS: tipo_venta UNIDAD/KG/PAQUETE_VARIABLE/PENDIENTE y base EUR_UD/EUR_KG/EUR_PAQUETE_ESTIMADO/DESCONOCIDA; fecha/observación de tarifa aceptada, referencia de peso y muestra separadas. precio_actual nullable; no aceptar precio de base dudosa. EQUIVALENCIAS: alias puede ofrecer más de una referencia; estado PROPUESTA/VALIDADA/RECHAZADA; validar unicidad lógica de producto+alias normalizado.
- HISTORICO_PRECIOS: observacion_id y par ticket_id+linea_id único para observación atribuida; importe impreso no cambia al aceptar aviso. DETALLE_TICKETS: clave ticket_id+orden, tipo_linea PRODUCTO/SERVICIO/OTRO_REVISAR; cantidad_ticket nullable si no figura, peso explícito; estado de identificación y promoción sin inferencia.
- LISTA_ACTIVA: única compra ABIERTA en COMPRAS una vez inicializada; clave lógica compra + referencia (producto_id o provisional_id, exclusivamente uno) + destino CASA/ABUELA + modalidad UD/KG/PIEZAS_ESTIMADAS; cantidades no negativas por estado, piezas enteras, kg con hasta 3 decimales. Versionado para conflictos; estimación parcial si falta base. Los campos precio_provisional e importe_provisional distinguen referencia provisional por unidad/base o total explícito de paquetes; para múltiples paquetes con importes distintos, la representación detallada se debe resolver antes de operar, sin duplicar cantidades. Los subtotales son valores derivados controlados por servidor, no valores de confianza enviados por cliente. No confirmar recogido como pagado.
- COMPRAS: ABIERTA/CERRADA, fecha y versión; congelar estimaciones de cierre y mantener totales reales separados. DETALLE_COMPRAS: snapshot de cantidades recogidas, destino y valoración de cierre; importe_real_asignado nullable. Sin evidencia, importe_no_asignado no se distribuye. decisión de pendientes y siguiente compra conservan trazabilidad; mecanismo consistente de cierre pendiente de G2.
- TICKETS: clave factura privada y huella SHA-256 de archivo, identidad única previa a ingesta, referencia de archivo privado; separar recepción/lectura/vínculo/conciliación; origen REFERENCIA o APP; compra_id nullable hasta vínculo explícito. No reconstruir listas antiguas ni inventar destinatarios. DETALLE_TICKETS evidencia primaria; HISTORICO_PRECIOS proyección de observaciones comparables con enlace a línea.
- AVISOS: tipo CAMBIO_PRECIO/ALTA_PRODUCTO/VINCULAR_ALIAS, estados PENDIENTE/ACEPTADO/REVISAR/SUSTITUIDO, identidad/base comparable y observación vigente; no duplicar ni publicar antes de aceptación; campos no aplicables nulos.
- CONFIGURACION: clave única, valor con tipo, unidad y descripción. No secretos. Preferencias, registros idempotentes, tokens de acceso y suscripciones requieren diseño técnico privado adicional; no se ha creado almacenamiento para ellos. No afirmar G2 superada por cabeceras.

## Configuración inicial (validada en base ficticia)
| clave | valor |
|---|---|
| schema_version | 0.2 (texto) |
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


## Índices y validación propuestos
- Índice único en cada ID de negocio y clave de configuración; índice parcial único para una sola compra ABIERTA. Índice único de línea por compra, referencia canónica (producto o provisional), destino y modalidad: materializar clave sin colisiones y validar exclusión producto/provisional.
- Índices únicos: equivalencias (producto_id, alias_normalizado); histórico (ticket_id, linea_id); detalle ticket (ticket_id, orden); tickets huella_sha256 y clave_factura mediante índices parciales para campos presentes y válidos; vínculo compra_id único parcial si vinculado. Índices para fecha de compra, estado de aviso y catálogo normalizado. Revisar cardinalidad y consultas.
- Validadores JSON Schema/BSON para campos requeridos, tipos, enums, no negatividad, cantidades enteras para unidades/piezas y precisión de kg. Relaciones y reglas entre colecciones mediante transacción y lógica servidor, no hay claves foráneas automáticas. Distinguir nulidad de cero.
- Colecciones técnicas propuestas: operaciones_idempotentes (ID único, huella de solicitud, resultado y compra/version; retención a validar, no expirar antes de ventana de reintento); dispositivos (hash de token, permisos/revocación, preferencias push y suscripción protegida); entregas_push (evento+dispositivo único, estado/reintentos). No son nuevas secciones funcionales ni perfiles. Token de alta de un uso/expiración corta y sesión revocable.
- Transacciones multi-documento con confirmación de escritura adecuada, reintentos transitorios y recuperación de confirmación incierta mediante clave idempotente persistida en la misma transacción. No ejecutar efectos externos (carga Blob o push) dentro de callback reintentable; coordinar estado/reconciliación y entregas después de confirmar. Una escritura tardía jamás modifica otra compra.
- Guardar referencia privada y huella del archivo, no PDF/foto dentro de MongoDB. Separar recepción, validación, enlace y eliminación; reconciliar fallos entre almacenamiento y base.

## Creación y G2
Clúster Free y conexión técnica verificados; diez colecciones de negocio, índices y validadores instalados en base ficticia, no en producción. Verificar permisos de runtime y esquema técnico completo. Crear esquema idempotente y comprobar validadores/índices con usuario de inicialización separado del runtime limitado a esta base. Usar base aislada de pruebas o namespace exclusivo, sin datos reales; probar recuperación, concurrencia y permisos antes de importar. Doc 15. No realizar upgrade ni activar backups de pago.

## Contrato técnico candidato para ensayo aislado 10/11
Operaciones: ID global único, dispositivo propietario, huella SHA-256 de petición, compra, versión, respuesta y confirmación; backend debe verificar propietario y contenido y registrar en misma transacción. Dispositivos: estado PENDIENTE/ACTIVO/REVOCADO, alta con hash y expiración, canje elimina alta y establece hash de sesión, revocación elimina sesión y suscripción, preferencias por cuatro tipos y general, suscripción cifrada binaria opcional. Entregas: evento+dispositivo único, tipo aprobado, estado, intentos, próximo intento, lease y fecha de envío opcionales. No TTL ni duración de sesión definitiva, algoritmo criptográfico, estrategia lease, ni defaults de preferencias decididos aquí. No guardar tokens crudos; aplicación debe generar entropía segura, comprobar expiración con hora servidor y revocación en cada ruta, cifrar suscripciones y gestionar carreras. Los validadores estructurales no sustituyen autorización ni transacciones. Scripts 10/11 limitados a namespace ficticio, no aplicar directamente a bases de ensayos antiguos con registros simplificados. Ensayo pendiente.

Resultado de ensayo 11 (2026-12-04): 19/19 controles satisfactorios; 13 colecciones instaladas, validadores, unicidad, canje/revocación controlados y reinicialización. Contrato candidato probado estructuralmente, no backend ni autorización definitiva. No aplicar a producción antes de G2.

## Extensión de conciliación y recuentos (v0.7.0)
Campos opcionales en detalle_compras: producto_conciliado_id, identidad confirmada posterior independiente del snapshot original. En detalle_tickets: piezas_reales_confirmadas (int 1–1000), fecha_observacion_piezas (Date del ticket), estado_muestra_piezas (INSUFICIENTE/REVISAR/VALIDADA). Código de validadores actualizado, aún no reaplicado en Atlas. Peso medio: 10 líneas recientes verificadas, mínimo 3 observaciones y 5 piezas, media ponderada exacta en gramos. Filtro conservador de atípicos: factor 2 frente a referencia existente o mediana de la muestra; no actualiza en caso de revisión. No inferir recuentos de la lista. Recuento corregible solo por mantenimiento/revisión, no sobrescribir silenciosamente. Confirmación de alias tras vincular ticket, promoción segura de líneas activas sin colisión, si colisión dejar pendiente. No autoasignar peso a varios destinos.
