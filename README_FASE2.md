---

## Explicación UML (Fase 2 — Puente con Python :8765)

### Guion corto
> En la Fase 2, `server.js` mantiene el broadcast en `:3000`, pero antes de emitir la alerta consulta a `classifier.py` en `ws://127.0.0.1:8765` (con timeout de 1200 ms). Si Python responde, adjunta la etiqueta (`ambiente`, `ruido_fuerte` o `pico_critico`); si no, aplica el fallback `sin_clasificar_py` para no frenar el aviso en PC ni en el celular.

### Puntos clave del diagrama
- **Desacoplamiento:** el navegador no habla directo con Python; todo pasa por Node.
- **Resiliencia (`alt`):** el corte de `classifier.py` degrada la etiqueta sin tumbar la Fase 1.
- **Persistencia local:** tanto PC como celular conservan el historial enriquecido en `localStorage` (hasta 50 eventos).
