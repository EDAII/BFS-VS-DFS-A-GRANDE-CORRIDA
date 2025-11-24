export interface Coordinate {
  r: number;
  c: number;
}

export enum CellType {
  EMPTY = 'EMPTY',
  WALL = 'WALL',
  START = 'START',
  END = 'END',
}

export enum AlgorithmType {
  BFS = 'BFS',
  DFS = 'DFS',
}

export interface GridCellData {
  row: number;
  col: number;
  type: CellType;
  isVisitedBFS: boolean;
  isVisitedDFS: boolean;
  isPathBFS: boolean;
  isPathDFS: boolean;
  lastVisitedBy: 'BFS' | 'DFS' | null;
}

export type GridState = GridCellData[][];

export type AlgorithmGenerator = Generator<Coordinate, Coordinate[] | null, unknown>;

export interface AlgorithmResult {
  path: Coordinate[] | null;
}