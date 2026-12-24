import { useEffect, useRef } from "react";

export const MoveList = ({moves}: {moves: string[]}) => {
    const box = useRef<HTMLDivElement>(null);

    // Keep the newest move in view
    useEffect(() => {
        if (box.current) box.current.scrollTop = box.current.scrollHeight;
    }, [moves.length]);

    const rows = [];
    for (let i = 0; i < moves.length; i += 2) {
        rows.push(
            <li key={i} className="grid grid-cols-[2.5rem_1fr_1fr] items-center py-0.5">
                <span className="text-secondary">{i / 2 + 1}.</span>
                {[i, i + 1].map(n => moves[n] && (
                    <span key={n} className={`justify-self-start rounded px-2 py-0.5 ${n === moves.length - 1 ? "bg-amber" : ""}`}>
                        {moves[n]}
                    </span>
                ))}
            </li>
        );
    }

    return (
        <div ref={box} className="max-h-60 min-h-0 flex-1 overflow-y-auto lg:max-h-none">
            {rows.length ? <ol>{rows}</ol> : <p className="text-secondary">No moves yet</p>}
        </div>
    )
}
