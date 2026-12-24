import { Piece } from "./Piece";

// A knight that goes around a 3x3 board in real knight moves.
// The animation itself is in index.css.
export const KnightLoader = ({className}: {className: string}) => (
    <div aria-hidden className={`relative grid aspect-square grid-cols-3 overflow-hidden rounded-lg ${className}`}>
        {Array.from({ length: 9 }, (_, i) => <span key={i} className={i % 2 ? "bg-clay" : "bg-cream"} />)}
        <span className="knight-path absolute left-0 top-0 size-1/3">
            <span className="knight-hop flex size-full items-center justify-center">
                <Piece type="n" color="b" className="size-[70%]" />
            </span>
        </span>
    </div>
)
