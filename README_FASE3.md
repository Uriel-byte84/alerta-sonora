---

## Fase 3 — Persistencia y consultas históricas (:5050)

### Guion corto
> En la Fase 3, `server.js` envía cada alerta enriquecida por `POST /api/eventos` a `http://127.0.0.1:5050` de forma no bloqueante (timeout de 1500 ms). Mientras el SDK de .NET 8 no está instalado en el entorno local, el servicio corre con `fase3-stub.js` guardando en `eventos_fase3.ndjson`, manteniendo el mismo contrato que la API base de `csharp-api\`.

### Endpoints activos
- `GET /health`
- `POST /api/eventos`
- `GET /api/eventos?modo=&etiqueta=&limite=`
- `GET /api/eventos/resumen`

### Transición a C# (.NET 8 + SQLite)
1. Instalar el SDK de .NET 8 (x64) y reabrir PowerShell.
2. Detener el job de `fase3-stub.js` en `:5050`.
3. Ejecutar `dotnet restore` y `dotnet run` dentro de `csharp-api\` (`alerta_sonora.db`).
