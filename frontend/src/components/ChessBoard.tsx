import { Chess, Color, Square } from "chess.js"
import { useEffect, useState } from "react";
import { Piece } from "./Piece";

const label = "pointer-events-none absolute select-none text-[9px] font-medium leading-none text-ink/70 sm:text-xs sm:leading-none";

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
    const inCheck = chess.inCheck();
    const lastMove = chess.history({ verbose: true }).slice(-1)[0];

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
        <div className="grid aspect-square w-full grid-cols-8 grid-rows-8 overflow-hidden rounded-lg">
            {order.map(i => order.map(j => {
                const square = String.fromCharCode(97 + j) + (8 - i) as Square;
                const piece = board[i][j];
                const isTarget = targets.includes(square);
                const isLastMove = square === lastMove?.from || square === lastMove?.to;
                const isCheckedKing = inCheck && piece?.type === "k" && piece.color === chess.turn();
                const isDark = (i + j) % 2 === 1;
                const background = square === from
                    ? "bg-moss"
                    : isCheckedKing ? "bg-[#c22b2b]"
                    // Two shades, so a one-square move does not look like one long block
                    : isLastMove ? (isDark ? "bg-[#e6a94e]" : "bg-[#f5d898]")
                    : isDark ? "bg-clay" : "bg-cream";
                const canClick = myTurn && (piece?.color === color || isTarget);

                return (
                    <div
                        key={square}
                        data-square={square}
                        onClick={() => handleClick(square, piece?.color === color)}
                        className={`relative flex min-h-0 min-w-0 items-center justify-center ${background} ${canClick ? "cursor-pointer" : ""}`}
                    >
                        {/* Row numbers on the left edge, column letters on the bottom edge */}
                        {j === order[0] && <span className={`${label} left-[5%] top-[3%]`}>{8 - i}</span>}
                        {i === order[7] && <span className={`${label} bottom-[3%] right-[6%]`}>{square[0]}</span>}
                        {piece && <Piece type={piece.type} color={piece.color} className="size-[70%]" />}
                        {/* Dot: can move here. Circle: can take this piece. */}
                        {isTarget && (piece
                            ? <span className="absolute inset-[5%] rounded-full border-4 border-ink/50" />
                            : <span className="size-[26%] rounded-full bg-ink/40" />)}
                    </div>
                )
            }))}
        </div>
    )
}
