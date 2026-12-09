import { CLASS_MAP } from '../data/classes.js';
import { RARITY_COLOR, RARITY_LABEL, ITEM_TYPE_ICON, ITEM_TYPE_LABEL, formatBonuses, SELL_VALUE } from '../data/items.js';
import { createHeroPortrait } from './heroPortrait.js';
import { bindAutomationPurchase } from './automationPurchase.js';

const SLOTS = ['weapon', 'armor', 'accessory'];
const number = new Intl.NumberFormat('ru', { maximumFractionDigits: 1 });
const compact = new Intl.NumberFormat('ru', { notation: 'compact', maximumFractionDigits: 1 });

export class InventoryPanel {
  constructor(state) {
    this.state = state;
    this.dialog = document.getElementById('inventory-overlay');
    this.doll = document.getElementById('inv-doll');
    this.art = document.getElementById('hero-art');
    this.classChoice = document.getElementById('hero-class-choice');
    this.grid = document.getElementById('inv-grid');
    this.filters = document.getElementById('inv-filters');
    this.autosell = document.getElementById('inv-autosell');
    this.status = document.getElementById('inv-notif');
    this.itemTemplate = document.getElementById('inv-item-template');
    this.filter = 'all';
    this.dragged = null;
    this.slots = this._createSlots();

    this._unsubs = [
      state.on('player:inventoryChanged', () => {
        if (this.dialog.open && !this.dragged) this._renderEquipment();
      }),
      state.on('player:statsChanged', () => {
        if (this.dialog.open) this._renderHero();
      }),
      state.on('player:ppChanged', () => {
        if (this.dialog.open) this._renderPrestige();
      }),
      state.on('player:prestige', () => {
        if (this.dialog.open) this._refresh();
      }),
      state.on('player:prestigeShopChanged', () => this._syncAutoSell()),
      bindAutomationPurchase(state, 'autoSell', 'Автопродажа', '#inv-autosell [data-as="off"]'),
    ];

    window.game = window.game || {};
    window.game.openHero = () => this.open();
    window.game.openInventory = window.game.openHero;
    this._bindEvents();
  }

  open() {
    if (this.dialog.open) return;
    this.filter = 'all';
    this._refresh();
    this.dialog.showModal();
    this.dialog.querySelector('.hero-screen-body').scrollTop = 0;
  }

  close() {
    this.dialog.close();
  }

  destroy() {
    this.close();
    this._disposePortrait?.();
    this._unsubs.forEach(unsubscribe => unsubscribe());
  }

  _bindEvents() {
    document.getElementById('inv-close-btn').addEventListener('click', () => this.close());
    document.getElementById('hero-stats-link').addEventListener('click', () => {
      document.getElementById('hero-stats').scrollIntoView({ block: 'start' });
      document.getElementById('hero-stats-title').focus({ preventScroll: true });
    });
    this.classChoice.addEventListener('click', () => {
      this.close();
      window.game.openClassGraph({ filter: 'available' });
    });
    this.dialog.addEventListener('click', event => {
      if (event.target !== this.dialog) return;
      const { left, right, top, bottom } = this.dialog.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) this.close();
    });
    this.dialog.addEventListener('close', () => {
      this._clearDrag();
      clearTimeout(this._notifTimer);
      this.status.textContent = '';
    });

    this.filters.addEventListener('click', event => {
      const type = event.target.closest('[data-filter]')?.dataset.filter;
      if (type) this._setFilter(type);
    });
    this.autosell.addEventListener('click', event => {
      const mode = event.target.closest('[data-as]')?.dataset.as;
      if (!mode || !this.state.isAutomationUnlocked('autoSell')) return;
      this.state.automation.autoSell = mode;
      this.state.save();
      this._syncAutoSell();
    });

    this.grid.addEventListener('click', event => {
      const action = event.target.closest('[data-inv-action]');
      const uid = action?.closest('.inv-item')?.dataset.uid;
      if (!uid) return;
      if (action.dataset.invAction === 'equip') this._equip(uid);
      else {
        const gold = this.state.sellItem(uid);
        if (gold) this._showNotif(`Продано за ${number.format(gold)} золота`);
      }
    });
    this.grid.addEventListener('dragstart', event => {
      const uid = event.target.closest('.inv-equip-btn')?.closest('.inv-item')?.dataset.uid;
      const item = this.state.inventory.find(entry => entry.uid === uid);
      if (!item || !event.dataTransfer) return;
      this.dragged = item;
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('application/x-idle-rpg-item', item.uid);
      this.slots.get(item.type)?.classList.add('is-drop-target');
      this.doll.classList.add('is-dragging');
    });
    this.grid.addEventListener('dragend', () => {
      if (!this.dragged) return;
      this._clearDrag();
      this._renderEquipment();
    });
    this.doll.addEventListener('dragover', event => {
      if (!this._canDrop(event)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
    });
    this.doll.addEventListener('drop', event => {
      if (!this.dragged) return;
      event.preventDefault();
      const item = this.dragged;
      const matching = this._canDrop(event);
      this._clearDrag();
      if (matching) this._equip(item.uid);
      else {
        this._renderEquipment();
        this._showNotif(`Подходит слот «${ITEM_TYPE_LABEL[item.type]}»`);
      }
    });
  }

