import type { Grid } from './types';

export function isValid(g: Grid, r: number, c: number, n: number): boolean {
  for (let i = 0; i < 9; i++) {
    if (i !== c && g[r][i] === n) return false;
    if (i !== r && g[i][c] === n) return false;
  }
  const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
  for (let i = br; i < br + 3; i++)
    for (let j = bc; j < bc + 3; j++)
      if ((i !== r || j !== c) && g[i][j] === n) return false;
  return true;
}

export function getConflicts(g: Grid): Set<string> {
  const s = new Set<string>();
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    if (!g[r][c]) continue;
    const v = g[r][c];
    for (let i = 0; i < 9; i++) {
      if (i !== c && g[r][i] === v) { s.add(`${r},${c}`); s.add(`${r},${i}`); }
      if (i !== r && g[i][c] === v) { s.add(`${r},${c}`); s.add(`${i},${c}`); }
    }
    const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
    for (let i = br; i < br + 3; i++) for (let j = bc; j < bc + 3; j++)
      if ((i !== r || j !== c) && g[i][j] === v) { s.add(`${r},${c}`); s.add(`${i},${j}`); }
  }
  return s;
}