import { WebSocket } from "ws";
import { Chess } from 'chess.js'
import { GAME_OVER, INIT_GAME, MOVE } from "./messages";

type PlayerColor = "white" | "black";

// A player who takes longer than this for one move loses the game
const TURN_MS = (Number(process.env.TURN_MINUTES) || 3) * 60_000;

export class Game {
    public player1: WebSocket; // white
    public player2: WebSocket; // black
    private board: Chess;
    private turnTimer?: NodeJS.Timeout;

    constructor(player1: WebSocket, player2: WebSocket, private onTimeout: () => void) {
        this.player1 = player1;
        this.player2 = player2;
        this.board = new Chess();
        this.send(this.player1, INIT_GAME, { color: "white", turnMs: TURN_MS });
        this.send(this.player2, INIT_GAME, { color: "black", turnMs: TURN_MS });
        this.startTimer();
    }

    hasPlayer(socket: WebSocket) {
        return this.player1 === socket || this.player2 === socket;
    }

    // Returns true when this move ends the game
    makeMove(socket: WebSocket, from: string, to: string): boolean {
        if (socket !== this.currentPlayer()) {
            return false;
        }

        // A pawn that reaches the last row always becomes a queen.
        // chess.js ignores "promotion" for every other move.
        const move = { from, to, promotion: "q" };
        try {
            this.board.move(move);
        } catch {
            return false; // illegal move
        }

        // Both players update their board from this message, so they stay in sync
        this.sendToBoth(MOVE, move);

        if (!this.board.isGameOver()) {
            this.startTimer();
            return false;
        }
        // After checkmate it is the loser's turn. Any other ending is a draw.
        const winner: PlayerColor | null = !this.board.isCheckmate()
            ? null
            : this.board.turn() === "w" ? "black" : "white";
        this.sendToBoth(GAME_OVER, { winner, reason: winner ? "checkmate" : "draw" });
        return true;
    }

    resign(socket: WebSocket) {
        this.sendToBoth(GAME_OVER, { winner: this.opponentColor(socket), reason: "resign" });
    }

    playerLeft(socket: WebSocket) {
        const opponent = socket === this.player1 ? this.player2 : this.player1;
        this.send(opponent, GAME_OVER, { winner: this.opponentColor(socket), reason: "left" });
    }

    stopTimer() {
        clearTimeout(this.turnTimer);
    }

    // Starts again from zero for every turn
    private startTimer() {
        this.stopTimer();
        this.turnTimer = setTimeout(() => {
            this.sendToBoth(GAME_OVER, { winner: this.opponentColor(this.currentPlayer()), reason: "timeout" });
            this.onTimeout();
        }, TURN_MS);
    }

    private currentPlayer() {
        return this.board.turn() === "w" ? this.player1 : this.player2;
    }

    private opponentColor(socket: WebSocket): PlayerColor {
        return socket === this.player1 ? "black" : "white";
    }

    private sendToBoth(type: string, payload: object) {
        this.send(this.player1, type, payload);
        this.send(this.player2, type, payload);
    }

    private send(socket: WebSocket, type: string, payload: object) {
        socket.send(JSON.stringify({ type, payload }));
    }
}
