(() => {
  // Run after 01-indices.mongodb.js with a schema administration account.
  const name = process.env.COMPRA_PADRES_SCHEMA_DB ?? "compra_padres";
  if (!/^compra_padres(?:_g2_[0-9a-f]{20})?$/.test(name)) {
    throw new Error("Invalid COMPRA-PADRES database name");
  }
  const database = db.getSiblingDB(name);
  const fields = {
    "productos": [
      "producto_id",
      "nombre_ticket",
      "nombre_visible",
      "formato",
      "categoria",
      "tipo_venta",
      "base_precio",
      "precio_actual",
      "fecha_precio",
      "observacion_precio_id",
      "peso_medio_pieza_kg",
      "fuente_peso_medio",
      "fecha_peso_medio",
      "muestra_peso_piezas",
      "muestra_paquetes",
      "estado",
      "version",
      "actualizado_en"
    ],
    "equivalencias": [
      "equivalencia_id",
      "producto_id",
      "alias_original",
      "alias_normalizado",
      "estado",
      "fuente_ticket_id",
      "fuente_linea_id",
      "observacion",
      "actualizado_en",
      "version"
    ],
    "historico_precios": [
      "observacion_id",
      "producto_id",
      "ticket_id",
      "linea_id",
      "fecha",
      "descripcion_literal",
      "cantidad_ticket",
      "peso_kg",
      "precio_unitario_observado",
      "base_precio",
      "importe_linea",
      "es_promocion",
      "estado"
    ],
    "lista_activa": [
      "linea_id",
      "compra_id",
      "producto_id",
      "provisional_id",
      "nombre_libre",
      "destino",
      "modalidad",
      "cantidad_prevista",
      "cantidad_pendiente",
      "cantidad_recogida",
      "cantidad_descartada",
      "base_precio",
      "precio_referencia",
      "precio_provisional",
      "importe_provisional",
      "peso_medio_pieza_kg",
      "peso_estimado_kg",
      "subtotal_pendiente",
      "subtotal_recogido",
      "estimacion_parcial",
      "version",
      "actualizado_en"
    ],
    "compras": [
      "compra_id",
      "estado",
      "fecha_apertura",
      "fecha_cierre",
      "version",
      "estimado_cierre_casa",
      "estimado_cierre_abuela",
      "estimado_cierre_total",
      "estimacion_parcial",
      "total_ticket",
      "real_casa",
      "real_abuela",
      "importe_no_asignado",
      "estado_ticket",
      "estado_conciliacion",
      "ticket_id",
      "decision_pendientes",
      "compra_siguiente_id"
    ],
    "detalle_compras": [
      "detalle_id",
      "compra_id",
      "producto_id",
      "producto_conciliado_id",
      "provisional_id",
      "nombre_visible",
      "destino",
      "modalidad",
      "cantidad_recogida",
      "peso_medio_pieza_kg",
      "peso_estimado_kg",
      "base_precio",
      "precio_referencia",
      "precio_provisional",
      "importe_provisional",
      "importe_estimado_cierre",
      "estimacion_parcial",
      "importe_real_asignado",
      "estado_conciliacion"
    ],
    "tickets": [
      "ticket_id",
      "archivo_privado_id",
      "huella_sha256",
      "clave_factura",
      "fecha_compra",
      "total_ticket",
      "total_calculado",
      "diferencia",
      "estado_subida",
      "estado_lectura",
      "estado_vinculacion",
      "estado_conciliacion",
      "compra_id",
      "origen",
      "fecha_recepcion",
      "observacion",
      "version"
    ],
    "detalle_tickets": [
      "linea_id",
      "ticket_id",
      "orden",
      "tipo_linea",
      "descripcion_literal",
      "cantidad_ticket",
      "peso_kg",
      "precio_unitario_observado",
      "base_precio",
      "importe_linea",
      "producto_id",
      "estado_identificacion",
      "piezas_reales_confirmadas",
      "fecha_observacion_piezas",
      "estado_muestra_piezas",
      "es_promocion",
      "observacion"
    ],
    "avisos": [
      "aviso_id",
      "tipo",
      "estado",
      "producto_id",
      "provisional_id",
      "ticket_id",
      "linea_id",
      "observacion_id",
      "nombre_ticket",
      "nombre_familiar_candidato",
      "base_precio",
      "precio_anterior",
      "precio_nuevo",
      "fecha_observacion",
      "fecha_resolucion",
      "version",
      "observacion"
    ],
    "configuracion": [
      "clave",
      "valor",
      "tipo",
      "unidad",
      "descripcion"
    ]
  };

  const integers = new Set("version orden muestra_peso_piezas muestra_paquetes piezas_reales_confirmadas".split(" "));
  const booleans = new Set(["es_promocion", "estimacion_parcial"]);
  const enums = {
    base_precio: ["EUR_UD", "EUR_KG", "EUR_PAQUETE_ESTIMADO", "DESCONOCIDA"],
    tipo_venta: ["UNIDAD", "KG", "PAQUETE_VARIABLE", "PENDIENTE"],
    destino: ["CASA", "ABUELA"],
    modalidad: ["UD", "KG", "PIEZAS_ESTIMADAS"],
    tipo_linea: ["PRODUCTO", "SERVICIO", "OTRO_REVISAR"],
    origen: ["REFERENCIA", "APP"],
    estado_muestra_piezas: ["INSUFICIENTE","REVISAR","VALIDADA"],
  };
  const collectionEnums = {
    compras: { estado: ["ABIERTA", "CERRADA"] },
    equivalencias: { estado: ["PROPUESTA", "VALIDADA", "RECHAZADA"] },
    avisos: {
      tipo: ["CAMBIO_PRECIO", "ALTA_PRODUCTO", "VINCULAR_ALIAS"],
      estado: ["PENDIENTE", "ACEPTADO", "REVISAR", "SUSTITUIDO"],
    },
  };
  const extraRequired = {
    compras: ["estado", "version"],
    lista_activa: ["compra_id", "destino", "modalidad", "version",
      "cantidad_prevista", "cantidad_pendiente", "cantidad_recogida", "cantidad_descartada"],
    equivalencias: ["producto_id", "alias_normalizado"],
    historico_precios: ["ticket_id", "linea_id"],
    detalle_tickets: ["ticket_id", "orden"],
    configuracion: ["valor", "tipo", "descripcion"],
  };

  function property(collection, field, required) {
    const allowed = collectionEnums[collection]?.[field] ?? enums[field];
    if (allowed) return { enum: required ? allowed : [...allowed, null] };
    if (collection === "configuracion" && field === "valor") {
      return { bsonType: ["string", "bool", "int", "long", "decimal"] };
    }

    let bsonType = ["string"];
    const constraints = {};
    if (integers.has(field)) {
      bsonType = ["int", "long"];
      constraints.minimum = field === "piezas_reales_confirmadas" ? 1 : 0;
      if(field === "piezas_reales_confirmadas")constraints.maximum = 1000;
    } else if (booleans.has(field)) {
      bsonType = ["bool"];
    } else if (/^fecha(?:_|$)|^actualizado_en$/.test(field)) {
      bsonType = ["date"];
    } else if (/^(precio_|cantidad_|importe_|subtotal_|estimado_cierre_|real_|total_)|_kg$|^diferencia$/.test(field)) {
      bsonType = ["decimal"];
      if (collection === "lista_activa" && field.startsWith("cantidad_")) constraints.minimum = NumberDecimal("0");
    } else if (field.endsWith("_id") || field === "clave") {
      constraints.minLength = 1;
    }
    if (field === "huella_sha256") constraints.pattern = "^[0-9a-f]{64}$";
    return { bsonType: required ? bsonType : [...bsonType, "null"], ...constraints };
  }

  for (const [collection, columns] of Object.entries(fields)) {
    const required = [columns[0], ...(extraRequired[collection] ?? [])];
    const schema = {
      bsonType: "object",
      required,
      properties: Object.fromEntries(columns.map(field => [
        field, property(collection, field, required.includes(field)),
      ])),
    };
    const validator = { $jsonSchema: schema };
    if (collection === "lista_activa") {
      const reference = (present, absent) => ({
        [present]: { $type: "string" },
        [absent]: null,
      });
      validator.$or = [reference("producto_id", "provisional_id"), reference("provisional_id", "producto_id")];
      const quantities = columns.filter(field => field.startsWith("cantidad_"));
      const scale = { $cond: [{ $eq: ["$modalidad", "KG"] }, 3, 0] };
      validator.$expr = { $and: quantities.map(field => {
        const value = { $convert: { input: "$" + field, to: "decimal", onError: null, onNull: null } };
        return { $eq: [value, { $round: [value, scale] }] };
      }) };
    }
    const result = database.runCommand({
      collMod: collection, validator, validationLevel: "strict", validationAction: "error",
    });
    if (Number(result.ok) !== 1) {
      throw new Error("collMod failed for " + collection + ": " + EJSON.stringify(result));
    }
    print("Validator OK: " + collection);
  }

  const defaults = {
    schema_version: "0.2",
    zona_horaria: "Europe/Madrid",
    refresco_segundos: NumberInt(10),
    paso_granel_kg: NumberDecimal("0.1"),
    media_paquetes_max: NumberInt(10),
    peso_observaciones_max: NumberInt(10),
    peso_observaciones_min: NumberInt(3),
    peso_piezas_min: NumberInt(5),
    habituales_max: NumberInt(20),
    habituales_dias: NumberInt(90),
    recordatorio_ticket_horas: NumberInt(24),
    recordatorio_max_diario: NumberInt(1),
    carga_max_mb: NumberInt(4),
    ingesta_habilitada: false,
  };
  const units = {
    refresco_segundos: "s", paso_granel_kg: "kg", habituales_dias: "dias",
    recordatorio_ticket_horas: "h", carga_max_mb: "MB",
  };
  for (const [clave, valor] of Object.entries(defaults)) {
    const tipo = clave === "paso_granel_kg" ? "decimal"
      : typeof valor === "boolean" ? "booleano"
      : typeof valor === "string" ? "texto" : "entero";
    database.configuracion.updateOne(
      { clave },
      { $setOnInsert: { valor, tipo, unidad: units[clave] ?? null, descripcion: clave.replaceAll("_", " ") } },
      { upsert: true },
    );
  }
})();
