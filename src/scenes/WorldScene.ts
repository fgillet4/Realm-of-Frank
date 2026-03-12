import Phaser from 'phaser';
import { TILE_SIZE, WORLD_COLS, WORLD_ROWS } from '../config';
import { TileType, TILE_WEIGHTS } from '../world/TileTypes';
import { generateWorldMap } from '../world/WorldMap';
import { TileRenderer } from '../world/TileRenderer';
import { dijkstra } from '../systems/Dijkstra';
import { Player } from '../entities/Player';
import { EventBus, Events } from '../events/EventBus';
import type { GridPos } from '../types';

/**
 * WorldScene — the main game world.
 *
 * Responsibilities:
 *   - Hold the tile grid + renderer
 *   - Handle input and emit events via EventBus
 *   - Manage entities (player for now)
 *   - Provide the camera view of the world
 *
 * It does NOT directly know about UIScene — all cross-scene
 * communication goes through EventBus.
 */
export class WorldScene extends Phaser.Scene {
  private grid!: TileType[][];
  private tileRenderer!: TileRenderer;
  private player!: Player;

  // Visual layers (depth-managed)
  private pathGraphics!: Phaser.GameObjects.Graphics;
  private hoverGraphics!: Phaser.GameObjects.Graphics;
  private clickGraphics!: Phaser.GameObjects.Graphics;

  private currentPath: GridPos[] = [];
  private hoveredTile: GridPos | null = null;

  constructor() {
    super({ key: 'WorldScene' });
  }

  create(): void {
    // ── World ─────────────────────────────────────────────────────────────
    this.grid = generateWorldMap();

    const worldW = WORLD_COLS * TILE_SIZE;
    const worldH = WORLD_ROWS * TILE_SIZE;
    this.cameras.main.setBounds(0, 0, worldW, worldH);

    this.tileRenderer = new TileRenderer(this, this.grid);

    // Graphics layers (all above tiles, below entities)
    this.pathGraphics  = this.add.graphics().setDepth(5);
    this.hoverGraphics = this.add.graphics().setDepth(6);
    this.clickGraphics = this.add.graphics().setDepth(7);

    // ── Player ────────────────────────────────────────────────────────────
    this.player = new Player(this, 5, 5, this.grid);

    // Smooth camera follow
    this.cameras.main.startFollow(this.player.container, true, 0.08, 0.08);

    // ── Input ─────────────────────────────────────────────────────────────
    this.input.on('pointerdown', this._onPointerDown, this);
    this.input.on('pointermove', this._onPointerMove, this);

    this.input.keyboard?.on('keydown-ESC', () => {
      this.player.movement.cancelPath();
      this._clearPathGraphics();
    });

    // ── EventBus listeners ────────────────────────────────────────────────
    EventBus.on(Events.PLAYER_ARRIVED, () => this._clearPathGraphics());

    // ── Start UI overlay ──────────────────────────────────────────────────
    this.scene.launch('UIScene', { player: this.player, grid: this.grid });

    EventBus.emit(Events.SCENE_READY, { sceneName: 'WorldScene' });
  }

  update(_time: number, delta: number): void {
    this.player.update(delta);
    this._drawHover();
  }

  // ── Input handlers ────────────────────────────────────────────────────────

  private _onPointerDown(pointer: Phaser.Input.Pointer): void {
    const col = Math.floor(pointer.worldX / TILE_SIZE);
    const row = Math.floor(pointer.worldY / TILE_SIZE);

    if (!this._inBounds(col, row)) return;
    if (TILE_WEIGHTS[this.grid[row][col]] === null) return;

    EventBus.emit(Events.TILE_CLICKED, { col, row });

    const start = this.player.getGridPos();
    const path = dijkstra(this.grid, start, { col, row });

    if (path && path.length > 1) {
      this.currentPath = path;
      this.player.movement.setPath(path);
      this._drawPath(path);
      this._flashClickIndicator(col, row);
    }
  }

  private _onPointerMove(pointer: Phaser.Input.Pointer): void {
    const col = Math.floor(pointer.worldX / TILE_SIZE);
    const row = Math.floor(pointer.worldY / TILE_SIZE);

    if (this._inBounds(col, row)) {
      this.hoveredTile = { col, row };
    } else {
      this.hoveredTile = null;
    }

    EventBus.emit(Events.TILE_HOVERED, this.hoveredTile ? { ...this.hoveredTile, grid: this.grid } : null);
  }

  // ── Graphics helpers ───────────────────────────────────────────────────────

  private _drawPath(path: GridPos[]): void {
    this.pathGraphics.clear();
    for (let i = 1; i < path.length; i++) {
      const { col, row } = path[i];
      const x = col * TILE_SIZE + TILE_SIZE / 2;
      const y = row * TILE_SIZE + TILE_SIZE / 2;
      const alpha = 0.55 - (i / path.length) * 0.3;
      this.pathGraphics.fillStyle(0xffffff, alpha);
      this.pathGraphics.fillCircle(x, y, 2.5);
    }
  }

  private _drawHover(): void {
    this.hoverGraphics.clear();
    if (!this.hoveredTile) return;

    const { col, row } = this.hoveredTile;
    const passable = TILE_WEIGHTS[this.grid[row][col]] !== null;
    const color = passable ? 0xffffff : 0xff4444;

    this.hoverGraphics.lineStyle(1.5, color, 0.5);
    this.hoverGraphics.strokeRect(
      col * TILE_SIZE + 1,
      row * TILE_SIZE + 1,
      TILE_SIZE - 2,
      TILE_SIZE - 2
    );
  }

  private _flashClickIndicator(col: number, row: number): void {
    this.clickGraphics.clear();
    this.clickGraphics.setAlpha(1);
    this.clickGraphics.lineStyle(2, 0xffffff, 0.9);
    this.clickGraphics.strokeRect(
      col * TILE_SIZE + 2,
      row * TILE_SIZE + 2,
      TILE_SIZE - 4,
      TILE_SIZE - 4
    );
    this.tweens.add({
      targets: this.clickGraphics,
      alpha: 0,
      duration: 400,
      ease: 'Quad.easeOut',
      onComplete: () => this.clickGraphics.clear(),
    });
  }

  private _clearPathGraphics(): void {
    this.pathGraphics.clear();
    this.currentPath = [];
  }

  private _inBounds(col: number, row: number): boolean {
    return col >= 0 && col < WORLD_COLS && row >= 0 && row < WORLD_ROWS;
  }
}
