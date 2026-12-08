import { xpForLevel } from '../core/GameState.js';
import { CLASS_MAP } from '../data/classes.js';
import { ZONES, ZONES_MAP } from '../data/zones.js';
import { BIOME_TYPES, WORLD_BIOMES } from '../data/worldMap.js';
import './worldMap.css';
import './worldMapEffects.css';

const normalize = text => text.toLocaleLowerCase('ru').replaceAll('ё', 'е').trim();
const biomeIcon = biome => BIOME_TYPES[biome.type]?.[0] ?? biome.icon ?? '◆';
const compact = new Intl.NumberFormat('ru', { notation: 'compact', maximumFractionDigits: 1 });

export class ZoneMap {
  constructor(state) {
    this.state = state;
    this.dialog = document.getElementById('zone-map-overlay');
    this.list = this.dialog.querySelector('#zone-map-list');
    this.layout = this.dialog.querySelector('.wm-layout');
    this.search = this.dialog.querySelector('input[type="search"]');
    this.canvas = this.dialog.querySelector('.wm-routes');
    this.run = this.dialog.querySelector('.wm-run');
    this.status = 'all';
    this.type = null;
    this.selected = null;
    this.hovered = null;
    this.focused = null;
    this.preview = null;
    this.entries = new Map();

    window.game = window.game || {};
    window.game.openZoneMap = () => this.open();

    this._buildEntries();
    this.dialog.addEventListener('click', event => this._handleClick(event));
    this.dialog.addEventListener('pointerover', event => this._hoverBiome(event, event.target));
    this.dialog.addEventListener('pointerout', event => this._hoverBiome(event, event.relatedTarget));
    this.dialog.addEventListener('focusin', ({ target }) => {
      this.focused = target.matches(':focus-visible') ? this._biomeAt(target) : null;
      this._syncPreview();
    });
    this.dialog.addEventListener('focusout', () => {
      this.focused = null;
      this._syncPreview();
    });
    this.search.addEventListener('input', () => this._refresh());

    for (const event of ['combat:waveCleared', 'combat:waveRollback', 'zone:entered', 'zone:unlocked', 'player:prestige']) {
      state.on(event, () => {
        if (!this.dialog.open) return;
        this._refresh();
        this._updateRun();
      });
    }
    for (const event of ['player:xpChanged', 'player:levelUp', 'player:classChanged', 'player:goldChanged',
      'combat:killCountChanged', 'shadow:soulsChanged', 'shadow:perkBought']) {
      state.on(event, () => { if (this.dialog.open) this._updateRun(); });
    }
    state.on('zone:completed', ({ zoneId }) => this._showZoneComplete(zoneId));
  }

  _buildEntries() {
    const markers = this.dialog.querySelector('.wm-markers');
    const effectsLayer = this.dialog.querySelector('.wm-biome-effects');
    const progressList = this.dialog.querySelector('.wm-progress-list');
    const updatesList = this.dialog.querySelector('.wm-updates-list');
    const types = new Set(WORLD_BIOMES.map(biome => biome.type));
    const filters = this.dialog.querySelector('.wm-type-filters');
    for (const [type, [icon, label]] of Object.entries(BIOME_TYPES)) {
      if (!types.has(type)) continue;
      filters.insertAdjacentHTML('beforeend', `<button type="button" data-type="${type}" aria-pressed="false">
        <span aria-hidden="true">${icon}</span> ${label}</button>`);
    }

    for (const biome of WORLD_BIOMES) {
      const icon = biomeIcon(biome);
      const card = document.createElement('article');
      card.className = 'wm-biome';
      card.dataset.landmark = biome.id;
      card.innerHTML = `
        <button class="wm-biome-row" type="button" data-biome="${biome.id}" aria-expanded="false" aria-controls="wm-detail-${biome.id}">
          <span class="wm-biome-icon" aria-hidden="true">${icon}</span>
          <span class="wm-biome-copy"><strong>${biome.name}</strong><small class="wm-biome-status"></small></span>
          <span class="wm-chevron" aria-hidden="true">›</span>
        </button>
        <progress class="wm-biome-meter" max="${biome.waves ?? 1}" aria-label="Пройденные волны — ${biome.name}" hidden></progress>
        <div class="wm-biome-detail" id="wm-detail-${biome.id}" hidden>
          <p></p><button type="button" data-enter="${biome.id}" hidden>Перейти в зону <span aria-hidden="true">→</span></button>
        </div>`;
      this.list.append(card);

      let marker;
      if (biome.point) {
        marker = document.createElement('button');
        marker.type = 'button';
        marker.className = 'wm-marker';
        marker.dataset.biome = biome.id;
        marker.setAttribute('aria-controls', 'wm-detail-' + biome.id);
        marker.style.left = biome.point[0] + '%';
        marker.style.top = biome.point[1] + '%';
        marker.innerHTML = `<strong><span aria-hidden="true">${icon}</span> ${biome.name}</strong><small></small>`;
        markers.append(marker);
      }

      let progressRow;
      if (biome.upcoming) {
        updatesList.insertAdjacentHTML('beforeend', `
          <article class="wm-update-card">
            <span aria-hidden="true">${icon}</span><div><h3>${biome.name}</h3><p>${biome.description}</p></div>
          </article>`);
      } else {
        progressRow = document.createElement('article');
        progressRow.className = 'wm-progress-row';
        progressRow.innerHTML = `
          <h3><span aria-hidden="true">${icon}</span> ${biome.name}</h3>
          <progress value="0" max="${biome.waves}" aria-label="Пройденные волны — ${biome.name}"></progress><p></p>`;
        progressList.append(progressRow);
      }

      const effects = this._buildEffects(biome);
      if (effects) effectsLayer.append(effects);
      this.entries.set(biome.id, { biome, card, marker, progressRow, effects });
    }
    if (!updatesList.children.length) {
      updatesList.innerHTML = '<p>Новых биомов пока не объявлено.</p>';
    }
  }

