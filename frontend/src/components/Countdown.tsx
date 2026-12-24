import { useEffect, useState } from "react";

// Only shows the time. The server decides when it has really run out.
export const Countdown = ({ms}: {ms: number}) => {
    const [left, setLeft] = useState(ms);

    useEffect(() => {
        const end = Date.now() + ms;
        const timer = setInterval(() => setLeft(Math.max(0, end - Date.now())), 250);
        return () => clearInterval(timer);
    }, [ms]);

    const seconds = Math.ceil(left / 1000);
    return (
        <span className={`tabular-nums ${seconds <= 30 ? "text-[#c22b2b]" : "text-secondary"}`}>
            {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
        </span>
    )
}
