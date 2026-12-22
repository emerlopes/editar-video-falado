// Efeitos sintetizados em código, sem dependências.
// Uso: node tools/motion/sfx.mjs cues.json saida.wav
// cues.json: [{"t": 0.5, "type": "click"}, {"t": 2.0, "type": "whoosh"}, ...]
import { readFileSync, writeFileSync } from "node:fs";

const SR = 48000;
const cues = JSON.parse(readFileSync(process.argv[2], "utf8"));
const buf = new Float32Array(Math.ceil((Math.max(...cues.map((c) => c.t)) + 2) * SR));

let s = 42; // ruído com semente: o arquivo sai idêntico a cada execução
const noise = () => (s = (s * 1664525 + 1013904223) >>> 0) / 2147483648 - 1;
const VOICES = {
  click: [0.05, (t) => Math.sin(2 * Math.PI * 1800 * t) * Math.exp(-t * 90) * 0.5],
  tick: [0.03, (t) => Math.sin(2 * Math.PI * 3200 * t) * Math.exp(-t * 160) * 0.3],
  pop: [0.15, (t) => Math.sin(2 * Math.PI * (600 + 900 * t) * t) * Math.exp(-t * 30) * 0.4],
  thump: [0.5, (t) => Math.sin(2 * Math.PI * (90 - 60 * t) * t) * Math.exp(-t * 9) * 0.9],
  whoosh: [0.35, (t) => noise() * Math.sin(Math.PI * Math.min(1, t / 0.35)) * 0.25],
  // Vozes de futebol (2026-11-07). Ruído filtrado usa o estado z, zerado a cada cue.
  bounce: [0.22, (t) => (Math.sin(2 * Math.PI * (150 - 160 * t) * t) * Math.exp(-t * 22) + noise() * Math.exp(-t * 400) * 0.3) * 0.8],
  kick: [0.18, (t) => (Math.sin(2 * Math.PI * (120 - 200 * t) * t) * Math.exp(-t * 30) + noise() * Math.exp(-t * 120) * 0.5) * 0.7],
  net: [0.55, (t) => (z = 0.82 * z + 0.18 * noise()) * (1 + 0.6 * Math.sin(2 * Math.PI * 14 * t)) * Math.exp(-t * 6) * Math.min(1, t / 0.01) * 1.4],
  whistle: [0.45, (t) => Math.sin(2 * Math.PI * (2900 + 60 * Math.sin(2 * Math.PI * 28 * t)) * t) * Math.min(1, t / 0.02) * Math.min(1, (0.45 - t) / 0.06) * 0.22],
  swish: [0.22, (t) => (z = 0.55 * z + 0.45 * noise()) * Math.sin(Math.PI * t / 0.22) ** 2 * 0.45],
  beep: [0.09, (t) => Math.sign(Math.sin(2 * Math.PI * 1320 * t)) * Math.min(1, t / 0.004) * Math.min(1, (0.09 - t) / 0.01) * 0.12],
  roll: [0.6, (t) => (z = 0.93 * z + 0.07 * noise()) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 11 * t)) * Math.sin(Math.PI * t / 0.6) * 2.2],
  post: [0.5, (t) => (Math.sin(2 * Math.PI * 1420 * t) + 0.7 * Math.sin(2 * Math.PI * 2370 * t) + 0.4 * Math.sin(2 * Math.PI * 3910 * t)) * Math.exp(-t * 11) * Math.min(1, t / 0.002) * 0.28],

  // Vozes de reality/auditório (2026-11-15, vídeo 2026-11-13-rebaixamento-vaga-aberta). Aceitam c.f (multiplicador de tom) e c.len (duração, s).
  // Estado de fase/filtro em ph/z/z2, zerados a cada cue.
  sirene: [1.2, (t, c) => { const L = c.len ?? 1.2, f = c.f ?? 1; const p = 2 * Math.PI * 800 * f * t - 120 * f * Math.cos(2 * Math.PI * 1.5 * t); return (Math.sin(p) + 0.35 * Math.sin(2 * p) + 0.15 * Math.sin(3 * p)) * Math.min(1, t / 0.03) * Math.min(1, (L - t) / 0.12) * 0.22; }],
  lid: [0.2, (t) => (Math.sin(2 * Math.PI * 260 * t) * Math.exp(-t * 45) + Math.sin(2 * Math.PI * 610 * t) * Math.exp(-t * 80) * 0.4 + noise() * Math.exp(-t * 300) * 0.5) * 0.7],
  stamp: [0.35, (t) => (Math.sin(2 * Math.PI * (150 - 260 * t) * t) * Math.exp(-t * 18) + (z = 0.7 * z + 0.3 * noise()) * Math.exp(-t * 60) * 0.9 + noise() * Math.exp(-t * 500) * 0.4) * 0.8],
  stretch: [0.6, (t) => Math.sin(2 * Math.PI * (300 * t + 330 * t * t / 0.6) + 0.6 * Math.sin(2 * Math.PI * 17 * t)) * Math.min(1, t / 0.02) * Math.min(1, (0.6 - t) / 0.08) * 0.22],
  drop: [0.2, (t, c) => Math.sin(2 * Math.PI * (c.f ?? 1) * (900 * t - 1500 * t * t)) * Math.exp(-t * 28) * 0.35],
  boing: [0.6, (t) => Math.sin(2 * Math.PI * 220 * t + 7 * Math.sin(2 * Math.PI * 11 * t) * Math.exp(-t * 5)) * Math.exp(-t * 7) * 0.5],
  fiu: [0.3, (t) => Math.sin(2 * Math.PI * (1800 * t - 2333 * t * t)) * Math.min(1, t / 0.01) * Math.min(1, (0.3 - t) / 0.08) * 0.18],
  pfff: [0.55, (t) => (z = 0.55 * z + 0.45 * noise()) * Math.exp(-t * 5) * Math.min(1, t / 0.01) * 0.5],
  ring: [1.3, (t) => { const g = (t % 0.6) < 0.4 && t < 1.2 ? 1 : 0; const m = Math.sign(Math.sin(2 * Math.PI * 24 * t)) * 0.5 + 0.5; return (Math.sin(2 * Math.PI * 1400 * t) + Math.sin(2 * Math.PI * 1750 * t)) * g * (0.4 + 0.6 * m) * 0.13; }],
  clap: [0.22, (t) => { z = 0.35 * z + 0.65 * noise(); const e = [0, 0.011, 0.022].reduce((a, t0) => a + (t >= t0 ? Math.exp(-(t - t0) * 250) : 0), 0) + 0.5 * Math.exp(-t * 20); return (noise() - 0.5 * z) * e * 0.4; }],
  trombone: [1.7, (t, c) => { const N = [[0, 0.24, 311], [0.27, 0.51, 294], [0.54, 0.78, 277], [0.84, 1.65, 262]]; let f = 0, env = 0; for (const [a, b, fr] of N) if (t >= a && t < b) { f = fr * (b > 1.2 ? 1 - 0.16 * Math.max(0, (t - a - 0.25)) / 0.55 : 1) * (c.f ?? 1); env = Math.min(1, (t - a) / 0.03) * Math.min(1, (b - t) / 0.04) * (b > 1.2 ? 1 : 0.9); } if (!f) return 0; ph += 2 * Math.PI * f * (1 + (f < 270 ? 0.012 * Math.sin(2 * Math.PI * 5.5 * t) : 0)) / SR; let y = 0; for (let h = 1; h <= 7; h++) y += Math.sin(h * ph) / h * (1 + 0.5 * Math.sin(2 * Math.PI * 4 * t) * (h > 2 ? 0.5 : 0)); return y * env * 0.28; }],
  vinheta: [0.8, (t) => [[0, 523], [0.1, 659], [0.2, 784], [0.3, 1047]].reduce((a, [t0, f]) => a + (t >= t0 ? (Math.sin(2 * Math.PI * f * (t - t0)) + 0.4 * Math.sin(2 * Math.PI * 2.76 * f * (t - t0)) * Math.exp(-(t - t0) * 8)) * Math.exp(-(t - t0) * 6) : 0), 0) * 0.2],
  plim: [0.5, (t, c) => (Math.sin(2 * Math.PI * 1568 * (c.f ?? 1) * t) + 0.4 * Math.sin(2 * Math.PI * 2.76 * 1568 * (c.f ?? 1) * t) * Math.exp(-t * 20)) * Math.exp(-t * 9) * Math.min(1, t / 0.002) * 0.3],
  ding: [1.0, (t) => (Math.sin(2 * Math.PI * 1320 * t) + 0.3 * Math.sin(2 * Math.PI * 3300 * t) * Math.exp(-t * 12)) * Math.exp(-t * 4.5) * Math.min(1, t / 0.002) * 0.3],
  sigh: [1.0, (t) => (z = 0.9 * z + 0.1 * noise()) * Math.sin(Math.PI * Math.min(1, t / 1.0)) ** 2 * 2.2 * (1 - 0.5 * t)],
  buzz: [1.4, (t, c) => { const L = c.len ?? 1.4; const fl = 0.6 + 0.4 * Math.sin(2 * Math.PI * 7 * t) * Math.sin(2 * Math.PI * 1.3 * t); return (Math.sin(2 * Math.PI * 120 * t) + 0.5 * Math.sin(2 * Math.PI * 240 * t) + 0.3 * Math.sin(2 * Math.PI * 360 * t)) * fl * Math.min(1, t / 0.05) * Math.min(1, (L - t) / 0.1) * 0.16; }],
  tun: [0.28, (t) => (Math.sin(2 * Math.PI * (110 - 120 * t) * t) * Math.exp(-t * 14) + noise() * Math.exp(-t * 200) * 0.3) * 0.7],
  glub: [0.28, (t) => Math.sin(2 * Math.PI * (220 * t + 1400 * t * t)) * Math.exp(-t * 14) * Math.min(1, t / 0.005) * 0.4],
  chip: [0.14, (t) => (Math.sin(2 * Math.PI * 2200 * t) + 0.6 * Math.sin(2 * Math.PI * 3300 * t)) * Math.exp(-t * 90) * Math.min(1, t / 0.001) * 0.25],
  rufar: [0.7, (t, c) => { const L = c.len ?? 0.7; z = 0.2 * z + 0.8 * noise(); return (noise() - 0.3 * z) * (Math.sin(2 * Math.PI * (18 + 14 * t / L) * t) > -0.2 ? 1 : 0.15) * (0.3 + 0.7 * t / L) * Math.min(1, (L - t) / 0.03) * 0.35; }],
  tchan: [1.0, (t, c) => { const fs = [147, 220, 294, 349, 440]; let y = 0; for (const f of fs) for (let h = 1; h <= 4; h++) y += Math.sin(2 * Math.PI * f * h * t) / h; return (y * 0.12 * Math.exp(-t * 3.5) + noise() * Math.exp(-t * 12) * 0.25) * Math.min(1, t / 0.004) * (c.soft ?? 1); }],
  down: [1.6, (t) => (Math.sin(2 * Math.PI * (400 * t - 240 * t * t)) * 0.5 + Math.sin(2 * Math.PI * (200 * t - 120 * t * t)) * 0.5) * Math.min(1, t / 0.05) * Math.min(1, (1.6 - t) / 0.4) * 0.3],
  tictac: [0.07, (t, c) => Math.sin(2 * Math.PI * 1900 * (c.f ?? 1) * t) * Math.exp(-t * 130) * Math.min(1, t / 0.0005) * 0.25],
  crowd: [1.4, (t, c) => { const L = c.len ?? 1.4, f0 = 120 * (c.f ?? 1); let y = 0; for (let v = 0; v < 6; v++) { const d = 1 + (v - 2.5) * 0.012; for (let h = 1; h <= 14; h++) { const fr = f0 * d * h; y += Math.sin(2 * Math.PI * fr * t + v * 1.7 + h) * Math.exp(-(((fr - 400) / 260) ** 2)) / h; } } return y * Math.sin(Math.PI * Math.min(1, t / L)) ** 1.5 * 0.14; }],
  hmm: [0.9, (t) => { let y = 0; for (let v = 0; v < 5; v++) for (let h = 1; h <= 10; h++) { const fr = (130 - 18 * t) * (1 + (v - 2) * 0.014) * h; y += Math.sin(2 * Math.PI * fr * t + v * 1.3 + h) * Math.exp(-(((fr - 300) / 180) ** 2)) / h; } return y * Math.sin(Math.PI * Math.min(1, t / 0.9)) ** 1.2 * 0.16; }],
  buzzer: [0.5, (t) => (Math.sign(Math.sin(2 * Math.PI * 140 * t)) * 0.6 + Math.sign(Math.sin(2 * Math.PI * 147 * t)) * 0.4) * Math.min(1, t / 0.01) * Math.min(1, (0.5 - t) / 0.03) * 0.13],
  safe: [1.0, (t) => (Math.sin(2 * Math.PI * (70 - 25 * t) * t) * Math.exp(-t * 6) * 1.1 + (z = 0.9 * z + 0.1 * noise()) * Math.exp(-t * 30) * 1.5 + Math.sin(2 * Math.PI * 410 * t) * Math.exp(-t * 14) * 0.15) * 0.8],
  ratchet: [0.5, (t, c) => { const L = c.len ?? 0.45, r = 22 * (c.f ?? 1), tt = (t * r) % 1 / r; return t < L ? Math.sin(2 * Math.PI * 2600 * tt) * Math.exp(-tt * 600) * 0.25 : 0; }],
  lock: [0.22, (t) => ((Math.sin(2 * Math.PI * 1500 * t) + Math.sin(2 * Math.PI * 3100 * t) * 0.5) * Math.exp(-t * 160) + (t > 0.07 ? (Math.sin(2 * Math.PI * 1100 * (t - 0.07)) + 0.5 * Math.sin(2 * Math.PI * 2400 * (t - 0.07))) * Math.exp(-(t - 0.07) * 140) : 0)) * 0.22],
  clank: [0.7, (t) => (Math.sin(2 * Math.PI * 520 * t) + 0.7 * Math.sin(2 * Math.PI * 1170 * t) + 0.5 * Math.sin(2 * Math.PI * 1730 * t) + 0.3 * Math.sin(2 * Math.PI * 2650 * t)) * Math.exp(-t * 13) * Math.min(1, t / 0.001) * 0.2],
  minor: [1.0, (t, c) => { let y = 0; for (const f of [147, 175, 220, 294]) for (let h = 1; h <= 5; h++) y += Math.sin(2 * Math.PI * f * h * t) / h; return y * Math.exp(-t * 4) * Math.min(1, t / 0.006) * 0.13; }],
  tape: [0.4, (t) => { z = 0.2 * z + 0.8 * noise(); return (noise() - z) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 70 * t)) * Math.min(1, t / 0.02) * Math.min(1, (0.4 - t) / 0.05) * 0.45; }],
  creak: [0.9, (t, c) => { const f = (c.f ?? 1) * (90 + 40 * t); ph += 2 * Math.PI * f / SR; let y = 0; for (let h = 1; h <= 8; h++) y += Math.sin(h * ph) / h; return y * (0.5 + 0.5 * Math.sin(2 * Math.PI * 17 * t)) * Math.sin(Math.PI * t / 0.9) * 0.2; }],
  scratch: [0.5, (t) => { z = 0.3 * z + 0.7 * noise(); return (noise() - z) * Math.abs(Math.sin(2 * Math.PI * 4.5 * t)) ** 0.5 * Math.min(1, (0.5 - t) / 0.05) * 0.4; }],
  tcham: [0.7, (t) => { let y = 0; for (const f of [262, 330, 392, 523]) for (let h = 1; h <= 3; h++) y += Math.sin(2 * Math.PI * f * h * t) / h; return (y * 0.1 * Math.exp(-t * 6) + noise() * Math.exp(-t * 18) * 0.2) * Math.min(1, t / 0.003); }],
  gong: [2.2, (t) => (Math.sin(2 * Math.PI * 196 * t) * Math.exp(-t * 2.2) + 0.6 * Math.sin(2 * Math.PI * 196 * 2.76 * t) * Math.exp(-t * 3.2) + 0.3 * Math.sin(2 * Math.PI * 196 * 5.4 * t) * Math.exp(-t * 5)) * Math.min(1, t / 0.004) * 0.3],
  whist: [0.5, (t) => Math.sin(2 * Math.PI * (2900 + 60 * Math.sin(2 * Math.PI * 28 * t)) * t) * Math.min(1, t / 0.02) * Math.min(1, (0.5 - t) / 0.06) * 0.2],
  knock: [0.15, (t) => (Math.sin(2 * Math.PI * 300 * t) * Math.exp(-t * 60) + noise() * Math.exp(-t * 400) * 0.4) * 0.6],
  flap: [0.55, (t) => { z = 0.7 * z + 0.3 * noise(); return z * Math.abs(Math.sin(2 * Math.PI * 7 * t)) ** 2 * Math.min(1, (0.55 - t) / 0.1) * 0.9; }],
  swell: [1.6, (t, c) => { const L = c.len ?? 1.6; z = 0.82 * z + 0.18 * noise(); return z * (1 + 0.5 * Math.sin(2 * Math.PI * 6 * t)) * (t / L) ** 2 * Math.min(1, (L - t) / 0.2) * 1.5; }],
  page: [0.28, (t) => { z = 0.4 * z + 0.6 * noise(); return (noise() - z) * Math.sin(Math.PI * Math.min(1, t / 0.28)) ** 2 * 0.35; }],
  two: [0.5, (t) => [[0, 659], [0.14, 880]].reduce((a, [t0, f]) => a + (t >= t0 ? Math.sin(2 * Math.PI * f * (t - t0)) * Math.exp(-(t - t0) * 10) : 0), 0) * 0.22],
  popf: [0.15, (t, c) => Math.sin(2 * Math.PI * (c.f ?? 1) * (600 + 900 * t) * t) * Math.exp(-t * 30) * 0.4],
  flip: [0.06, (t) => (noise() * Math.exp(-t * 180) + Math.sin(2 * Math.PI * 2400 * t) * Math.exp(-t * 120) * 0.4) * 0.35],
};
let z = 0, ph = 0;
for (const c of cues) {
  if (!VOICES[c.type]) throw new Error(`tipo desconhecido: ${c.type}`);
  z = 0; ph = 0;
  const [len0, fn] = VOICES[c.type];
  const len = c.len ?? len0;
  const start = Math.floor(c.t * SR);
  const gain = c.gain ?? 1;
  for (let i = 0; i < len * SR && start + i < buf.length; i++) buf[start + i] += fn(i / SR, c) * gain;
}

const n = buf.length;
const b = Buffer.alloc(44 + n * 2); // WAV 16-bit mono
b.write("RIFF", 0); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVEfmt ", 8);
b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
b.write("data", 36); b.writeUInt32LE(n * 2, 40);
for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, buf[i])) * 32767), 44 + i * 2);
writeFileSync(process.argv[3], b);
