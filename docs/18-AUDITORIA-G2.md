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
| G2-17 | CI acreditado, cierre remoto pendiente | WAF 429 real, presupuesto, Atlas FREE, simulación de caída y npm audit 0 vulnerabilidades; corroborar preview parcheado y capacidad |
Recordatorio diario protegido 401/401/1/0 y recepción real; cron autónomo reservado a producción. No cerrar G2 hasta verificar pendientes. Atlas Free límite oficial 500 conexiones, 512 MB; pool aplicación maxPoolSize 5 por instancia, no equivale a límite global. https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/

2026-12-07: CI 47800524661 validation SUCCESS (incluye paquete cifrado ampliado), g2-local-replica supera 55/55 handlers y manifiestos idénticos antes/después de reinicialización (G2-13 acreditado); cuatro controles de indisponibilidad simulada de conexión 503/no-store/estado intacto correctos. npm audit bloquea el job por GHSA-mrhx-c7xc-m3w5, Zod <4.6.6 vía @vercel/blob 2.9.0 -> @vercel/oidc -> @vercel/cli-config -> zod. No ejecutar npm audit fix --force que propone bajar Blob a 2.4.0. Candidato: override exacto zod 4.6.7, comprobar árbol npm audit, carga real de SDK y repetir CI íntegro. No afirmar corregida en preview hasta desplegar y verificar versión revisada. Sin ingesta ni producción.

## CI de seguridad y preparación de ingesta (2026-12-07)
2026-12-07: CI 47801924182 SUCCESS ambos jobs. npm audit --omit=dev: 0 vulnerabilidades, npm ls zod 4.6.7 overridden, import SDK get/put OK. 216 controles integrados (55 HTTP,47 restore,15 storage,10 precios,18 joint,17 push,54 roles), reinicialización real con manifiestos idénticos, 15 controles utilidad cifrada ampliada, 6 recuperación privada simulada. G2-13 acreditado y auditoría/fallo de conexión de G2-17 acreditados a nivel CI; falta corroborar SDK real en preview parcheado y estado de capacidad/guardias. pruebas-vercel avanzó sin force a commit 0faf8f6593ee3c997c9c2965a577782f9505dc08, Vercel dpl_7Hv4xQ42tv8UNzqnbJdtQEaTGR8G BUILDING al comprobar, único despliegue preview, alias anterior intacto. No producción, ingesta ni uso de siete originales.
Plan de incorporación separado: doc 19. Sin uso de originales antes de G2.
