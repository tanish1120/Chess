import confetti from "canvas-confetti";
import { useEffect, useState } from "react";
import { Button } from "../components/Button"
import { ChessBoard } from "../components/ChessBoard"
import { Countdown } from "../components/Countdown"
import { KnightLoader } from "../components/KnightLoader"
import { MoveList } from "../components/MoveList"
import { PlayerBar } from "../components/PlayerBar"
import { ResignButton } from "../components/ResignButton"
import { useSocket } from "../hooks/useSocket"
import { Chess, Color } from "chess.js";

// These must match backend1/src/messages.ts
const INIT_GAME = "init_game";
const MOVE = "move";
const GAME_OVER = "game_over";
const RESIGN = "resign";

const HOW_TO_PLAY = [
    "Click Play and wait for a second player. To try it alone, open this page in another tab.",
    "Click one of your pieces, then click a marked square to move there.",
    "Every move has a time limit, shown next to the player's name. If it runs out, that player loses.",
    "Checkmate the other king to win. If you leave or refresh the page, you lose the game.",
];

// One burst from each bottom corner, in the app's colours
const celebrate = () => {
    const burst = {
        particleCount: 90,
        spread: 70,
        startVelocity: 60,
        colors: ["#d97757", "#efc383", "#8fae7b", "#141413"],
        disableForReducedMotion: true,
    };
    confetti({ ...burst, angle: 60, origin: { x: 0, y: 0.9 } });
    confetti({ ...burst, angle: 120, origin: { x: 1, y: 0.9 } });
};

type Phase = "idle" | "waiting" | "playing" | "over" | "lost";

export const Game = () => {

    const socket = useSocket();
    const [chess] = useState(() => new Chess());
    const [board, setBoard] = useState(() => chess.board());
    const [phase, setPhase] = useState<Phase>("idle");
    const [color, setColor] = useState<Color>("w");
    const [result, setResult] = useState("");
    const [turnMs, setTurnMs] = useState(0);

    useEffect(() => {
        if (!socket) {
            // The server ends the game when the connection drops
            setPhase(phase => phase === "playing" ? "lost" : phase === "waiting" ? "idle" : phase);
            return;
        }

        let myColor = "white";
        socket.onmessage = (event) => {
            const { type, payload } = JSON.parse(event.data);
            switch (type) {
                case INIT_GAME:
                    myColor = payload.color;
                    chess.reset();
                    setBoard(chess.board());
                    setColor(myColor === "white" ? "w" : "b");
                    setTurnMs(payload.turnMs);
                    setPhase("playing");
                    break;
                case MOVE:
                    chess.move(payload);
                    setBoard(chess.board());
                    break;
                case GAME_OVER:
                    if (payload.reason === "left") setResult("Opponent left. You won!");
                    else if (payload.reason === "resign") setResult(payload.winner === myColor ? "Opponent resigned. You won!" : "You resigned");
                    else if (payload.reason === "timeout") setResult(payload.winner === myColor ? "Opponent ran out of time. You won!" : "You ran out of time. You lost");
                    else if (payload.reason === "draw") setResult("Draw");
                    else setResult(payload.winner === myColor ? "Checkmate. You won!" : "Checkmate. You lost");
                    setPhase("over");
                    // Only the winner gets confetti
                    if (payload.winner === myColor) celebrate();
                    break;
            }
        }
    }, [socket, chess])

    if (!socket) return (
        <main className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-6">
            <KnightLoader className="w-36" />
            <p role="status" className="font-serif text-2xl font-medium">Connecting...</p>
        </main>
    )

    const ended = phase === "over" || phase === "lost";
    const myTurn = phase === "playing" && chess.turn() === color;
    const status = {
        idle: "Click Play to start",
        waiting: "Waiting for opponent...",
        playing: !myTurn ? "Opponent's turn" : chess.inCheck() ? "You are in check" : "Your turn",
        over: result,
        lost: "Connection lost. The game has ended",
    }[phase];

    const opponentColor: Color = color === "w" ? "b" : "w";
    const history = chess.history({ verbose: true });
    // Most valuable pieces first
    const takenBy = (player: Color) => history
        .flatMap(move => move.color === player && move.captured ? [move.captured] : [])
        .sort((a, b) => "qrbnp".indexOf(a) - "qrbnp".indexOf(b));

    // The key makes it start again after every move
    const countdown = <Countdown key={history.length} ms={turnMs} />;

    return (
        <main className="mx-auto grid max-w-7xl gap-6 px-4 pb-6 sm:px-6 lg:grid-cols-[auto_1fr]">
            <div className="rounded-3xl bg-card p-3 sm:p-4">
                {/* The board is as big as the window height allows */}
                <div className="mx-auto max-w-[max(280px,100vh_-_224px)] lg:w-[clamp(400px,min(100vh_-_224px,100vw_-_420px),720px)] lg:max-w-none">
                    <PlayerBar name="Opponent" active={phase === "playing" && !myTurn} countdown={countdown} taken={takenBy(opponentColor)} takenColor={color} />
                    <div className="my-1">
                        <ChessBoard
                            chess={chess}
                            board={board}
                            color={color}
                            myTurn={myTurn}
                            onMove={(from, to) => socket.send(JSON.stringify({
                                type: MOVE,
                                payload: { move: { from, to } }
                            }))}
                        />
                    </div>
                    <PlayerBar name="You" active={myTurn} countdown={countdown} taken={takenBy(color)} takenColor={opponentColor} />
                </div>
            </div>
            {/* The inner box fills the board's height, so a long move list scrolls instead of growing */}
            <div className="relative rounded-3xl bg-card">
                <div className="flex flex-col gap-6 p-6 sm:p-8 lg:absolute lg:inset-0">
                    <div>
                        <p role="status" className="font-serif text-4xl font-medium leading-[1.1] tracking-[-0.02em]">{status}</p>
                        {phase === "playing" && <p className="mt-3 text-lg text-secondary">You are {color === "w" ? "white" : "black"}</p>}
                        {phase === "waiting" && <KnightLoader className="mt-6 w-32" />}
                        {(phase === "idle" || ended) && <div className="mt-6">
                            <Button onClick={() => {
                                setPhase("waiting");
                                socket.send(JSON.stringify({ type: INIT_GAME }));
                            }}>
                                {ended ? "Play again" : "Play"}
                            </Button>
                        </div>}
                    </div>
                    <div className="flex min-h-0 flex-1 flex-col border-t border-ink/10 pt-6">
                        {phase === "playing" || ended ? <>
                            <h2 className="mb-3 font-serif text-2xl font-medium">Moves</h2>
                            <MoveList moves={history.map(move => move.san)} />
                        </> : <>
                            <h2 className="mb-3 font-serif text-2xl font-medium">How to play</h2>
                            <ol className="list-outside list-decimal space-y-3 pl-5 leading-7 text-secondary marker:text-clay">
                                {HOW_TO_PLAY.map(step => <li key={step}>{step}</li>)}
                            </ol>
                        </>}
                    </div>
                    {phase === "playing" && <ResignButton onResign={() => socket.send(JSON.stringify({ type: RESIGN }))} />}
                </div>
            </div>
        </main>
    )
}
