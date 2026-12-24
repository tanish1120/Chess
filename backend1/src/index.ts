import { createServer } from 'http';
import { WebSocket, WebSocketServer } from 'ws';
import { GameManager } from './GameManager';

// Hosts choose the port themselves and pass it in PORT
const PORT = Number(process.env.PORT) || 8080;
const PING_EVERY_MS = 30_000;

// Plain web requests get a short answer, so a host can check that the server is up
const server = createServer((_req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Chess server is running");
});

// Real messages are far smaller than 1 KB, so refuse anything bigger
const wss = new WebSocketServer({ server, maxPayload: 1024 });

const gameManager = new GameManager();
const answeredPing = new WeakSet<WebSocket>();

wss.on('connection', function connection(ws) {
  answeredPing.add(ws)
  ws.on("pong", () => answeredPing.add(ws))
  gameManager.addUser(ws)
  ws.on("close", () => gameManager.removeUser(ws))
  // Without this, a broken connection would crash the whole server
  ws.on("error", (error) => console.error("Socket error:", error.message))
});

// Keeps quiet connections open, and drops players whose internet is gone
setInterval(() => {
  for (const ws of wss.clients) {
    if (!answeredPing.delete(ws)) {
      ws.terminate();
      continue;
    }
    ws.ping();
  }
}, PING_EVERY_MS);

server.listen(PORT, () => console.log(`Chess server is running on port ${PORT}`));
