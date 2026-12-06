'use client';
import { Sun, Moon } from 'lucide-react';
import type { Difficulty } from '@/lib/sudoku/types';

interface Props {
  difficulty: Difficulty; timerDisplay: string;
  mistakes: number; hintsUsed: number;
  theme: string;
  onNewGame: () => void; onToggleTheme: () => void;
}

export function GameHeader({ difficulty, timerDisplay, mistakes, hintsUsed, theme, onNewGame, onToggleTheme }: Props) {
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  return (
    <header>
      <div className="h-l">
        <span className="ti">MONOKU</span>
        <div className="sts">
          <span>{cap(difficulty)}</span>·<b>{timerDisplay}</b>·Mistakes <b>{mistakes}</b>·Hints <b>{hintsUsed}</b>
        </div>
      </div>
      <div className="h-r">
        <button className="btn" onClick={onNewGame}>New Game</button>
        <button className="btn ico" onClick={onToggleTheme} aria-label="Toggle theme">
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>
    </header>
  );
}