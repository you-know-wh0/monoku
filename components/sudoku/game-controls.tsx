'use client';

interface Props {
  notesMode: boolean; paused: boolean;
  canUndo: boolean; canRedo: boolean;
  onToggleNotes: () => void; onErase: () => void;
  onHint: () => void; onUndo: () => void; onRedo: () => void;
  onCheck: () => void; onTogglePause: () => void;
}

export function GameControls({ notesMode, paused, canUndo, canRedo, onToggleNotes, onErase, onHint, onUndo, onRedo, onCheck, onTogglePause }: Props) {
  return (
    <div className="ag">
      <button className={`ab ${notesMode ? 'on' : ''}`} onClick={onToggleNotes}><span className="ai">✎</span>Notes</button>
      <button className="ab" onClick={onErase}><span className="ai">⌫</span>Erase</button>
      <button className="ab" onClick={onHint}><span className="ai">?</span>Hint</button>
      <button className="ab" disabled={!canUndo} onClick={onUndo}><span className="ai">↩</span>Undo</button>
      <button className="ab" disabled={!canRedo} onClick={onRedo}><span className="ai">↪</span>Redo</button>
      <button className="ab" onClick={onCheck}><span className="ai">✓</span>Check</button>
      <button className="ab" onClick={onTogglePause}>
        <span className="ai">{paused ? '▶' : '⏸'}</span>{paused ? 'Resume' : 'Pause'}
      </button>
    </div>
  );
}