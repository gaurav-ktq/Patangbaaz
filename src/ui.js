import { KITES, MANJAS, LEVELS } from './data.js';
import { save, persist, buy } from './save.js';
import { createMatch, update, result, drawMatch } from './game.js';
import { drawWorkshop, drawMap, PINS } from './art.js';
import { beep } from './audio.js';

const canvas = document.querySelector('#sky'), c = canvas.getContext('2d');
const screen = document.querySelector('#screen'), touch = document.querySelector('#touch');
const keys = new Set();
const TOUCH = matchMedia('(pointer: coarse)').matches;
let anchor = null;
let match = null, paused = false, pointer = null, last = 0;
let tab = 'kite', index = 0, chosen = 1, view = 'shop';

const icon = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const ICON = {
  play: icon('M7 4l13 8-13 8z'), next: icon('M3 9h9V4l9 8-9 8v-5H3z'), back: icon('M21 9h-9V4l-9 8 9 8v-5h9z'),
  retry: icon('M12 4a8 8 0 1 0 8 8h-3a5 5 0 1 1-5-5v4l7-5.500-7-5.500z'), pause: icon('M6 4h4v16H6zM14 4h4v16h-4z'),
  gear: icon('M10 2h4l1 3 3-1 2 4-3 2v4l3 2-2 4-3-1-1 3h-4l-1-3-3 1-2-4 3-2v-4L4 8l2-4 3 1zm2 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'),
  kite: icon('M12 1l8 9-8 13-8-13z'), spool: icon('M5 3h14v3h-3v12h3v3H5v-3h3V6H5z'),
  camera: icon('M3 7h4l2-3h6l2 3h4v13H3zm9 3a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z'),
};

/** Replace the overlay. Elements with data-a call the matching action. */
function show(html, actions, hud = false) {
  screen.className = hud ? 'hud' : '';
  screen.innerHTML = html;
  for (const el of screen.querySelectorAll('[data-a]')) {
    el.onclick = () => { beep(600, .05); el.blur(); actions[el.dataset.a](+el.dataset.v); };
  }
  touch.hidden = !hud || !TOUCH;
}
const btn = (action, content, cls = '', extra = '') =>
  `<button data-a="${action}" class="${cls}" aria-label="${action}" ${extra}>${content}</button>`;

const current = () => {
  const list = tab === 'kite' ? KITES : MANJAS;
  return list[(index + list.length) % list.length];
};

function collection() {
  match = null; view = 'shop';
  const list = tab === 'kite' ? KITES : MANJAS, it = current();
  const owned = save.owned.includes(it.id), rank = ['Rookie', 'Rookie', 'Challenger', 'Ustad', 'Master', 'Sultan'][list.indexOf(it)];
  const stats = tab === 'kite' ? `Speed ${it.speed}, control ${it.control}` : `Cutting ${it.power * 100}, reaction ${it.grace}s`;
  show(`<div class="tl">● ${save.coins}</div>${btn('settings', ICON.gear, 'tr')}
    <div class="name">${it.name}<br><small>${rank} ${tab}: ${stats}</small></div>
    ${btn('prev', '‹', 'arrow', 'style="left:2%"')}${btn('after', '›', 'arrow', 'style="right:2%"')}
    ${owned ? '' : btn('take', `🔒<br>● ${it.price}<br><small>${save.coins < it.price ? 'Need more coins' : 'Tap to unlock'}</small>`, 'lock', save.coins < it.price ? 'disabled' : '')}
    <div class="bar">${btn('kite', ICON.kite + 'Kite', tab === 'kite' ? 'on' : '')}${btn('manja', ICON.spool + 'Manja', tab === 'manja' ? 'on' : '')}${btn('next', 'NEXT', 'go')}</div>`, {
    settings: () => settings(collection),
    prev: () => { index--; select(); }, after: () => { index++; select(); },
    take: () => { if (buy(it)) select(); },
    kite: () => { tab = 'kite'; index = KITES.findIndex(x => x.id === save.kite); collection(); },
    manja: () => { tab = 'manja'; index = MANJAS.findIndex(x => x.id === save.manja); collection(); },
    next: rooftops,
  });
}

/** Browsing to an owned item equips it. */
function select() {
  const it = current();
  if (save.owned.includes(it.id)) { save[tab] = it.id; persist(); }
  collection();
}

function rooftops() {
  match = null; view = 'map';
  drawMap(c);
  const l = LEVELS[chosen - 1], r = save.records[chosen];
  const pins = LEVELS.map(x => {
    const [px, py] = PINS[x.id - 1], locked = x.id > save.unlocked;
    return btn('pick', `<span>${locked ? '🔒' : x.id}</span>`, `pin ${x.id === chosen ? 'on' : ''}`,
      `data-v="${x.id}" style="left:${px / 9.6}%;top:${py / 5.4}%" ${locked ? 'disabled' : ''}`);
  }).join('');
  show(`${pins}${btn('back', ICON.back, 'tl')}<div class="side">LEVEL ${l.id}<br><small>${l.name}</small>
    <p style="top:25%">BEST TIME<br>${r?.time ? r.time + 's' : '--'}<br>${'★'.repeat(r?.stars ?? 0)}</p>
    <p style="top:52%">AWARDS<br>Per cut: 20<br>Loot: 10<br>Success: ${l.reward}</p>${btn('play', ICON.next, 'go')}</div>`, {
    back: collection, play: start, pick: id => { chosen = id; rooftops(); },
  });
}

