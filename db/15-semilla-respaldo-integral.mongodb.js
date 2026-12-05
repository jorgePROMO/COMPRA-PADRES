// Synthetic records for the six previously empty collections in the CI replica.
// Database recovery test only; the referenced PDF does not exist in Blob.
const hello=db.adminCommand({hello:1});
if(process.env.CP_LOCAL_G2!=="true"||hello.setName!=="rs0"||hello.me!=="127.0.0.1:27017")throw Error("Local fixture only");
const sample=db.getSiblingDB("compra_padres_g2_0123456789abcdef0123");
const names=["productos","equivalencias","historico_precios","tickets","detalle_tickets","avisos","entregas_push"];
if(names.some(name=>sample.getCollection(name).countDocuments({})!==0))throw Error("Expected empty sample collections");
const date=new Date("2026-01-02T10:00:00Z"),old=new Date("2026-01-01T10:00:00Z");
const h="ab".repeat(32);
sample.productos.insertOne({producto_id:"backup-p",nombre_ticket:"ARTICULO FICTICIO",nombre_visible:"Articulo ficticio",tipo_venta:"UNIDAD",base_precio:"EUR_UD",precio_actual:NumberDecimal("1.20"),fecha_precio:old,estado:"ACTIVO",version:NumberInt(1),actualizado_en:date});
sample.equivalencias.insertOne({equivalencia_id:"backup-e",producto_id:"backup-p",alias_original:"Articulo ficticio",alias_normalizado:"articulo ficticio",estado:"VALIDADA",version:NumberInt(1),actualizado_en:date});
sample.tickets.insertOne({ticket_id:"backup-t",archivo_privado_id:"g2/compra_padres_g2_0123456789abcdef0123/"+h+".pdf",huella_sha256:h,clave_factura:"cd".repeat(32),fecha_compra:date,total_ticket:NumberDecimal("1.50"),total_calculado:NumberDecimal("1.50"),diferencia:NumberDecimal("0.00"),estado_subida:"GUARDADO",estado_lectura:"VALIDADO",estado_vinculacion:"SIN_VINCULAR",estado_conciliacion:"PENDIENTE",origen:"APP",fecha_recepcion:date,version:NumberInt(1)});
sample.detalle_tickets.insertOne({linea_id:"backup-l",ticket_id:"backup-t",orden:NumberInt(1),tipo_linea:"PRODUCTO",descripcion_literal:"ARTICULO FICTICIO",cantidad_ticket:NumberDecimal("1"),precio_unitario_observado:NumberDecimal("1.50"),base_precio:"EUR_UD",importe_linea:NumberDecimal("1.50"),producto_id:"backup-p",estado_identificacion:"VALIDADA",es_promocion:false});
sample.historico_precios.insertOne({observacion_id:"backup-o",producto_id:"backup-p",ticket_id:"backup-t",linea_id:"backup-l",fecha:date,descripcion_literal:"ARTICULO FICTICIO",cantidad_ticket:NumberDecimal("1"),precio_unitario_observado:NumberDecimal("1.50"),base_precio:"EUR_UD",importe_linea:NumberDecimal("1.50"),estado:"VALIDADA"});
sample.avisos.insertOne({aviso_id:"backup-a",tipo:"CAMBIO_PRECIO",estado:"PENDIENTE",producto_id:"backup-p",ticket_id:"backup-t",linea_id:"backup-l",observacion_id:"backup-o",nombre_ticket:"ARTICULO FICTICIO",base_precio:"EUR_UD",precio_anterior:NumberDecimal("1.20"),precio_nuevo:NumberDecimal("1.50"),fecha_observacion:date,version:NumberInt(1)});
sample.entregas_push.insertOne({evento_id:"backup-event",dispositivo_id:"ci_b",tipo:"CAMBIO_PRECIO",estado:"CANCELADO",intentos:NumberInt(0),creado_en:date});
print("Synthetic records added to all previously empty collections; no external storage access.");
