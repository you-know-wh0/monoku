'use client';
import { useEffect, useRef, useState } from 'react';
import { useSudokuGame } from '@/hooks/use-sudoku-game';
import { useTheme } from '@/hooks/use-theme';
import { GameHeader } from './game-header';
import { SudokuBoard } from './sudoku-board';
import { NumberPad } from './number-pad';
import { GameControls } from './game-controls';
import { HintDialog } from './hint-dialog';
import { CompletionDialog } from './completion-dialog';
import type { Difficulty } from '@/lib/sudoku/types';

export function SudokuGame() {
  const game = useSudokuGame();
  const { theme, toggle } = useTheme();
  const [pendingDiff, setPendingDiff] = useState<Difficulty>('easy');
  const gameRef = useRef(game);
  useEffect(() => {
    gameRef.current = game;
  });

  // Start first game once on mount
  useEffect(() => {
    gameRef.current.startGame('easy');
  }, []);

  // Keyboard handler — stable, uses ref so never re-attaches
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const g = gameRef.current;
      // Block input when any dialog is open
      if (g.newGameOpen || g.hintDialogOpen) return;
      if (e.ctrlKey && e.key === 'z') { e.preventDefault(); g.undo(); return; }
      if (e.ctrlKey && e.key === 'y') { e.preventDefault(); g.redo(); return; }
      if (e.key >= '1' && e.key <= '9') { g.enterNumber(parseInt(e.key)); return; }
      if (e.key === 'Backspace' || e.key === 'Delete') { g.erase(); return; }
      if (e.key === 'n' || e.key === 'N') { g.toggleNotes(); return; }
      const dirs: Record<string, [number, number]> = {
        ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
      };
      if (dirs[e.key] && g.selected) {
        e.preventDefault();
        const [dr, dc] = dirs[e.key];
        g.selectCell(
          Math.max(0, Math.min(8, g.selected.row + dr)),
          Math.max(0, Math.min(8, g.selected.col + dc))
        );
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []); // runs once — stable via ref

  return (
    <>
      <GameHeader
        difficulty={game.difficulty}
        timerDisplay={game.timerDisplay}
        mistakes={game.mistakes}
        hintsUsed={game.hintsUsed}
        theme={theme}
        onNewGame={game.openNewGame}
        onToggleTheme={toggle}
      />

      <main>
        <SudokuBoard
          grid={game.grid} puzzle={game.puzzle} notes={game.notes}
          selected={game.selected} conflicts={game.conflicts}
          checkErrors={game.checkErrors} paused={game.paused}
          onSelectCell={game.selectCell}
        />
        <div className="sb">
          <div>
            <div className="lbl">Numbers</div>
            <NumberPad grid={game.grid} onEnter={game.enterNumber} />
          </div>
          <div>
            <div className="lbl">Actions</div>
            <GameControls
              notesMode={game.notesMode} paused={game.paused}
              canUndo={game.canUndo} canRedo={game.canRedo}
              onToggleNotes={game.toggleNotes} onErase={game.erase}
              onHint={game.requestHint} onUndo={game.undo} onRedo={game.redo}
              onCheck={game.check} onTogglePause={game.togglePause}
            />
          </div>
        </div>
      </main>

      {game.newGameOpen && (
        <div className="ov o"
          onClick={e => { if (e.target === e.currentTarget) game.closeNewGame(); }}>
          <div className="dlg">
            <h2>New Game</h2>
            <div className="dg">
              {(['easy','medium','hard','expert'] as Difficulty[]).map(d => (
                <button key={d}
                  className={`db ${pendingDiff === d ? 'on' : ''}`}
                  onClick={() => setPendingDiff(d)}>
                  {d.charAt(0).toUpperCase() + d.slice(1)}
                </button>
              ))}
            </div>
            <div className="da">
              <button className="btn" onClick={game.closeNewGame}>Cancel</button>
              <button className="btn p"
                onClick={() => game.startGame(pendingDiff)}>
                {game.isGenerating ? 'Generating…' : 'Start'}
              </button>
            </div>
          </div>
        </div>
      )}

      <HintDialog
        open={game.hintDialogOpen} content={game.hintContent}
        canReveal={game.canRevealHint}
        onClose={game.closeHint} onReveal={game.revealHint}
      />
      <CompletionDialog
        open={game.completionOpen} difficulty={game.difficulty}
        time={game.timerDisplay} mistakes={game.mistakes}
        hintsUsed={game.hintsUsed}
        onNewGame={() => { game.closeCompletion(); game.openNewGame(); }}
      />
    </>
  );
}