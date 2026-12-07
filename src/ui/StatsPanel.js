/**
 * Правая панель: характеристики + магазин улучшений
 */
import { UPGRADES_LIST, upgradeCost } from '../core/GameState.js';

export class StatsPanel {
  /** @param {import('../core/GameState.js').GameState} state */
  constructor(state) {
    this.state = state;
    this._buyMode = 1; // 1 | 10 | 'max'

    this._renderUpgrades();
    this._bindControls();
    this._updateStats();

    this._unsubs = [
      state.on('player:statsChanged', () => { this._updateStats(); this._refreshAllUpgrades(); }),
      state.on('player:goldChanged',  () => { this._updateStats(); this._updateButtonStates(); }),
      state.on('player:prestige',     () => { this._updateStats(); this._refreshAllUpgrades(); }),
      state.on('player:prestigeShopChanged', () => this._syncAutoBuy()),
    ];
  }

  _bindControls() {
    document.querySelectorAll('.upg-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const m = btn.dataset.mode;
        this._buyMode = m === 'max' ? 'max' : parseInt(m, 10);
        document.querySelectorAll('.upg-mode-btn').forEach(b => b.classList.toggle('active', b === btn));
      });
    });
    const autoCb = document.getElementById('upg-autobuy');
    if (autoCb) {
      autoCb.addEventListener('change', () => {
        this.state.automation.autoBuy = autoCb.checked;
        this._syncAutoBuy();
      });
    }
    this._syncAutoBuy();
  }

  _syncAutoBuy() {
    const autoCb = document.getElementById('upg-autobuy');
    const wrap   = document.getElementById('upg-autobuy-wrap');
    if (!autoCb) return;
    const unlocked = this.state.isAutomationUnlocked('autoBuy');
    autoCb.disabled = !unlocked;
    autoCb.checked  = unlocked && this.state.automation.autoBuy;
    if (wrap) {
      wrap.style.opacity = unlocked ? '1' : '0.5';
      wrap.title = unlocked ? 'Авто-покупка самого дешёвого апгрейда' : '🔒 Откройте в магазине престижа';
      wrap.classList.toggle('enabled', unlocked && this.state.automation.autoBuy);
    }
  }

  _refreshAllUpgrades() {
    for (const upg of UPGRADES_LIST) this._updateUpgradeItem(upg.id);
  }

  destroy() {
    this._unsubs.forEach(u => u());
  }

  _updateStats() {
    const s = this.state.getStats();

    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    set('stat-hp',       this._fmt(s.maxHp));
    set('stat-atk',      this._fmt(s.atk));
    set('stat-def',      this._fmt(s.def));
    set('stat-spd',      s.spd.toFixed(2));
    set('stat-crit',     s.crit.toFixed(1));
    set('stat-critdmg',  s.critDmg.toFixed(0));
    set('stat-xpmult',   s.xpMult.toFixed(2));
    set('stat-goldmult', s.goldMult.toFixed(2));
    set('stat-prestmult', this.state.prestigeCount > 0 ? `#${this.state.prestigeCount} (${this.state.prestigePoints} ПО)` : '—');

    this._setStatRow('stat-row-dodge',       'stat-dodge',       s.dodge       > 0, s.dodge.toFixed(1));
    this._setStatRow('stat-row-lifesteal',   'stat-lifesteal',   s.lifesteal   > 0, s.lifesteal.toFixed(1));
    this._setStatRow('stat-row-thorns',      'stat-thorns',      s.thorns      > 0, s.thorns.toFixed(1));
    this._setStatRow('stat-row-magicshield', 'stat-magicshield', s.magicShield > 0, s.magicShield.toFixed(1));
    this._setStatRow('stat-row-pierce',      'stat-pierce',      s.pierce      > 0, s.pierce.toFixed(1));
    this._setStatRow('stat-row-deathblow',   'stat-deathblow',   s.deathblow   > 0, s.deathblow.toFixed(1));
    this._setStatRow('stat-row-poison',      'stat-poison',      s.poison      > 0, s.poison.toFixed(1));
    this._setStatRow('stat-row-burn',        'stat-burn',        s.burn        > 0, s.burn.toFixed(1));

    // Множители
    const setMult = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val > 1 ? `×${val.toFixed(2)}` : '';
    };
    setMult('stat-hp-mult',  s.hpMult);
    setMult('stat-atk-mult', s.atkMult);
    setMult('stat-def-mult', s.defMult);
    setMult('stat-spd-mult', s.spdMult);
  }

  _renderUpgrades() {
    const container = document.getElementById('upgrades-scroll');
    container.innerHTML = UPGRADES_LIST.map(upg => {
      const [icon, ...name] = upg.name.split(' ');
      return `
      <div class="upgrade-item" id="upg-${upg.id}" title="${upg.desc}">
        <div class="upg-info">
          <span class="upg-icon" aria-hidden="true">${icon}</span>
          <div class="upg-name">${name.join(' ')}</div>
          <div class="upg-level">Ур. <span id="upg-lvl-${upg.id}">0</span></div>
        </div>
        <button class="upg-buy-btn" id="upg-btn-${upg.id}" data-id="${upg.id}" aria-label="Улучшить: ${name.join(' ')}" title="${upg.desc}">
          💰<span id="upg-cost-${upg.id}" style="color:var(--color-gold)">...</span>
        </button>
      </div>
    `;
    }).join('');

    // Вешаем обработчики
    container.querySelectorAll('.upg-buy-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        this.state.buyUpgradeBulk(id, this._buyMode);
        this._updateUpgradeItem(id);
      });
    });

    // Первичное заполнение
    for (const upg of UPGRADES_LIST) this._updateUpgradeItem(upg.id);
  }

  _updateUpgradeItem(id) {
    const level = this.state.upgrades[id] ?? 0;
    const cost  = upgradeCost(id, level);

    const lvlEl  = document.getElementById(`upg-lvl-${id}`);
    const costEl = document.getElementById(`upg-cost-${id}`);
    const btn    = document.getElementById(`upg-btn-${id}`);

    if (lvlEl)  lvlEl.textContent  = level;
    if (costEl) costEl.textContent = this._fmt(cost);
    if (btn)    btn.disabled       = this.state.gold < cost;
  }

  _updateButtonStates() {
    for (const upg of UPGRADES_LIST) {
      const level = this.state.upgrades[upg.id] ?? 0;
      const cost  = upgradeCost(upg.id, level);
      const btn   = document.getElementById(`upg-btn-${upg.id}`);
      if (btn) btn.disabled = this.state.gold < cost;
    }
  }

  _setStatRow(rowId, valId, visible, value) {
    const row = document.getElementById(rowId);
    const el  = document.getElementById(valId);
    if (row) row.style.display = visible ? '' : 'none';
    if (el && visible) el.textContent = value;
  }

  _fmt(n) {
    if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(2) + 'B';
    if (n >= 1_000_000)     return (n / 1_000_000).toFixed(2) + 'M';
    if (n >= 1_000)         return (n / 1_000).toFixed(1) + 'K';
    return Math.round(n).toString();
  }
}
