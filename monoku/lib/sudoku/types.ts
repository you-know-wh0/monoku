export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';
export type Grid = number[][];

export interface CellPosition { row: number; col: number; }

export interface HistoryEntry {
  grid: Grid;
  notes: Set<number>[][];
}

export interface HintResult {
  row: number; col: number; num: number;
  technique: string; region?: string;
}