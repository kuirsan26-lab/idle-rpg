/**
 * Phaser 3 сцена: тонкий оркестратор
 * Логика вынесена в миксины: SceneBackground, SceneEntities, SceneFX
 */
import Phaser from 'phaser';
import { ZONES } from '../data/zones.js';
import { installBackground } from './scene/SceneBackground.js';
import { installEntities }   from './scene/SceneEntities.js';
import { installFX }         from './scene/SceneFX.js';
import { registerHeroAnims, HERO_BRANCHES, heroAnimKey } from './scene/heroAnims.js';

export class GameScene extends Phaser.Scene {
  constructor() { super({ key: 'GameScene' }); }

  init(data) {
    this.gameState = data.state;
    this.combat    = data.combat;
  }

  preload() {
    this.load.atlas('sprites', '/sprites/atlas.png', '/sprites/atlas.json');
    this.load.atlas('arena_enemies', '/sprites/arena-enemies.png', '/sprites/arena-enemies.json');
    for (const { bgKey } of ZONES) {
      this.load.image(bgKey, `/backgrounds/${bgKey}.jpg`);
    }
    // Анимированные пиксель-спрайты героев (отдельно от мобового атласа).
    // Отсутствующие файлы дают loaderror, но не крашат — подхват через textures.exists в create().
    for (const branch of HERO_BRANCHES) {
      const sheet = branch === 'novice' ? 'hero_novice_arena' : `hero_${branch}`;
      const frameSize = branch === 'novice' ? 128 : 96;
      this.load.spritesheet(`hero_anim_${branch}`, `/sprites/heroes/${sheet}.png`,
        { frameWidth: frameSize, frameHeight: frameSize });
      this.load.json(`hero_json_${branch}`, `/sprites/heroes/${sheet}.json`);
    }
  }

  _hasSprite(key) {
    return this.textures.get('sprites').has(key);
  }

  _hasHeroAnim(branch) {
    return this.anims.exists(heroAnimKey(branch, 'idle'));
  }

  create() {
    this.mobVisuals = new Map();
    this._cachedMaxHp = this.gameState.getStats().maxHp;

    this._createBackground();
    if (this.textures.exists('arena_enemies')) {
      this.textures.get('arena_enemies').setFilter(Phaser.Textures.FilterMode.NEAREST);
    }

    // Регистрация анимаций героев ДО создания игрока (fallback при отсутствии ассета).
    for (const branch of HERO_BRANCHES) {
      if (!this.textures.exists(`hero_anim_${branch}`)) continue;
      const json = this.cache.json.get(`hero_json_${branch}`);
      if (json) registerHeroAnims(this, branch, json);
    }

    this._createPlayer();
    this._createOverlayUI();

    this.combat.register({
      onWaveSpawn:     (d) => this._onWaveSpawn(d),
      onMobDeath:      (d) => this._onMobDeath(d),
      onPlayerAttack:  (d) => this._onPlayerAttack(d),
      onPlayerHit:     (d) => this._onPlayerHit(d),
      onPlayerDeath:   ()  => this._onPlayerDeath(),
      onRespawn:       ()  => this._onRespawn(),
      onThornsReflect: (d) => this._onThornsReflect(d),
      onMobRegen:      (d) => this._onMobRegen(d),
      onShieldBreak:   (d) => this._onShieldBreak(d),
      onSkillUsed:     (d) => this._onSkillUsed(d),
      onMobDot:        (d) => this._onMobDot(d),
    });

    this.gameState.on('player:classChanged', () => this._updatePlayerVisual());
    this.gameState.on('player:statsChanged', () => { this._cachedMaxHp = this.gameState.getStats().maxHp; });
    this.gameState.on('player:hpChanged',    () => this._updatePlayerHpBar());
    this.gameState.on('zone:entered', () => this._updateBackground());
    this.gameState.on('combat:waveStarted', (d) => {
      if (d.isBoss) this._showWaveBanner(d);
      this._updateBackground();
    });
    this.gameState.on('player:levelUp',      () => this._showLevelUpFX());
  }

  update() {
    for (const [, v] of this.mobVisuals) {
      const spd = v.mob.data.speed;
      if (v.container.x > v.targetX + 1) {
        v.container.x -= (spd / 1000) * 16;
      }
    }
  }
}

// Установка миксинов на прототип — методы доступны через this в сцене
installFX(GameScene.prototype);
installBackground(GameScene.prototype);
installEntities(GameScene.prototype);
