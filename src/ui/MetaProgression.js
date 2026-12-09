import { ACHIEVEMENTS } from '../data/achievements.js';
import { SHADOW_PERKS } from '../core/GameState.js';
import { ZONES_MAP } from '../data/zones.js';
import { glowFragment, PORTAL_LIGHTS } from '../phaser/scene/ambientGlow.js';
import { attachShaderLayer } from './shaderLayer.js';

const number = new Intl.NumberFormat('ru');
const totalPoints = ACHIEVEMENTS.reduce((sum, item) => sum + item.pp, 0);

export class MetaProgression {
  constructor(state, combat) {
    this.state = state;
    this.combat = combat;
    this.summary = null;
    this._build();

    window.game.openMetaProgression = (section = 'run') => this.open(section);

    this.dialog.addEventListener('click', event => this._handleClick(event));
    this.dialog.addEventListener('close', () => this._resumeAfterSummary());
    state.on('player:achievementUnlocked', ({ ach }) => this._toast(ach));
    state.on('player:goldChanged', () => { if (this.dialog.open) this._renderLifetimeGold(); });
    for (const event of ['player:ppChanged', 'combat:killCountChanged', 'player:classChanged']) {
      state.on(event, () => { if (this.dialog.open) this._renderAchievements(); });
    }
    for (const event of ['combat:waveCleared', 'player:levelUp', 'zone:completed']) {
      state.on(event, () => {
        if (!this.dialog.open) return;
        this._renderAchievements();
        this._renderRun();
      });
    }
    for (const event of ['shadow:perkBought', 'shadow:soulsChanged']) {
      state.on(event, () => { if (this.dialog.open) this._renderMirror(); });
    }
  }

  _build() {
    this.dialog = document.createElement('dialog');
    this.dialog.id = 'meta-overlay';
    this.dialog.setAttribute('aria-labelledby', 'meta-title');
    this.dialog.innerHTML = `
      <header class="meta-header">
        <h1 id="meta-title">Метапрогрессия</h1>
        <p>Всё, что сохраняется между забегами</p>
        <button type="button" class="meta-close" data-close aria-label="Закрыть" autofocus>✕</button>
      </header>
      <nav class="meta-tabs" aria-label="Разделы метапрогрессии">
        <button type="button" data-tab="achievements" aria-controls="meta-achievements">🏆 Достижения</button>
        <button type="button" data-tab="run" aria-controls="meta-run">↻ Забег</button>
        <button type="button" data-tab="mirror" aria-controls="meta-mirror">💜 Зеркало</button>
      </nav>
      <div class="meta-grid">
        <section id="meta-achievements" class="meta-panel" aria-labelledby="meta-achievements-title">
          <header class="meta-panel-heading">
            <div class="meta-heading-row"><h2 id="meta-achievements-title">🏆 Достижения</h2><span data-ach-count></span></div>
            <p>Открываются автоматически и награждают один раз</p>
          </header>
          <div class="meta-achievements meta-scroll"></div>
          <footer class="meta-ach-footer">
            <p>Убийства сбрасываются между забегами. Цели на обычные убийства нужно выполнять за один забег.</p>
            <p><img class="meta-currency-icon" src="/icons/currency-prestige.png" alt=""> <strong data-points></strong> · ПО тратятся на автоматизацию и IV–V уровни навыков.</p>
          </footer>
        </section>
        <section id="meta-run" class="meta-panel" aria-labelledby="meta-run-title">
          <header class="meta-panel-heading meta-center-heading"><h2 id="meta-run-title">↻ Завершение забега</h2></header>
          <div class="meta-run-content meta-scroll">
            <div class="meta-portal" aria-hidden="true"></div>
            <div class="meta-run-action">
              <p data-run-status></p>
              <button type="button" class="meta-primary" data-end-run>Завершить забег</button>
              <div class="meta-confirm" data-confirm-box hidden>
                <p>Завершить текущий забег и получить Души?</p>
                <div>
                  <button type="button" data-cancel-run>Продолжить забег</button>
                  <button type="button" class="meta-primary" data-confirm-run>Завершить</button>
                </div>
              </div>
            </div>
            <div class="meta-consequences">
              <section class="meta-card meta-reset">
                <h3>☠ Сбрасывается</h3>
                <ul>
                  <li>Уровень и текущий класс</li><li>Золото и экипировка</li>
                  <li>Прогресс зон и убийства</li><li data-upgrades-reset>Улучшения за золото</li>
                </ul>
              </section>
              <section class="meta-card meta-keep">
                <h3>∞ Сохраняется</h3>
                <ul>
                  <li>Души и перки Зеркала</li><li>Уровни навыков</li>
                  <li>История открытых классов</li><li>Достижения и ПО</li>
                  <li data-upgrades-kept hidden>Улучшения за золото</li>
                </ul>
              </section>
            </div>
            <section class="meta-card meta-reward">
              <h3>💜 Награда за забег <strong data-reward></strong></h3>
              <dl>
                <div><dt>25 Душ за побеждённого финального босса зоны</dt><dd data-zone-souls></dd></div>
                <div><dt>1 Душа за каждые 10 глобальных волн</dt><dd data-wave-souls></dd></div>
                <div><dt>1 Душа за каждые 5 уровней героя</dt><dd data-level-souls></dd></div>
              </dl>
            </section>
            <section class="meta-card meta-summary" hidden>
              <h3>Забег завершён</h3>
              <div data-summary></div>
              <div class="meta-summary-actions">
                <button type="button" data-summary-mirror>💜 Зеркало Теней</button>
                <button type="button" class="meta-primary" data-close>Начать новый забег</button>
              </div>
            </section>
          </div>
        </section>
        <section id="meta-mirror" class="meta-panel" aria-labelledby="meta-mirror-title">
          <header class="meta-panel-heading">
            <div class="meta-heading-row"><h2 id="meta-mirror-title" tabindex="-1">💜 Зеркало Теней</h2><span><img class="meta-currency-icon" src="/icons/currency-souls.png" alt=""> <span data-souls></span></span></div>
            <p>Постоянные перки для следующих забегов</p>
          </header>
          <div class="meta-perks meta-scroll">
            ${SHADOW_PERKS.map(perk => `
              <article class="meta-perk" data-perk="${perk.id}">
                <span class="meta-perk-icon" aria-hidden="true">${perk.icon}</span>
                <div><h3>${perk.name.slice(perk.icon.length).trim()}</h3>
                  <p>${perk.desc}</p><div class="meta-stars"></div>
                </div>
                <button type="button" data-buy="${perk.id}"></button>
              </article>`).join('')}
          </div>
          <p class="meta-purchase-status" role="status"></p>
        </section>
      </div>
      <footer class="meta-footer">
        <span>🏆 ${ACHIEVEMENTS.length} достижений</span>
        <span>✦ ${totalPoints} ПО за все достижения</span>
        <span>💜 Души за завершение забега</span>
        <div class="meta-lifetime-gold">🪙 Всего добыто <strong data-lifetime-gold></strong></div>
        <button type="button" data-archive>📖 Архив классов <strong data-archive-count></strong></button>
      </footer>
      <div class="meta-toast" role="status" hidden></div>`;
    document.body.append(this.dialog);
    attachShaderLayer(this.dialog.querySelector('.meta-portal'), glowFragment(PORTAL_LIGHTS, 'vPortrait', 'vPortrait'), {
      className: 'meta-portal-glow', width: 540, height: 180,
    });
  }

