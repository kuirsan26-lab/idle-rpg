/**
 * Точка входа: инициализация Phaser + UI систем
 */
import { inject } from '@vercel/analytics';
inject();

import Phaser from 'phaser';
import { GameScene }     from './phaser/GameScene.js';
import { ARENA_HEIGHT, ARENA_WIDE_WIDTH, ARENA_WORLD_WIDTH } from './phaser/scene/arenaSize.js';
import { GameState }     from './core/GameState.js';
import { CombatSystem }  from './core/Combat.js';
import { StatsPanel }     from './ui/StatsPanel.js';
import { HUD }            from './ui/HUD.js';
import { BattleStrip }   from './ui/BattleStrip.js';
import { SettingsMenu }  from './ui/SettingsMenu.js';
import { PrestigeShop }  from './ui/PrestigeShop.js';
import { InventoryPanel }  from './ui/InventoryPanel.js';
import { MainMenu }        from './ui/MainMenu.js';
import { ClassTreeGraph }     from './ui/ClassTreeGraph.js';
import { HeroImageAtlas }     from './ui/HeroImageAtlas.js';
import { MetaProgression }    from './ui/MetaProgression.js';
import { MobileNav }          from './ui/MobileNav.js';
import { OfflineModal }       from './ui/OfflineModal.js';
import { ZoneMap }            from './ui/ZoneMap.js';
import { Tutorial }           from './ui/Tutorial.js';
import { BattleInfoPanel }    from './ui/BattleInfoPanel.js';
import { CLASS_MAP }     from './data/classes.js';

window._classMap = CLASS_MAP;

// ── 1. Состояние ──────────────────────────────────────────────────────────────
const state  = new GameState();
state.initialize();

// ── 2. Боевая система ─────────────────────────────────────────────────────────
const combat = new CombatSystem(state);

// ── 3. Phaser — КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: не автостартовать сцену ──────────────
// При scene:[GameScene] Phaser автостартует сцену без данных → crash → чёрный экран.
// Правильный путь: scene:[] + ручной add с данными после ready.
const mqMobile = window.matchMedia('(max-width: 820px)');
const arenaWidth = () => mqMobile.matches ? ARENA_WORLD_WIDTH : ARENA_WIDE_WIDTH;
const arenaHost = document.getElementById('game-container');

const phaserGame = new Phaser.Game({
  type:            Phaser.AUTO,
  width:           arenaWidth(),
  height:          ARENA_HEIGHT,
  parent:          'game-container',
  backgroundColor: '#080810',
  render: {
    antialias: false,
    roundPixels: true,
  },
  scene:           [],      // ← пусто, добавим вручную
  scale: {
    mode:       Phaser.Scale.NONE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  banner: false,
});

phaserGame.events.once('ready', () => {
  handleResize();
  // add(key, sceneClass, autoStart, initData)
  phaserGame.scene.add('GameScene', GameScene, true, { state, combat });
});
const arenaReady = new Promise(resolve => phaserGame.events.once('arena:ready', resolve));
arenaReady.then(() => { arenaHost.querySelector('.arena-loading').hidden = true; });

// ── 4. HTML UI ────────────────────────────────────────────────────────────────
new HUD(state);
const statsPanel    = new StatsPanel(state);
const battleStrip   = new BattleStrip(state, combat);
const settingsMenu   = new SettingsMenu(state);
const prestigeShop   = new PrestigeShop(state);
const inventoryPanel  = new InventoryPanel(state);
const classTreeGraph   = new ClassTreeGraph(state);
new HeroImageAtlas(state);
new MetaProgression(state, combat);
const mobileNav         = new MobileNav();
const offlineModal      = new OfflineModal();
const zoneMap           = new ZoneMap(state);
new BattleInfoPanel(state);

// Пробрасываем combat в battleStrip для real-time обновлений
combat.register({
  onWaveSpawn:     (d) => battleStrip.onWaveSpawn(d),
  onMobDeath:      (d) => battleStrip.onMobDeath(d),
  onPlayerDeath:   (d) => battleStrip.onPlayerDeath(d),
  onRespawn:       ()  => battleStrip.onRespawn(),
  onPlayerHit:     (d) => battleStrip.onPlayerHit(d),
  onPlayerAttack:  (d) => battleStrip.onPlayerAttack(d),
  onWaveRollback:  (d) => battleStrip.onWaveRollback(d),
});

// ── 5. Главное меню → старт боя ───────────────────────────────────────────────
const tutorial = new Tutorial(state);

let startRequested = false;
const menu = new MainMenu({
  onStart: async () => {
    if (startRequested) return;
    startRequested = true;
    await arenaReady;
    combat.start();
    // Экран «С возвращением» — после старта боя, если был офлайн-прогресс
    if (state.offlineSummary) {
      const summary = state.offlineSummary;
      state.offlineSummary = null;
      setTimeout(() => offlineModal.show(summary), 450);
    }
    // Онбординг первого запуска (после небольшой задержки, чтобы всё успело отрендериться)
    setTimeout(() => tutorial.start(), 600);
  },
  onNewGame: () => state.hardReset(),
});
menu.show();

// ── 6. Resize ─────────────────────────────────────────────────────────────────
// На мобилке (≤820px) макет резиновый — CSS @media управляет вёрсткой,
// а scale() надо снять, иначе фиксированный слой 1280×720 «съёжится».
function handleResize() {
  const app = document.getElementById('app');
  if (!app) return;
  resizeArena();
  const rootStyle = document.documentElement.style;
  if (mqMobile.matches) {
    app.style.transform = 'none';
    app.style.transformOrigin = '';
    rootStyle.removeProperty('--game-scale');
    rootStyle.removeProperty('--game-left');
    return;
  }
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  const x = (window.innerWidth - 1280 * scale) / 2;
  app.style.transformOrigin = 'top left';
  app.style.transform = `translate(${x}px, 0px) scale(${scale})`;
  rootStyle.setProperty('--game-scale', scale);
  rootStyle.setProperty('--game-left', `${x}px`);
}
function resizeArena() {
  const width = arenaWidth();
  const mobileHeight = mqMobile.matches && arenaHost.clientWidth > 0
    ? Math.round(width * arenaHost.clientHeight / arenaHost.clientWidth) : ARENA_HEIGHT;
  const height = Math.min(960, Math.max(ARENA_HEIGHT, mobileHeight));
  const { gameSize, canvas } = phaserGame.scale;
  if (canvas && (gameSize.width !== width || gameSize.height !== height)) phaserGame.scale.resize(width, height);
}
new ResizeObserver(resizeArena).observe(arenaHost);
window.addEventListener('resize', handleResize);
mqMobile.addEventListener('change', handleResize);
handleResize();
