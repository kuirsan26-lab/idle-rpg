/**
 * HUD: верхняя панель, активный навык и уведомления о рубежах.
 */
import { CLASS_MAP, BRANCH_COLORS } from '../data/classes.js';
import { xpForLevel } from '../core/GameState.js';
import { describeSkill } from '../data/skills.js';
import { bindAutomationPurchase } from './automationPurchase.js';

export class HUD {
  /** @param {import('../core/GameState.js').GameState} state */
  constructor(state) {
    this.state = state;

    this._update();
    this._updateSkillBtn();

    this._unsubs = [
      state.on('player:inventoryChanged', () => this._updateInvCount()),
      state.on('player:statsChanged',     () => this._update()),
      state.on('player:goldChanged',      () => { this._updateGold(); this._updateSkillUpgrade(); }),
      state.on('player:xpChanged',        () => this._updateXp()),
      state.on('player:skillLevelChanged', () => { this._updateSkillBtn(); }),
      state.on('player:levelUp',          (d) => { this._update(); this._showLevelUpBanner(d.level); }),
      state.on('player:classChanged',     () => { this._update(); this._updateSkillBtn(); }),
      state.on('combat:killCountChanged', () => this._updateKills()),
      state.on('combat:waveStarted', () => this._updateKills()),
      state.on('player:death', () => this._updateGold()),
      state.on('player:prestige', () => {
        this._update();
        this._updateInvCount();
        this._updateSkillBtn();
      }),
      state.on('player:ppChanged',      () => { this._updateCurrencies(); this._updateSkillUpgrade(); }),
      state.on('shadow:soulsChanged',   () => this._updateCurrencies()),
      state.on('shadow:perkBought',     () => this._updateCurrencies()),

      state.on('player:prestigeShopChanged', () => this._syncAutoCast()),
      bindAutomationPurchase(state, 'autoCast', 'Автокаст', '#skill-autocast'),
      state.on('combat:milestone', (d) => this._showMilestone(d)),
    ];

    this._milestoneTimeout = null;
    this._skillCdTimer = setInterval(() => this._updateSkillCd(), 100);
  }

  destroy() {
    this._unsubs.forEach(u => u());
    clearTimeout(this._milestoneTimeout);
    clearInterval(this._skillCdTimer);
  }

  _updateSkillBtn() {
    const skill = this.state.getActiveSkill();
    const icon  = document.getElementById('skill-btn-icon');
    const name  = document.getElementById('skill-btn-name');
    const desc  = document.getElementById('skill-zone-desc');
    if (icon) icon.textContent = skill.icon;
    if (name) name.textContent = skill.name;
    if (desc) desc.textContent = describeSkill(this.state.getBranch(), this.state.getSkillLevel());

    const btn = document.getElementById('skill-btn');
    if (btn && !btn.dataset.bound) {
      btn.dataset.bound = '1';
      btn.addEventListener('click', () => this.state.triggerSkill());
    }

    // Кнопка усиления скилла
    const upBtn = document.getElementById('skill-upgrade-btn');
    if (upBtn && !upBtn.dataset.bound) {
      upBtn.dataset.bound = '1';
      upBtn.addEventListener('click', () => {
        if (this.state.buySkillUpgrade()) this._updateSkillUpgrade();
      });
    }
    // Чекбокс авто-каста
    const autoCb = document.getElementById('skill-autocast');
    if (autoCb && !autoCb.dataset.bound) {
      autoCb.dataset.bound = '1';
      autoCb.addEventListener('change', () => {
        this.state.automation.autoCast = autoCb.checked;
        this.state.save();
      });
    }
    this._syncAutoCast();

    this._updateSkillUpgrade();
    this._updateSkillCd();
  }

  _syncAutoCast() {
    const autoCb = document.getElementById('skill-autocast');
    const wrap   = document.getElementById('skill-autocast-wrap');
    if (!autoCb) return;
    const unlocked = this.state.isAutomationUnlocked('autoCast');
    autoCb.disabled = !unlocked;
    autoCb.checked  = unlocked && this.state.automation.autoCast;
    wrap.hidden = !unlocked;
  }

  _updateSkillUpgrade() {
    const lvlEl  = document.getElementById('skill-level');
    const costEl = document.getElementById('skill-upgrade-cost');
    const btn    = document.getElementById('skill-upgrade-btn');
    if (!btn) return;

    const level = this.state.getSkillLevel();
    if (lvlEl) lvlEl.textContent = level;

    const next = this.state.getNextSkillUpgrade();
    if (!next) {
      btn.classList.add('maxed');
      btn.disabled = true;
      if (costEl) costEl.textContent = 'МАКС';
      return;
    }
    btn.classList.remove('maxed');
    const affordable = next.type === 'gold'
      ? this.state.gold >= next.cost
      : this.state.prestigePoints >= next.cost;
    btn.disabled = !affordable;
    if (costEl) costEl.textContent = next.type === 'gold' ? `${this._fmt(next.cost)}🪙` : `${next.cost} ПО`;
    const missingPoints = next.type === 'pp' ? Math.max(0, next.cost - this.state.prestigePoints) : 0;
    btn.title = `Ур.${level + 1} · ${next.label}${missingPoints ? ` · Не хватает ${missingPoints} ПО` : ''}`;
  }

