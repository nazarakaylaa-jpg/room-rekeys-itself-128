// audio.js — generated WebAudio sounds, no assets: clicks with weight, dial
// ticks, a pickup chime, an unlock chord, an error buzz, and a low room hum.

export function createAudio() {
  let ctx = null;
  let hum = null;
  let gestured = false;
  // Browsers refuse AudioContext before a user gesture; stay silent until then.
  window.addEventListener('pointerdown', () => { gestured = true; }, { once: true });
  window.addEventListener('keydown', () => { gestured = true; }, { once: true });
  function ensure() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type = 'sine', gain = 0.12, delay = 0, slideTo = null) {
    if (!gestured) return;
    try {
      const ac = ensure();
      const t0 = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type; osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(gain, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g).connect(ac.destination);
      osc.start(t0); osc.stop(t0 + dur + 0.02);
    } catch { /* audio is garnish; never break the game for it */ }
  }
  return {
    click() { tone(1800, 0.05, 'square', 0.05); tone(320, 0.07, 'triangle', 0.1); },
    tick() { tone(2400, 0.03, 'square', 0.035); },
    examine() { tone(520, 0.12, 'triangle', 0.07); tone(780, 0.14, 'triangle', 0.05, 0.06); },
    pickup() { tone(660, 0.12, 'sine', 0.12); tone(990, 0.18, 'sine', 0.12, 0.09); },
    unlock() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.34, 'triangle', 0.13, i * 0.09)); tone(118, 0.4, 'sine', 0.18, 0.05); },
    error() { tone(140, 0.24, 'sawtooth', 0.09, 0, 96); },
    escape() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.5, 'triangle', 0.13, i * 0.13)); },
    toggleHum() {
      try {
        const ac = ensure();
        if (hum) { hum.stop(); hum = null; return false; }
        hum = ac.createOscillator();
        const g = ac.createGain();
        hum.type = 'sine'; hum.frequency.value = 58; g.gain.value = 0.018;
        hum.connect(g).connect(ac.destination); hum.start();
        return true;
      } catch { return false; }
    },
  };
}
