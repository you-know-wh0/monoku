'use client';
import { PenLine, Eraser, Lightbulb, Undo2, Redo2, CheckSquare, Pause, Play } from 'lucide-react';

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
      <button className={`ab ${notesMode ? 'on' : ''}`} onClick={onToggleNotes}><PenLine size={15} />Notes</button>
      <button className="ab" onClick={onErase}><Eraser size={15} />Erase</button>
      <button className="ab" onClick={onHint}><Lightbulb size={15} />Hint</button>
      <button className="ab" disabled={!canUndo} onClick={onUndo}><Undo2 size={15} />Undo</button>
      <button className="ab" disabled={!canRedo} onClick={onRedo}><Redo2 size={15} />Redo</button>
      <button className="ab" onClick={onCheck}><CheckSquare size={15} />Check</button>
      <button className="ab" onClick={onTogglePause}>
        {paused ? <Play size={15} /> : <Pause size={15} />}
        {paused ? 'Resume' : 'Pause'}
      </button>
    </div>
  );
}