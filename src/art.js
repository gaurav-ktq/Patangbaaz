export const PINS = [[90, 440], [220, 250], [330, 430], [440, 190], [560, 370], [650, 170]];

function poly(c, color, ...pts) {
  c.fillStyle = color;
  c.beginPath();
  pts.forEach(([x, y]) => c.lineTo(x, y));
  c.fill();
}

/** Four-panel paper kite with spine, bow and tail. */
export function drawKite(c, x, y, color, s, tilt = 0) {
  c.save(); c.translate(x, y); c.rotate(tilt);
  const top = [0, -s], right = [s * .9, -s * .1], bottom = [0, s], left = [-s * .9, -s * .1], mid = [0, -s * .1];
  poly(c, color, top, right, bottom, left);
  poly(c, '#fff3d0', top, right, mid);
  poly(c, '#fff3d0', left, mid, bottom);
  poly(c, color, [0, s * .8], [s * .3, s * 1.25], [-s * .3, s * 1.25]);
  c.strokeStyle = '#3a2108'; c.lineWidth = Math.max(1.5, s / 30);
  c.beginPath(); c.moveTo(0, -s); c.lineTo(0, s);
  c.moveTo(...left); c.quadraticCurveTo(0, -s * 1.1, ...right); c.stroke();
  c.restore();
}

/** Selection screen: a dim kite workshop with a turntable. */
export function drawWorkshop(c, color, isKite, t) {
  const g = c.createRadialGradient(480, 200, 60, 480, 270, 600);
  g.addColorStop(0, '#8a5a32'); g.addColorStop(1, '#1c120b');
  c.fillStyle = g; c.fillRect(0, 0, 960, 540);
  c.fillStyle = '#0004';
  for (let x = 0; x < 960; x += 80) c.fillRect(x, 0, 4, 360);
  ['#d3201f', '#17a2a2', '#e8b800', '#6b2d8f'].forEach((col, i) =>
    drawKite(c, [90, 200, 770, 880][i], 160 + (i % 2) * 70, col, 40, i % 2 ? .25 : -.25));
  for (const [ry, col] of [[95, '#222'], [80, '#666'], [66, '#383838']]) {
    c.fillStyle = col; c.beginPath(); c.ellipse(480, 400, ry * 2.8, ry * .6, 0, 0, 7); c.fill();
  }
  if (isKite) return drawKite(c, 480, 240 + Math.sin(t / 600) * 8, color, 140, Math.sin(t / 900) * .12);
  c.fillStyle = '#b07b45'; c.fillRect(390, 150, 180, 28); c.fillRect(390, 320, 180, 28);
  c.fillRect(350, 238, 260, 22);
  c.strokeStyle = color; c.lineWidth = 6;
  for (let y = 182; y < 318; y += 8) { c.beginPath(); c.moveTo(415, y); c.lineTo(545, y + 5); c.stroke(); }
}

/** Aerial view of the old city: lanes, flat roofs, water tanks. */
export function drawMap(c) {
  c.fillStyle = '#8d7a62'; c.fillRect(0, 0, 960, 540);
  const roofs = ['#c4664a', '#e2b36b', '#d98c8c', '#7ea59a', '#eadbb0'];
  for (let i = 0; i < 96; i++) {
    const x = (i % 12) * 82 + (i % 3) * 5, y = Math.floor(i / 12) * 70 + (i % 5) * 3;
    c.fillStyle = '#0004'; c.fillRect(x + 8, y + 10, 68, 54);
    c.fillStyle = roofs[(i * 7) % 5]; c.fillRect(x, y, 68, 54);
    c.strokeStyle = '#fff6'; c.lineWidth = 4; c.strokeRect(x + 4, y + 4, 60, 46);
    if (i % 4 === 0) { c.fillStyle = '#333'; c.beginPath(); c.arc(x + 46, y + 18, 9, 0, 7); c.fill(); }
    if (i % 11 === 3) drawKite(c, x + 20, y + 30, '#d3201f', 9, .4);
  }
  c.strokeStyle = '#ffd23f'; c.lineWidth = 5; c.setLineDash([4, 12]);
  c.beginPath(); PINS.forEach(([x, y]) => c.lineTo(x, y)); c.stroke(); c.setLineDash([]);
}
