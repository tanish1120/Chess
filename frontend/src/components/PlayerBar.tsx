import { Color, PieceSymbol } from "chess.js";
import { Piece } from "./Piece";

// A player's name, a dot and the time left when it is their turn, and the pieces they have taken
export const PlayerBar = ({name, active, countdown, taken, takenColor}: {
    name: string;
    active: boolean;
    countdown: React.ReactNode;
    taken: PieceSymbol[];
    takenColor: Color;
}) => (
    <div className="flex h-10 items-center justify-between gap-4 px-1">
        <span className="flex items-center gap-2 font-medium">
            <span className={`size-2.5 rounded-full ${active ? "bg-clay" : "bg-ink/15"}`} />
            {name}
            {active && countdown}
        </span>
        <span className="flex items-center gap-0.5">
            {taken.map((type, i) => <Piece key={i} type={type} color={takenColor} className="size-4 sm:size-5" />)}
        </span>
    </div>
)
