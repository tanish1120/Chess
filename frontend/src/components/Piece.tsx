import { Color, PieceSymbol } from "chess.js";
import {
    FaChessBishop,
    FaChessKing,
    FaChessKnight,
    FaChessPawn,
    FaChessQueen,
    FaChessRook,
} from "react-icons/fa6";

const ICONS = {
    k: FaChessKing,
    q: FaChessQueen,
    r: FaChessRook,
    b: FaChessBishop,
    n: FaChessKnight,
    p: FaChessPawn,
};

export const Piece = ({type, color, className}: {type: PieceSymbol, color: Color, className: string}) => {
    const Icon = ICONS[type];
    const isWhite = color === "w";

    return (
        <Icon
            className={`overflow-visible ${className}`}
            fill={isWhite ? "#fffdf8" : "#141413"}
            stroke="#141413"
            strokeWidth={isWhite ? 36 : 0}
            strokeLinejoin="round"
            style={{ paintOrder: "stroke" }}
        />
    )
}
