(() => {
  // Run with mongosh using a schema administration account.
  const name = process.env.COMPRA_PADRES_SCHEMA_DB ?? "compra_padres";
  if (!/^compra_padres(?:_g2_[0-9a-f]{24})?$/.test(name)) {
    throw new Error("Invalid COMPRA-PADRES database name");
  }
  const database = db.getSiblingDB(name);

  const businessIds = {
    productos: "producto_id",
    equivalencias: "equivalencia_id",
    historico_precios: "observacion_id",
    lista_activa: "linea_id",
    compras: "compra_id",
    detalle_compras: "detalle_id",
    tickets: "ticket_id",
    detalle_tickets: "linea_id",
    avisos: "aviso_id",
    configuracion: "clave",
  };

  function uniqueIndex(collection, keys, name, partialFilterExpression) {
    const options = { name, unique: true };
    if (partialFilterExpression) options.partialFilterExpression = partialFilterExpression;
    database.getCollection(collection).createIndex(keys, options);
  }

  for (const [collection, field] of Object.entries(businessIds)) {
    uniqueIndex(collection, { [field]: 1 }, "uq_" + field);
  }

  uniqueIndex("compras", { estado: 1 }, "uq_compra_abierta", { estado: "ABIERTA" });
  uniqueIndex("equivalencias", { producto_id: 1, alias_normalizado: 1 }, "uq_producto_alias");
  uniqueIndex("historico_precios", { ticket_id: 1, linea_id: 1 }, "uq_ticket_linea");
  uniqueIndex("detalle_tickets", { ticket_id: 1, orden: 1 }, "uq_ticket_orden");

  for (const reference of ["producto_id", "provisional_id"]) {
    uniqueIndex(
      "lista_activa",
      { compra_id: 1, [reference]: 1, destino: 1, modalidad: 1 },
      "uq_lista_" + reference,
      { [reference]: { $type: "string", $gt: "" } },
    );
  }

  for (const field of ["huella_sha256", "clave_factura", "compra_id"]) {
    uniqueIndex("tickets", { [field]: 1 }, "uq_" + field, {
      [field]: { $type: "string", $gt: "" },
    });
  }
})();
