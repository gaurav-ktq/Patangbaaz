import { KITES, MANJAS, LEVELS } from './data.js';
import { save, persist, buy } from './save.js';
import { createMatch, update, result, drawScene, drawMatch } from './game.js';
import { beep } from './audio.js';

const canvas = document.querySelector('#sky'), c = canvas.getContext('2d');
const screen = document.querySelector('#screen'), touch = document.querySelector('#touch');
const keys = new Set();
let match = null, paused = false, pointer = null, last = 0;
let tab = 'kite', index = 0, chosen = 1;

/** Render an overlay; each button is [label, handler, disabled, className]. */
function show(html, buttons = [], hud = false) {
  screen.className = hud ? 'hud' : '';
  screen.innerHTML = html;
  const row = document.createElement('div');
  row.className = 'row';
  for (const [label, action, disabled, cls] of buttons) {
    const b = Object.assign(document.createElement('button'), { textContent: label, disabled, className: cls || '' });
    b.onclick = () => { beep(600, .05); b.blur(); action(); };
    row.append(b);
  }
  screen.append(row);
  touch.hidden = !hud;
}

function collection() {
  match = null; drawScene(c);
  const list = tab === 'kite' ? KITES : MANJAS;
  const it = list[(index + list.length) % list.length];
  const owned = save.owned.includes(it.id), equipped = save[tab] === it.id;
  const stats = tab === 'kite'
    ? `Speed ${it.speed}, control ${it.control}, stability ${it.stability * 100}%`
    : `Cutting ${it.power * 100}, strain ${it.grip * 100}% (lower is better), reaction ${it.grace}s`;
  show(`<h1>Patangbaaz</h1><div class="panel"><h2 style="color:${it.color}">◆ ${it.name}</h2>
    <p>${it.note}. ${stats}</p><p>Coins: ${save.coins}</p></div>`, [
    ['Previous', () => { index--; collection(); }],
    [equipped ? 'Equipped' : owned ? 'Equip' : `🔒 Buy for ${it.price}`,
      () => { if (owned || buy(it)) { save[tab] = it.id; persist(); } collection(); },
      equipped || !owned && save.coins < it.price],
    ['Next item', () => { index++; collection(); }],
    ['Kites', () => { tab = 'kite'; index = 0; collection(); }, false, tab === 'kite' && 'on'],
    ['Manja', () => { tab = 'manja'; index = 0; collection(); }, false, tab === 'manja' && 'on'],
    ['Settings', () => settings(collection)],
    ['Choose rooftop', rooftops],
  ]);
}

function rooftops() {
  match = null; drawScene(c);
  const l = LEVELS[chosen - 1], r = save.records[chosen];
  show(`<h2>Choose your rooftop</h2><div class="panel"><h2>${l.name}</h2>
    <p>Cut ${l.target} kites in ${l.time}s. Reward ${l.reward} coins.</p>
    <p>${r?.stars ? `Best ${r.score}%, ${r.time}s, ${'★'.repeat(r.stars)}` : 'Not completed yet'}</p></div>`, [
    ...LEVELS.map(x => [x.id > save.unlocked ? `🔒 ${x.id}` : `${x.id}`,
      () => { chosen = x.id; rooftops(); }, x.id > save.unlocked, x.id === chosen && 'on']),
    ['Back', collection], ['Play', start],
  ]);
}

function settings(back) {
  show(`<h2>Settings</h2><label class="panel">Volume
    <input id="vol" type="range" min="0" max="1" step=".1" value="${save.volume}"></label>`, [
    [save.muted ? 'Unmute' : 'Mute', () => { save.muted = !save.muted; persist(); settings(back); }],
    ['Done', back],
  ]);
  screen.querySelector('#vol').oninput = e => { save.volume = +e.target.value; persist(); };
}