  _buildEffects({ id, area, light, effects }) {
    if (!area) return null;
    const [left, top, width, height] = area;
    const group = document.createElement('div');
    group.className = 'wm-biome-overlay';
    group.dataset.landmark = id;
    group.style.setProperty('--wm-biome-light', light);

    const landmark = document.createElement('span');
    landmark.className = 'wm-landmark';
    Object.assign(landmark.style, { left: left + '%', top: top + '%', width: width + '%', height: height + '%' });
    group.append(landmark);

    for (const [effect, x, y] of effects ?? []) {
      const layer = document.createElement('span');
      layer.className = 'wm-fx wm-fx-' + effect;
      layer.style.left = x + '%';
      layer.style.top = y + '%';
      layer.style.setProperty('--wm-fx-delay', -(group.children.length * 0.73) + 's');
      group.append(layer);
    }
    return group;
  }

  _biomeAt(target) {
    if (!(target instanceof Element) || !this.dialog.contains(target)) return null;
    const control = target.closest('[data-biome], [data-landmark]');
    return control?.dataset.biome ?? control?.dataset.landmark ?? null;
  }

  _hoverBiome(event, target) {
    if (event.pointerType === 'touch') return;
    if (event.type === 'pointerout' && this._biomeAt(event.target) !== this.hovered) return;
    const id = this._biomeAt(target);
    if (id === this.hovered) return;
    this.hovered = id;
    this._syncPreview();
  }

  _syncPreview() {
    const active = this.layout.dataset.view === 'map' &&
      [this.hovered, this.focused, this.selected].map(id => this.entries.get(id))
        .find(entry => entry?.marker && !entry.marker.hidden);
    if (active === this.preview) return;

    for (const node of [this.preview?.marker, this.preview?.card, this.preview?.effects]) {
      node?.removeAttribute('data-preview');
    }
    this.preview = active;
    for (const node of [active?.marker, active?.card, active?.effects]) {
      node?.setAttribute('data-preview', '');
    }
  }

  open() {
    if (this.dialog.open) return;
    this.selected = null;
    this.hovered = null;
    this.focused = null;
    this.search.value = '';
    this.status = 'all';
    this.type = null;
    this._setView('map');
    this._updateRun();
    this.dialog.showModal();
    this.dialog.scrollTop = 0;
    this.dialog.querySelector('.wm-map-scroll').scrollLeft = 0;
    this.list.scrollTop = 0;
  }

  close() {
    this.dialog.close();
  }

