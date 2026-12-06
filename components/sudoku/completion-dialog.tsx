'use client';
import type { Difficulty } from '@/lib/sudoku/types';

interface Props {
  open: boolean; difficulty: Difficulty;
  time: string; mistakes: number; hintsUsed: number;
  onNewGame: () => void;
}

export function CompletionDialog({ open, difficulty, time, mistakes, hintsUsed, onNewGame }: Props) {
  if (!open) return null;
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  return (
    <div className="ov o">
      <div className="dlg">
        <h2>Puzzle Solved</h2>
        <p style={{ fontSize: 13, color: 'var(--ts)', marginBottom: 12 }}>Here&apos;s your summary.</p>
        <div className="dr"><span>Difficulty</span><span>{cap(difficulty)}</span></div>
        <div className="dr"><span>Time</span><span>{time}</span></div>
        <div className="dr"><span>Mistakes</span><span>{mistakes}</span></div>
        <div className="dr" style={{ border: 0 }}><span>Hints Used</span><span>{hintsUsed}</span></div>
        <div className="da">
          <button className="btn p" onClick={onNewGame}>New Game</button>
        </div>
      </div>
    </div>
  );
}