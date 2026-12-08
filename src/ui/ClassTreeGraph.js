import {
  ALL_CLASSES, CLASS_MAP, CHILDREN_MAP, BRANCH_COLORS,
  DEPTH_LEVEL_REQ, DEPTH_GOLD_COST, getAncestors, getCumulativeBonuses,
} from '../data/classes.js';
import { getHeroArt } from '../data/heroArt.js';
import { ATLAS_BRANCHES, BRANCH_ICONS, ClassAtlasCanvas, MAX_ZOOM } from './classAtlasCanvas.js';
import './classAtlas.css';

const TIERS = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const PAGE_SIZE = 48;
const FAVORITES_KEY = 'idle_rpg_class_favorites';
const number = new Intl.NumberFormat('ru');
const compact = new Intl.NumberFormat('ru', { notation: 'compact', maximumFractionDigits: 1 });
const normalize = text => text.toLocaleLowerCase('ru').replaceAll('ё', 'е').trim();
const searchNames = new Map(ALL_CLASSES.map(cls => [cls.id, normalize(cls.name)]));
const bonusNames = {
  atk: 'Урон', hp: 'Здоровье', def: 'Защита', spd: 'Скорость', crit: 'Шанс крита',
  critDmg: 'Крит. урон', xpMult: 'Опыт', goldMult: 'Золото', dodge: 'Уворот',
  lifesteal: 'Вампиризм', thorns: 'Шипы', magicShield: 'Маг. щит',
  pierce: 'Пробитие', deathblow: 'Смерт. удар', poison: 'Яд', burn: 'Горение',
};

export class ClassTreeGraph {
  constructor(state) {
    this.state = state;
    this.favorites = this._loadFavorites();
    this.branches = new Set();
    this._build();
    this.unsubs = ['player:classChanged', 'player:prestige', 'player:classDiscovered'].map(event =>
      state.on(event, () => {
        this._updateProgress();
        if (this.dialog.open) this._render();
      }));
    for (const event of ['player:goldChanged', 'player:levelUp']) {
      this.unsubs.push(state.on(event, () => {
        const previous = this.available;
        this._updateProgress();
        if (!this.dialog.open) return;
        if (previous.size !== this.available.size || [...this.available].some(id => !previous.has(id))) this._render();
        else this._updateRequirements();
      }));
    }
    window.game ??= {};
    window.game.openClassGraph = options => this.open(options);
    this._updateProgress();
  }

  destroy() {
    this.unsubs.forEach(unsubscribe => unsubscribe());
    this.graph?.destroy();
    this.dialog.remove();
  }

