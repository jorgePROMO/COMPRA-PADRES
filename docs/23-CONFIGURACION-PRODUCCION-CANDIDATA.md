# Configuración candidata de producción — NO ACTIVADA

> Actualización: la política de recordatorio y la compatibilidad con el
> cron nativo están revisadas en docs/25-RECORDATORIO-DIA-SIGUIENTE.md.
> Los requisitos de activación siguen vigentes; nada se activa aquí.


Aplicar después de los tres parches locales (adaptador MongoDB, contexto Web
Push y trabajador diario). Nada de este documento autoriza crear usuarios,
roles, variables, dispositivos, escrituras, despliegues ni cron.

## Identidades seleccionadas por código

| Contexto | Base | Usuario Atlas | Rol mínimo propuesto/esperado |
| --- | --- | --- | --- |
| Preview | namespace G2 permitido | compra_padres_vercel_test | compra_padres_minimo_test |
| Real candidato | compra_padres | compra_padres_vercel_real | compra_padres_minimo_real |

El nombre del rol real es una propuesta de configuración, no un rol
acreditado o creado en Atlas. El verificador existente reutiliza la matriz
db/16-matriz-rol-minimo.json con recursos exactos de la base seleccionada.
No concede acciones ni cambia permisos. El adaptador solo atraviesa la
selección Preview por su bloqueo explícito de producción.

## Variables candidatas (nombres solamente; no valores reales)

Se conservan MONGODB_DB, APP_ORIGIN, CP_REAL_RUNTIME y
CP_REAL_MONGODB_URI de docs 20/21. Producción no debe cargar MONGODB_URI,
BLOB_READ_WRITE_TOKEN ni flags de pruebas. Además se rechazan VAPID_PUBLIC_KEY,
VAPID_PRIVATE_KEY, VAPID_SUBJECT, PUSH_ENCRYPTION_KEY y CRON_SECRET de Preview.
Ninguna de las variables siguientes se configura ahora:

- CP_REAL_PUSH_ENABLED: indicador de configuración candidata, **no**
  permiso de ejecución. La selección pura requiere true, pero no activa nada.
- CP_REAL_VAPID_PUBLIC_KEY / CP_REAL_VAPID_PRIVATE_KEY: par P-256 independiente
  de Preview (base64url canónico sin padding).
- CP_REAL_VAPID_SUBJECT: contacto HTTPS o mailto válido.
- CP_REAL_PUSH_ENCRYPTION_KEY: clave nueva aleatoria de 32 bytes, base64url.
- CP_REAL_CRON_SECRET: secreto nuevo aleatorio de 32 bytes, base64url.

El selector puro comprueba formatos, par criptográfico y que no se reutilicen
los tres secretos entre sí. No puede comprobar igualdad con secretos de
otro entorno que no se cargan; generar cada valor de producción por separado
y verificar dicha separación localmente al aprovisionar. No registrar valores
de configuración ni devolverlos por HTTP. La credencial candidata de cron
no reemplaza por sí sola el CRON_SECRET reservado del cron clásico de Vercel:
si se elige ese mecanismo, definir y revisar una adaptación explícita para
la autenticación real, sin reutilizar el valor de Preview. Vercel Schedules
es otra opción aún pendiente de decisión y de costes.

## Puertas vigentes

- lib/db.cjs mantiene literalmente la denegación para ctx.mode distinto de test.
- lib/push-context.cjs mantiene la denegación para runtime.mode distinto de test.
- cronAuthorized sigue aceptando exclusivamente Preview autenticado.
- resolveProductionCandidate devuelve active:false en configuración completa,
  únicamente para revisión/código futuro; no es un contexto activo de envío.
- vercel.json no contiene programación y main sigue sin despliegue automático.

Quedan por aprobar el aprovisionamiento real, la adaptación efectiva del
despacho y autenticación cron de producción, la elección del programador,
y el levantamiento autorizado de cada bloqueo. No incluir las claves de prueba
ni suscripciones de Preview en el entorno real. Ninguna operación GitHub
previamente rechazada se repite ni se elude.
