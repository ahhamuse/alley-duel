// Effects and sound: floating damage numbers, paper-and-steam particles,
// a win flourish of lantern sparks, and small WebAudio pops. Everything
// honours prefers-reduced-motion and the in-game mute toggle.

export const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let audio = null;
let muted = false;
export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur = 0.12, type = "sine", gain = 0.08, when = 0) {
  if (muted) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime + when;
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(audio.destination);
    osc.start(t); osc.stop(t + dur);
  } catch { /* sound is decoration; never break the duel for it */ }
}

export const sfx = {
  play: () => { tone(520, 0.1, "triangle"); tone(780, 0.12, "triangle", 0.06, 0.05); },
  combo: (chain) => [0, 1, 2].forEach((i) => tone(620 + chain * 90 + i * 140, 0.14, "triangle", 0.07, i * 0.06)),
  hit: () => tone(150, 0.18, "sawtooth", 0.07),
  guard: () => tone(330, 0.16, "sine", 0.09),
  heal: () => { tone(440, 0.16); tone(660, 0.2, "sine", 0.07, 0.09); },
  discard: () => tone(300, 0.09, "triangle", 0.05),
  denied: () => tone(180, 0.14, "square", 0.04),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.32, "triangle", 0.09, i * 0.13)),
  loss: () => [392, 330, 262].forEach((f, i) => tone(f, 0.34, "sine", 0.08, i * 0.16)),
};

// A number that floats up from an element: -9, +6 guard, +4 heal…
export function floatNumber(anchor, text, className) {
  if (!anchor) return;
  const el = document.createElement("div");
  el.className = `float-num ${className}`;
  el.textContent = text;
  const r = anchor.getBoundingClientRect();
  const host = document.getElementById("fx-layer");
  const hr = host.getBoundingClientRect();
  el.style.left = `${r.left - hr.left + r.width / 2}px`;
  el.style.top = `${r.top - hr.top + 6}px`;
  host.appendChild(el);
  setTimeout(() => el.remove(), reducedMotion() ? 500 : 1150);
}

export function burst(anchor, colours, count = 18) {
  if (!anchor || reducedMotion()) return;
  const host = document.getElementById("fx-layer");
  const r = anchor.getBoundingClientRect();
  const hr = host.getBoundingClientRect();
  for (let i = 0; i < count; i++) {
    const p = document.createElement("div");
    p.className = "particle";
    const angle = Math.random() * Math.PI * 2;
    const dist = 34 + Math.random() * 78;
    p.style.left = `${r.left - hr.left + r.width / 2}px`;
    p.style.top = `${r.top - hr.top + r.height / 2}px`;
    p.style.background = colours[i % colours.length];
    p.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    p.style.setProperty("--dy", `${Math.sin(angle) * dist - 26}px`);
    p.style.animationDelay = `${Math.random() * 0.08}s`;
    host.appendChild(p);
    setTimeout(() => p.remove(), 950);
  }
}

export function shake(el) {
  if (!el || reducedMotion()) return;
  el.classList.remove("shake");
  void el.offsetWidth;
  el.classList.add("shake");
}
