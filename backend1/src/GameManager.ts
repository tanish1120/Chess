import { WebSocket } from "ws";
import { INIT_GAME, MOVE, RESIGN } from "./messages";
import { Game } from "./Game";

export class GameManager {
    private games: Game[] = [];
    private pendingUser: WebSocket | null = null;

    addUser(socket: WebSocket) {
        socket.on("message", (data) => this.handleMessage(socket, data.toString()));
    }

    removeUser(socket: WebSocket) {
        if (this.pendingUser === socket) {
            this.pendingUser = null;
        }
        const game = this.findGame(socket);
        if (game) {
            game.playerLeft(socket);
            this.removeGame(game);
        }
    }

    private handleMessage(socket: WebSocket, data: string) {
        let message;
        try {
            message = JSON.parse(data);
        } catch {
            return; // not JSON, ignore it
        }

        if (message?.type === INIT_GAME) {
            this.joinGame(socket);
        } else if (message?.type === MOVE) {
            const { from, to } = message.payload?.move ?? {};
            if (typeof from !== "string" || typeof to !== "string") {
                return;
            }
            const game = this.findGame(socket);
            if (game?.makeMove(socket, from, to)) {
                this.removeGame(game);
            }
        } else if (message?.type === RESIGN) {
            const game = this.findGame(socket);
            if (game) {
                game.resign(socket);
                this.removeGame(game);
            }
        }
    }

    private joinGame(socket: WebSocket) {
        // Ignore a second Play click while waiting or already playing
        if (this.pendingUser === socket || this.findGame(socket)) {
            return;
        }
        if (this.pendingUser) {
            this.games.push(new Game(this.pendingUser, socket));
            this.pendingUser = null;
        } else {
            this.pendingUser = socket;
        }
    }

    private findGame(socket: WebSocket) {
        return this.games.find(game => game.hasPlayer(socket));
    }

    private removeGame(game: Game) {
        this.games = this.games.filter(g => g !== game);
    }
}
