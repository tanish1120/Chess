import { useState } from "react";

const style = "h-12 w-full rounded-lg border px-5 font-medium transition-colors duration-150";

// Asks first, so a slip does not lose the game
export const ResignButton = ({onResign}: {onResign: () => void}) => {
    const [asking, setAsking] = useState(false);

    if (!asking) {
        return <button onClick={() => setAsking(true)} className={`${style} border-ink/20 hover:bg-paper`}>Resign</button>
    }
    return (
        <div className="flex gap-3">
            <button onClick={() => setAsking(false)} className={`${style} border-ink/20 hover:bg-paper`}>Cancel</button>
            <button onClick={onResign} className={`${style} border-clay bg-clay`}>Yes, resign</button>
        </div>
    )
}
