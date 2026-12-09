import { PRESTIGE_UPGRADES_MAP } from '../core/GameState.js';

export function bindAutomationPurchase(state, id, label, focusTarget) {
  const button = document.querySelector(`[data-buy-automation="${id}"]`);
  const { cost, desc } = PRESTIGE_UPGRADES_MAP.get(id);
  button.textContent = `${button.textContent || label} · ${cost} ПО`;
  button.setAttribute('aria-label', `Открыть «${label}» за ${cost} ПО`);

  const refresh = () => {
    button.hidden = state.isAutomationUnlocked(id);
    const missing = Math.max(0, cost - state.prestigePoints);
    button.disabled = missing > 0;
    button.title = missing ? `${desc}. Не хватает ${missing} ПО.` : desc;
  };
  const buy = () => {
    if (state.buyPrestigeUpgrade(id)) document.querySelector(focusTarget)?.focus({ preventScroll: true });
  };

  button.addEventListener('click', buy);
  const unsubscribePoints = state.on('player:ppChanged', refresh);
  const unsubscribePurchase = state.on('player:prestigeShopChanged', refresh);
  refresh();

  return () => {
    button.removeEventListener('click', buy);
    unsubscribePoints();
    unsubscribePurchase();
  };
}
