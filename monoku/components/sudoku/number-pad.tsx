'use client';
import type { Grid } from '@/lib/sudoku/types';

interface Props { grid: Grid; onEnter: (n: number) => void; }

export function NumberPad({ grid, onEnter }: Props) {
  return (
    <div id="np">
      {[1,2,3,4,5,6,7,8,9].map(n => {
        let ct = 0;
        for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (grid[r][c] === n) ct++;
        return (
          <button key={n} className="nb" disabled={ct >= 9} onClick={() => onEnter(n)}>
            {n}<span className="ns">{ct}/9</span>
          </button>
        );
      })}
    </div>
  );
}