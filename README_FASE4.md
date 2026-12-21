---

## Fase 4 — Migración a API en C# (.NET 8 + SQLite)

### Objetivo
Reemplazar `fase3-stub.js` en `http://127.0.0.1:5050` por la implementación en `csharp-api\` con persistencia en SQLite (`alerta_sonora.db`), manteniendo el mismo contrato HTTP (`GET /health`, `POST /api/eventos`, `GET /api/eventos`, `GET /api/eventos/resumen`).

### Pasos de arranque
1. Verificar SDK con `dotnet --list-sdks` (.NET 8).
2. Detener `fase3-stub.js` en `:5050`.
3. Ejecutar `dotnet restore` y `dotnet run --urls "http://127.0.0.1:5050"` dentro de `csharp-api\`.
4. (Opcional) Migrar histórico previo desde `eventos_fase3.ndjson`.
