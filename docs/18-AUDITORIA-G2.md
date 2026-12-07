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
| G2-13 | Acreditado | CI 47800524661: inicialización completa repetida y manifiestos exactos |
| G2-14 | Acreditado | Roles, cookies, alta única/caducada, revocación HTTP remota y carreras locales |
| G2-15 | Acreditado prueba | Originales privados reales, SHA-256, fallos y duplicados simulados, recuperación real |
| G2-16 | Acreditado prueba | 116 docs, 13 colecciones, 5 PDF, AES-GCM y cuarentena; ampliar límites antes de uso real |
| G2-17 | Bloqueado por auditoría de dependencias | WAF 429 real, presupuesto, Atlas FREE, simulación de caída superada; GHSA-mrhx-c7xc-m3w5 pendiente de corregir y verificar |
Recordatorio diario protegido 401/401/1/0 y recepción real; cron autónomo reservado a producción. No cerrar G2 hasta verificar pendientes. Atlas Free límite oficial 500 conexiones, 512 MB; pool aplicación maxPoolSize 5 por instancia, no equivale a límite global. https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/

2026-12-07: CI 47800524661 validation SUCCESS (incluye paquete cifrado ampliado), g2-local-replica supera 55/55 handlers y manifiestos idénticos antes/después de reinicialización (G2-13 acreditado); cuatro controles de indisponibilidad simulada de conexión 503/no-store/estado intacto correctos. npm audit bloquea el job por GHSA-mrhx-c7xc-m3w5, Zod <4.6.6 vía @vercel/blob 2.9.0 -> @vercel/oidc -> @vercel/cli-config -> zod. No ejecutar npm audit fix --force que propone bajar Blob a 2.4.0. Candidato: override exacto zod 4.6.7, comprobar árbol npm audit, carga real de SDK y repetir CI íntegro. No afirmar corregida en preview hasta desplegar y verificar versión revisada. Sin ingesta ni producción.
