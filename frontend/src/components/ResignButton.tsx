import { useState } from "react";
import { Button } from "./Button";

// Asks first, so a slip does not lose the game
export const ResignButton = ({onResign}: {onResign: () => void}) => {
    const [asking, setAsking] = useState(false);

    if (!asking) {
        return <Button onClick={() => setAsking(true)}>Resign</Button>
    }
    return (
        <div className="flex flex-col gap-3">
            <Button onClick={() => setAsking(false)}>Cancel</Button>
            <Button onClick={onResign}>Yes, resign</Button>
        </div>
    )
}
