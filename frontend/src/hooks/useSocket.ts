import { useEffect, useState } from "react"

// Set VITE_WS_URL when the server is not on this computer (see .env.example)
const WS_URL = import.meta.env.VITE_WS_URL || "ws://localhost:8080";
const RETRY_AFTER_MS = 2000;

// The open connection, or null while connecting. Keeps trying until it works.
export const useSocket = () => {
    const [socket, setSocket] = useState<WebSocket | null>(null);

    useEffect(() => {
        let ws: WebSocket;
        let retry: ReturnType<typeof setTimeout>;

        const connect = () => {
            ws = new WebSocket(WS_URL);
            ws.onopen = () => setSocket(ws);
            ws.onclose = () => {
                setSocket(null);
                retry = setTimeout(connect, RETRY_AFTER_MS);
            }
        }
        connect();

        return () => {
            clearTimeout(retry);
            ws.onopen = null;
            ws.onclose = null;
            ws.close();
        }
    }, [])
    return socket;
}
