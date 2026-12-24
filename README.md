# Chess King

A real-time chess game for two players, right in the browser. Click Play, get matched with the next player and start. No account needed.

**Play it live:** https://chess.tanish.space

## Features

- Live moves on both boards over WebSockets
- Every move checked on the server with chess.js
- Possible moves, last move and check shown on the board
- Checkmate, draw, resign and opponent-left endings
- 3 minutes for each move, or the other player wins
- Move list and captured pieces
- Board flips for black, and works on phones

## Built with

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend:** Node.js, TypeScript, ws
- **Chess rules:** chess.js

## Run it locally

You need Node.js (tested with version 22).

```bash
git clone https://github.com/tanish1120/Chess.git
cd Chess
```

Start the backend:

```bash
cd backend1
npm install
npm run dev
```

Start the frontend in a second terminal, from the `Chess` folder:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in two tabs and click **Play** in both.
