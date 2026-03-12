import Phaser from 'phaser';
import { TILE_SIZE, PLAYER_BASE_SPEED } from '../config';
import { TILE_WEIGHTS } from '../world/TileTypes';
import { TileType } from '../world/TileTypes';
import { EventBus, Events } from '../events/EventBus';
import type { GridPos } from '../types';

/**
 * Handles smooth tile-to-tile movement for any game object.
 * Decoupled from Player so future entities (NPCs, monsters) can reuse it.
 *
 * Usage:
 *   const mover = new MovementSystem(scene, gameObject, grid, startCol, startRow);
 *   mover.setPath(path);        // from Dijkstra
 *   mover.update(delta);        // call every frame
 */
export class MovementSystem {
  private scene: Phaser.Scene;
  private target: Phaser.GameObjects.Components.Transform;
  private grid: TileType[][];

  col: number;
  row: number;

  private path: GridPos[] = [];
  private pathIndex = 0;

  private fromX = 0;
  private fromY = 0;
  private toX = 0;
  private toY = 0;
  private stepProgress = 0;
  private stepDuration = 0; // seconds

  private _moving = false;

  constructor(
    scene: Phaser.Scene,
    target: Phaser.GameObjects.Components.Transform,
    grid: TileType[][],
    startCol: number,
    startRow: number
  ) {
    this.scene = scene;
    this.target = target;
    this.grid = grid;
    this.col = startCol;
    this.row = startRow;

    const px = startCol * TILE_SIZE + TILE_SIZE / 2;
    const py = startRow * TILE_SIZE + TILE_SIZE / 2;
    this.target.setPosition(px, py);
    this.fromX = this.toX = px;
    this.fromY = this.toY = py;
  }

  setPath(path: GridPos[]): void {
    if (path.length < 2) return;
    // path[0] is current tile — skip it
    this.path = path.slice(1);
    this.pathIndex = 0;
    this._beginStep();
    EventBus.emit(Events.PATH_SET, path);
  }

  cancelPath(): void {
    this.path = [];
    this.pathIndex = 0;
    this._moving = false;
    // Snap to nearest completed tile
    this.col = Math.round((this.target.x - TILE_SIZE / 2) / TILE_SIZE);
    this.row = Math.round((this.target.y - TILE_SIZE / 2) / TILE_SIZE);
    this.target.setPosition(
      this.col * TILE_SIZE + TILE_SIZE / 2,
      this.row * TILE_SIZE + TILE_SIZE / 2
    );
    EventBus.emit(Events.PATH_CLEARED);
  }

  update(delta: number): void {
    if (!this._moving) return;

    this.stepProgress += (delta / 1000) / this.stepDuration;

    if (this.stepProgress >= 1) {
      this.stepProgress = 1;
      this.target.setPosition(this.toX, this.toY);

      EventBus.emit(Events.PLAYER_MOVED, { col: this.col, row: this.row });

      this.pathIndex++;
      this._beginStep();
    } else {
      this.target.x = Phaser.Math.Linear(this.fromX, this.toX, this.stepProgress);
      this.target.y = Phaser.Math.Linear(this.fromY, this.toY, this.stepProgress);
    }
  }

  get moving(): boolean { return this._moving; }

  getPos(): GridPos { return { col: this.col, row: this.row }; }

  // ── Private ──────────────────────────────────────────────────────────────

  private _beginStep(): void {
    if (this.pathIndex >= this.path.length) {
      this._moving = false;
      EventBus.emit(Events.PLAYER_ARRIVED, { col: this.col, row: this.row });
      return;
    }

    const next = this.path[this.pathIndex];
    this.fromX = this.target.x;
    this.fromY = this.target.y;
    this.toX = next.col * TILE_SIZE + TILE_SIZE / 2;
    this.toY = next.row * TILE_SIZE + TILE_SIZE / 2;
    this.stepProgress = 0;

    const weight = TILE_WEIGHTS[this.grid[next.row][next.col]] as number;
    // Time to cross one tile = tileSize / (baseSpeed / weight)
    this.stepDuration = (TILE_SIZE / PLAYER_BASE_SPEED) * weight;

    // Advance the "current grid pos" to the destination of this step
    this.col = next.col;
    this.row = next.row;
    this._moving = true;
  }
}
