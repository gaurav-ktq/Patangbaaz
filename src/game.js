import { beep } from './audio.js';
import { drawKite } from './art.js';
const TOUCH = globalThis.matchMedia?.('(pointer: coarse)').matches;
const W = 960, H = 540, HOME = { x: 480, y: 560 };
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** True when the two kite strings (straight segments) cross. */
function crosses(a, b, c, d) {
  const side = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
  return side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b);
}

export function createMatch(level, kite, manja) {
  return {
    level, kite, manja, time: level.time, clock: 0, lives: 3, defeated: 0, spawned: 0,
    looted: 0, coins: 0, safe: 2, wind: 0, zoom: false, pench: null, rivals: [], loot: [],
    player: { x: 480, y: 250, vx: 0, vy: 0 }, over: false,
  };
}

function spawn(m) {
  const skill = m.level.id, x = m.spawned++ % 2 ? rand(620, 900) : rand(60, 340);
  m.rivals.push({
    x, y: rand(70, 260), home: { x, y: 560 }, goal: { x, y: 150 }, think: 0,
    speed: 50 + skill * 22, color: `hsl(${rand(0, 360)} 75% 45%)`,
  });
}

export function update(m, dt, input) {
  const p = m.player, k = m.kite;
  m.clock += dt;
  m.time -= dt;
  m.safe -= dt;
  m.wind = Math.sin(m.clock * .4) * (40 + m.level.id * 12);
  while (m.rivals.length < 3 && m.spawned < m.level.target) spawn(m);

  // Momentum: velocity eases toward the input direction, wind pushes against it.
  const ease = Math.min(1, k.control * dt), slow = m.pench ? .35 : 1;
  p.vx += (input.x * k.speed * slow - p.vx) * ease;
  p.vy += (input.y * k.speed * slow - p.vy) * ease;
  p.x = clamp(p.x + (p.vx + m.wind * (1 - k.stability)) * dt, 30, W - 30);
  p.y = clamp(p.y + p.vy * dt, 40, 400);

  for (const r of m.rivals) {
    if ((r.think -= dt) <= 0) {
      // Higher levels react to the player: they close in more often.
      const hunt = Math.random() < m.level.id * .12;
      r.goal = hunt ? { x: p.x, y: p.y } : { x: rand(60, 900), y: rand(60, 340) };
      r.think = rand(1, 2.5);
    }
    const dx = r.goal.x - r.x, dy = r.goal.y - r.y, d = Math.hypot(dx, dy) || 1;
    const v = m.pench?.rival === r ? 12 : r.speed;
    r.x = clamp(r.x + (dx / d * v + m.wind * .3) * dt, 30, W - 30);
    r.y = clamp(r.y + dy / d * v * dt, 40, 380);
  }

  if (!m.pench && m.safe <= 0) {
    const rival = m.rivals.find(r => crosses(HOME, p, r.home, r));
    if (rival) m.pench = { rival, score: 0, stance: 'kheench', switchIn: 1.3, age: 0 };
  }
  if (m.pench) fight(m, dt, input);

  for (const l of m.loot) {
    l.y += 55 * dt;
    l.x += (m.wind * .5 + Math.sin(l.y / 25) * 40) * dt;
    if (Math.hypot(l.x - p.x, l.y - p.y) < 34) {
      l.taken = true; m.looted++; m.coins += 10; beep(1200);
    }
  }
  m.loot = m.loot.filter(l => !l.taken && l.y < H);
  m.over = m.lives <= 0 || m.time <= 0 || m.defeated >= m.level.target && !m.loot.length;
}

/** Dheel-Kheench duel: answer every rival stance with its opposite. */
function fight(m, dt, input) {
  const f = m.pench, { power, grip, grace } = m.manja;
  f.age += dt;
  if ((f.switchIn -= dt) <= 0) {
    f.stance = f.stance === 'kheench' ? 'dheel' : 'kheench';
    f.switchIn = rand(1.5, 2.1) - m.level.id * .12;
    f.age = 0;
    beep(f.stance === 'kheench' ? 520 : 260, .08, 'square');
  }
  const counter = f.stance === 'kheench' ? 'dheel' : 'kheench';
  if (input.action === counter) f.score += power * dt;
  else if (f.age > grace) f.score -= grip * (input.action ? .5 : .22) * dt;

  if (f.score >= 1) {
    m.rivals = m.rivals.filter(r => r !== f.rival);
    m.loot.push({ x: f.rival.x, y: f.rival.y, color: f.rival.color });
    m.defeated++; m.coins += 20; beep(880, .4);
  } else if (f.score <= -1) {
    m.lives--; beep(110, .5, 'sawtooth');
    Object.assign(m.player, { x: 480, y: 250, vx: 0, vy: 0 });
  } else return;
  m.pench = null;
  m.safe = 1.5;
}