  open(section) {
    this._setTab(section);
    this._cancelConfirm();
    this._renderAchievements();
    this._renderLifetimeGold();
    this._renderRun();
    this._renderMirror();
    this.dialog.querySelector('.meta-purchase-status').textContent = '';
    if (!this.dialog.open) this.dialog.showModal();
  }

  _setTab(section) {
    this.dialog.dataset.section = section;
    this.dialog.querySelectorAll('[data-tab]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.tab === section));
    });
  }

  _renderLifetimeGold() {
    this.dialog.querySelector('[data-lifetime-gold]').textContent = number.format(this.state.totalGold);
  }

  _handleClick(event) {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-close')) this.dialog.close();
    if (button.dataset.tab) {
      this._setTab(button.dataset.tab);
      this._cancelConfirm();
    }
    if (button.hasAttribute('data-archive')) {
      this.dialog.close();
      this._resumeAfterSummary();
      window.game.openClassGraph({ filter: 'unlocked', view: 'list' });
    }
    if (button.hasAttribute('data-end-run') && this.state.canEndRun()) {
      this.dialog.querySelector('[data-confirm-box]').hidden = false;
      this.dialog.querySelector('[data-end-run]').hidden = true;
      this.dialog.querySelector('[data-cancel-run]').focus();
    }
    if (button.hasAttribute('data-cancel-run')) {
      this._cancelConfirm();
      this.dialog.querySelector('[data-end-run]').focus();
    }
    if (button.hasAttribute('data-confirm-run')) this._finishRun();
    if (button.hasAttribute('data-summary-mirror')) {
      this._setTab('mirror');
      this.dialog.querySelector('#meta-mirror-title').focus();
    }
    if (button.dataset.buy) {
      const perk = SHADOW_PERKS.find(item => item.id === button.dataset.buy);
      if (perk && this.state.buyShadowPerk(perk.id)) {
        this.dialog.querySelector('.meta-purchase-status').textContent =
          `${perk.name} · ранг ${this.state.getShadowPerkRank(perk.id)}`;
      }
    }
  }

  _cancelConfirm() {
    this.dialog.querySelector('[data-confirm-box]').hidden = true;
    this.dialog.querySelector('[data-end-run]').hidden = false;
  }

  _finishRun() {
    if (!this.state.canEndRun() || this.summary) return;
    this.combat.stop();
    this.summary = this.state.endRun();
    this._cancelConfirm();
    this._renderRun();
    this.dialog.querySelector('.meta-summary .meta-primary').focus();
  }

  _resumeAfterSummary() {
    if (!this.summary) return;
    this.summary = null;
    this.state.currentHp = this.state.getStats().maxHp;
    this.state.emit('player:hpChanged', { hp: this.state.currentHp });
    this.state.save();
    this.combat.resume();
  }

  _renderAchievements() {
    const state = this.state;
    this.dialog.querySelector('[data-ach-count]').textContent = `${state.completedAchievements.size} / ${ACHIEVEMENTS.length}`;
    this.dialog.querySelector('[data-points]').textContent = `Доступно ${number.format(state.prestigePoints)} ПО`;
    this.dialog.querySelector('[data-archive-count]').textContent = number.format(state.discoveredClasses.size);
    this.dialog.querySelector('.meta-achievements').innerHTML = ACHIEVEMENTS.map(ach => {
      const done = state.completedAchievements.has(ach.id);
      const hidden = ach.hidden && !done;
      const progress = hidden ? null : ach.progress?.(state);
      const current = progress && (done ? progress.max : progress.cur);
      return `<article class="meta-ach ${done ? 'is-completed' : ''}">
        <span aria-hidden="true">${done ? '🏆' : hidden ? '🔒' : '◇'}</span>
        <div><h3>${hidden ? '???' : ach.name}</h3>
          <p>${hidden ? 'Выполните скрытое условие' : ach.desc}</p>
          ${progress ? `<div class="meta-progress"><span>${number.format(current)} / ${number.format(progress.max)}</span>
            <progress aria-label="${ach.name}" value="${current}" max="${progress.max}"></progress></div>` : ''}
        </div><strong>${done ? '✓ ' : ''}+${ach.pp} ПО</strong>
      </article>`;
    }).join('');
  }

  _renderRun() {
    const rewards = this.summary ?? this.state.getRunRewards();
    this.dialog.querySelector('[data-reward]').textContent = `${number.format(rewards.soulsEarned)} 💜`;
    this.dialog.querySelector('[data-zone-souls]').textContent = `+${rewards.zoneSouls}`;
    this.dialog.querySelector('[data-wave-souls]').textContent = `+${rewards.waveSouls}`;
    this.dialog.querySelector('[data-level-souls]').textContent = `+${rewards.levelSouls}`;
    const ready = this.state.canEndRun();
    const action = this.dialog.querySelector('.meta-run-action');
    action.hidden = Boolean(this.summary);
    action.querySelector('[data-end-run]').disabled = !ready;
    action.querySelector('[data-run-status]').textContent = ready
      ? 'Доступно · босс Тёмного Леса побеждён'
      : 'Доступно после победы над боссом Тёмного Леса';
    const keep = this.state.getPrestigeRank('keepUpgrades') > 0;
    this.dialog.querySelector('[data-upgrades-reset]').hidden = keep;
    this.dialog.querySelector('[data-upgrades-kept]').hidden = !keep;
    this.dialog.querySelector('.meta-consequences').hidden = Boolean(this.summary);
    this.dialog.querySelector('.meta-summary').hidden = !this.summary;
    if (this.summary) {
      const { clearedZoneIds, globalWave, totalKills, level, soulsEarned } = this.summary;
      const zones = clearedZoneIds.map(id => ZONES_MAP.get(id).name).join(', ');
      this.dialog.querySelector('[data-summary]').textContent =
        `+${number.format(soulsEarned)} Душ · ${zones} · Волна ${globalWave} · Уровень ${level} · Убийства ${number.format(totalKills)}`;
    }
  }

  _renderMirror() {
    this.dialog.querySelector('[data-souls]').textContent = `${number.format(this.state.souls)} Душ`;
    for (const perk of SHADOW_PERKS) {
      const rank = this.state.getShadowPerkRank(perk.id);
      const row = this.dialog.querySelector(`[data-perk="${perk.id}"]`);
      const stars = row.querySelector('.meta-stars');
      stars.setAttribute('aria-label', `Ранг ${rank} из ${perk.maxRank}`);
      stars.innerHTML = `<span aria-hidden="true">${'★'.repeat(rank)}<i>${'☆'.repeat(perk.maxRank - rank)}</i></span>`;
      const button = row.querySelector('button');
      const max = rank >= perk.maxRank;
      button.disabled = max || this.state.souls < perk.cost;
      button.textContent = max ? '✓ Макс' : `💜 ${perk.cost}`;
      button.setAttribute('aria-label', max ? `${perk.name}, максимальный ранг` : `Купить ${perk.name} за ${perk.cost} Душ`);
    }
  }

  _toast(achievement) {
    const toast = this.dialog.open ? this.dialog.querySelector('.meta-toast') : document.getElementById('ach-toast');
    toast.textContent = `🏆 ${achievement.name} · +${achievement.pp} ПО`;
    toast.hidden = false;
    toast.classList.add('visible');
    clearTimeout(toast.hideTimer);
    toast.hideTimer = setTimeout(() => {
      toast.classList.remove('visible');
      if (toast.classList.contains('meta-toast')) toast.hidden = true;
    }, 4000);
  }
}
