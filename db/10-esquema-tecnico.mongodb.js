(() => {
  // Technical schema. Real initialization only via explicit guarded operator workflow.
  const name = process.env.COMPRA_PADRES_SCHEMA_DB;
  if (!/^compra_padres_g2_[0-9a-f]{20}$/.test(name ?? "") && !(name==="compra_padres"&&process.env.COMPRA_PADRES_INIT_REAL==="INITIALIZE_EMPTY_REAL_ONLY")) throw new Error("Explicit isolated database or guarded real initialization required");
  const database = db.getSiblingDB(name);
  const id = { bsonType: "string", minLength: 1, maxLength: 128 };
  const hash = { bsonType: "string", pattern: "^[0-9a-f]{64}$" };
  const date = { bsonType: "date" };
  const version = { bsonType: ["int", "long"], minimum: 1 };
  const preferences = {
    bsonType: "object", additionalProperties: false,
    required: ["general","cambios_precio","nuevos_productos","ticket_pendiente","compra_finalizada"],
    properties: Object.fromEntries(["general","cambios_precio","nuevos_productos","ticket_pendiente","compra_finalizada"].map(k => [k,{bsonType:"bool"}]))
  };
  const definitions = {
    operaciones_idempotentes: {
      required: ["operacion_id","dispositivo_id","huella_solicitud","compra_id","version_resultado","resultado","confirmado_en"],
      properties: { operacion_id:id, dispositivo_id:id, huella_solicitud:hash, compra_id:id, version_resultado:version,
        resultado:{bsonType:"object"}, confirmado_en:date }
    },
    dispositivos: {
      required: ["dispositivo_id","estado","creado_en","version","preferencias_push"],
      properties: { dispositivo_id:id, estado:{enum:["PENDIENTE","ACTIVO","REVOCADO"]}, creado_en:date, version,
        preferencias_push:preferences, alta_hash:hash, alta_expira_en:date, sesion_hash:hash,
        revocado_en:date, suscripcion_cifrada:{bsonType:"binData"} }
    },
    entregas_push: {
      required: ["evento_id","dispositivo_id","tipo","estado","intentos","creado_en"],
      properties: { evento_id:id, dispositivo_id:id, tipo:{enum:["CAMBIO_PRECIO","ALTA_PRODUCTO","TICKET_PENDIENTE","COMPRA_FINALIZADA"]},
        estado:{enum:["PENDIENTE","PROCESANDO","ENVIADO","REINTENTAR","CANCELADO","FALLIDO"]},
        intentos:{bsonType:["int","long"],minimum:0}, creado_en:date, proximo_intento_en:date,
        lease_hasta:date, lease_id:id, enviado_en:date }
    }
  };
  for (const [collection, def] of Object.entries(definitions)) {
    const validator = { $jsonSchema: { bsonType:"object", additionalProperties:false, required:def.required,
      properties:{_id:{bsonType:"objectId"}, ...def.properties} } };
    if (collection === "dispositivos") validator.$or = [
      {estado:"PENDIENTE",alta_hash:{$exists:true},alta_expira_en:{$exists:true},sesion_hash:{$exists:false},revocado_en:{$exists:false},suscripcion_cifrada:{$exists:false}},
      {estado:"ACTIVO",alta_hash:{$exists:false},alta_expira_en:{$exists:false},sesion_hash:{$exists:true},revocado_en:{$exists:false}},
      {estado:"REVOCADO",alta_hash:{$exists:false},alta_expira_en:{$exists:false},sesion_hash:{$exists:false},revocado_en:{$exists:true},suscripcion_cifrada:{$exists:false}}
    ];
    if (!database.getCollectionNames().includes(collection)) database.createCollection(collection,{validator,validationLevel:"strict",validationAction:"error"});
    else {
      const result=database.runCommand({collMod:collection,validator,validationLevel:"strict",validationAction:"error"});
      if(Number(result.ok)!==1) throw new Error("collMod failed: "+collection);
    }
    print("Technical validator OK: "+collection);
  }
  function unique(collection,keys,name,partialFilterExpression) {
    const options={unique:true,name};
    if(partialFilterExpression) options.partialFilterExpression=partialFilterExpression;
    database.getCollection(collection).createIndex(keys,options);
  }
  unique("operaciones_idempotentes",{operacion_id:1},"uq_operacion_id");
  unique("dispositivos",{dispositivo_id:1},"uq_dispositivo_id");
  unique("dispositivos",{alta_hash:1},"uq_alta_hash",{alta_hash:{$type:"string"}});
  unique("dispositivos",{sesion_hash:1},"uq_sesion_hash",{sesion_hash:{$type:"string"}});
  unique("entregas_push",{evento_id:1,dispositivo_id:1},"uq_evento_dispositivo");
  database.entregas_push.createIndex({estado:1,proximo_intento_en:1},{name:"ix_entregas_pendientes"});
  // No TTL: retention, token expiry and session checks must be implemented explicitly.
})();
