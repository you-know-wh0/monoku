import type { Grid } from './types';

export function getCandidates(g: Grid, r: number, c: number): Set<number> {
  const s = new Set([1,2,3,4,5,6,7,8,9]);
  for (let i = 0; i < 9; i++) { s.delete(g[r][i]); s.delete(g[i][c]); }
  const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
  for (let i = br; i < br + 3; i++) for (let j = bc; j < bc + 3; j++) s.delete(g[i][j]);
  return s;
}