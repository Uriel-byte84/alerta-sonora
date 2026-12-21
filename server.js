const http = require("http");
const fs = require("fs");
const path = require("path");
const { WebSocketServer, WebSocket } = require("ws");

const PORT = 3000;
const PY_WS_URL = "ws://127.0.0.1:8765";
const FASE3_API_URL = "http://127.0.0.1:5050/api/eventos";
const publicDir = path.join(__dirname, "public");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

const server = http.createServer((req, res) => {
  const reqPath = req.url === "/" ? "/index.html" : req.url.split("?")[0];
  const filePath = path.join(publicDir, reqPath);
  if (!fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end("No encontrado");
    return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { "Content-Type": mimeTypes[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

const wss = new WebSocketServer({ server });

function broadcast(payloadObj) {
  const msg = JSON.stringify(payloadObj);
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(msg);
    }
  }
}

async function persistirEventoFase3(payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1500);
  try {
    await fetch(FASE3_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
  } catch {
    // Si :5050 está apagado, no corta el broadcast de Fase 1 / Fase 2
  } finally {
    clearTimeout(timer);
  }
}

function clasificarEnPython(evento, onDone) {
  const pyWs = new WebSocket(PY_WS_URL);
  let settled = false;

  const timer = setTimeout(() => {
    if (!settled) {
      settled = true;
      pyWs.terminate();
      onDone({ ...evento, etiqueta: "sin_clasificar_py" });
    }
  }, 1200);

  pyWs.on("open", () => {
    pyWs.send(JSON.stringify(evento));
  });

  pyWs.on("message", (raw) => {
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    pyWs.close();
    try {
      const res = JSON.parse(raw.toString());
      onDone({ ...evento, etiqueta: res.etiqueta || "sin_clasificar_py" });
    } catch {
      onDone({ ...evento, etiqueta: "sin_clasificar_py" });
    }
  });

  pyWs.on("error", () => {
    if (!settled) {
      settled = true;
      clearTimeout(timer);
      onDone({ ...evento, etiqueta: "sin_clasificar_py" });
    }
  });
}

wss.on("connection", (ws) => {
  ws.on("message", (raw) => {
    let evento;
    try {
      evento = JSON.parse(raw.toString());
    } catch {
      return;
    }

    clasificarEnPython(evento, (enriquecido) => {
      broadcast(enriquecido);
      void persistirEventoFase3(enriquecido);
    });
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Servidor activo en http://localhost:${PORT}`);
});
