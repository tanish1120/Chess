import { createServer } from 'http';
import { WebSocket, WebSocketServer } from 'ws';
import { GameManager } from './GameManager';

// Hosts choose the port themselves and pass it in PORT
const PORT = Number(process.env.PORT) || 8080;
const PING_EVERY_MS = 30_000;
const MAX_CONNECTIONS = 500;
const MAX_MESSAGES_PER_SECOND = 20;

// Sites that may use this server, for example "https://chess.example.com".
// Separate several with commas. If it is not set, only this computer may connect.
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS ?? "")
  .split(",")
  .map(origin => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const isAllowed = (origin = "") =>
  ALLOWED_ORIGINS.length ? ALLOWED_ORIGINS.includes(origin) : LOCAL_ORIGIN.test(origin);

// Returns a function that says if one more message is still within the limit
const messageLimit = () => {
  let second = 0;
  let count = 0;
  return () => {
    const now = Math.floor(Date.now() / 1000);
    if (now !== second) {
      second = now;
      count = 0;
    }
    return ++count <= MAX_MESSAGES_PER_SECOND;
  };
};

// Plain web requests get a short answer, so a host can check that the server is up
const server = createServer((_req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Chess server is running");
});

// Real messages are far smaller than 1 KB, so refuse anything bigger
const wss = new WebSocketServer({
  server,
  maxPayload: 1024,
  verifyClient: ({ origin }, done) => {
    if (!isAllowed(origin)) {
      console.warn("Refused a connection from", origin || "an unknown site");
      done(false, 403);
    } else if (wss.clients.size >= MAX_CONNECTIONS) {
      done(false, 503);
    } else {
      done(true);
    }
  },
});

const gameManager = new GameManager();
const answeredPing = new WeakSet<WebSocket>();

wss.on('connection', function connection(ws) {
  answeredPing.add(ws)
  ws.on("pong", () => answeredPing.add(ws))
  const withinLimit = messageLimit()
  ws.on("message", (data) => {
    if (withinLimit()) gameManager.handleMessage(ws, data.toString())
    else ws.terminate()
  })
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

server.listen(PORT, () => {
  console.log(`Chess server is running on port ${PORT}`);
  console.log(`Allowed sites: ${ALLOWED_ORIGINS.join(", ") || "only this computer (set ALLOWED_ORIGINS to change it)"}`);
});