export function result(m) {
  const won = m.lives > 0 && m.defeated >= m.level.target;
  const score = !won ? 0 : Math.round(clamp(
    m.lives / 3 * 45 + m.looted / m.level.target * 35 + m.time / m.level.time * 50, 40, 100));
  const stars = !won ? 0 : score >= 85 ? 3 : score >= 60 ? 2 : 1;
  const bonus = (stars === 3 ? 50 : 0) + (won && m.looted === m.level.target ? 30 : 0);
  const reward = won ? m.level.reward : 0;
  return { won, score, stars, bonus, reward, total: m.coins + reward + bonus };
}

function line(c, from, to) {
  c.strokeStyle = '#fffc'; c.lineWidth = 1.3;
  c.beginPath(); c.moveTo(from.x, from.y);
  c.quadraticCurveTo((from.x + to.x) / 2, (from.y + to.y) / 2 + 45, to.x, to.y); c.stroke();
}

/** Rooftop rows from far to near. In 3D view, near rows shift more (parallax). */
function drawCity(c, m) {
  const sky = c.createLinearGradient(0, 0, 0, 540);
  sky.addColorStop(0, '#2f86d6'); sky.addColorStop(1, '#ffe2a8');
  c.fillStyle = sky; c.fillRect(0, 0, 960, 540);
  const roofs = ['#b9543a', '#e3a15b', '#d9777f', '#5f8f8b', '#efd9a7'];
  [[380, 50, .1], [430, 75, .25], [480, 110, .5]].forEach(([base, w, depth], row) => {
    const shift = m.zoom ? (480 - m.player.x) * depth : 0;
    for (let i = -6; i < 960 / w + 6; i++) {
      const x = i * w + shift, n = Math.abs(i * 7 + row * 3), y = base + (n % 5) * w / 8;
      c.fillStyle = roofs[n % 5]; c.fillRect(x, y, w - 3, 540 - y);
      c.fillStyle = '#0003'; c.fillRect(x, y, w - 3, w / 9);
      c.fillStyle = '#2b2233'; c.fillRect(x + w * .35, y + w * .3, w * .22, w * .3);
      if (n % 4 === 1) c.fillRect(x + w * .2, y - w * .25, w * .35, w * .25);
    }
  });
}

export function drawMatch(c, m) {
  drawCity(c, m);
  const p = m.player;
  c.save();
  if (m.zoom) { c.translate(480, 270); c.scale(1.35, 1.35); c.translate(-(480 + p.x) / 2, -(270 + p.y) / 2); }
  const depth = y => m.zoom ? .5 + y / 350 : 1;
  for (const r of m.rivals) { line(c, r.home, r); drawKite(c, r.x, r.y, r.color, 26 * depth(r.y), Math.sin(m.clock * 3 + r.speed) * .2); }
  for (const l of m.loot) drawKite(c, l.x, l.y, l.color, 17, l.y / 30);
  line(c, HOME, p);
  drawKite(c, p.x, p.y, m.kite.color, 34 * depth(p.y), p.vx / 800);
  c.restore();

  c.font = "30px 'Lilita One', Impact"; c.lineWidth = 5; c.strokeStyle = '#000a';
  const label = (text, x, y, align = 'left', color = '#fff') => {
    c.textAlign = align; c.fillStyle = color; c.strokeText(text, x, y); c.fillText(text, x, y);
  };
  const t = Math.max(0, m.time), clock = `${String(t / 60 | 0).padStart(2, '0')}:${(t % 60).toFixed(2).padStart(5, '0')}`;
  c.fillStyle = '#ffc61a'; c.beginPath(); c.arc(32, 30, 17, 0, 7); c.fill();
  label(`${m.coins}`, 58, 41, 'left', '#ffd23f');
  label(clock, 480, 41, 'center');
  label(`LEVEL ${m.level.id}`, 875, 41, 'right');
  label(`Cut ${m.defeated}/${m.level.target}   ${'♥'.repeat(m.lives)}   Wind ${m.wind > 0 ? '→' : '←'}`, 480, 76, 'center');
  if (!m.pench) return;
  const { stance, score } = m.pench;
  c.fillStyle = '#000b'; c.fillRect(290, 92, 380, 82);
  label(stance === 'kheench' ? `RIVAL PULLS: ${TOUCH ? 'SWIPE UP' : 'SHIFT'} = DHEEL` : `RIVAL SLACK: ${TOUCH ? 'SWIPE DOWN' : 'SPACE'} = KHEENCH`, 480, 128, 'center', '#ffd23f');
  c.fillStyle = '#fff3'; c.fillRect(330, 145, 300, 14);
  c.fillStyle = score > 0 ? '#38c976' : '#ff4d4d'; c.fillRect(480, 145, score * 150, 14);
}
