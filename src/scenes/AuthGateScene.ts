import Phaser from 'phaser';

const API = 'https://frankstation.org/api/auth';

/**
 * AuthGateScene — shown before the game loads.
 * Checks FrankStation fs_token → realmoffrank-access.
 * If no access, shows invite code input.
 * On success, transitions to BootScene.
 */
export class AuthGateScene extends Phaser.Scene {
  constructor() {
    super({ key: 'AuthGateScene' });
  }

  async create(): Promise<void> {
    const { width, height } = this.cameras.main;
    const cx = width / 2;
    const cy = height / 2;

    // Background
    this.add.rectangle(cx, cy, width, height, 0x0a0a0a);

    // Title
    this.add.text(cx, cy - 120, '🏰', { fontSize: '64px' }).setOrigin(0.5);
    this.add.text(cx, cy - 50, 'Realm of Frank', {
      fontSize: '32px', color: '#c084fc', fontFamily: 'monospace', fontStyle: 'bold',
    }).setOrigin(0.5);

    const statusText = this.add.text(cx, cy, 'Checking access…', {
      fontSize: '14px', color: '#888888', fontFamily: 'monospace',
    }).setOrigin(0.5);

    const token = localStorage.getItem('fs_token');

    if (!token) {
      this._showNotLoggedIn(cx, cy, statusText);
      return;
    }

    try {
      const res = await fetch(`${API}/realmoffrank-access`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (data.hasAccess) {
        statusText.setText('Access granted. Entering world…');
        this.time.delayedCall(600, () => this.scene.start('BootScene'));
      } else {
        this._showInviteForm(cx, cy, statusText, token);
      }
    } catch {
      statusText.setText('Could not reach FrankStation. Are you online?').setColor('#ff6b6b');
      this._showRetryButton(cx, cy + 60);
    }
  }

  // ── Private UI builders ───────────────────────────────────────────────────

  private _showNotLoggedIn(cx: number, cy: number, statusText: Phaser.GameObjects.Text): void {
    statusText.setText('Sign in with your FrankStation account.').setColor('#aaaaaa');

    // Username field
    const usernameInput = document.createElement('input');
    usernameInput.type = 'text';
    usernameInput.placeholder = 'Username';
    Object.assign(usernameInput.style, {
      position: 'absolute',
      left: `${cx - 100}px`,
      top: `${cy + 20}px`,
      width: '200px',
      padding: '8px 12px',
      fontSize: '14px',
      fontFamily: 'monospace',
      background: '#1a1a1a',
      color: '#ffffff',
      border: '1px solid #444',
      borderRadius: '6px',
      outline: 'none',
    });
    document.body.appendChild(usernameInput);

    // Password field
    const passwordInput = document.createElement('input');
    passwordInput.type = 'password';
    passwordInput.placeholder = 'Password';
    Object.assign(passwordInput.style, {
      position: 'absolute',
      left: `${cx - 100}px`,
      top: `${cy + 60}px`,
      width: '200px',
      padding: '8px 12px',
      fontSize: '14px',
      fontFamily: 'monospace',
      background: '#1a1a1a',
      color: '#ffffff',
      border: '1px solid #444',
      borderRadius: '6px',
      outline: 'none',
    });
    document.body.appendChild(passwordInput);

    const errorText = this.add.text(cx, cy + 108, '', {
      fontSize: '12px', color: '#ff6b6b', fontFamily: 'monospace',
    }).setOrigin(0.5);

    const cleanup = () => { usernameInput.remove(); passwordInput.remove(); };
    this.events.once('shutdown', cleanup);

    this._makeButton(cx, cy + 140, 'Sign In', async () => {
      const username = usernameInput.value.trim();
      const password = passwordInput.value;
      if (!username || !password) {
        errorText.setText('Enter username and password.').setColor('#ff6b6b');
        return;
      }
      errorText.setText('Signing in…').setColor('#888888');
      try {
        const res = await fetch('https://frankstation.org/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          errorText.setText(data.error || 'Login failed.').setColor('#ff6b6b');
          return;
        }
        localStorage.setItem('fs_token', data.token);
        cleanup();
        // Restart scene to re-check access with the new token
        this.scene.restart();
      } catch {
        errorText.setText('Network error. Try again.').setColor('#ff6b6b');
      }
    });
  }

  private _showInviteForm(
    cx: number,
    cy: number,
    statusText: Phaser.GameObjects.Text,
    token: string
  ): void {
    statusText.setText('Enter your invite code to access the Realm.').setColor('#aaaaaa');

    // Use DOM for the input — Phaser has no native text input
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'XXXXXXXX';
    input.maxLength = 8;
    Object.assign(input.style, {
      position: 'absolute',
      left: `${cx - 100}px`,
      top: `${cy + 40}px`,
      width: '200px',
      padding: '10px 14px',
      fontSize: '18px',
      fontFamily: 'monospace',
      textTransform: 'uppercase',
      background: '#1a1a1a',
      color: '#ffffff',
      border: '1px solid #444',
      borderRadius: '6px',
      outline: 'none',
      textAlign: 'center',
      letterSpacing: '4px',
    });
    document.body.appendChild(input);

    const errorText = this.add.text(cx, cy + 100, '', {
      fontSize: '12px', color: '#ff6b6b', fontFamily: 'monospace',
    }).setOrigin(0.5);

    this._makeButton(cx, cy + 140, 'Redeem Code', async () => {
      const code = input.value.trim().toUpperCase();
      if (code.length < 4) {
        errorText.setText('Code too short.');
        return;
      }

      errorText.setText('Checking…').setColor('#888888');

      try {
        const res = await fetch(`${API}/realmoffrank-redeem`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ code }),
        });
        const data = await res.json();

        if (data.ok) {
          errorText.setText('Access granted! Entering world…').setColor('#4ade80');
          input.remove();
          this.time.delayedCall(800, () => this.scene.start('BootScene'));
        } else {
          errorText.setText(data.error || 'Invalid code.').setColor('#ff6b6b');
        }
      } catch {
        errorText.setText('Network error. Try again.').setColor('#ff6b6b');
      }
    });

    // Clean up DOM input when scene shuts down
    this.events.once('shutdown', () => input.remove());
  }

  private _showRetryButton(cx: number, y: number): void {
    this._makeButton(cx, y, 'Retry', () => this.scene.restart());
  }

  private _makeButton(x: number, y: number, label: string, onClick: () => void): void {
    const bg = this.add.rectangle(x, y, 180, 38, 0x7c3aed).setInteractive({ useHandCursor: true });
    const text = this.add.text(x, y, label, {
      fontSize: '13px', color: '#ffffff', fontFamily: 'monospace',
    }).setOrigin(0.5);

    bg.on('pointerover',  () => bg.setFillStyle(0x9333ea));
    bg.on('pointerout',   () => bg.setFillStyle(0x7c3aed));
    bg.on('pointerdown',  () => onClick());
  }
}
