import type { Grid, Difficulty } from './types';
import { makeGrid } from './solver';
import { isValid } from './validation';
import { countSolutions } from './solver';

export function shuffle<T>(a: T[]): T[] {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateSolvedGrid(): Grid {
  const g = makeGrid();
  (function bt(): boolean {
    for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (!g[r][c]) {
      for (const n of shuffle([1,2,3,4,5,6,7,8,9])) if (isValid(g, r, c, n)) {
        g[r][c] = n;
        if (bt()) return true;
        g[r][c] = 0;
      }
      return false;
    }
    return true;
  })();
  return g;
}

const RANGES: Record<Difficulty, [number, number]> = {
  easy: [40, 45], medium: [35, 39], hard: [30, 34], expert: [26, 29],
};

export function generatePuzzle(solution: Grid, difficulty: Difficulty): Grid {
  const [min, max] = RANGES[difficulty];
  const target = min + Math.floor(Math.random() * (max - min + 1));
  const p = solution.map(r => [...r]);
  for (const idx of shuffle([...Array(81).keys()])) {
    const r = Math.floor(idx / 9), c = idx % 9;
    if (!p[r][c]) continue;
    let cl = 0;
    for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if (p[i][j]) cl++;
    if (cl - 1 < min) continue;
    const bk = p[r][c]; p[r][c] = 0;
    if (countSolutions(p) !== 1) p[r][c] = bk;
    let nc = 0;
    for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if (p[i][j]) nc++;
    if (nc <= target) break;
  }
  return p;
}