'use client';
import { useState, useCallback, useRef,useEffect } from 'react';
import type { Grid, Difficulty, CellPosition, HistoryEntry } from '@/lib/sudoku/types';
import { generateSolvedGrid, generatePuzzle } from '@/lib/sudoku/generator';
import { getConflicts } from '@/lib/sudoku/validation';
import { findNakedSingle, findHiddenSingle } from '@/lib/sudoku/hint-engine';
import { makeGrid } from '@/lib/sudoku/solver';

const makeNotes = (): Set<number>[][] =>
  Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => new Set<number>()));
const cloneGrid = (g: Grid): Grid => g.map(r => [...r]);
const cloneNotes = (n: Set<number>[][]): Set<number>[][] => n.map(r => r.map(s => new Set(s)));
const snap = (g: Grid, n: Set<number>[][]): HistoryEntry => ({ grid: cloneGrid(g), notes: cloneNotes(n) });
const fmt = (ms: number) => {
  const s = Math.floor(ms / 1000), m = Math.floor(s / 60);
  return `${String(m).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`;
};

export function useSudokuGame() {
  const [grid, setGrid] = useState<Grid>(makeGrid);
  const [solution, setSolution] = useState<Grid>(makeGrid);
  const [puzzle, setPuzzle] = useState<Grid>(makeGrid);
  const [notes, setNotes] = useState<Set<number>[][]>(makeNotes);
  const [selected, setSelected] = useState<CellPosition | null>(null);
  const [notesMode, setNotesMode] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [mistakes, setMistakes] = useState(0);   // permanent — never undone
  const [hintsUsed, setHintsUsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [checkErrors, setCheckErrors] = useState<Set<string>>(new Set());
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [timerDisplay, setTimerDisplay] = useState('00:00');
  const [isGenerating, setIsGenerating] = useState(false);
  const [hintDialogOpen, setHintDialogOpen] = useState(false);
  const [completionOpen, setCompletionOpen] = useState(false);
  const [newGameOpen, setNewGameOpen] = useState(false);
  const [hintContent, setHintContent] = useState<{ technique: string; explanation: string } | null>(null);
  const [canRevealHint, setCanRevealHint] = useState(false);

  // Refs: current values accessible inside all callbacks without stale closures
  const solRef  = useRef<Grid>(makeGrid());
  const puzRef  = useRef<Grid>(makeGrid());
  const gRef    = useRef<Grid>(makeGrid());
  const nRef    = useRef<Set<number>[][]>(makeNotes());
  const selRef  = useRef<CellPosition | null>(null);
  const nmRef   = useRef(false);
  const pRef    = useRef(false);  // paused
  const doneRef = useRef(false);  // completed
  const histRef = useRef<HistoryEntry[]>([]);
  const futRef  = useRef<HistoryEntry[]>([]);
  const hCellRef = useRef<CellPosition | null>(null);
  const hAnsRef  = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const t0       = useRef(0);
  const pausedAt = useRef(0);
  const totPaused = useRef(0);

  const startInterval = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      if (!pRef.current && !doneRef.current)
        setTimerDisplay(fmt(Date.now() - t0.current - totPaused.current));
    }, 500);
  };
  
  useEffect(() => {
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  const sync = (g: Grid, n: Set<number>[][]) => {
    gRef.current = g; nRef.current = n;
    setGrid(cloneGrid(g)); setNotes(cloneNotes(n));
  };

  const pushHist = (g: Grid, n: Set<number>[][]) => {
    histRef.current.push(snap(g, n));
    futRef.current = [];
    setCanUndo(true); setCanRedo(false);
  };

  const startGame = useCallback((diff: Difficulty) => {
    setIsGenerating(true);
    setTimeout(() => {
      const sol = generateSolvedGrid();
      const puz = generatePuzzle(sol, diff);
      const g = puz.map(r => [...r]);
      const n = makeNotes();

      solRef.current = sol; puzRef.current = puz;
      gRef.current = g; nRef.current = n;
      selRef.current = null; nmRef.current = false;
      pRef.current = false; doneRef.current = false;
      histRef.current = []; futRef.current = [];
      hCellRef.current = null; hAnsRef.current = null;

      setSolution(sol); setPuzzle(puz); setGrid(g); setNotes(n);
      setSelected(null); setNotesMode(false); setDifficulty(diff);
      setMistakes(0); setHintsUsed(0);
      setPaused(false); setCompleted(false);
      setCheckErrors(new Set()); setCanUndo(false); setCanRedo(false);
      setTimerDisplay('00:00'); setHintDialogOpen(false);
      setCompletionOpen(false); setNewGameOpen(false);
      setIsGenerating(false);

      t0.current = Date.now(); totPaused.current = 0; pausedAt.current = 0;
      startInterval();
    }, 50);
  }, []);

  const selectCell = useCallback((row: number, col: number) => {
    if (pRef.current || doneRef.current) return;
    selRef.current = { row, col };
    setSelected({ row, col });
  }, []);

  const enterNumber = useCallback((num: number) => {
    if (!selRef.current || pRef.current || doneRef.current) return;
    const { row, col } = selRef.current;
    if (puzRef.current[row][col] !== 0) return;
    const g = gRef.current, n = nRef.current;

    if (nmRef.current) {
      if (g[row][col] !== 0) return;
      pushHist(g, n);
      const nn = cloneNotes(n);
      if (nn[row][col].has(num)) { nn[row][col].delete(num); }
      else { nn[row][col].add(num); }
      sync(g, nn);
    } else {
      if (g[row][col] === num) return;
      pushHist(g, n);
      const wasWrong = g[row][col] !== 0 && g[row][col] !== solRef.current[row][col];
      const ng = cloneGrid(g), nn = cloneNotes(n);
      ng[row][col] = num; nn[row][col].clear();
      for (let i = 0; i < 9; i++) { nn[row][i].delete(num); nn[i][col].delete(num); }
      const br = Math.floor(row/3)*3, bc = Math.floor(col/3)*3;
      for (let i = br; i < br+3; i++) for (let j = bc; j < bc+3; j++) nn[i][j].delete(num);
      sync(ng, nn);
      setCheckErrors(prev => { const s = new Set(prev); s.delete(`${row},${col}`); return s; });

      // Mistakes are permanent — not rolled back by undo
      if (num !== solRef.current[row][col] && !wasWrong) setMistakes(p => p + 1);

      let done = true;
      for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (ng[r][c] !== solRef.current[r][c]) { done = false; break; }
      if (done) {
        doneRef.current = true;
        if (timerRef.current) clearInterval(timerRef.current);
        setTimerDisplay(fmt(Date.now() - t0.current - totPaused.current));
        setCompleted(true);
        setTimeout(() => setCompletionOpen(true), 400);
      }
    }
  }, []);

  const erase = useCallback(() => {
    if (!selRef.current || pRef.current || doneRef.current) return;
    const { row, col } = selRef.current;
    if (puzRef.current[row][col] !== 0) return;
    const g = gRef.current, n = nRef.current;
    if (!g[row][col] && !n[row][col].size) return;
    pushHist(g, n);
    const ng = cloneGrid(g), nn = cloneNotes(n);
    ng[row][col] = 0; nn[row][col].clear();
    sync(ng, nn);
    setCheckErrors(prev => { const s = new Set(prev); s.delete(`${selRef.current!.row},${selRef.current!.col}`); return s; });
  }, []);

  const toggleNotes = useCallback(() => {
    if (pRef.current || doneRef.current) return;
    nmRef.current = !nmRef.current;
    setNotesMode(nmRef.current); 
  }, []);

  const undo = useCallback(() => {
    if (!histRef.current.length || doneRef.current || pRef.current) return;
    futRef.current.push(snap(gRef.current, nRef.current));
    const prev = histRef.current.pop()!;
    sync(prev.grid, prev.notes);
    setCheckErrors(new Set());
    setCanUndo(histRef.current.length > 0);
    setCanRedo(true);
    // Mistakes NOT restored — permanent
  }, []);

  const redo = useCallback(() => {
    if (!futRef.current.length || doneRef.current || pRef.current) return;
    histRef.current.push(snap(gRef.current, nRef.current));
    const next = futRef.current.pop()!;
    sync(next.grid, next.notes);
    setCheckErrors(new Set());
    setCanUndo(true);
    setCanRedo(futRef.current.length > 0);
  }, []);

  const check = useCallback(() => {
    if (pRef.current || doneRef.current) return;
    const errs = new Set<string>();
    const g = gRef.current;
    for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++)
      if (!puzRef.current[r][c] && g[r][c] && g[r][c] !== solRef.current[r][c]) errs.add(`${r},${c}`);
    setCheckErrors(errs);
  }, []);

  const togglePause = useCallback(() => {
    if (doneRef.current) return;
    if (pRef.current) {
      totPaused.current += Date.now() - pausedAt.current;
      pausedAt.current = 0; pRef.current = false;
      setPaused(false); startInterval();
    } else {
      pRef.current = true; pausedAt.current = Date.now();
      setPaused(true);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, []);
  

  const requestHint = useCallback(() => {
    if (pRef.current || doneRef.current) return;
    hCellRef.current = null; hAnsRef.current = null;
    const h = findNakedSingle(gRef.current) || findHiddenSingle(gRef.current);
    if (h) {
      hCellRef.current = { row: h.row, col: h.col };
      hAnsRef.current = h.num;
      selRef.current = hCellRef.current;
      setSelected(hCellRef.current);
      const exp = h.technique === 'Naked Single'
        ? `Cell (${h.row+1},${h.col+1}) has only one possible candidate: ${h.num}. All other values are blocked by its row, column, or 3×3 box.`
        : `In ${h.region}, the number ${h.num} can only go in cell (${h.row+1},${h.col+1}) — every other cell in that region is blocked.`;
      setHintContent({ technique: h.technique, explanation: exp });
      setCanRevealHint(true);
    } else {
      const sel = selRef.current;
      if (sel && !puzRef.current[sel.row][sel.col]) {
        hAnsRef.current = solRef.current[sel.row][sel.col];
        setCanRevealHint(true);
      } else {
        setCanRevealHint(false);
      }
      setHintContent({ technique: 'Direct Answer', explanation: 'No logical single found. Click Reveal Answer to fill the selected cell.' });
    }
    setHintDialogOpen(true);
  }, []);

  const revealHint = useCallback(() => {
    const target = hCellRef.current || selRef.current;
    if (!target || puzRef.current[target.row][target.col] !== 0) return;
    const ans = hAnsRef.current ?? solRef.current[target.row][target.col];
    pushHist(gRef.current, nRef.current);
    const ng = cloneGrid(gRef.current), nn = cloneNotes(nRef.current);
    ng[target.row][target.col] = ans;
    nn[target.row][target.col].clear();
    sync(ng, nn);
    setHintsUsed(p => p + 1);
    hCellRef.current = null; hAnsRef.current = null;
    setHintDialogOpen(false);

    let done = true;
    for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (ng[r][c] !== solRef.current[r][c]) { done = false; break; }
    if (done) {
      doneRef.current = true;
      if (timerRef.current) clearInterval(timerRef.current);
      setTimerDisplay(fmt(Date.now() - t0.current - totPaused.current));
      setCompleted(true);
      setTimeout(() => setCompletionOpen(true), 400);
    }
  }, []);

  const conflicts = getConflicts(grid);

  return {
    grid, puzzle, notes, selected, notesMode, difficulty,
    mistakes, hintsUsed, paused, completed, conflicts, checkErrors,
    canUndo, canRedo, timerDisplay, isGenerating, solution,
    hintDialogOpen, completionOpen, newGameOpen, hintContent, canRevealHint,
    startGame, selectCell, enterNumber, erase, toggleNotes,
    undo, redo, check, togglePause, requestHint, revealHint,
    openNewGame: () => setNewGameOpen(true),
    closeNewGame: () => setNewGameOpen(false),
    closeHint: () => setHintDialogOpen(false),
    closeCompletion: () => setCompletionOpen(false),
  };
}