import { Coordinate, CellType, GridCellData } from '../types';
export function* dfsFindPath(
  grid: GridCellData[][],
  startNode: Coordinate,
  endNode: Coordinate
): Generator<Coordinate, Coordinate[] | null, unknown> {
  const rows = grid.length;
  const cols = grid[0].length;

  const stack: Coordinate[] = [startNode];
  
  const visited = new Set<string>();
  
  const parentMap = new Map<string, Coordinate>();

  const dr = [-1, 0, 1, 0];
  const dc = [0, 1, 0, -1];

  while (stack.length > 0) {
    const current = stack.pop()!;
    const { r, c } = current;
    const key = `${r},${c}`;

    if (!visited.has(key)) {
      visited.add(key);

      if (r !== startNode.r || c !== startNode.c) {
        yield current;
      }

      if (r === endNode.r && c === endNode.c) {
        return reconstructPath(parentMap, endNode);
      }

      for (let i = 0; i < 4; i++) {
        const nr = r + dr[i];
        const nc = c + dc[i];
        const nKey = `${nr},${nc}`;

        if (
          nr >= 0 &&
          nr < rows &&
          nc >= 0 &&
          nc < cols &&
          grid[nr][nc].type !== CellType.WALL &&
          !visited.has(nKey)
        ) {
          if (!parentMap.has(nKey)) {
             parentMap.set(nKey, current);
          }
          stack.push({ r: nr, c: nc });
        }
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
