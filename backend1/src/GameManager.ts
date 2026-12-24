import { WebSocket } from "ws";
import { INIT_GAME, MOVE, RESIGN } from "./messages";
import { Game } from "./Game";

const ANSWER_WITHIN_MS = 3000;

export class GameManager {
    private games: Game[] = [];
    private waiting: WebSocket[] = []; // first come, first served
    private checking = false;

    removeUser(socket: WebSocket) {
        this.stopWaiting(socket);
        const game = this.findGame(socket);
        if (game) {
            game.playerLeft(socket);
            this.removeGame(game);
        }
    }

    handleMessage(socket: WebSocket, data: string) {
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
        if (this.waiting.includes(socket) || this.findGame(socket)) {
            return;
        }
        this.waiting.push(socket);
        this.matchPlayers();
    }

    // The first player may have waited a long time, so ask if they are still
    // there before starting a game with them
    private matchPlayers() {
        if (this.checking || this.waiting.length < 2) {
            return;
        }
        this.checking = true;
        const first = this.waiting[0];

        const finish = (answered: boolean) => {
            clearTimeout(timer);
            first.off("pong", onPong);
            first.off("close", onClose);
            this.checking = false;

            if (!answered) {
                this.stopWaiting(first);
                first.terminate();
            } else if (this.waiting.length >= 2) {
                const [white, black] = this.waiting.splice(0, 2);
                const game = new Game(white, black, () => this.removeGame(game));
                this.games.push(game);
            }
            this.matchPlayers();
        };
        const onPong = () => finish(true);
        const onClose = () => finish(false);
        const timer = setTimeout(onClose, ANSWER_WITHIN_MS);
        first.on("pong", onPong);
        first.on("close", onClose);
        first.ping();
    }

    private stopWaiting(socket: WebSocket) {
        this.waiting = this.waiting.filter(s => s !== socket);
    }

    private findGame(socket: WebSocket) {
        return this.games.find(game => game.hasPlayer(socket));
    }

    private removeGame(game: Game) {
        game.stopTimer();
        this.games = this.games.filter(g => g !== game);
    }
}
