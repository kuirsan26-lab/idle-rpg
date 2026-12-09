import { ITEM_TYPE_ICON, RARITY_COLOR, RARITY_LABEL } from '../data/items.js';

export class BattleInfoPanel {
  constructor(state) {
    this.state = state;
    this.zone = document.getElementById('arena-zone-name');
    this.timer = document.querySelector('#arena-timer > span');
    this.capacityBar = document.getElementById('loot-capacity-bar');
    this.capacityText = document.getElementById('loot-capacity-text');
    this.items = document.getElementById('loot-items');

    state.on('combat:waveStarted', () => this.updateZone());
    state.on('zone:entered', () => this.updateZone());
    state.on('player:inventoryChanged', () => this.updateLoot());
    state.on('player:prestige', () => this.updateLoot());
    state.on('shadow:perkBought', () => this.updateCapacity());

    this.updateZone();
    this.updateLoot();
    this.updateTime();
    setInterval(() => this.updateTime(), 1000);
  }

  updateZone() {
    this.zone.textContent = this.state.getCurrentZone()?.name ?? '—';
  }

  updateTime() {
    const seconds = Math.floor(this.state.playTime);
    this.timer.textContent = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
      .map(value => String(value).padStart(2, '0')).join(':');
  }

  updateCapacity() {
    const capacity = this.state.getInventoryCapacity();
    const used = this.state.inventory.length;
    this.capacityBar.max = capacity;
    this.capacityBar.value = used;
    this.capacityText.textContent = `${used} / ${capacity}`;
  }

  updateLoot() {
    this.updateCapacity();
    const recent = this.state.inventory.slice(-8).reverse();
    if (!recent.length) {
      const empty = document.createElement('p');
      empty.className = 'loot-empty';
      empty.textContent = 'В инвентаре пока пусто';
      this.items.replaceChildren(empty);
      return;
    }

    this.items.replaceChildren(...recent.map(item => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'loot-item';
      button.title = `${item.name} · ${RARITY_LABEL[item.rarity] ?? 'Предмет'}`;
      button.setAttribute('aria-label', `${button.title}. Открыть экран героя`);
      button.style.setProperty('--rarity-color', RARITY_COLOR[item.rarity] ?? RARITY_COLOR.common);
      button.textContent = ITEM_TYPE_ICON[item.type] ?? '🎒';
      button.addEventListener('click', () => window.game.openHero());
      return button;
    }));
  }
}
