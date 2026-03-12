import Phaser from 'phaser';

/**
 * BootScene — asset loading.
 * All assets go in preload(). When ready, transitions to WorldScene.
 * For the prototype there are no external assets; future sprites load here.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const { width, height } = this.cameras.main;

    // Loading bar
    const barBg = this.add.rectangle(width / 2, height / 2, 320, 14, 0x222222);
    const barFill = this.add.rectangle(width / 2 - 160, height / 2, 0, 14, 0x4fc3f7).setOrigin(0, 0.5);

    this.add.text(width / 2, height / 2 - 36, '🏰  Realm of Frank', {
      fontSize: '28px',
      color: '#ffffff',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    const subText = this.add.text(width / 2, height / 2 + 28, 'Loading world…', {
      fontSize: '13px',
      color: '#888888',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.load.on('progress', (value: number) => {
      barFill.width = 320 * value;
    });

    this.load.on('complete', () => {
      subText.setText('Ready.');
    });

    // ── Future assets load here ─────────────────────────────────────
    // this.load.image('player', 'assets/sprites/player.png');
    // this.load.tilemapTiledJSON('world', 'assets/tilemaps/world.json');
  }

  create(): void {
    this.scene.start('WorldScene');
  }
}
