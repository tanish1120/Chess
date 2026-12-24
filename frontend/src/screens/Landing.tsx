import { Chess } from "chess.js";
import { useNavigate } from "react-router-dom"
import { Button } from "../components/Button"
import { ChessBoard } from "../components/ChessBoard"

// Only for show: Morphy's "Opera Game", Paris 1858, after White's 7th move
const chess = new Chess();
"e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3".split(" ").forEach(move => chess.move(move));
const board = chess.board();

const STEPS = [
    { title: "Click Play", text: "No account needed. The first player gets the white pieces." },
    { title: "Wait for an opponent", text: "You are matched with the next person who clicks Play." },
    { title: "Take turns", text: "Every move shows on both boards right away." },
];

export const Landing = () =>{

    const navigate = useNavigate();

    return(
        <main className="mx-auto max-w-7xl px-6 pb-16">
            <section className="grid items-center gap-12 pb-20 pt-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
                <div>
                    <h1 className="font-serif text-5xl font-medium leading-[1.05] tracking-[-0.025em] md:text-7xl">
                        Play live chess in your browser
                    </h1>
                    <p className="mt-6 max-w-lg text-xl leading-8 text-secondary">
                        A simple board for two players. Open it, click Play and make your first move.
                    </p>
                    <div className="mt-10">
                        <Button onClick={() => navigate('/game')}>Play online</Button>
                    </div>
                </div>
                <div className="mx-auto w-full max-w-[540px] rounded-3xl bg-card p-6 sm:p-10 lg:mr-0">
                    <div className="rounded-xl bg-paper p-3 shadow-[0_8px_24px_rgb(20_20_19/0.08)]">
                        <ChessBoard chess={chess} board={board} color="w" myTurn={false} onMove={() => {}} />
                    </div>
                </div>
            </section>
            <ol className="grid gap-8 sm:grid-cols-3 sm:gap-6">
                {STEPS.map((step, i) => (
                    <li key={step.title} className="border-t border-ink pt-6">
                        <span aria-hidden className="font-serif text-6xl font-medium leading-none tracking-[-0.03em]">{i + 1}</span>
                        <h2 className="mt-4 font-serif text-2xl font-medium">{step.title}</h2>
                        <p className="mt-2 max-w-xs text-lg text-secondary">{step.text}</p>
                    </li>
                ))}
            </ol>
        </main>
    )
}
