# Monoku

A clean, distraction-free Sudoku game built with Next.js, React, and TypeScript.
Monochrome design. Two themes. No clutter.

🔗 **Live:** [mon0ku.vercel.app](https://mon0ku.vercel.app)

---

## Features

- **Puzzle Generation** — Unique-solution puzzles across four difficulty levels (Easy, Medium, Hard, Expert) using randomized backtracking and solution counting
- **Interactive Board** — Click or arrow-key navigation, row/column/box highlighting, same-number highlighting, and live conflict detection
- **Notes Mode** — Toggle pencil marks with `N`; notes auto-clear from related cells when a final number is placed
- **Hint Engine** — Logical deductions using Naked Singles and Hidden Singles, with step-by-step explanations and a direct reveal fallback
- **Undo / Redo** — Full board and notes history; mistakes are permanent and never rolled back
- **Timer & Tracking** — Accurate elapsed timer with pause/resume, mistake counter, and hint counter
- **Light & Dark Theme** — Instant toggle, persisted in `localStorage`
- **Responsive** — Playable on desktop, tablet, and mobile

---

## Tech Stack

- [Next.js 15](https://nextjs.org/) with App Router
- [React 18](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)

---

## Getting Started

```bash
git clone https://github.com/you-know-wh0/monoku.git
cd monoku
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `1` – `9` | Enter number |
| `Backspace` / `Delete` | Erase cell |
| `N` | Toggle notes mode |
| `Arrow keys` | Navigate cells |
| `Ctrl + Z` | Undo |
| `Ctrl + Y` | Redo |

---

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

---

## Roadmap

I love playing Sudoku, so I decided to build my own version from scratch as a personal project. More features are planned for future versions. Contributions and suggestions are welcome.