  _updateSkillCd() {
    const btn  = document.getElementById('skill-btn');
    const fill = document.getElementById('skill-cd-fill');
    const cd   = document.getElementById('skill-btn-cd');
    if (!btn) return;

    const pct     = this.state.getSkillCooldownPct();
    const ready    = pct >= 1;
    const charges  = this.state.getSkillCharges();
    const maxCharges = this.state.getSkillMaxCharges();

    btn.disabled = !ready || !this.state.isAlive;
    if (fill) fill.style.width = (pct * 100) + '%';
    if (cd) {
      const chargeTag = maxCharges > 1 ? ` ×${charges}` : '';
      if (ready) {
        cd.textContent = `ГОТОВО${chargeTag}`;
        cd.style.color = '#88ff88';
      } else {
        const sec = ((this.state._skillCdEnd - performance.now()) / 1000).toFixed(1);
        cd.textContent = `${sec}с${chargeTag}`;
        cd.style.color = '#888';
      }
    }
  }

  _updateInvCount() {
    const el = document.getElementById('hud-inv-count');
    if (el) el.textContent = this.state.inventory.length > 0 ? `(${this.state.inventory.length})` : '';
  }


  _update() {
    this._updateClass();
    this._updateLevel();
    this._updateXp();
    this._updateGold();
    this._updateKills();
    this._updateCurrencies();
  }

  _updateClass() {
    const clsId  = this.state.currentClass;
    const cls    = CLASS_MAP.get(clsId);
    const name   = cls?.name ?? 'Новичок';
    const color  = BRANCH_COLORS[cls?.branch] ?? '#aaa';
    const pCount = this.state.prestigeCount;

    document.getElementById('hud-class-name').textContent = name;
    const icon = document.getElementById('hud-class-icon');
    if (icon) {
      const { id, hudPortrait } = this.state.getHeroArt();
      icon.dataset.heroArt = id;
      icon.style.setProperty('--hud-portrait', hudPortrait ? `url("/sprites/heroes/${hudPortrait}")` : '');
      icon.style.background = `radial-gradient(circle, ${color}55, #0d0510)`;
      icon.style.borderColor = color;
      icon.style.boxShadow  = `0 0 8px ${color}88`;
    }

    const stars = document.getElementById('hud-prestige-stars');
    if (stars) stars.textContent = pCount > 0 ? '★'.repeat(Math.min(pCount, 5)) : '';
  }

  _updateLevel() {
    document.getElementById('hud-level').textContent = this.state.level;
  }

  _updateXp() {
    const cur  = this.state.xp;
    const req  = xpForLevel(this.state.level);
    const pct  = Math.min(100, (cur / req) * 100);
    const bar  = document.getElementById('xp-bar');
    const lbl  = document.getElementById('xp-label');
    if (bar) bar.style.width = pct + '%';
    if (lbl) lbl.textContent = `${this._fmt(cur)} / ${this._fmt(req)} XP`;
  }

  _updateGold() {
    document.getElementById('hud-gold').textContent = this._fmt(this.state.gold);
  }

  _updateCurrencies() {
    document.getElementById('hud-souls-count').textContent = this._fmt(this.state.souls);
    document.getElementById('hud-pp').textContent = this._fmt(this.state.prestigePoints);
  }

  _updateKills() {
    document.getElementById('hud-kills').textContent = this._fmt(this.state.totalKills);
    document.getElementById('hud-wave').textContent  = this.state.currentWave;
  }

  // ── Milestone overlay ─────────────────────────────────────────────────────────
  _showMilestone({ wave, isNewRecord, bonusGold }) {
    const overlay = document.getElementById('milestone-overlay');
    if (!overlay) return;

    overlay.querySelector('#milestone-wave-label').textContent = `ВОЛНА ${wave}`;

    const recordEl = overlay.querySelector('#milestone-record');
    const bonusEl  = overlay.querySelector('#milestone-bonus');

    recordEl.style.display = isNewRecord ? '' : 'none';
    bonusEl.style.display  = isNewRecord && bonusGold > 0 ? '' : 'none';
    if (bonusGold > 0) bonusEl.textContent = `+${this._fmt(bonusGold)} 🪙`;

    overlay.classList.remove('visible');
    void overlay.offsetWidth; // force reflow для перезапуска анимации
    overlay.classList.add('visible');

    clearTimeout(this._milestoneTimeout);
    this._milestoneTimeout = setTimeout(() => overlay.classList.remove('visible'), 3200);
  }

  // ── Level Up Banner ───────────────────────────────────────────────────────────
  _showLevelUpBanner(level) {
    // Удаляем предыдущий баннер если ещё висит
    document.getElementById('levelup-banner')?.remove();
    const banner = document.createElement('div');
    banner.id = 'levelup-banner';
    banner.textContent = `⬆ УРОВЕНЬ ${level}`;
    const container = document.getElementById('main-area') ?? document.getElementById('app');
    container?.appendChild(banner);
    setTimeout(() => banner.remove(), 1500);
  }

  // ── Журнал боя ────────────────────────────────────────────────────────────────
  _fmt(n) {
    if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + 'B';
    if (n >= 1_000_000)     return (n / 1_000_000).toFixed(1) + 'M';
    if (n >= 1_000)         return (n / 1_000).toFixed(1) + 'K';
    return Math.round(n).toString();
  }
}
