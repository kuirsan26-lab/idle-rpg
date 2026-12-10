import { BRANCH_COLORS, CLASS_MAP } from '../data/classes.js';
import { CLASS_BONUS_NAMES } from '../data/classBonusNames.js';
import { getHeroIllustrations } from '../data/heroArt.js';
import { ATLAS_BRANCHES, BRANCH_ICONS } from './classAtlasCanvas.js';
import { createHeroPortrait } from './heroPortrait.js';
import './heroImageAtlas.css';

const branches = ['all', ...ATLAS_BRANCHES];
const tiers = ['Тир 0', 'Тир I', 'Тир II', 'Тир III', 'Тир IV', 'Тир V',
  'Тир VI', 'Тир VII', 'Тир VIII', 'Тир IX', 'Тир X'];
const percent = new Intl.NumberFormat('ru', { style: 'percent', signDisplay: 'always' });
const branchName = branch => branch === 'all' ? 'Все образы' : CLASS_MAP.get(branch).name;
const imageUrl = art => `${import.meta.env.BASE_URL}sprites/heroes/${art.portrait}`;

export class HeroImageAtlas {
  constructor(state) {
    this.state = state;
    this.branch = 'all';
    this._build();
    window.game ??= {};
    window.game.openImageAtlas = () => this.open();
    for (const event of ['player:classChanged', 'player:prestige']) {
      state.on(event, () => {
        if (this.dialog.open) this._render();
      });
    }
  }

