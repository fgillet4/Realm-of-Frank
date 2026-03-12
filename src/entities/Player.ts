import Phaser from 'phaser';
import { TILE_SIZE } from '../config';
import { TileType } from '../world/TileTypes';
import { SkillSystem } from '../systems/SkillSystem';
import { Entity } from './Entity';

/**
 * The player entity.
 * Extends Entity (which handles movement + container).
 * Owns a SkillSystem — no class, no preset build.
 */
export class Player extends Entity {
  readonly skills: SkillSystem;

  private body!: Phaser.GameObjects.Rectangle;
  private highlight!: Phaser.GameObjects.Rectangle;
  private shadow!: Phaser.GameObjects.Ellipse;

  // Bobbing animation state
  private bobTime = 0;

  constructor(scene: Phaser.Scene, col: number, row: number, grid: TileType[][]) {
    super(scene, 'player', col, row, grid);
    this.skills = new SkillSystem();
  }

  protected _buildVisual(): void {
    const s = TILE_SIZE;

    // Drop shadow
    this.shadow = this.scene.add.ellipse(0, s / 2 - 4, s - 8, 7, 0x000000, 0.35);

    // Body — light blue placeholder sprite
    this.body = this.scene.add.rectangle(0, -2, s - 10, s - 10, 0x4fc3f7);

    // Shine highlight
    this.highlight = this.scene.add.rectangle(-3, -5, 5, 5, 0xffffff, 0.4);

    this.container.add([this.shadow, this.body, this.highlight]);
  }

  protected _updateVisual(): void {
    // Subtle idle bob
    this.bobTime += 0.05;
    if (!this.movement.moving) {
      this.body.y = -2 + Math.sin(this.bobTime) * 1;
      this.highlight.y = -5 + Math.sin(this.bobTime) * 1;
    }

    // Squash/stretch while moving
    if (this.movement.moving) {
      this.body.scaleY = 1.05;
      this.body.scaleX = 0.95;
    } else {
      this.body.scaleY = 1;
      this.body.scaleX = 1;
    }
  }
}
