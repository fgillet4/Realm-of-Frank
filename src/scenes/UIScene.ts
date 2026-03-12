import Phaser from 'phaser';
import { TileType, TILE_NAMES, TILE_SPEED_LABELS } from '../world/TileTypes';
import { EventBus, Events } from '../events/EventBus';
import { SkillDefinitions } from '../skills/SkillRegistry';
import type { Player } from '../entities/Player';
import type { SkillState } from '../types';

/**
 * UIScene — the fixed HUD overlay.
 *
 * Receives data exclusively through EventBus — no direct scene references.
 * Adding new HUD panels = add a new _buildXxxPanel() method and call it.
 */
export class UIScene extends Phaser.Scene {
  private player!: Player;
  private tileInfoName!: Phaser.GameObjects.Text;
  private tileInfoSpeed!: Phaser.GameObjects.Text;
  private tileCoords!: Phaser.GameObjects.Text;

  // Skill bar rows — keyed by skill id
  private skillRows = new Map<string, {
    levelText: Phaser.GameObjects.Text;
    bar: Phaser.GameObjects.Rectangle;
    barBg: Phaser.GameObjects.Rectangle;
  }>();

  constructor() {
    super({ key: 'UIScene' });
  }

  init(data: { player: Player }): void {
    this.player = data.player;
  }

  create(): void {
    const { width, height } = this.cameras.main;

    this._buildTitleBar();
    this._buildTileInfo(height);
    this._buildSkillPanel(width);
    this._subscribeEvents();
  }

  // ── Panel builders ────────────────────────────────────────────────────────

  private _buildTitleBar(): void {
    this.add.rectangle(0, 0, 280, 32, 0x000000, 0.65).setOrigin(0, 0);
    this.add.text(10, 7, '🏰  Realm of Frank   ·  Click to move  ·  ESC to stop', {
      fontSize: '11px',
      color: '#888888',
      fontFamily: 'monospace',
    });
  }

  private _buildTileInfo(height: number): void {
    const panelH = 52;
    this.add.rectangle(0, height - panelH, 220, panelH, 0x000000, 0.70).setOrigin(0, 0);

    this.tileInfoName = this.add.text(10, height - panelH + 8, '', {
      fontSize: '13px', color: '#e0e0e0', fontFamily: 'monospace',
    });
    this.tileInfoSpeed = this.add.text(10, height - panelH + 25, '', {
      fontSize: '11px', color: '#aaaaaa', fontFamily: 'monospace',
    });
    this.tileCoords = this.add.text(10, height - panelH + 38, '', {
      fontSize: '10px', color: '#666666', fontFamily: 'monospace',
    });
  }

  private _buildSkillPanel(width: number): void {
    const panelW = 150;
    const rowH = 28;
    const panelH = SkillDefinitions.length * rowH + 36;
    const x = width - panelW;
    const y = 46;

    this.add.rectangle(x, y, panelW, panelH, 0x000000, 0.72).setOrigin(0, 0);
    this.add.text(x + panelW / 2, y + 10, 'SKILLS', {
      fontSize: '11px', color: '#666666', fontFamily: 'monospace',
    }).setOrigin(0.5, 0);

    SkillDefinitions.forEach((def, i) => {
      const sy = y + 28 + i * rowH;

      // Icon + name
      this.add.text(x + 8, sy + rowH / 2, `${def.icon} ${def.name}`, {
        fontSize: '11px', color: '#cccccc', fontFamily: 'monospace',
      }).setOrigin(0, 0.5);

      // Level text (right-aligned)
      const levelText = this.add.text(x + panelW - 8, sy + rowH / 2 - 5, 'Lv 1', {
        fontSize: '11px', color: '#4fc3f7', fontFamily: 'monospace',
      }).setOrigin(1, 0.5);

      // XP progress bar
      const barX = x + 8;
      const barY = sy + rowH / 2 + 6;
      const barW = panelW - 16;
      const barH = 3;

      const barBg = this.add.rectangle(barX, barY, barW, barH, 0x333333).setOrigin(0, 0.5);
      const bar   = this.add.rectangle(barX, barY, 1, barH, def.color).setOrigin(0, 0.5);

      this.skillRows.set(def.id, { levelText, bar, barBg });
    });
  }

  // ── Event subscriptions ───────────────────────────────────────────────────

  private _subscribeEvents(): void {
    EventBus.on(Events.TILE_HOVERED, (data: { col: number; row: number; grid: TileType[][] } | null) => {
      if (!data) {
        this.tileInfoName.setText('');
        this.tileInfoSpeed.setText('');
        this.tileCoords.setText('');
        return;
      }
      const type = data.grid[data.row][data.col];
      this.tileInfoName.setText(TILE_NAMES[type]);
      this.tileInfoSpeed.setText(TILE_SPEED_LABELS[type]);
      this.tileCoords.setText(`[${data.col}, ${data.row}]`);
    });

    EventBus.on(Events.SKILL_XP_GAINED, ({ skillId, state }: { skillId: string; amount: number; state: SkillState }) => {
      this._updateSkillRow(skillId, state);
    });

    EventBus.on(Events.SKILL_LEVELED_UP, ({ skillId, newLevel }: { skillId: string; newLevel: number }) => {
      this._flashLevelUp(skillId, newLevel);
    });
  }

  private _updateSkillRow(skillId: string, state: SkillState): void {
    const row = this.skillRows.get(skillId);
    if (!row) return;

    const { width } = this.cameras.main;
    const panelW = 150;
    const barMaxW = panelW - 16;

    row.levelText.setText(`Lv ${state.level}`);

    const progress = this.player.skills.getLevelProgress(skillId);
    row.bar.width = Math.max(1, barMaxW * progress);
  }

  private _flashLevelUp(skillId: string, newLevel: number): void {
    const row = this.skillRows.get(skillId);
    if (!row) return;

    row.levelText.setText(`Lv ${newLevel}`);

    // Flash gold
    this.tweens.add({
      targets: row.levelText,
      alpha: 0,
      duration: 150,
      yoyo: true,
      repeat: 3,
      onComplete: () => row.levelText.setAlpha(1),
    });
  }
}
