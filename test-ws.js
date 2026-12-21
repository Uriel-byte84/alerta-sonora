const { WebSocket } = require("ws");
const ws = new WebSocket("ws://127.0.0.1:3000");

ws.on("open", () => {
  ws.send(JSON.stringify({ hora: "20:15:00", modo: "Casa", nivel: 82, origen: "test-cli" }));
});

ws.on("message", (m) => {
  console.log("RECIBIDO:", m.toString());
  ws.close();
});

ws.on("error", (err) => {
  console.error("ERROR WS:", err.message);
});
