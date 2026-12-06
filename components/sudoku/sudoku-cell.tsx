'use client';

interface Props {
  row: number; col: number;
  value: number; isClue: boolean;
  notes: Set<number>;
  isSelected: boolean;
  isHighlighted: boolean;
  isSameNum: boolean;
  isConflict: boolean;
  isCheckError: boolean;
  onClick: () => void;
}

export function SudokuCell({
  row, col, value, isClue, notes,
  isSelected, isHighlighted, isSameNum,
  isConflict, isCheckError, onClick
}: Props) {
  const cls = [
    'cell',
    col === 2 || col === 5 ? 'bR' : '',
    row === 2 || row === 5 ? 'bB' : '',
    isSelected ? 'sel' : isSameNum ? 'hs' : isHighlighted ? 'hl' : '',
    isConflict || isCheckError ? 'cf' : '',
    isClue ? 'clue' : value ? 'ply' : '',
    isCheckError ? 'cerr' : '',
  ].filter(Boolean).join(' ');

  return (
    <div className={cls} onClick={onClick}>
      {value ? (
        <span>{value}</span>
      ) : notes.size > 0 ? (
        <div className="ng">
          {[1,2,3,4,5,6,7,8,9].map(n => (
            <div key={n} className="nn">{notes.has(n) ? n : ''}</div>
          ))}
        </div>
      ) : null}
    </div>
  );
}