  _build() {
    const dialog = document.createElement('dialog');
    dialog.id = 'hero-image-atlas';
    dialog.setAttribute('aria-labelledby', 'ia-title');
    dialog.innerHTML = `
      <header class="ia-header">
        <h1 id="ia-title"><span aria-hidden="true">❖</span> Атлас образов</h1>
        <div class="ia-progress">
          <label for="ia-progress"><span>Открыто образов</span> <strong></strong></label>
          <progress id="ia-progress" max="1" value="0"></progress>
        </div>
        <button type="button" class="ia-random" data-action="random"><span aria-hidden="true">⚄</span> Случайный образ</button>
        <button type="button" class="ia-close" data-action="close" aria-label="Закрыть Атлас образов" autofocus>✕</button>
      </header>
      <div class="ia-layout">
        <nav class="ia-filters" aria-label="Ветки классов">
          ${branches.map(branch => `
            <button type="button" data-branch="${branch}" style="--ia-branch:${BRANCH_COLORS[branch] ?? '#e9b875'}">
              <span aria-hidden="true">${BRANCH_ICONS[branch] ?? '❖'}</span>
              ${branchName(branch)} <small></small>
            </button>`).join('')}
        </nav>
        <section class="ia-collection" aria-label="Коллекция образов">
          <header class="ia-collection-header">
            <h2></h2>
            <select aria-label="Сортировка образов">
              <option value="tier">По тиру</option>
              <option value="name">По имени</option>
            </select>
          </header>
          <div class="ia-scroll"><div class="ia-grid"></div></div>
        </section>
        <section class="ia-detail" aria-label="Просмотр иллюстрации">
          <button type="button" class="ia-back" data-action="back">‹ К коллекции</button>
          <div class="ia-preview" hidden>
            <div class="ia-frame">
              <div class="hero-art ia-art" data-layout="portrait"></div>
              <button type="button" class="ia-expand" data-action="expand"
                aria-label="Открыть иллюстрацию на весь экран" title="Открыть иллюстрацию на весь экран">
                <span aria-hidden="true">⛶</span>
              </button>
            </div>
            <div class="ia-info">
              <p class="ia-tier"></p>
              <h2 tabindex="-1" aria-live="polite"></h2>
              <p class="ia-description"></p>
              <section class="ia-bonuses">
                <h3>Бонусы класса</h3>
                <dl></dl>
              </section>
            </div>
          </div>
          <p class="ia-empty">Изучите класс с собственным образом, чтобы открыть его иллюстрацию.</p>
        </section>
      </div>`;
    document.body.append(dialog);
    this.dialog = dialog;
    this.grid = dialog.querySelector('.ia-grid');
    this.sort = dialog.querySelector('select');
    this.title = dialog.querySelector('.ia-info h2');
    this.picture = dialog.querySelector('.ia-art');
    this.frame = dialog.querySelector('.ia-frame');
    this.back = dialog.querySelector('.ia-back');
    this.random = dialog.querySelector('.ia-random');
    this.filters = [...dialog.querySelectorAll('[data-branch]')];
    this.preview = dialog.querySelector('.ia-preview');
    this.empty = dialog.querySelector('.ia-empty');
    this.progress = dialog.querySelector('progress');

    dialog.addEventListener('click', event => this._click(event));
    dialog.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || dialog.dataset.screen !== 'detail') return;
      event.preventDefault();
      this._returnToCollection();
    });
    dialog.addEventListener('cancel', event => {
      if (dialog.dataset.screen !== 'detail') return;
      event.preventDefault();
      this._returnToCollection();
    });
    dialog.addEventListener('close', () => {
      if (!dialog.open) {
        this._clearPreview();
        this.viewerTrigger = undefined;
      }
    });
    this.sort.addEventListener('change', () => this._render());
  }

  open() {
    if (this.dialog.open) return;
    this.branch = 'all';
    this.selected = this.state.currentClass;
    this.dialog.dataset.screen = 'collection';
    this.dialog.showModal();
    this._render();
  }

  _click(event) {
    const button = event.target.closest('button');
    if (!button) return;
    const { branch, imageClass, action } = button.dataset;
    if (branch) {
      this.branch = branch;
      this._render();
      this.dialog.querySelector('.ia-scroll').scrollTop = 0;
    } else if (imageClass || action === 'expand') {
      this._select(imageClass ?? this.selected, button);
    } else if (action === 'close') {
      this.dialog.close();
    } else if (action === 'back') {
      this._returnToCollection();
    } else if (action === 'random') {
      const alternatives = this.opened.filter(({ cls }) => cls.id !== this.selected);
      const pool = alternatives.length ? alternatives : this.opened;
      if (pool.length) this._select(pool[Math.floor(Math.random() * pool.length)].cls.id, button);
    }
  }

  _render() {
    const collection = getHeroIllustrations(this.state);
    const openedCount = collection.filter(entry => entry.art).length;
    this.progress.max = Math.max(collection.length, 1);
    this.progress.value = openedCount;
    this.dialog.querySelector('.ia-progress strong').textContent = `${openedCount} / ${collection.length}`;
    for (const filter of this.filters) {
      const branch = filter.dataset.branch;
      const count = collection.filter(entry => entry.art && (branch === 'all' || entry.branch === branch)).length;
      filter.setAttribute('aria-pressed', String(this.branch === branch));
      filter.querySelector('small').textContent = count;
    }
    this.dialog.querySelector('.ia-collection-header h2').textContent = branchName(this.branch);
    const visible = collection.filter(entry => this.branch === 'all' || entry.branch === this.branch);
    this.opened = visible.filter(entry => entry.art).sort(({ cls: a }, { cls: b }) =>
      (this.sort.value === 'tier' ? a.depth - b.depth : 0) || a.name.localeCompare(b.name, 'ru'));
    this.random.disabled = this.opened.length === 0;
    this.grid.innerHTML = this.opened.map(({ cls, art }) => `
      <button type="button" class="ia-card" data-image-class="${cls.id}">
        <img src="${imageUrl(art)}" alt="" loading="lazy" decoding="async">
        <span><strong>${cls.name}</strong><small>${tiers[cls.depth]}</small></span>
      </button>`).join('') + visible.filter(entry => !entry.art).map(() => `
      <div class="ia-card ia-locked"><i aria-hidden="true"></i><span>Не открыто</span></div>`).join('');
    const entry = this.opened.find(({ cls }) => cls.id === this.selected) ?? this.opened[0];
    this.selected = entry?.cls.id;
    this._renderSelection(entry);
  }

  _select(id, trigger) {
    const entry = this.opened.find(({ cls }) => cls.id === id);
    if (!entry) return;
    this.selected = id;
    this.viewerTrigger = trigger;
    this.dialog.dataset.screen = 'detail';
    this._renderSelection(entry);
    this.back.focus();
  }

  _returnToCollection() {
    this.dialog.dataset.screen = 'collection';
    const target = this.viewerTrigger?.getClientRects().length ? this.viewerTrigger
      : this.grid.querySelector('[aria-pressed="true"]') ?? this.dialog.querySelector('.ia-close');
    target.focus();
    this.viewerTrigger = undefined;
  }

  _clearPreview() {
    this.disposePortrait?.();
    this.disposePortrait = undefined;
    this.picture.replaceChildren();
    this.frame.style.removeProperty('--ia-ratio');
  }

  _renderSelection(entry) {
    for (const button of this.grid.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.imageClass === this.selected));
    }
    this.preview.hidden = !entry;
    this.empty.hidden = Boolean(entry);
    if (entry?.art.id === this.picture.dataset.heroArt && this.picture.firstChild) return;
    this._clearPreview();
    if (!entry) {
      if (this.dialog.dataset.screen === 'detail') this._returnToCollection();
      return;
    }

    const { cls, art } = entry;
    this.title.textContent = cls.name;
    this.dialog.querySelector('.ia-tier').textContent = cls.depth
      ? `${BRANCH_ICONS[cls.branch]} ${branchName(cls.branch)} · ${tiers[cls.depth]}`
      : tiers[cls.depth];
    this.dialog.querySelector('.ia-description').textContent = cls.desc;
    const bonuses = Object.entries(cls.bonuses);
    this.dialog.querySelector('.ia-bonuses').hidden = bonuses.length === 0;
    this.dialog.querySelector('.ia-bonuses dl').innerHTML = bonuses.map(([id, value]) =>
      `<dt>${CLASS_BONUS_NAMES[id] ?? id}</dt><dd>${percent.format(value)}</dd>`).join('');
    const image = new Image();
    image.alt = `Иллюстрация класса «${cls.name}»`;
    image.addEventListener('load', () => {
      if (this.picture.contains(image)) {
        this.frame.style.setProperty('--ia-ratio', image.naturalWidth / image.naturalHeight);
      }
    }, { once: true });
    image.src = imageUrl(art);
    this.picture.dataset.heroArt = art.id;
    const { element, dispose } = createHeroPortrait(image, art.id);
    this.disposePortrait = dispose;
    this.picture.append(element);
  }
}
