import Phaser from 'phaser';
import { TILE_SIZE } from '../config';
import { TileType } from '../world/TileTypes';
import { MovementSystem } from '../systems/MovementSystem';
import type { GridPos } from '../types';

/**
 * Base class for all world entities (players, NPCs, monsters).
 * Owns a visual container and a MovementSystem.
 * Subclasses provide the visual and any extra behaviour.
 */
export abstract class Entity {
  readonly id: string;
  readonly container: Phaser.GameObjects.Container;
  readonly movement: MovementSystem;

  protected scene: Phaser.Scene;

  constructor(
    scene: Phaser.Scene,
    id: string,
    col: number,
    row: number,
    grid: TileType[][]
  ) {
    this.scene = scene;
    this.id = id;

    const x = col * TILE_SIZE + TILE_SIZE / 2;
    const y = row * TILE_SIZE + TILE_SIZE / 2;

    this.container = scene.add.container(x, y);
    this.container.setDepth(10);

    this._buildVisual();

    this.movement = new MovementSystem(scene, this.container, grid, col, row);
  }

  update(delta: number): void {
    this.movement.update(delta);
    this._updateVisual();
  }

  getGridPos(): GridPos {
    return this.movement.getPos();
  }

  destroy(): void {
    this.container.destroy();
  }

  /** Subclasses build their own visuals inside this.container */
  protected abstract _buildVisual(): void;

  /** Called every frame — subclasses can animate here */
  protected _updateVisual(): void {}
}
