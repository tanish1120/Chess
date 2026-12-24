import { WebSocketServer } from 'ws';
import { GameManager } from './GameManager';

const wss = new WebSocketServer({ port: 8080 });

const gameManager = new GameManager();

wss.on('connection', function connection(ws) {
  gameManager.addUser(ws)
  ws.on("close", () => gameManager.removeUser(ws))
  // Without this, a broken connection would crash the whole server
  ws.on("error", (error) => console.error("Socket error:", error.message))
});
