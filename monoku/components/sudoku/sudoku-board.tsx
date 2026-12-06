'use client';
import { SudokuCell } from './sudoku-cell';
import type { Grid, CellPosition } from '@/lib/sudoku/types';

interface Props {
  grid: Grid; puzzle: Grid; notes: Set<number>[][];
  selected: CellPosition | null;
  conflicts: Set<string>; checkErrors: Set<string>;
  paused: boolean;
  onSelectCell: (r: number, c: number) => void;
}

export function SudokuBoard({ grid, puzzle, notes, selected, conflicts, checkErrors, paused, onSelectCell }: Props) {
  const sv = selected ? grid[selected.row][selected.col] : 0;

  return (
    <div className="board-wrap">
      <div id="bd">
        {Array.from({ length: 9 }, (_, r) =>
          Array.from({ length: 9 }, (_, c) => {
            const isSel = !!selected && selected.row === r && selected.col === c;
            const isHl = !!selected && !isSel && (
              r === selected.row || c === selected.col ||
              (Math.floor(r/3) === Math.floor(selected.row/3) && Math.floor(c/3) === Math.floor(selected.col/3))
            );
            const isSame = !isSel && !!sv && grid[r][c] === sv;
            return (
              <SudokuCell
                key={`${r}-${c}`}
                row={r} col={c}
                value={grid[r][c]}
                isClue={puzzle[r][c] !== 0}
                notes={notes[r][c]}
                isSelected={isSel}
                isHighlighted={isHl}
                isSameNum={isSame}
                isConflict={conflicts.has(`${r},${c}`)}
                isCheckError={checkErrors.has(`${r},${c}`)}
                onClick={() => onSelectCell(r, c)}
              />
            );
          })
        )}
      </div>
      {paused && <div className="pause-overlay">PAUSED</div>}
    </div>
  );
}