// "Silent Night" (Gruber, 1818 — ommaviy domen) musiqa qutisi ohangida, WebAudio bilan yaratiladi.
// Hech qanday tashqi audio fayl yo'q. Brauzer faqat foydalanuvchi bosgandan keyin ovoz chiqarishga ruxsat beradi.

const KEY = 'hl_music';
const N: Record<string, number> = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
// [nota, uzunligi (sakkizdan bir birlik)]
const SONG: [string, number][] = [
  ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['D5', 4], ['D5', 2], ['B4', 6],
  ['C5', 4], ['C5', 2], ['G4', 6],
  ['A4', 4], ['A4', 2], ['C5', 3], ['B4', 1], ['A4', 2],
  ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['A4', 4], ['A4', 2], ['C5', 3], ['B4', 1], ['A4', 2],
  ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['D5', 4], ['D5', 2], ['F5', 3], ['D5', 1], ['B4', 2],
  ['C5', 6], ['E5', 6],
  ['C5', 3], ['G4', 1], ['E4', 2], ['G4', 3], ['F4', 1], ['D4', 2],
  ['C4', 12],
];

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let idx = 0;
let nextAt = 0;
const listeners = new Set<() => void>();

export function musicWanted(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}
export function onMusicChange(fn: () => void): () => void {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}
const emit = () => listeners.forEach((f) => f());

function note(freq: number, at: number, dur: number) {
  if (!ctx || !master) return;
  for (const [mul, vol] of [[1, 0.5], [2, 0.18], [3.01, 0.06]] as const) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = freq * mul;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, at + Math.min(2.2, dur + 1.2));
    o.connect(g).connect(master);
    o.start(at);
    o.stop(at + Math.min(2.4, dur + 1.3));
  }
}

function tick() {
  if (!ctx) return;
  const unit = 0.34;
  while (nextAt < ctx.currentTime + 1.2) {
    const [n, len] = SONG[idx];
    note(N[n], nextAt, len * unit);
    nextAt += len * unit;
    idx++;
    if (idx >= SONG.length) {
      idx = 0;
      nextAt += 2.5;
    }
  }
  timer = setTimeout(tick, 400);
}

function start() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.22;
      const delay = ctx.createDelay();
      delay.delayTime.value = 0.28;
      const fb = ctx.createGain();
      fb.gain.value = 0.3;
      delay.connect(fb).connect(delay);
      master.connect(ctx.destination);
      master.connect(delay).connect(ctx.destination);
    }
    void ctx.resume();
    if (!timer) {
      nextAt = ctx.currentTime + 0.1;
      tick();
    }
  } catch {
    // ovoz mavjud emas
  }
}
function stop() {
  if (timer) clearTimeout(timer);
  timer = null;
  idx = 0;
  if (ctx) void ctx.suspend();
}

export function isPlaying(): boolean {
  return !!timer;
}
/** Foydalanuvchi bosgan paytda chaqiring: istasa musiqani boshlaydi. */
export function kick() {
  if (musicWanted() && !timer) start();
  emit();
}
export function setMusic(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    // saqlanmadi
  }
  if (on) start();
  else stop();
  emit();
}
