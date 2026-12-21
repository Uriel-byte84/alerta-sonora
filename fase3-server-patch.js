// Pegar este helper en server.js (junto a los helpers de WS)
async function persistirEventoFase3(payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1500);
  try {
    await fetch("http://127.0.0.1:5050/api/eventos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch {
    // Si :5050 está apagado, no corta el broadcast de Fase 1 / Fase 2
  } finally {
    clearTimeout(timer);
  }
}

// Llamar después del broadcast enriquecido (sin await en el camino crítico):
// broadcast(alertaEnriquecida);
// void persistirEventoFase3(alertaEnriquecida);
