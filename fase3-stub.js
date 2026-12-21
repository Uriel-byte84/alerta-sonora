const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 5050;
const DB_FILE = path.join(__dirname, "eventos_fase3.ndjson");

function leerEventos() {
  if (!fs.existsSync(DB_FILE)) return [];
  const raw = fs.readFileSync(DB_FILE, "utf8").trim();
  if (!raw) return [];
  return raw
    .split(/\r?\n/)
    .map((line, idx) => {
      try {
        const item = JSON.parse(line);
        return { id: idx + 1, ...item };
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);

  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  if (req.method === "GET" && url.pathname === "/favicon.ico") {
    res.writeHead(204);
    return res.end();
  }

  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method === "GET" && url.pathname === "/health") {
    res.writeHead(200);
    return res.end(JSON.stringify({ estado: "ok", servicio: "Fase3StubNode" }));
  }

  if (req.method === "POST" && url.pathname === "/api/eventos") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        const data = JSON.parse(body || "{}");
        const eventos = leerEventos();
        const registro = {
          id: eventos.length + 1,
          hora: String(data.hora ?? ""),
          modo: String(data.modo ?? ""),
          nivel: Number(data.nivel ?? 0),
          origen: String(data.origen ?? ""),
          etiqueta: data.etiqueta && String(data.etiqueta).trim()
            ? String(data.etiqueta)
            : "sin_clasificar_py",
          registradoUtc: new Date().toISOString(),
        };
        fs.appendFileSync(DB_FILE, JSON.stringify(registro) + "\n", "utf8");
        res.writeHead(201);
        res.end(JSON.stringify(registro));
      } catch {
        res.writeHead(400);
        res.end(JSON.stringify({ error: "JSON invalido" }));
      }
    });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/eventos") {
    const modo = url.searchParams.get("modo");
    const etiqueta = url.searchParams.get("etiqueta");
    const limiteParam = Number(url.searchParams.get("limite") || 100);
    const limite = limiteParam > 0 && limiteParam <= 500 ? limiteParam : 100;

    let items = leerEventos();
    if (modo) items = items.filter((e) => e.modo === modo);
    if (etiqueta) items = items.filter((e) => e.etiqueta === etiqueta);
    items = items.sort((a, b) => b.id - a.id).slice(0, limite);

    res.writeHead(200);
    return res.end(JSON.stringify(items));
  }

  if (req.method === "GET" && url.pathname === "/api/eventos/resumen") {
    const items = leerEventos();
    const mapa = new Map();
    for (const e of items) {
      mapa.set(e.etiqueta, (mapa.get(e.etiqueta) || 0) + 1);
    }
    const porEtiqueta = [...mapa.entries()].map(([etiqueta, cantidad]) => ({
      etiqueta,
      cantidad,
    }));
    res.writeHead(200);
    return res.end(JSON.stringify({ total: items.length, porEtiqueta }));
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: "No encontrado" }));
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Fase 3 stub activo en http://127.0.0.1:${PORT}`);
});
