const KEY = 'patangbaaz-v1';
const fresh = () => ({
  coins: 0, kite: 'surya', manja: 'peela', owned: ['surya', 'garuda', 'peela', 'neela'],
  unlocked: 1, records: {}, tutored: false, volume: .5, muted: false,
});
export let save = fresh();
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* storage blocked */ }

export function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* storage blocked */ }
}
export function buy(item) {
  if (save.owned.includes(item.id) || save.coins < item.price) return false;
  save.coins -= item.price;
  save.owned.push(item.id);
  persist();
  return true;
}