  _canDrop(event) {
    const slot = event.target.closest('[data-slot]')?.dataset.slot;
    return this.dragged && (!slot || this.dragged.type === slot);
  }

  _clearDrag() {
    this.slots.get(this.dragged?.type)?.classList.remove('is-drop-target');
    this.doll.classList.remove('is-dragging');
    this.dragged = null;
  }

  _createSlots() {
    const template = document.getElementById('hero-slot-template');
    const container = document.getElementById('hero-equipment');
    return new Map(SLOTS.map(type => {
      const slot = template.content.firstElementChild.cloneNode(true);
      slot.dataset.slot = type;
      slot.querySelector('.hero-slot-icon').textContent = ITEM_TYPE_ICON[type];
      slot.querySelector('.hero-slot-type').textContent = ITEM_TYPE_LABEL[type];
      slot.addEventListener('click', () => {
        const item = this.state.equipment[type];
        if (!item) {
          this._setFilter(type);
          this.filters.querySelector('[aria-pressed="true"]').focus();
        } else if (this.state.unequipItem(type)) {
          this._showNotif(`Снято: ${item.name}`);
        } else this._showNotif('Инвентарь заполнен');
      });
      container.append(slot);
      return [type, slot];
    }));
  }

  _showNotif(text) {
    this.status.textContent = text;
    clearTimeout(this._notifTimer);
    this._notifTimer = setTimeout(() => { this.status.textContent = ''; }, 2500);
  }

  _equip(uid) {
    const item = this.state.inventory.find(entry => entry.uid === uid);
    if (item && this.state.equipItem(uid)) this._showNotif(`Надето: ${item.name}`);
  }

  _refresh() {
    this._renderHero();
    this._renderEquipment();
    this._syncAutoSell();
  }

  _renderHero() {
    const cls = CLASS_MAP.get(this.state.currentClass);
    this._renderStats(this.state.getStats());
    document.getElementById('hero-class-name').textContent = cls?.name ?? 'Новичок';
    document.getElementById('hero-level').textContent = `Уровень ${number.format(this.state.level)}`;
    const nextLevel = this.state.getNextClassLevel();
    const ready = this.state.level >= nextLevel;
    this.classChoice.hidden = !Number.isFinite(nextLevel);
    this.classChoice.disabled = !ready;
    this.classChoice.textContent = ready ? 'Выбрать класс →' : `Выбор класса с ур. ${nextLevel}`;
    const bonuses = formatBonuses(this.state.equipBonuses);
    const bonusLine = document.getElementById('hero-gear-bonuses');
    bonusLine.hidden = !bonuses;
    bonusLine.textContent = bonuses ? `От снаряжения · ${bonuses}` : '';

    const art = this.state.getHeroArt();
    if (this.art.dataset.heroArt === art.id) return;
    this._disposePortrait?.();
    this._disposePortrait = undefined;
    this.art.dataset.heroArt = art.id;
    this.art.dataset.layout = art.portrait ? 'portrait' : 'sheet';
    const image = new Image();
    image.alt = '';
    image.draggable = false;
    if (art.portrait) {
      image.src = `/sprites/heroes/${art.portrait}`;
      const { element, dispose } = createHeroPortrait(image, art.id);
      this._disposePortrait = dispose;
      this.art.replaceChildren(element);
    } else {
      const frame = document.createElement('div');
      frame.className = 'hero-sprite-frame';
      image.src = `/sprites/heroes/${art.sheet}.png`;
      frame.append(image);
      this.art.replaceChildren(frame);
    }
  }

  _renderStats(stats) {
    const values = {
      hp: compact.format(stats.maxHp),
      atk: compact.format(stats.atk),
      def: compact.format(stats.def),
      spd: stats.spd.toFixed(2),
      crit: stats.crit.toFixed(1),
      critdmg: stats.critDmg.toFixed(0),
      xpmult: stats.xpMult.toFixed(2),
      goldmult: stats.goldMult.toFixed(2),
    };
    for (const [id, value] of Object.entries(values)) {
      document.getElementById(`stat-${id}`).textContent = value;
    }
    for (const id of ['dodge', 'lifesteal', 'thorns', 'magicshield', 'pierce', 'deathblow', 'poison', 'burn']) {
      const value = stats[id === 'magicshield' ? 'magicShield' : id];
      document.getElementById(`stat-row-${id}`).hidden = value <= 0;
      document.getElementById(`stat-${id}`).textContent = value.toFixed(1);
    }
    for (const id of ['hp', 'atk', 'def', 'spd']) {
      const multiplier = stats[`${id}Mult`];
      document.getElementById(`stat-${id}-mult`).textContent = multiplier > 1 ? `×${multiplier.toFixed(2)}` : '';
    }
    this._renderPrestige();
  }

