import { TileType } from './TileTypes';
import { WORLD_COLS, WORLD_ROWS, WORLD_SEED } from '../config';

// Simple seeded pseudo-random — LCG, always the same world
class SeededRandom {
  private seed: number;
  constructor(seed: number) { this.seed = seed; }
  next(): number {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) & 0xffffffff;
    return (this.seed >>> 0) / 0xffffffff;
  }
}

export function generateWorldMap(): TileType[][] {
  const rng = new SeededRandom(WORLD_SEED);
  const map: TileType[][] = Array.from({ length: WORLD_ROWS }, () =>
    Array(WORLD_COLS).fill(TileType.GRASS)
  );

  // ── North-south stone road (the King's Highway) ──────────────────────────
  const roadCol = 22;
  for (let row = 0; row < WORLD_ROWS; row++) {
    map[row][roadCol]     = TileType.ROAD;
    map[row][roadCol + 1] = TileType.ROAD;
  }

  // ── East-west stone road (Market Road) ───────────────────────────────────
  const roadRow = 20;
  for (let col = 0; col < WORLD_COLS; col++) {
    map[roadRow][col]     = TileType.ROAD;
    map[roadRow + 1][col] = TileType.ROAD;
  }

  // ── Dirt paths branching off the main roads ───────────────────────────────
  for (let col = 0; col < roadCol; col++)        map[8][col] = TileType.DIRT;
  for (let col = roadCol + 2; col < WORLD_COLS; col++) map[35][col] = TileType.DIRT;
  for (let row = 0; row < roadRow; row++)        map[row][40] = TileType.DIRT;

  // ── Lake (top-right corner) ───────────────────────────────────────────────
  for (let row = 3; row <= 14; row++) {
    for (let col = 42; col <= 57; col++) {
      const dr = row - 8, dc = col - 50;
      if (dr * dr / 25 + dc * dc / 64 <= 1) map[row][col] = TileType.WATER;
    }
  }
  // Sandy beach around lake
  for (let row = 2; row <= 15; row++) {
    for (let col = 41; col <= 58; col++) {
      if (map[row][col] !== TileType.WATER && isAdjacentToWater(map, row, col)) {
        map[row][col] = TileType.SAND;
      }
    }
  }

  // ── River (lower-left to lower-right) ────────────────────────────────────
  let riverRow = 38;
  for (let col = 0; col < WORLD_COLS; col++) {
    if (col % 8 === 0) riverRow += (rng.next() > 0.5 ? 1 : -1);
    riverRow = Math.max(36, Math.min(42, riverRow));
    map[riverRow][col]     = TileType.WATER;
    if (riverRow + 1 < WORLD_ROWS) map[riverRow + 1][col] = TileType.WATER;
  }

  // ── Dense forest (left side, mid-height) ─────────────────────────────────
  for (let row = 22; row <= 37; row++) {
    for (let col = 0; col <= 18; col++) {
      if (map[row][col] === TileType.GRASS && rng.next() > 0.25) {
        map[row][col] = TileType.TREE;
      }
    }
  }
  // Sparse trees elsewhere
  for (let row = 0; row < WORLD_ROWS; row++) {
    for (let col = 0; col < WORLD_COLS; col++) {
      if (map[row][col] === TileType.GRASS && rng.next() > 0.92) {
        map[row][col] = TileType.TREE;
      }
    }
  }

  // ── Swamp (bottom-right) ──────────────────────────────────────────────────
  for (let row = 30; row <= 37; row++) {
    for (let col = 40; col < WORLD_COLS; col++) {
      if (map[row][col] === TileType.GRASS && rng.next() > 0.2) {
        map[row][col] = TileType.SWAMP;
      }
    }
  }

  // ── Rock outcrops ─────────────────────────────────────────────────────────
  const rockClusters = [
    [5, 10], [5, 11], [6, 10],
    [12, 30], [12, 31], [13, 31],
    [25, 50], [25, 51], [26, 50],
    [16, 8],  [17, 8],  [16, 9],
  ] as const;
  for (const [row, col] of rockClusters) {
    if (row < WORLD_ROWS && col < WORLD_COLS && map[row][col] !== TileType.ROAD) {
      map[row][col] = TileType.ROCK;
    }
  }

  // ── Ensure spawn area is always walkable ──────────────────────────────────
  for (let row = 3; row <= 7; row++) {
    for (let col = 3; col <= 9; col++) {
      if (map[row][col] !== TileType.ROAD && map[row][col] !== TileType.DIRT) {
        map[row][col] = TileType.GRASS;
      }
    }
  }

  return map;
}

function isAdjacentToWater(map: TileType[][], row: number, col: number): boolean {
  const dirs = [[-1,0],[1,0],[0,-1],[0,1]];
  for (const [dr, dc] of dirs) {
    const nr = row + dr, nc = col + dc;
    if (nr >= 0 && nr < WORLD_ROWS && nc >= 0 && nc < WORLD_COLS) {
      if (map[nr][nc] === TileType.WATER) return true;
    }
  }
  return false;
}
