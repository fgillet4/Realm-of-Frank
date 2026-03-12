import { TileType, TILE_WEIGHTS } from '../world/TileTypes';
import type { GridPos } from '../types';

/**
 * Weighted Dijkstra pathfinding on a tile grid.
 *
 * Returns the shortest-cost path as an array of GridPos from start to end
 * (inclusive of both), or null if no path exists.
 *
 * Uses a typed-array min-heap for O((V + E) log V) performance,
 * which keeps even 60×50 worlds snappy.
 */
export function dijkstra(
  grid: TileType[][],
  start: GridPos,
  end: GridPos
): GridPos[] | null {
  const rows = grid.length;
  const cols = grid[0].length;

  if (!inBounds(rows, cols, start) || !inBounds(rows, cols, end)) return null;
  if (!passable(grid, end)) return null;
  if (start.col === end.col && start.row === end.row) return [start];

  const n = rows * cols;
  const dist = new Float32Array(n).fill(Infinity);
  const prevIdx = new Int32Array(n).fill(-1);
  const visited = new Uint8Array(n);

  const idx = (r: number, c: number) => r * cols + c;

  dist[idx(start.row, start.col)] = 0;

  // Min-heap: [cost, row, col]
  const heap = new MinHeap();
  heap.push(0, start.row, start.col);

  const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]] as const;

  while (!heap.isEmpty()) {
    const [cost, r, c] = heap.pop()!;
    const i = idx(r, c);

    if (visited[i]) continue;
    visited[i] = 1;

    if (r === end.row && c === end.col) break;

    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc;
      if (!inBounds(rows, cols, { row: nr, col: nc })) continue;
      if (!passable(grid, { row: nr, col: nc })) continue;

      const ni = idx(nr, nc);
      if (visited[ni]) continue;

      const weight = TILE_WEIGHTS[grid[nr][nc]] as number;
      const newCost = cost + weight;

      if (newCost < dist[ni]) {
        dist[ni] = newCost;
        prevIdx[ni] = i;
        heap.push(newCost, nr, nc);
      }
    }
  }

  const endIdx = idx(end.row, end.col);
  if (dist[endIdx] === Infinity) return null;

  // Reconstruct path
  const path: GridPos[] = [];
  let cur = endIdx;
  while (cur !== -1) {
    const row = Math.floor(cur / cols);
    const col = cur % cols;
    path.unshift({ row, col });
    cur = prevIdx[cur];
  }

  return path;
}

// ── Helpers ────────────────────────────────────────────────────────────────

function inBounds(rows: number, cols: number, p: GridPos): boolean {
  return p.row >= 0 && p.row < rows && p.col >= 0 && p.col < cols;
}

function passable(grid: TileType[][], p: GridPos): boolean {
  return TILE_WEIGHTS[grid[p.row][p.col]] !== null;
}

// ── Binary min-heap ────────────────────────────────────────────────────────
// Stores [cost, row, col] tuples. Fast enough for grids up to ~200×200.

type HeapEntry = [number, number, number]; // [cost, row, col]

class MinHeap {
  private data: HeapEntry[] = [];

  push(cost: number, row: number, col: number): void {
    this.data.push([cost, row, col]);
    this._bubbleUp(this.data.length - 1);
  }

  pop(): HeapEntry | undefined {
    const top = this.data[0];
    const last = this.data.pop()!;
    if (this.data.length > 0) {
      this.data[0] = last;
      this._siftDown(0);
    }
    return top;
  }

  isEmpty(): boolean { return this.data.length === 0; }

  private _bubbleUp(i: number): void {
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.data[parent][0] <= this.data[i][0]) break;
      [this.data[parent], this.data[i]] = [this.data[i], this.data[parent]];
      i = parent;
    }
  }

  private _siftDown(i: number): void {
    const n = this.data.length;
    while (true) {
      let smallest = i;
      const l = 2 * i + 1, r = 2 * i + 2;
      if (l < n && this.data[l][0] < this.data[smallest][0]) smallest = l;
      if (r < n && this.data[r][0] < this.data[smallest][0]) smallest = r;
      if (smallest === i) break;
      [this.data[smallest], this.data[i]] = [this.data[i], this.data[smallest]];
      i = smallest;
    }
  }
}
