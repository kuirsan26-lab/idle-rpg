/**
 * Mixin: фон, арена, оверлейный UI сцены
 * Устанавливается на GameScene.prototype
 */

import Phaser from 'phaser';
import { ARENA_HEIGHT, ARENA_WIDE_WIDTH, ARENA_WORLD_WIDTH } from './arenaSize.js';
import { ARENA_LIGHTS, glowFragment } from './ambientGlow.js';
import { VOLCANO_ATMOSPHERE } from './volcanoAtmosphere.js';

const SCENE_W = ARENA_WORLD_WIDTH;
const SCENE_H = ARENA_HEIGHT;
const GROUND_Y = 310;

export function installBackground(proto) {
  proto._addArenaBackground = function(key) {
    return this.add.image(SCENE_W / 2, SCENE_H / 2, key).setDepth(1);
  };

  proto._layoutArena = function({ width, height } = this.scale.gameSize) {
    const camera = this.cameras.main;
    camera.setViewport(0, 0, width, height);
    camera.setScroll((SCENE_W - width) / 2, (SCENE_H - height) / 2);
    for (const background of [this._bgImage, this._fadingBackground]) {
      if (!background) continue;
      const factor = Math.max(width / background.width, height / background.height);
      background.setScale(factor);
    }
    const glow = this._arenaGlow ?? this._pendingArenaGlow;
    if (glow && this._bgImage) {
      glow.setSize(this._bgImage.displayWidth, this._bgImage.displayHeight);
    }
    this.deathOverlay?.setSize(width, height);
  };

  proto._setArenaGlow = function() {
    this._arenaGlow?.destroy();
    this._arenaGlow = null;
    this._pendingArenaGlow?.destroy();
    this._pendingArenaGlow = null;
    const key = this._bgImage?.texture.key;
    const lights = ARENA_LIGHTS[key];
    if (!lights || this.renderer.type !== Phaser.WEBGL || this._arenaMotion.matches) return;
    try {
      const details = key === 'arena_volcano' ? VOLCANO_ATMOSPHERE : '';
      this._pendingArenaGlow = this.add.shader({
        name: `ambient-${key}`,
        fragmentSource: glowFragment(lights, 'outTexCoord', 'vec2(outTexCoord.x, 1.0 - outTexCoord.y)', details),
        setupUniforms: setUniform => {
          setUniform('uTime', this.time.now / 1000);
          setUniform('uOpacity', this._bgImage.alpha);
        },
      }, SCENE_W / 2, SCENE_H / 2, this._bgImage.displayWidth, this._bgImage.displayHeight);
      this._pendingArenaGlow.setVisible(false).setDepth(2).setBlendMode(Phaser.BlendModes.SCREEN);
    } catch (error) {
      this._discardArenaGlow(error);
    }
  };

  proto._activateArenaGlow = function() {
    const glow = this._pendingArenaGlow;
    if (!glow) return;
    // Phaser может компилировать программу асинхронно. Держим её вне прохода отрисовки до готовности.
    try {
      if (!glow.renderNode.programManager.getCurrentProgramSuite()) return;
      this._arenaGlow = glow.setVisible(true);
      this._pendingArenaGlow = null;
    } catch (error) {
      this._discardArenaGlow(error);
    }
  };

  proto._discardArenaGlow = function(error) {
    this._pendingArenaGlow?.destroy();
    this._pendingArenaGlow = null;
    console.warn('Arena lighting unavailable', error);
  };

  proto._updateBackground = function() {
    const key = this.gameState.getCurrentZone()?.bgKey;
    if (!key || this._bgImage?.texture.key === key || !this.textures.exists(key)) return;

    const previous = this._bgImage;
    this._bgImage = this._addArenaBackground(key);
    this._layoutArena();
    this._setArenaGlow();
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
    this._arenaMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => this._setArenaGlow();
    this._arenaMotion.addEventListener('change', syncMotion);
    this.scale.on('resize', this._layoutArena, this);
    this.events.once('shutdown', () => {
      this._arenaMotion.removeEventListener('change', syncMotion);
      this.scale.off('resize', this._layoutArena, this);
    });
    this._layoutArena();
    this._updateBackground();
    if (!this._bgImage) {
      const gutter = (SCENE_W - ARENA_WIDE_WIDTH) / 2;
      const g = this.add.graphics();
      g.fillGradientStyle(0x050210, 0x050210, 0x120418, 0x120418, 1);
      g.fillRect(gutter, -240, ARENA_WIDE_WIDTH, GROUND_Y + 240);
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
      ground.fillRect(gutter, GROUND_Y, ARENA_WIDE_WIDTH, SCENE_H + 240 - GROUND_Y);
      ground.lineStyle(2, 0x3a1a1a, 0.9);
      ground.lineBetween(0, GROUND_Y, SCENE_W, GROUND_Y);
    }
  };

  proto._createOverlayUI = function() {
    this.waveBanner = this.add.text(SCENE_W / 2, 20, '', {
      fontSize: '17px', fill: '#ffdd44', fontFamily: 'Segoe UI', fontStyle: 'bold',
      stroke: '#000', strokeThickness: 3,
    }).setOrigin(0.5).setAlpha(0).setDepth(10);

    const { width, height } = this.scale.gameSize;
    this.deathOverlay = this.add.rectangle(0, 0, width, height, 0x000000, 0)
      .setOrigin(0).setScrollFactor(0).setDepth(20);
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