  _loadFavorites() {
    try {
      const ids = JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '[]');
      return new Set(Array.isArray(ids) ? ids.filter(id => CLASS_MAP.has(id)) : []);
    } catch {
      return new Set();
    }
  }

  _build() {
    const dialog = document.createElement('dialog');
    dialog.id = 'class-graph-overlay';
    dialog.setAttribute('aria-labelledby', 'class-atlas-title');
    dialog.innerHTML = `
      <div class="ca-shell">
        <header class="ca-header">
          <h1 id="class-atlas-title"><span aria-hidden="true">❧</span> Классовый атлас</h1>
          <p>${number.format(ALL_CLASSES.length)} классов <span aria-hidden="true">◆</span> Тиры I–X</p>
          <label class="ca-search"><span aria-hidden="true">⌕</span>
            <input type="search" placeholder="Поиск классов…" aria-label="Поиск классов">
            <kbd aria-hidden="true">Ctrl K</kbd>
          </label>
          <button type="button" class="ca-close" data-close aria-label="Закрыть классовый атлас" autofocus>✕</button>
        </header>
        <div class="ca-toolbar">
          <div class="ca-tabs" role="group" aria-label="Вид дерева">
            <button type="button" data-view="atlas"><span aria-hidden="true">✦</span> Атлас</button>
            <button type="button" data-view="list"><span aria-hidden="true">☷</span> Список</button>
          </div>
          <div class="ca-status-tabs" role="group" aria-label="Статус класса">
            <button type="button" data-status="all">Все</button>
            <button type="button" data-status="favorite"><span aria-hidden="true">★</span> Избранное</button>
            <button type="button" data-status="unlocked">Открытые <span class="ca-unlocked"></span></button>
            <button type="button" data-status="locked">Закрытые</button>
            <button type="button" data-status="available">Следующие</button>
          </div>
          <label class="ca-tier"><span aria-hidden="true">Ⅲ</span> Тир
            <select aria-label="Тир" data-filter="tier"><option value="">Все</option>${TIERS.slice(1).map((tier, i) => `<option value="${i + 1}">${tier}</option>`).join('')}</select>
          </label>
        </div>
        <div class="ca-layout">
          <aside class="ca-side">
            <details class="ca-filter-box" open>
              <summary>Ветки классов</summary>
              <div class="ca-branches">
                <button type="button" data-branch="all">Все ветки</button>
                ${ATLAS_BRANCHES.map(id => `<button type="button" data-branch="${id}" style="--ca-branch:${BRANCH_COLORS[id]}">
                  <i aria-hidden="true">${BRANCH_ICONS[id]}</i> ${CLASS_MAP.get(id).name}
                  <small>${number.format(ALL_CLASSES.filter(cls => cls.branch === id).length)}</small>
                </button>`).join('')}
              </div>
              <label class="ca-prestige"><input type="checkbox" data-filter="prestige"> Только престиж</label>
            </details>
            <div class="ca-minimap">
              <h2>Обзор дерева</h2>
              <canvas aria-hidden="true"></canvas>
              <button type="button" data-fit>Всё дерево</button>
            </div>
          </aside>
          <div class="ca-center">
            <section class="ca-map" aria-label="Карта классов">
              <canvas class="ca-canvas" aria-hidden="true"></canvas>
              <div class="ca-map-count"><strong></strong><span>классов</span></div>
              <p class="ca-map-empty" hidden>По этим фильтрам классов нет.</p>
              <div class="ca-map-key"><span class="ca-key-current">◆ Текущий</span><span class="ca-key-path">━ Путь класса</span><span>⋯ Требование престижа</span></div>
            </section>
            <section class="ca-list" aria-label="Список классов" hidden>
              <header><span class="ca-total" role="status"></span>
                <label>Сортировка <select data-filter="sort" aria-label="Сортировка"><option value="tier">По тиру</option><option value="name">По имени</option></select></label>
              </header>
              <div class="ca-list-scroll"></div>
              <nav class="ca-pages" aria-label="Страницы списка">
                <button type="button" data-page="-1" aria-label="Предыдущая страница">‹</button>
                <span></span>
                <button type="button" data-page="1" aria-label="Следующая страница">›</button>
              </nav>
            </section>
          </div>
          <aside class="ca-info" aria-label="Выбранный класс">
            <section class="ca-class-content"></section>
            <footer class="ca-learn"></footer>
          </aside>
        </div>
        <footer class="ca-footer">
          <nav class="ca-path" aria-label="Путь к выбранному классу"></nav>
          <div class="ca-zoom" role="group" aria-label="Масштаб атласа">
            <button type="button" data-fit>Обзор</button>
            <button type="button" data-zoom="out" aria-label="Уменьшить масштаб">−</button>
            <input type="range" min="0" max="100" step="1" value="0" aria-label="Масштаб">
            <button type="button" data-zoom="in" aria-label="Увеличить масштаб">+</button>
            <output>100%</output>
          </div>
        </footer>
      </div>`;
    document.body.append(dialog);
    this.dialog = dialog;
    this.layout = dialog.querySelector('.ca-layout');
    this.search = dialog.querySelector('input[type="search"]');
    this.info = dialog.querySelector('.ca-class-content');
    this.learn = dialog.querySelector('.ca-learn');
    this.list = dialog.querySelector('.ca-list-scroll');
    this.path = dialog.querySelector('.ca-path');
    this.zoomControl = dialog.querySelector('.ca-zoom input');

    dialog.addEventListener('click', event => this._click(event));
    this.search.addEventListener('input', () => this._search());
    dialog.addEventListener('change', event => {
      if (event.target.dataset.filter) this._filterChanged();
    });
    this.zoomControl.addEventListener('input', () => this.graph.setZoom(MAX_ZOOM ** (this.zoomControl.value / 100)));
    dialog.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        this.search.focus();
      }
    });
  }

  open({ filter = 'all' } = {}) {
    if (!this.graph) {
      this.graph = new ClassAtlasCanvas(
        this.dialog.querySelector('.ca-canvas'), this.dialog.querySelector('.ca-minimap canvas'),
        (id, pointerType) => {
          this._select(id);
          if (pointerType === 'touch') this._revealDetails();
        },
        zoom => this._setZoomText(zoom),
      );
    }
    this.search.value = '';
    this.dialog.querySelector('[data-filter="tier"]').value = '';
    this.dialog.querySelector('[data-filter="prestige"]').checked = false;
    this.dialog.querySelector('.ca-filter-box').open = innerWidth > 860;
    this.branches.clear();
    this.page = 0;
    this.status = filter;
    this.view = filter === 'available' ? 'list' : 'atlas';
    this._updateProgress();
    this.selected = filter === 'available' ? (this.nextIds.values().next().value ?? this.state.currentClass) : this.state.currentClass;
    if (!this.dialog.open) this.dialog.showModal();
    this.graph.fit();
    this._render();
    if (filter === 'available') this.list.querySelector('button')?.focus({ preventScroll: true });
    else this.dialog.querySelector('.ca-close').focus({ preventScroll: true });
  }

  close() {
    this.dialog.close();
  }

  _click(event) {
    const button = event.target.closest('button');
    if (!button) return;
    const { view, status, branch, classId, page, zoom } = button.dataset;
    if (button.hasAttribute('data-close')) this.close();
    else if (view) {
      this.view = view;
      this._render();
    } else if (status) {
      this.status = status;
      this._filterChanged();
    } else if (branch) {
      if (branch === 'all') this.branches.clear();
      else if (!this.branches.delete(branch)) this.branches.add(branch);
      this._filterChanged();
    } else if (classId) {
      this._select(classId, { locate: true });
      if (button.closest('.ca-list')) this._revealDetails();
    } else if (button.hasAttribute('data-favorite')) this._toggleFavorite();
    else if (button.hasAttribute('data-learn')) {
      const id = this.selected;
      if (this.state.canUnlockClass(id)) this.state.changeClass(id);
    } else if (page) {
      this.page += Number(page);
      this._renderList();
    } else if (zoom) this.graph.setZoom(this.graph.zoom * (zoom === 'in' ? 1.4 : 1 / 1.4));
    else if (button.hasAttribute('data-fit')) this.graph.fit();
  }

  _setZoomText(zoom) {
    this.zoomControl.value = Math.log(zoom) / Math.log(MAX_ZOOM) * 100;
    this.dialog.querySelector('.ca-zoom output').textContent = Math.round(zoom * 100) + '%';
    this.layout.toggleAttribute('data-zoomed', zoom > 1);
  }

  _revealDetails() {
    if (innerWidth <= 860) this.dialog.querySelector('.ca-info').scrollIntoView({ block: 'nearest' });
  }

  _toggleFavorite() {
    if (!this.favorites.delete(this.selected)) this.favorites.add(this.selected);
    try { localStorage.setItem(FAVORITES_KEY, JSON.stringify([...this.favorites])); } catch {}
    this._render();
    this.info.querySelector('[data-favorite]')?.focus({ preventScroll: true });
  }

  _search() {
    this._filterChanged();
    if (this.view === 'atlas' && this.search.value.trim() && this.matches.length === 1) {
      this._select(this.matches[0].id, { locate: true });
    }
  }

  _filterChanged() {
    this.page = 0;
    this._render();
  }

  _updateProgress() {
    const current = this.state.currentClass;
    this.opened = new Set([...getAncestors(current), ...this.state.unlockedClasses]);
    this.nextIds = new Set(this.state.getNextClassIds());
    this.available = new Set(this.state.getAvailableClasses());
    document.getElementById('class-tree-btn')?.classList.toggle('available-pulse', this.available.size > 0);
  }

  _render() {
    const query = normalize(this.search.value);
    const tier = this.dialog.querySelector('[data-filter="tier"]').value;
    const prestigeOnly = this.dialog.querySelector('[data-filter="prestige"]').checked;
    this.matches = ALL_CLASSES.filter(cls => {
      if (query && !searchNames.get(cls.id).includes(query)) return false;
      if (tier && cls.depth !== Number(tier)) return false;
      if (prestigeOnly && !cls.prestige) return false;
      if (this.branches.size && !this.branches.has(cls.branch)) return false;
      if (this.status === 'favorite') return this.favorites.has(cls.id);
      if (this.status === 'unlocked') return this.opened.has(cls.id);
      if (this.status === 'locked') return !this.opened.has(cls.id);
      if (this.status === 'available') return this.nextIds.has(cls.id);
      return true;
    });

    this.layout.dataset.view = this.view;
    this.dialog.querySelector('.ca-list').hidden = this.view !== 'list';
    this.dialog.querySelector('.ca-zoom').hidden = this.view !== 'atlas';
    this.dialog.querySelector('.ca-unlocked').textContent = '(' + number.format(this.opened.size) + ')';
    this.dialog.querySelector('.ca-map-count strong').textContent = number.format(this.matches.length);
    this.dialog.querySelector('.ca-map-empty').hidden = this.matches.length > 0;
    for (const button of this.dialog.querySelectorAll('button[data-view], button[data-status], button[data-branch]')) {
      const { view, status, branch } = button.dataset;
      const isActive = this.view === view || this.status === status ||
        (branch === 'all' ? !this.branches.size : this.branches.has(branch));
      button.setAttribute('aria-pressed', isActive);
    }
    if (this.view === 'list') this._renderList();
    this._renderSelected();
  }

  _renderList() {
    const sortBy = this.dialog.querySelector('[data-filter="sort"]').value;
    const rows = [...this.matches].sort((a, b) => sortBy === 'name'
      ? a.name.localeCompare(b.name, 'ru') : a.depth - b.depth);
    const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    this.page = Math.max(0, Math.min(this.page, pages - 1));
    this.dialog.querySelector('.ca-total').textContent = 'Найдено: ' + number.format(rows.length);
    this.list.innerHTML = rows.slice(this.page * PAGE_SIZE, (this.page + 1) * PAGE_SIZE).map(cls => `
      <button type="button" class="ca-row" data-class-id="${cls.id}" aria-pressed="${this.selected === cls.id}"
        style="--ca-branch:${BRANCH_COLORS[cls.branch]}">
        <i aria-hidden="true">${BRANCH_ICONS[cls.branch]}</i><strong>${cls.name}</strong>
        <small>${TIERS[cls.depth]} · ${this._statusLabel(cls.id)}</small>
      </button>`).join('') || '<p class="ca-no-rows">По этим фильтрам классов нет.</p>';
    this.list.scrollTop = 0;
    this.dialog.querySelector('.ca-pages span').textContent = (this.page + 1) + ' / ' + pages;
    this.dialog.querySelector('[data-page="-1"]').disabled = this.page === 0;
    this.dialog.querySelector('[data-page="1"]').disabled = this.page === pages - 1;
  }

  _select(id, { locate = false } = {}) {
    if (!CLASS_MAP.has(id)) return;
    this.selected = id;
    for (const row of this.list.querySelectorAll('[data-class-id]')) {
      row.setAttribute('aria-pressed', row.dataset.classId === id);
    }
    this._renderSelected();
    if (locate && this.view === 'atlas') this.graph.locate(id);
  }

  _statusLabel(id) {
    if (id === this.state.currentClass) return 'Текущий';
    if (this.opened.has(id)) return 'Открыт';
    if (this.available.has(id)) return 'Доступен';
    return 'Закрыт';
  }

  _renderSelected() {
    const cls = CLASS_MAP.get(this.selected);
    const ancestors = getAncestors(cls.id);
    const branchName = CLASS_MAP.get(cls.branch)?.name;
    const favorite = this.favorites.has(cls.id);
    const color = BRANCH_COLORS[cls.branch] ?? '#ffcd90';
    this.path.innerHTML = '<span>Путь классов</span>' + ancestors.map(id => `
      <button type="button" data-class-id="${id}" ${id === cls.id ? 'aria-current="true"' : ''}>${CLASS_MAP.get(id).name}</button>`).join('');
    this.path.scrollLeft = this.path.scrollWidth;
    if (this.view === 'atlas') {
      const visible = new Set(this.matches.map(item => item.id));
      for (const id of ancestors) visible.add(id);
      this.graph.setData({
        visible, selected: cls.id, current: this.state.currentClass,
        activePath: new Set(ancestors), available: this.available,
      });
    }

    const art = cls.id === this.state.currentClass ? this.state.getHeroArt() : getHeroArt(cls.id);
    const children = CHILDREN_MAP.get(cls.id);
    const known = this.opened.has(cls.id) || this.state.discoveredClasses.has(cls.id) || this.nextIds.has(cls.id);
    this.info.innerHTML = `
      <div class="ca-class-head" style="--ca-branch:${color}">
        <div class="ca-portrait" data-art="${art.id}">
          ${art.hudPortrait ? `<img src="./sprites/heroes/${art.hudPortrait}" alt="">` : BRANCH_ICONS[cls.branch]}
        </div>
        <div><h2>${cls.name}</h2><p>Тир ${TIERS[cls.depth]} · ${this._statusLabel(cls.id)}</p>
          <span class="ca-tag">${branchName}${cls.prestige ? ' · Престиж ' + cls.prestige : ''}</span>
        </div>
        <button type="button" class="ca-favorite" data-favorite aria-label="Избранное" aria-pressed="${favorite}">${favorite ? '★' : '☆'}</button>
      </div>
      <p class="ca-description">${known ? cls.desc : 'Откройте класс, чтобы увидеть его описание и бонусы.'}</p>
      ${cls.depth ? '<div class="ca-section"><h3>Требования</h3><ul class="ca-reqs"></ul></div>' : ''}
      ${known ? this._bonuses(cls) : ''}
      ${children.length ? `<div class="ca-section"><h3>Открывает ветви <span>${children.length}</span></h3>
        <div class="ca-children">${children.map(id => `<button type="button" data-class-id="${id}">
         <span aria-hidden="true">${BRANCH_ICONS[CLASS_MAP.get(id).branch]}</span><strong>${CLASS_MAP.get(id).name}</strong><span aria-hidden="true">›</span>
        </button>`).join('')}</div></div>` : ''}`;
    this._updateRequirements();
  }

  _bonuses(cls) {
    const rows = Object.entries(cls.bonuses ?? {}).filter(([, value]) => value > 0);
    if (!rows.length) return '';
    const cumulative = getCumulativeBonuses(cls.id);
    const scaled = ['hp', 'atk', 'def', 'spd'];
    return `<details class="ca-section ca-bonuses">
      <summary>Бонусы класса</summary>
      <dl>${rows.map(([key, value]) => `<dt>${bonusNames[key] ?? key}</dt><dd>+${Math.round(value * 100)}%</dd>`).join('')}</dl>
      <p>Итого с предками</p>
      <dl>${Object.entries(cumulative).filter(([, value]) => value > 0).map(([key, value]) =>
        `<dt>${bonusNames[key] ?? key}</dt><dd>+${Math.round(value * (scaled.includes(key) ? 1.3 ** cls.depth : 1) * 100)}%</dd>`).join('')}</dl>
    </details>`;
  }

  _updateRequirements() {
    const cls = CLASS_MAP.get(this.selected);
    if (!cls) return;
    const { currentClass, level, gold, discoveredClasses } = this.state;
    const reqs = this.info.querySelector('.ca-reqs');
    const cost = DEPTH_GOLD_COST[cls.depth];
    if (reqs) {
      const requiredLevel = DEPTH_LEVEL_REQ[cls.depth];
      const classMet = cls.prestige ? cls.requires?.includes(currentClass) : cls.parent === currentClass;
      const classNames = cls.prestige ? cls.requires.map(id => CLASS_MAP.get(id).name).join(' / ') : CLASS_MAP.get(cls.parent).name;
      const rows = [
        [classMet, 'Класс', classNames],
        [level >= requiredLevel, 'Уровень', level + ' / ' + requiredLevel],
        [gold >= cost, 'Золото', compact.format(gold) + ' / ' + compact.format(cost)],
        ...(cls.requires ?? []).map(id => [id === currentClass || discoveredClasses.has(id), 'Открыть', CLASS_MAP.get(id).name]),
      ];
      reqs.innerHTML = rows.map(([met, label, value]) => `<li data-met="${Boolean(met)}">
        <i aria-label="${met ? 'Выполнено' : 'Не выполнено'}">${met ? '✓' : '◇'}</i><span>${label}</span><strong>${value}</strong>
      </li>`).join('');
    }
    if (this.opened.has(cls.id)) {
      this.learn.innerHTML = cls.id === currentClass ? '<p>Текущий класс</p>' : '<p>Класс открыт</p>';
      return;
    }
    let button = this.learn.querySelector('[data-learn]');
    if (!button) {
      this.learn.innerHTML = '<button type="button" data-learn>Изучить класс</button>';
      button = this.learn.firstElementChild;
    }
    button.disabled = !this.state.canUnlockClass(cls.id);
    button.textContent = 'Изучить класс · ' + compact.format(cost) + ' зол.';
  }
}
