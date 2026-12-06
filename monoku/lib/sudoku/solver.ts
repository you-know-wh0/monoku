import type { Grid } from './types';
import { isValid } from './validation';

export const makeGrid = (): Grid =>
  Array.from({ length: 9 }, () => Array(9).fill(0));

export function solve(g: Grid): boolean {
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (!g[r][c]) {
    for (let n = 1; n <= 9; n++) if (isValid(g, r, c, n)) {
      g[r][c] = n;
      if (solve(g)) return true;
      g[r][c] = 0;
    }
    return false;
  }
  return true;
}

export function countSolutions(g: Grid, limit = 2): number {
  let ct = 0;
  const h = g.map(r => [...r]);
  (function bt() {
    for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (!h[r][c]) {
      for (let n = 1; n <= 9; n++) if (isValid(h, r, c, n)) {
        h[r][c] = n; bt(); h[r][c] = 0;
        if (ct >= limit) return;
      }
      return;
    }
    ct++;
  })();
  return ct;
}