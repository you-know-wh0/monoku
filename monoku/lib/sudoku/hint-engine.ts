import type { Grid, HintResult } from './types';
import { getCandidates } from './candidates';

export function findNakedSingle(g: Grid): HintResult | null {
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (!g[r][c]) {
    const s = getCandidates(g, r, c);
    if (s.size === 1) return { row: r, col: c, num: [...s][0], technique: 'Naked Single' };
  }
  return null;
}

export function findHiddenSingle(g: Grid): HintResult | null {
  for (let r = 0; r < 9; r++) for (let n = 1; n <= 9; n++) {
    if (g[r].includes(n)) continue;
    const pos: number[] = [];
    for (let c = 0; c < 9; c++) if (!g[r][c] && getCandidates(g, r, c).has(n)) pos.push(c);
    if (pos.length === 1) return { row: r, col: pos[0], num: n, technique: 'Hidden Single', region: `row ${r + 1}` };
  }
  for (let c = 0; c < 9; c++) for (let n = 1; n <= 9; n++) {
    let f = false;
    for (let r = 0; r < 9; r++) if (g[r][c] === n) f = true;
    if (f) continue;
    const pos: number[] = [];
    for (let r = 0; r < 9; r++) if (!g[r][c] && getCandidates(g, r, c).has(n)) pos.push(r);
    if (pos.length === 1) return { row: pos[0], col: c, num: n, technique: 'Hidden Single', region: `column ${c + 1}` };
  }
  for (let br = 0; br < 3; br++) for (let bc = 0; bc < 3; bc++) for (let n = 1; n <= 9; n++) {
    let f = false;
    for (let i = br*3; i < br*3+3; i++) for (let j = bc*3; j < bc*3+3; j++) if (g[i][j] === n) f = true;
    if (f) continue;
    const pos: [number,number][] = [];
    for (let i = br*3; i < br*3+3; i++) for (let j = bc*3; j < bc*3+3; j++)
      if (!g[i][j] && getCandidates(g, i, j).has(n)) pos.push([i, j]);
    if (pos.length === 1) return { row: pos[0][0], col: pos[0][1], num: n, technique: 'Hidden Single', region: `box ${br*3+bc+1}` };
  }
  return null;
}