function start() {
  const find = (list, id) => list.find(x => x.id === id);
  match = createMatch(LEVELS[chosen - 1], find(KITES, save.kite), find(MANJAS, save.manja));
  resume();
}

function resume() {
  paused = false; keys.clear(); pointer = null;
  show('', [['Camera', () => { match.zoom = !match.zoom; }], ['Pause', pause]], true);
  screen.lastChild.style.marginTop = '0';
}

function pause() {
  paused = true;
  drawMatch(c, match);
  show('<h2 class="panel">Paused</h2>', [
    ['Resume', resume], ['Restart', start], ['Settings', () => settings(pause)], ['Kite collection', collection],
  ]);
}

/** Runs exactly once per match, so rewards cannot be credited twice. */
function finish() {
  const m = match, res = result(m), id = m.level.id;
  const time = Math.round(m.level.time - m.time), old = save.records[id] ?? { attempts: 0 };
  match = null;
  save.coins += res.total;
  save.records[id] = {
    attempts: old.attempts + 1,
    stars: Math.max(res.stars, old.stars ?? 0),
    score: Math.max(res.score, old.score ?? 0),
    time: res.won ? Math.min(time, old.time ?? time) : old.time,
  };
  if (res.won) save.unlocked = Math.max(save.unlocked, Math.min(id + 1, LEVELS.length));
  persist();
  if (res.won) beep(990, .6);
  show(`<div class="panel"><h2>${res.won ? 'Level complete! Kai po che!' : 'Kite lost. Try again'}</h2>
    <h1>${'★'.repeat(res.stars)}${'☆'.repeat(3 - res.stars)}</h1>
    <p>Level ${id}: ${m.level.name}, ${time}s</p>
    <p>Kites cut ${m.defeated}/${m.level.target}, score ${res.score}%</p>
    <p>Collected ${m.coins} + reward ${res.reward} + bonus ${res.bonus} = ${res.total} coins</p></div>`, [
    ['Retry', start],
    ['Next level', () => { chosen = id + 1; start(); }, !res.won || id === LEVELS.length],
    ['Kite collection', collection],
  ]);
}

function readInput() {
  const held = (...k) => k.some(x => keys.has(x)) ? 1 : 0;
  let x = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft');
  let y = held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp');
  if (pointer) {
    x = Math.max(-1, Math.min(1, (pointer.x - match.player.x) / 80));
    y = Math.max(-1, Math.min(1, (pointer.y - match.player.y) / 80));
  }
  return { x, y, action: held('Space') ? 'kheench' : held('Shift') ? 'dheel' : null };
}

function frame(now) {
  const dt = Math.min((now - last) / 1000, .05);
  last = now;
  if (match && !paused) {
    update(match, dt, readInput());
    drawMatch(c, match);
    if (match.over) finish();
  }
  requestAnimationFrame(frame);
}

const keyName = e => e.key === 'Shift' ? 'Shift' : e.code;
addEventListener('keydown', e => {
  if (e.code === 'Escape' && match) return paused ? resume() : pause();
  if (match && !paused) { e.preventDefault(); keys.add(keyName(e)); }
});
addEventListener('keyup', e => keys.delete(keyName(e)));
addEventListener('blur', () => { if (match && !paused) pause(); });

const aim = e => {
  const r = canvas.getBoundingClientRect();
  pointer = { x: (e.clientX - r.left) * 960 / r.width, y: (e.clientY - r.top) * 540 / r.height };
};
// The HUD overlay ignores pointer events, so drags reach the canvas.
canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); aim(e); };
canvas.onpointermove = e => { if (pointer) aim(e); };
canvas.onpointerup = canvas.onpointercancel = () => { pointer = null; };
screen.style.pointerEvents = '';
for (const b of touch.children) {
  b.onpointerdown = () => keys.add(b.dataset.key);
  b.onpointerup = b.onpointerleave = b.onpointercancel = () => keys.delete(b.dataset.key);
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
collection();
requestAnimationFrame(frame);