  _handleClick(event) {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.id === 'zone-map-close') {
      this.close();
    } else if (button.dataset.view || button.hasAttribute('data-open-updates')) {
      this._setView(button.dataset.view ?? 'updates');
    } else if (button.dataset.biome) {
      const id = button.dataset.biome;
      const isMarker = button.classList.contains('wm-marker');
      const wasSelected = this.selected === id;
      this.selected = !isMarker && wasSelected ? null : id;
      this._refresh();
      if (isMarker && (event.pointerType !== 'touch' || wasSelected)) {
        const { card } = this.entries.get(id);
        card.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        card.querySelector('.wm-biome-row').focus({ preventScroll: true });
      }
    } else if (button.dataset.status) {
      this.status = button.dataset.status;
      this._refresh();
    } else if (button.dataset.type) {
      this.type = this.type === button.dataset.type ? null : button.dataset.type;
      this._refresh();
    } else if (button.dataset.enter && button.dataset.enter !== this.state.currentZoneId) {
      if (this.state.enterZone(button.dataset.enter)) this.close();
    }
  }

  _setView(view) {
    this.layout.dataset.view = view;
    this.dialog.querySelector('.wm-progress-view').hidden = view !== 'progress';
    this.dialog.querySelector('.wm-updates-view').hidden = view !== 'updates';
    const browsable = view === 'map' || view === 'list';
    this.search.parentElement.hidden = !browsable;
    this.dialog.querySelector('.wm-filters').hidden = !browsable;
    for (const button of this.dialog.querySelectorAll('.wm-tabs button')) {
      button.setAttribute('aria-pressed', button.dataset.view === view);
    }
    this._refresh();
  }

  _getBiomeState(biome) {
    if (biome.upcoming) return { status: 'upcoming', label: '⌛ Скоро', detail: biome.description, cleared: 0 };
    const progress = this.state.zonesProgress?.[biome.id];
    const current = this.state.currentZoneId === biome.id;
    const unlocked = progress?.unlocked ?? biome.unlocked ?? false;
    const cleared = Math.min(progress?.wavesCleared ?? 0, biome.waves);
    const complete = progress?.bossDefeated ?? false;
    if (!unlocked) {
      const previous = ZONES_MAP.get(biome.from);
      const detail = previous ? `Победите босса зоны «${previous.name}».` : 'Зона пока закрыта.';
      return { status: 'locked', cleared, label: '🔒 Закрыто', detail };
    }
    const waves = `Волны: ${cleared}/${biome.waves}`;
    const currentWave = this.state.zoneWave > biome.waves ? 'Босс' : `Текущая: ${this.state.zoneWave}`;
    const label = current ? `${waves} · ${currentWave}` : complete ? '✓ Босс побеждён' : '● Открыто';
    const detail = current ? 'Вы находитесь в этой зоне.' :
      `${complete ? 'Босс побеждён.' : waves + '.'} При переходе бой начнётся с первой волны.`;
    return { status: 'unlocked', label, detail, current, cleared, complete };
  }

  _refresh() {
    const query = normalize(this.search.value);
    const visibleMarkers = new Set();
    const counts = { unlocked: 0, locked: 0, upcoming: 0, cleared: 0 };
    let matches = 0;
    for (const [id, entry] of this.entries) {
      const { biome, card, marker, progressRow, effects } = entry;
      const state = this._getBiomeState(biome);
      counts[state.status]++;
      if (state.complete) counts.cleared++;
      const typeName = BIOME_TYPES[biome.type]?.[1] ?? '';
      const matchesSearch = !query || normalize(`${biome.name} ${biome.nameEn ?? ''} ${typeName}`).includes(query);
      const visible = matchesSearch && (!this.type || biome.type === this.type) &&
        (this.status === 'all' || this.status === state.status);
      const expanded = visible && this.selected === id;
      card.hidden = !visible;
      if (effects) effects.hidden = !visible;
      card.dataset.status = state.status;
      card.toggleAttribute('data-current', !!state.current);
      card.querySelector('.wm-biome-row').setAttribute('aria-expanded', expanded);
      card.querySelector('.wm-biome-status').textContent = state.status === 'locked' ? '🔒 ' + state.detail : state.label;
      const meter = card.querySelector('.wm-biome-meter');
      meter.hidden = state.status !== 'unlocked';
      meter.value = state.cleared;
      const detail = card.querySelector('.wm-biome-detail');
      detail.hidden = !expanded;
      detail.querySelector('p').textContent = state.detail;
      detail.querySelector('button').hidden = state.status !== 'unlocked' || state.current;
      if (visible) matches++;
      if (marker) {
        marker.hidden = !visible;
        marker.dataset.status = state.status;
        marker.toggleAttribute('data-current', !!state.current);
        marker.setAttribute('aria-expanded', expanded);
        marker.querySelector('small').textContent = state.label;
        if (visible) visibleMarkers.add(id);
      }
      if (progressRow) {
        progressRow.querySelector('progress').value = state.cleared;
        progressRow.querySelector('p').textContent = state.complete ? 'Босс побеждён' :
          state.status === 'locked' ? state.detail : `Волны: ${state.cleared}/${biome.waves}`;
      }
    }

    for (const button of this.dialog.querySelectorAll('.wm-filters button')) {
      button.setAttribute('aria-pressed', button.dataset.status === this.status || button.dataset.type === this.type);
    }
    this.dialog.querySelector('.wm-count').textContent = `${matches} / ${this.entries.size}`;
    this.dialog.querySelector('.wm-empty').hidden = matches > 0;
    this._updateSummary(counts);
    this._drawRoutes(visibleMarkers);
    this._syncPreview();
  }

  _updateSummary({ unlocked, locked, upcoming, cleared }) {
    const playable = unlocked + locked;
    const percent = playable ? Math.round(unlocked / playable * 100) : 0;
    this.dialog.querySelector('.wm-summary-count').textContent = `Открыто: ${unlocked} / ${playable}`;
    this.dialog.querySelector('.wm-summary progress').value = percent;
    this.dialog.querySelector('.wm-percent').textContent = percent + '%';
    this.dialog.querySelector('.wm-summary-stats').innerHTML = `
      <span><b>● ${unlocked}</b>Открыто</span>
      <span><b>🔒 ${locked}</b>Закрыто</span>
      <span><b>✓ ${cleared}</b>Пройдено</span>
      <span><b>⌛ ${upcoming}</b>Скоро</span>`;
  }

  _updateRun() {
    const { currentClass, level, xp, gold, globalWave, totalKills, souls } = this.state;
    const values = {
      hero: CLASS_MAP.get(currentClass)?.name ?? currentClass,
      level,
      gold: compact.format(gold),
      wave: globalWave,
      kills: compact.format(totalKills),
      souls: compact.format(souls),
    };
    for (const field of this.run.querySelectorAll('[data-run]')) {
      field.textContent = values[field.dataset.run];
    }
    const meter = this.run.querySelector('progress');
    meter.max = xpForLevel(level);
    meter.value = xp;
    this.run.hidden = false;
  }

  _drawRoutes(visible) {
    const { canvas } = this;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineWidth = 4;
    ctx.setLineDash([3, 10]);

    for (const biome of WORLD_BIOMES) {
      if (!visible.has(biome.id) || !visible.has(biome.from)) continue;
      const previous = this.entries.get(biome.from).biome;
      const [x1, y1] = previous.point.map((point, axis) => point * (axis ? canvas.height : canvas.width) / 100);
      const [x2, y2] = biome.point.map((point, axis) => point * (axis ? canvas.height : canvas.width) / 100);
      const midX = (x1 + x2) / 2;
      ctx.strokeStyle = biome.upcoming ? '#c29c72b0' : '#ffda85';
      ctx.shadowColor = '#e89229';
      ctx.shadowBlur = biome.upcoming ? 2 : 8;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.bezierCurveTo(midX, y1, midX, y2, x2, y2);
      ctx.stroke();
    }
  }

  _showZoneComplete(zoneId) {
    const overlay  = document.getElementById('zone-complete-overlay');
    const nameEl   = document.getElementById('zco-zone-name');
    const soulsEl  = document.getElementById('zco-souls');
    const btn      = document.getElementById('zco-next-btn');
    if (!overlay) return;

    if (this.dialog.open) this.close();
    const zone = ZONES_MAP.get(zoneId);
    if (nameEl) nameEl.textContent = zone ? `${zone.icon ?? ''} ${zone.name}` : zoneId;
    if (soulsEl) soulsEl.textContent = this.state.souls > 0 ? `💜 ${this.state.souls} Душ накоплено` : '';

    overlay.style.display = 'flex';

    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      overlay.style.display = 'none';
      // После закрытия открываем карту зон
      setTimeout(() => this.open(), 80);
    };

    if (btn) btn.onclick = close;
    clearTimeout(this._zcoTimeout);
    this._zcoTimeout = setTimeout(close, 2500);
  }
}
