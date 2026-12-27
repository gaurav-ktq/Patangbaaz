import { beep } from './audio.js';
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

function drawKite(c, x, y, color, anchor, size) {
  c.strokeStyle = '#fff'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(anchor.x, anchor.y);
  c.quadraticCurveTo((anchor.x + x) / 2, (anchor.y + y) / 2 + 40, x, y); c.stroke();
  c.fillStyle = color; c.strokeStyle = '#1d2a5c'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x, y - size); c.lineTo(x + size * .85, y);
  c.lineTo(x, y + size); c.lineTo(x - size * .85, y); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(x, y - size); c.lineTo(x, y + size);
  c.moveTo(x - size * .85, y); c.quadraticCurveTo(x, y - size, x + size * .85, y); c.stroke();
}

export function drawScene(c, m) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#7cc6ec'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#ffd75e'; c.beginPath(); c.arc(820, 90, 42, 0, 7); c.fill();
  if (m?.zoom) c.setTransform(1.3, 0, 0, 1.3, -.3 * m.player.x, -.3 * m.player.y);
  const roofs = ['#b9543a', '#e3a15b', '#d9777f', '#5f8f8b', '#efd9a7'];
  for (let i = 0; i < 10; i++) {
    const x = i * 100 - 10, y = 430 + (i * 37) % 60;
    c.fillStyle = roofs[i % 5]; c.fillRect(x, y, 96, H - y);
    c.fillRect(x, y - 10, 16, 10); c.fillRect(x + 80, y - 10, 16, 10);
    c.fillStyle = '#1d2a5c'; c.fillRect(x + 36, y + 24, 22, 30);
    if (i % 3 === 1) c.fillRect(x + 30, y - 30, 34, 30);
  }
}

export function drawMatch(c, m) {
  drawScene(c, m);
  const depth = y => m.zoom ? .6 + y / 400 : 1;
  for (const r of m.rivals) drawKite(c, r.x, r.y, r.color, r.home, 24 * depth(r.y));
  for (const l of m.loot) drawKite(c, l.x, l.y, l.color, { x: l.x - 20, y: l.y + 70 }, 16);
  drawKite(c, m.player.x, m.player.y, m.kite.color, HOME, 30 * depth(m.player.y));
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.textAlign = 'left'; c.font = 'bold 22px Mukta'; c.fillStyle = '#1d2a5c';
  c.fillText(`Coins ${m.coins}   Lives ${m.lives}   Cut ${m.defeated}/${m.level.target}`, 16, 32);
  c.fillText(`Wind ${m.wind > 0 ? '→' : '←'} ${Math.abs(m.wind) | 0}`, 16, 60);
  c.textAlign = 'center';
  c.fillText(`${m.level.name}  |  ${Math.ceil(m.time)}s`, 480, 32);
  if (!m.pench) return;
  const { stance, score } = m.pench;
  c.fillStyle = '#fff8e8'; c.fillRect(300, 70, 360, 80);
  c.fillStyle = '#1d2a5c';
  c.fillText(stance === 'kheench' ? 'Rival pulls: give DHEEL (Shift)' : 'Rival slackens: KHEENCH (Space)', 480, 100);
  c.fillRect(330, 118, 300, 16);
  c.fillStyle = score > 0 ? '#2e9e5b' : '#c8246b';
  c.fillRect(480, 118, score * 150, 16);
}
