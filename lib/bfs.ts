import { Coordinate, CellType, GridCellData } from '../types';
export function* bfsFindPath(
  grid: GridCellData[][],
  startNode: Coordinate,
  endNode: Coordinate
): Generator<Coordinate, Coordinate[] | null, unknown> {
  const rows = grid.length;
  const cols = grid[0].length;
  
  const queue: Coordinate[] = [startNode];
  
  const visited = new Set<string>();
  visited.add(`${startNode.r},${startNode.c}`);
  
  const parentMap = new Map<string, Coordinate>();

  const dr = [-1, 1, 0, 0];
  const dc = [0, 0, -1, 1];

  while (queue.length > 0) {
    const current = queue.shift()!;
    const { r, c } = current;

    if (r !== startNode.r || c !== startNode.c) {
      yield current;
    }

    if (r === endNode.r && c === endNode.c) {
      return reconstructPath(parentMap, endNode);
    }

    for (let i = 0; i < 4; i++) {
      const nr = r + dr[i];
      const nc = c + dc[i];
      const key = `${nr},${nc}`;

      if (
        nr >= 0 &&
        nr < rows &&
        nc >= 0 &&
        nc < cols &&
        grid[nr][nc].type !== CellType.WALL &&
        !visited.has(key)
      ) {
        visited.add(key);
        parentMap.set(key, current);
        queue.push({ r: nr, c: nc });
      }
    }
  }

  return null;
}

function reconstructPath(parentMap: Map<string, Coordinate>, endNode: Coordinate): Coordinate[] {
  const path: Coordinate[] = [];
  let curr: Coordinate | undefined = endNode;
  
  while (curr) {
    path.unshift(curr);
    curr = parentMap.get(`${curr.r},${curr.c}`);
  }
  return path;
}
