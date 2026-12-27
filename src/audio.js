import { save } from './save.js';
let ctx;
export function beep(freq, length = .12, type = 'triangle') {
  if (save.muted || !save.volume) return;
  ctx ??= new AudioContext();
  ctx.resume();
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(save.volume * .2, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + length);
}
