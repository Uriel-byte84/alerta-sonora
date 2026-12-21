---

## Fase 5 — LAN, alertas críticas, exportación y empaquetado

- **Historial en red local (`192.168.1.37`):** `public/index.html` resuelve `:5050` dinámicamente según `window.location.hostname`.
- **Alertas críticas:** banner de alto contraste, vibración escalonada y aviso sonoro opcional para `pico_critico`.
- **Exportación:** descarga directa desde la UI en **CSV** y **JSON**.
- **Empaquetado:** binario autocontenido en `csharp-api\publish\AlertaSonora.Api.exe` y `docker-compose.yml`.
