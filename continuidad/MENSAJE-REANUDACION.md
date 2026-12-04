# Mensaje de reanudación

Copia el texto siguiente en una conversación nueva de ChatGPT, con la conexión a GitHub disponible. No hace falta copiar la conversación anterior.

> Quiero continuar el proyecto COMPRA-PADRES desde donde lo dejamos. El repositorio es https://github.com/jorgePROMO/COMPRA-PADRES, rama main. Accede a GitHub y lee primero la carpeta continuidad/ (ESTADO-ACTUAL.md, REGISTRO-DE-SESIONES.md y MENSAJE-REANUDACION.md), después AGENTS.md, README.md y docs/12-REGISTRO-DE-DECISIONES.md. Lee los documentos específicos que sean necesarios. Comprueba el estado real del repositorio y continúa desde el siguiente paso registrado, respetando las decisiones aprobadas y la fase vigente. No repitas preguntas ya resueltas ni avances de fase sin mi autorización. Actualiza la documentación, el estado actual y el registro de sesiones en GitHub con cada avance sustantivo, verifica los cambios y dime qué se ha hecho, qué queda pendiente y qué decisiones necesitan mi aprobación. Si no puedes acceder a GitHub, indícamelo; no inventes el estado del proyecto.

Este mensaje apunta a rutas estables, por lo que sirve también en fases posteriores. El estado vigente está en ESTADO-ACTUAL.md, no en esta plantilla.

Actualización v0.26: fase 1 cerrada y fase 2 expresamente autorizada. Consultar ESTADO-ACTUAL vigente; crear base privada y validar G2 antes de ingesta. No interpretar mensajes anteriores de fase 1 como bloqueo de fase 2.

Actualización v0.27: base Sheets privada ya creada, no duplicar. Doc 14 para esquema exacto; ingesta deshabilitada. G2 pendiente de ruta serializada y pruebas reales; continuar fase 2.

Actualización v0.28: hoja de prueba aislada creada, localizar por título en carpeta privada. Script pruebas/CONCURRENCIA.gs y guía doc 15 preparados; falta ejecución y evaluación. G2 pendiente.

Actualización v0.29: primer piloto superado (captura 2026-12-03). Segundo piloto de integridad preparado en el mismo script actualizado; activar Google Sheets API y ejecutar menú correspondiente. G2 sigue pendiente.

Actualización v0.30: segundo piloto funcional 11/11 correcto, persistencia verificada; sin solapamiento. Repetir mismo ensayo para comprobar concurrencia agrupada; G2 pendiente.

Actualización v0.31: integridad 11/11 y solapamiento true en nueva ejecución; persistencia verificada. No repetir pilotos. Siguiente paso: acceso remoto privado, revisar configuración de proyecto Cloud en Apps Script de hoja de pruebas. G2 pendiente; ingesta deshabilitada.

Actualización v0.32: proyecto Cloud y consentimiento preparados, API y vinculación confirmadas por responsable; siguiente cliente OAuth escritorio y prueba local segura. Ver doc 15. G2 pendiente.

Actualización v0.33: cliente OAuth escritorio descargado por responsable; funciones de consulta remota preparadas, instalar y ejecutar preparación local antes del ejecutable API privado. G2 pendiente.

Actualización v0.34: preparación local correcta según registro aportado. Revisar scopes y crear ejecutable API Solo yo; prueba externa pendiente, G2 no superada.

Actualización v0.35: ejecutable API versión 1 creado; confirmar acceso Solo yo y scopes desde Descripción general, luego ensayo externo OAuth local. G2 pendiente.

Actualización v0.36: scopes observados en captura, cliente Python local preparado en pruebas/PRUEBA_CONEXION_COMPRA_PADRES.py. Confirmar Solo yo y ejecutar prueba OAuth real en Windows; no compartir secretos. G2 pendiente.

Actualización v0.37: lectura externa OAuth real superada en Windows, HTTP 401/200 y estado ficticio correcto. No repetir. Siguiente ensayo remoto de mutaciones y acceso persistente del backend. G2 pendiente.

Actualización v0.38: script ESCRITURA_REMOTA.gs preparado, simulación JS 14 comprobaciones; instalar al final del proyecto de pruebas y actualizar versión de implementación existente. Prueba real pendiente; no ingesta.

Cliente Python de escritura ya entregado y archivado en pruebas/PRUEBA_ESCRITURA_COMPRA_PADRES.py. Reutiliza el archivo de lectura en la misma carpeta, sin instalar dependencias. Sintaxis validada y 13/13 comprobaciones correctas con respuesta simulada local; no es prueba de red real ni de solapamiento real. Ejecutar en CMD: py "%USERPROFILE%\Downloads\PRUEBA_ESCRITURA_COMPRA_PADRES.py". Previamente actualizar despliegue existente de Apps Script. No repetir lectura previa, no compartir secretos, IDs ni URLs de autorización. Pendiente resultado real de CMD y lectura de pestañas TEST_API_*.

Actualización v0.39: escritura externa 13/13 con solapamiento real, registros persistidos verificados y ensayo parcial separado. No repetir pilotos; siguiente autorización duradera y permisos mínimos. Evaluar modo OAuth Personal en nuevo proyecto (propuesta), no cambiar proyecto actual ni crear otro sin aprobación. G2 pendiente.

Actualización v0.40: Personal descartado para app familiar; proyecto COMPRA-PADRES-PROD creado y tres API habilitadas según responsable. Configurar OAuth Externo, revisar marca y scopes antes de publicar o crear cliente definitivo. Conservar ensayos. G2 pendiente.

Actualización v0.41: OAuth Externo/Prueba creado; marca bloqueada por URLs/dominio. Web estática informativa preparada en web-publica/, sin datos ni funciones reales. Desplegar solo esa carpeta tras verificar plan Vercel; no comprar dominio ni publicar OAuth todavía. G2 pendiente.
