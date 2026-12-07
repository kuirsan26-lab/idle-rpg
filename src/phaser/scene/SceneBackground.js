/**
 * Mixin: фон, арена, оверлейный UI сцены
 * Устанавливается на GameScene.prototype
 */

const SCENE_W  = 620;
const SCENE_H  = 480;
const GROUND_Y = 310;

export function installBackground(proto) {
  proto._addArenaBackground = function(key) {
    return this.add.image(0, 0, key).setOrigin(0).setDisplaySize(SCENE_W, SCENE_H).setDepth(1);
  };

  proto._updateBackground = function() {
    const key = this.gameState.getCurrentZone()?.bgKey;
    if (!key || this._bgImage?.texture.key === key || !this.textures.exists(key)) return;

    const previous = this._bgImage;
    this._bgImage = this._addArenaBackground(key);
    if (!previous) return;

    this.tweens.killTweensOf(previous);
    this._fadingBackground?.destroy();
    this._fadingBackground = previous.setAlpha(1).setDepth(0);
    this._bgImage.setAlpha(0);
    this.tweens.add({
      targets: this._bgImage,
      alpha: 1,
      duration: 480,
      onComplete: () => {
        previous.destroy();
        this._fadingBackground = null;
      },
    });
  };

  proto._createBackground = function() {
    this._updateBackground();
    if (!this._bgImage) {
      const g = this.add.graphics();
      g.fillGradientStyle(0x050210, 0x050210, 0x120418, 0x120418, 1);
      g.fillRect(0, 0, SCENE_W, GROUND_Y);
      g.fillStyle(0xc8a0ff, 0.20); g.fillCircle(520, 45, 28);
      g.fillStyle(0x050210, 0.55);  g.fillCircle(532, 39, 26);
      const stars = this.add.graphics();
      stars.fillStyle(0xddccff, 1);
      for (let i = 0; i < 80; i++) {
        const alpha = 0.4 + Math.random() * 0.2;
        stars.fillStyle(0xddccff, alpha);
        stars.fillCircle(
          Math.random() * SCENE_W,
          Math.random() * (GROUND_Y - 40),
          Math.random() < 0.15 ? 1 : 0.5,
        );
      }
      const mtn = this.add.graphics();
      mtn.fillStyle(0x1a0a2a, 1);
      mtn.fillPoints(
        [[0,190],[80,120],[180,160],[280,100],[360,145],[450,115],[540,150],[620,180],[620,GROUND_Y],[0,GROUND_Y]]
          .map(([x,y]) => ({ x, y })), true,
      );
      const hills = this.add.graphics();
      hills.fillStyle(0x0d0618, 1);
      hills.fillPoints(
        [[0,230],[100,185],[200,220],[320,175],[430,205],[530,180],[620,210],[620,GROUND_Y],[0,GROUND_Y]]
          .map(([x,y]) => ({ x, y })), true,
      );
      const ground = this.add.graphics().setDepth(1);
      ground.fillGradientStyle(0x1a0510, 0x1a0510, 0x0d0210, 0x0d0210, 1);
      ground.fillRect(0, GROUND_Y, SCENE_W, SCENE_H - GROUND_Y);
      ground.lineStyle(2, 0x3a1a1a, 0.9);
      ground.lineBetween(0, GROUND_Y, SCENE_W, GROUND_Y);
    }
  };

  proto._createOverlayUI = function() {
    this.waveBanner = this.add.text(SCENE_W / 2, 20, '', {
      fontSize: '17px', fill: '#ffdd44', fontFamily: 'Segoe UI', fontStyle: 'bold',
      stroke: '#000', strokeThickness: 3,
    }).setOrigin(0.5).setAlpha(0).setDepth(10);

    this.deathOverlay = this.add.rectangle(0, 0, SCENE_W, SCENE_H, 0x000000, 0)
      .setOrigin(0).setDepth(20);
    this.deathText = this.add.text(SCENE_W / 2, SCENE_H / 2 - 24, '💀  ВЫ ПОГИБЛИ', {
      fontSize: '26px', fill: '#ff4444', fontFamily: 'Segoe UI', fontStyle: 'bold',
      stroke: '#000', strokeThickness: 5,
    }).setOrigin(0.5).setAlpha(0).setDepth(21);
    this.respawnText = this.add.text(SCENE_W / 2, SCENE_H / 2 + 16, 'Возрождение через 3с...', {
      fontSize: '14px', fill: '#aaaaaa', fontFamily: 'Segoe UI',
    }).setOrigin(0.5).setAlpha(0).setDepth(21);

    this._respawnCountdown = 3;
  };

  proto._showWaveBanner = function({ wave, isBoss }) {
    const txt = isBoss ? `👑 ВОЛНА ${wave}  —  БОСС!` : `⚔  Волна ${wave}`;
    this.waveBanner.setText(txt).setAlpha(1).setY(20);
    this.tweens.killTweensOf(this.waveBanner);
    this.tweens.add({
      targets: this.waveBanner, alpha: 0, y: 8,
      duration: 1800, delay: 1400, ease: 'Power2',
    });
  };
}