  _renderPrestige() {
    const { prestigeCount, prestigePoints } = this.state;
    document.getElementById('stat-prestmult').textContent = prestigeCount > 0
      ? `#${number.format(prestigeCount)} · ${number.format(prestigePoints)} ПО` : '—';
  }

  _renderEquipment() {
    for (const [type, slot] of this.slots) {
      const item = this.state.equipment[type];
      const bonuses = formatBonuses(item?.bonuses ?? {});
      const bonusLine = slot.querySelector('.hero-slot-bonus');
      slot.classList.toggle('is-equipped', Boolean(item));
      slot.style.setProperty('--item-color', RARITY_COLOR[item?.rarity] ?? '');
      slot.querySelector('.hero-slot-name').textContent = item?.name ?? 'Пусто';
      bonusLine.textContent = bonuses;
      bonusLine.hidden = !bonuses;
      slot.querySelector('.hero-slot-action').textContent = item ? 'Снять' : 'Выбрать';
      slot.title = item ? [item.name, bonuses].filter(Boolean).join(' · ') : `Выбрать предмет · ${ITEM_TYPE_LABEL[type]}`;
    }
    this._renderInventory();
  }

  _setFilter(type) {
    if (this.filter === type) return;
    this.filter = type;
    this.grid.scrollTop = 0;
    this._renderInventory();
  }

  _renderInventory() {
    const inventory = this.state.inventory;
    document.getElementById('inv-count').textContent = `${inventory.length} / ${this.state.getInventoryCapacity()}`;
    for (const filter of this.filters.querySelectorAll('[data-filter]')) {
      filter.setAttribute('aria-pressed', String(filter.dataset.filter === this.filter));
    }
    const active = this.grid.contains(document.activeElement) ? document.activeElement : null;
    const activeUid = active?.closest('.inv-item')?.dataset.uid;
    const items = this.filter === 'all' ? inventory : inventory.filter(item => item.type === this.filter);
    const cards = items.map(item => this._createItem(item));
    if (cards.length) this.grid.replaceChildren(...cards);
    else {
      const empty = document.createElement('p');
      empty.className = 'inv-empty';
      empty.textContent = this.filter === 'all' ? 'Инвентарь пуст' : 'В этой категории пока пусто';
      this.grid.replaceChildren(empty);
    }
    if (activeUid) {
      const card = cards.find(node => node.dataset.uid === activeUid);
      const next = card?.querySelector(`[data-inv-action="${active.dataset.invAction}"]`)
        ?? cards[0]?.querySelector('.inv-equip-btn') ?? this.filters.querySelector('[aria-pressed="true"]');
      next.focus({ preventScroll: true });
    }
  }

  _createItem(item) {
    const card = this.itemTemplate.content.firstElementChild.cloneNode(true);
    card.dataset.uid = item.uid;
    card.style.setProperty('--item-color', RARITY_COLOR[item.rarity] ?? '');
    card.querySelector('.inv-item-icon').textContent = ITEM_TYPE_ICON[item.type] ?? '◆';
    card.querySelector('.inv-item-type').textContent = [ITEM_TYPE_LABEL[item.type], RARITY_LABEL[item.rarity]].filter(Boolean).join(' · ');
    card.querySelector('.inv-item-name').textContent = item.name;
    card.querySelector('.inv-item-bonus').textContent = formatBonuses(item.bonuses ?? {});
    const replacing = Boolean(this.state.equipment[item.type]);
    const action = replacing ? 'Заменить' : 'Надеть';
    card.querySelector('.inv-equip-label').textContent = action;
    card.querySelector('.inv-equip-btn').title = `${action}: ${item.name} · волна ${item.wave}`;

    const sale = Math.round(SELL_VALUE[item.rarity] * (1 + item.wave * 0.05));
    const sell = card.querySelector('.inv-sell-btn');
    sell.textContent = `🪙 ${compact.format(sale)}`;
    sell.setAttribute('aria-label', `Продать ${item.name} за ${number.format(sale)} золота`);
    sell.title = sell.getAttribute('aria-label');
    return card;
  }

  _syncAutoSell() {
    const unlocked = this.state.isAutomationUnlocked('autoSell');
    const mode = unlocked ? this.state.automation.autoSell : 'off';
    for (const button of this.autosell.querySelectorAll('[data-as]')) {
      button.setAttribute('aria-pressed', String(button.dataset.as === mode));
      button.disabled = !unlocked;
    }
    this.autosell.querySelector('.autosell-modes').hidden = !unlocked;
  }
}
