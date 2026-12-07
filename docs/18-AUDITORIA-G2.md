# 18 — Auditoría de aceptación G2 (2026-12-07)
Entorno ficticio v0.8.12. Evidencias doc 15; CI 47635659561 212 controles integrados, CI 47782730069, ensayos remotos 22 y 28 y restauración conjunta. No sumar bancos como casos únicos.
| ID | Estado | Evidencia |
|---|---|---|
| G2-01 | Acreditado prueba | Rol 39/39 remoto, TLS, credencial inválida, HTTP negativos, excepción D-081 |
| G2-02 | Acreditado | 13 colecciones, índices, validadores, unicidad, ingesta false |
| G2-03 | Acreditado | Banco 05 solapamiento real; API local +2/+3 y simultáneo remoto |
| G2-04 | Acreditado | Reintento idempotente local y remoto |
| G2-05 | Acreditado | ID contenido distinto rechazado |
| G2-06 | Acreditado | Versión obsoleta rechazada |
| G2-07 | Acreditado | API local 2 de 5, destino conservado, prueba remota |
| G2-08 | Acreditado | Fallo y rollback banco 04, handler local sin cambios |
| G2-09 | Acreditado | Respuesta descartada simulada y reintento |
| G2-10 | Acreditado | Banco 06 solapamiento, API local 4 pendientes/2 recogidos, cierre remoto único |
| G2-11 | Acreditado | Reintento y edición tardía sin mutación |
| G2-12 | Acreditado | Remoto precio 1,50 y provisional 1,30, 5 unidades, histórico intacto |
| G2-13 | Pendiente refuerzo | Repetir esquema real tras operaciones y comparar manifiestos |
| G2-14 | Acreditado | Roles, cookies, alta única/caducada, revocación HTTP remota y carreras locales |
| G2-15 | Acreditado prueba | Originales privados reales, SHA-256, fallos y duplicados simulados, recuperación real |
| G2-16 | Acreditado prueba | 116 docs, 13 colecciones, 5 PDF, AES-GCM y cuarentena; ampliar límites antes de uso real |
| G2-17 | Pendiente cierre | WAF 429 real, presupuesto, Atlas FREE; fallo de conexión, capacidad y dependencias pendientes |
Recordatorio diario protegido 401/401/1/0 y recepción real; cron autónomo reservado a producción. No cerrar G2 hasta verificar pendientes. Atlas Free límite oficial 500 conexiones, 512 MB; pool aplicación maxPoolSize 5 por instancia, no equivale a límite global. https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/
