'use client';

interface Props {
  open: boolean;
  content: { technique: string; explanation: string } | null;
  canReveal: boolean;
  onClose: () => void; onReveal: () => void;
}

export function HintDialog({ open, content, canReveal, onClose, onReveal }: Props) {
  if (!open) return null;
  return (
    <div className="ov o" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="dlg">
        <h2>Hint</h2>
        {content && (
          <>
            <p className="htxt"><strong>{content.technique}</strong></p>
            <div className="hbx">{content.explanation}</div>
          </>
        )}
        <div className="da">
          <button className="btn" onClick={onClose}>Close</button>
          <button className="btn p" disabled={!canReveal} onClick={onReveal}>Reveal Answer</button>
        </div>
      </div>
    </div>
  );
}