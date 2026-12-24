import { Chess, Color, Square } from "chess.js"
import { useEffect, useState } from "react";

export const ChessBoard = ({chess, board, color, myTurn, onMove}: {
    chess: Chess;
    board: ReturnType<Chess["board"]>;
    color: Color;
    myTurn: boolean;
    onMove: (from: Square, to: Square) => void;
}) => {
    const [from, setFrom] = useState<Square | null>(null);

    useEffect(() => {
        if (!myTurn) setFrom(null);
    }, [myTurn]);

    const targets = from ? chess.moves({ square: from, verbose: true }).map(move => move.to) : [];

    // Black sees the board from the other side
    const order = color === "b" ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

    const handleClick = (square: Square, isMyPiece: boolean) => {
        if (!myTurn) return;
        if (isMyPiece) {
            setFrom(square === from ? null : square);
            return;
        }
        if (from && targets.includes(square)) {
            onMove(from, square);
        }
        setFrom(null);
    }

    return (
        <div>
            {order.map(i => (
                <div key={i} className="flex">
                    {order.map(j => {
                        const square = String.fromCharCode(97 + j) + (8 - i) as Square;
                        const piece = board[i][j];
                        const background = square === from
                            ? "bg-[#f6f669]"
                            : (i + j) % 2 === 0 ? "bg-[#ebecd0]" : "bg-[#779556]";
                        const target = targets.includes(square) ? "ring-4 ring-inset ring-[#f6c945]" : "";

                        return (
                            <div
                                key={j}
                                data-square={square}
                                onClick={() => handleClick(square, piece?.color === color)}
                                className={`w-16 h-16 flex justify-center items-center ${background} ${target}`}
                            >
                                {piece && <img className="w-10" src={`/${piece.color === "b" ? piece.type : `${piece.type.toUpperCase()} copy`}.png`} />}
                            </div>
                        )
                    })}
                </div>
            ))}
        </div>
    )
}
