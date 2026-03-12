import Phaser from 'phaser';
import { TILE_SIZE } from '../config';
import { TileType, TILE_COLORS, TILE_BORDER_COLORS } from './TileTypes';

/**
 * Renders the tile grid onto a Phaser.GameObjects.Graphics object.
 * Separated from map data so the renderer can be swapped out for a
 * sprite-based tilemap renderer in the future without touching game logic.
 */
export class TileRenderer {
  private graphics: Phaser.GameObjects.Graphics;
  private grid: TileType[][];

  constructor(scene: Phaser.Scene, grid: TileType[][]) {
    this.grid = grid;
    this.graphics = scene.add.graphics();
    this.graphics.setDepth(0);
    this.drawAll();
  }

  drawAll(): void {
    this.graphics.clear();
    const rows = this.grid.length;
    const cols = this.grid[0].length;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        this._drawTile(col, row, this.grid[row][col]);
      }
    }
  }

  /** Redraw a single tile (e.g., after a world event changes it) */
  redrawTile(col: number, row: number): void {
    // For the static graphics approach, full redraw is simplest.
    // A sprite-based renderer could handle single-tile updates efficiently.
    this.drawAll();
  }

  /** Highlight a tile with an overlay color */
  drawHighlight(col: number, row: number, color: number, alpha = 0.4): Phaser.GameObjects.Graphics {
    const g = (this.graphics.scene as Phaser.Scene).add.graphics();
    g.fillStyle(color, alpha);
    g.fillRect(col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
    return g;
  }

  destroy(): void {
    this.graphics.destroy();
  }

  // ── Private ──────────────────────────────────────────────────────────────

  private _drawTile(col: number, row: number, type: TileType): void {
    const x = col * TILE_SIZE;
    const y = row * TILE_SIZE;
    const color = TILE_COLORS[type];
    const border = TILE_BORDER_COLORS[type];

    // Fill
    this.graphics.fillStyle(color, 1);
    this.graphics.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Detail: top/left edge highlight (gives a subtle 3D feel)
    this.graphics.fillStyle(0xffffff, 0.06);
    this.graphics.fillRect(x, y, TILE_SIZE, 1);
    this.graphics.fillRect(x, y, 1, TILE_SIZE);

    // Subtle grid line
    this.graphics.lineStyle(0.5, border, 0.3);
    this.graphics.strokeRect(x, y, TILE_SIZE, TILE_SIZE);

    // Tile-specific decorations
    this._drawDecoration(col, row, type);
  }

  private _drawDecoration(col: number, row: number, type: TileType): void {
    const x = col * TILE_SIZE;
    const y = row * TILE_SIZE;
    const cx = x + TILE_SIZE / 2;
    const cy = y + TILE_SIZE / 2;

    switch (type) {
      case TileType.WATER:
        // Subtle wave lines
        this.graphics.lineStyle(1, 0x3a9fd4, 0.3);
        this.graphics.beginPath();
        this.graphics.moveTo(x + 4,  cy - 3);
        this.graphics.lineTo(x + 14, cy - 1);
        this.graphics.moveTo(x + 18, cy + 3);
        this.graphics.lineTo(x + 28, cy + 1);
        this.graphics.strokePath();
        break;

      case TileType.TREE:
        // Small triangle "tree" silhouette
        this.graphics.fillStyle(0x2a6635, 0.8);
        this.graphics.fillTriangle(cx, y + 5, x + 5, y + TILE_SIZE - 5, x + TILE_SIZE - 5, y + TILE_SIZE - 5);
        break;

      case TileType.ROCK:
        // Boulder shape
        this.graphics.fillStyle(0x888e8e, 0.7);
        this.graphics.fillEllipse(cx, cy + 2, TILE_SIZE - 10, TILE_SIZE - 12);
        this.graphics.fillStyle(0xadb3b3, 0.5);
        this.graphics.fillEllipse(cx - 3, cy - 2, 8, 6);
        break;

      case TileType.ROAD:
        // Central strip
        this.graphics.fillStyle(0xd4cfc8, 0.25);
        this.graphics.fillRect(x + TILE_SIZE / 2 - 3, y, 6, TILE_SIZE);
        break;

      case TileType.SWAMP:
        // Dark puddle
        this.graphics.fillStyle(0x2a1f14, 0.4);
        this.graphics.fillEllipse(cx, cy + 4, TILE_SIZE - 14, 7);
        break;
    }
  }
}
