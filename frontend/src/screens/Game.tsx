import { useEffect, useState } from "react";
import { Button } from "../components/Button"
import { ChessBoard } from "../components/ChessBoard"
import { ResignButton } from "../components/ResignButton"
import { useSocket } from "../hooks/useSocket"
import { Chess, Color } from "chess.js";

// These must match backend1/src/messages.ts
const INIT_GAME = "init_game";
const MOVE = "move";
const GAME_OVER = "game_over";
const RESIGN = "resign";

type Phase = "idle" | "waiting" | "playing" | "over";

export const Game = () => {

    const socket = useSocket();
    const [chess] = useState(() => new Chess());
    const [board, setBoard] = useState(() => chess.board());
    const [phase, setPhase] = useState<Phase>("idle");
    const [color, setColor] = useState<Color>("w");
    const [result, setResult] = useState("");

    useEffect(() => {
        if (!socket) {
            return;
        }
        // A new connection never has a game yet
        setPhase("idle");

        let myColor = "white";
        socket.onmessage = (event) => {
            const { type, payload } = JSON.parse(event.data);
            switch (type) {
                case INIT_GAME:
                    myColor = payload.color;
                    chess.reset();
                    setBoard(chess.board());
                    setColor(myColor === "white" ? "w" : "b");
                    setPhase("playing");
                    break;
                case MOVE:
                    chess.move(payload);
                    setBoard(chess.board());
                    break;
                case GAME_OVER:
                    if (payload.reason === "left") setResult("Opponent left. You won!");
                    else if (payload.reason === "resign") setResult(payload.winner === myColor ? "Opponent resigned. You won!" : "You resigned");
                    else if (payload.reason === "draw") setResult("Draw");
                    else setResult(payload.winner === myColor ? "Checkmate. You won!" : "Checkmate. You lost");
                    setPhase("over");
                    break;
            }
        }
    }, [socket, chess])

    if (!socket) return <div className="text-white p-8">Connecting...</div>

    const myTurn = phase === "playing" && chess.turn() === color;
    const status = {
        idle: "Click Play to start",
        waiting: "Waiting for opponent...",
        playing: myTurn ? "Your turn" : "Opponent's turn",
        over: result,
    }[phase];

    return (
        <div className="justify-center flex">
            <div className="pt-8 w-full max-w-screen-lg">
                <div className="grid grid-cols-6 gap-4 ">
                    <div className="col-span-4 w-full flex justify-center">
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
                    <div className="col-span-2 bg-[#262522] p-5 rounded-md flex justify-center w-full ">
                        <div className="pt-8 w-full text-center text-white">
                            <p role="status" className="text-2xl font-bold">{status}</p>
                            {phase === "playing" && <p className="mt-2 mb-6">You are {color === "w" ? "white" : "black"}</p>}
                            {(phase === "idle" || phase === "over") && <div className="mt-6">
                                <Button onClick={() => {
                                    setPhase("waiting");
                                    socket.send(JSON.stringify({ type: INIT_GAME }));
                                }}>
                                    {phase === "over" ? "Play again" : "Play"}
                                </Button>
                            </div>}
                            {phase === "playing" && <ResignButton onResign={() => socket.send(JSON.stringify({ type: RESIGN }))} />}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