function settings(back) {
  show(`<div class="dim"></div><div class="banner" style="top:18%">SETTINGS</div>
    <div class="row" style="top:45%">Volume <input id="vol" type="range" min="0" max="1" step=".1" value="${save.volume}"></div>
    <div class="row" style="top:62%">${btn('mute', save.muted ? 'Unmute' : 'Mute')}${btn('done', 'Done', 'go')}</div>`, {
    mute: () => { save.muted = !save.muted; persist(); settings(back); }, done: back,
  });
  screen.querySelector('#vol').oninput = e => { save.volume = +e.target.value; persist(); };
}

function start() {
  const find = (list, id) => list.find(x => x.id === id);
  match = createMatch(LEVELS[chosen - 1], find(KITES, save.kite), find(MANJAS, save.manja));
  resume();
  if (!save.tutored) tutorial(0);
}

function resume() {
  paused = false; view = 'game'; keys.clear(); pointer = null;
  show(`${btn('camera', ICON.camera, '', 'style="left:1.500%;top:13%"')}${btn('pause', ICON.pause, 'tr')}`,
    { camera: () => { match.zoom = !match.zoom; }, pause }, true);
}

/** Three short lessons, shown before the first match and from the game menu. */
function tutorial(step) {
  paused = true;
  drawMatch(c, match);
  const [title, text] = [
    ['Udao! Fly your kite', TOUCH ? 'Touch the sky and drag. Your kite follows your finger.' : 'Steer with WASD or the arrow keys.'],
    ['Pench! Win the duel', `Cross a rival's string to start a duel.<br>Rival pulls: give <em>Dheel</em> (${TOUCH ? 'swipe up and hold' : 'hold Shift'}).<br>Rival slackens: <em>Kheench</em> (${TOUCH ? 'swipe down and hold' : 'hold Space'}).<br>Green bar cuts them. Red bar cuts you.`],
    ['Kai po che! How to win', 'Cut the target number of kites before time runs out. You have 3 lives. Fly into falling kites to loot bonus coins.'],
  ][step];
  show(`<div class="dim"></div><div class="guide"><h2>${title}</h2><p>${text}</p>
    ${btn('go', step < 2 ? 'Next' : 'Start flying', 'go')}</div>`, {
    go: () => {
      if (step < 2) return tutorial(step + 1);
      save.tutored = true; persist(); resume();
    },
  });
}

function pause() {
  paused = true;
  show(`<div class="dim"></div><div class="banner" style="top:28%">GAME MENU</div>
    <div class="row" style="top:52%">${btn('resume', ICON.play, 'go')}${btn('retry', ICON.retry)}${btn('settings', ICON.gear)}${btn('shop', ICON.kite)}${btn('help', '?')}</div>`, {
    help: () => tutorial(0), resume, retry: start, settings: () => settings(pause), shop: collection,
  });
}

/** Runs exactly once per match, so rewards cannot be credited twice. */
function finish() {
  const m = match, res = result(m), id = m.level.id;
  const time = Math.round(m.level.time - m.time), old = save.records[id] ?? {};
  match = null;
  save.coins += res.total;
  save.records[id] = {
    stars: Math.max(res.stars, old.stars ?? 0),
    score: Math.max(res.score, old.score ?? 0),
    time: res.won ? Math.min(time, old.time ?? time) : old.time,
  };
  if (res.won) save.unlocked = Math.max(save.unlocked, Math.min(id + 1, LEVELS.length));
  persist();
  if (res.won) beep(990, .6);
  const stars = [1, 2, 3].map(n => n <= res.stars ? '<b>★</b>' : '★').join('');
  const more = res.won && id < LEVELS.length;
  show(`<div class="dim"></div><div class="stars">${stars}</div>
    <div class="banner" style="top:33%">${res.won ? 'LEVEL ' + id : 'KITE LOST'}</div>
    <div class="stats">Time ${time}s<br>Kites ${m.defeated}/${m.level.target}<br>Score ${res.score}%<br>Coins +${res.total}</div>
    <div class="row" style="bottom:5%">${btn('retry', ICON.retry)}${btn('shop', ICON.kite)}${more ? btn('next', `Level ${id + 1} ${ICON.next}`, 'go') : ''}</div>`, {
    retry: start, shop: collection, next: () => { chosen = id + 1; start(); },
  });
}

function readInput() {
  const held = (...k) => k.some(x => keys.has(x)) ? 1 : 0;
  let x = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft');
  let y = held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp');
  if (pointer) {
    x = Math.max(-1, Math.min(1, (pointer.x - match.player.x) / 80));
    y = Math.max(-1, Math.min(1, (pointer.y - match.player.y) / 80));
  }
  let action = held('Space') ? 'kheench' : held('Shift') ? 'dheel' : null;
  // During a duel a finger on the sky becomes a gesture: pull down or let go upward.
  anchor = match.pench && pointer ? anchor ?? pointer.y : null;
  if (anchor !== null) {
    x = y = 0;
    const swipe = pointer.y - anchor;
    if (Math.abs(swipe) > 30) action = swipe > 0 ? 'kheench' : 'dheel';
  }
  return { x, y, action };
}

function frame(now) {
  const dt = Math.min((now - last) / 1000, .05);
  last = now;
  if (view === 'shop') drawWorkshop(c, current().color, tab === 'kite', now);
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
  if (view === 'shop') drawWorkshop(c, current().color, tab === 'kite', now);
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
addEventListener('contextmenu', e => e.preventDefault());
collection();
requestAnimationFrame(frame);
