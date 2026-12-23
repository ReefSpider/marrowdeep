'use strict';
/* ===== synth: every sound that isn't a recording ===== */
const SETTINGS = Object.assign({ master: 1, music: 0.75, sfx: 1 }, store.get('marrowdeep.settings') || {});
const AU = {
  c: null,
  tension: 0,
  setVol() {
    if (!this.c) return;
    const k = this.away ? 0 : SETTINGS.master;
    this.m.gain.setTargetAtTime(0.55 * SETTINGS.sfx * k, this.c.currentTime, 0.1);
    this.mm.gain.setTargetAtTime(SETTINGS.music * k, this.c.currentTime, 0.1);
  },
  init() {
    if (this.c) {
      this.c.resume && this.c.resume();
      return;
    }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    const c = new C();
    this.c = c;
    this.m = c.createGain();
    this.m.gain.value = 0.55 * SETTINGS.sfx * SETTINGS.master;
    this.m.connect(c.destination);
    this.mm = c.createGain();
    this.mm.gain.value = SETTINGS.music * SETTINGS.master;
    this.mm.connect(c.destination);
    const len = c.sampleRate * 2.4,
      ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    this.rv = c.createConvolver();
    this.rv.buffer = ir;
    const rg = c.createGain();
    rg.gain.value = 0.4;
    this.rv.connect(rg);
    rg.connect(this.m);
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate),
      nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    this.nb = nb;
    this.drone();
    if (typeof MUS !== 'undefined') MUS.start();
  },
  out(n, wet) {
    n.connect(this.m);
    if (wet > 0) {
      const g = this.c.createGain();
      g.gain.value = wet;
      n.connect(g);
      g.connect(this.rv);
    }
  },
  env(g, t, a, dur, v) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  },
  noise(dur, f0, f1, q, v, type, wet) {
    if (!this.c) return;
    const c = this.c,
      t = c.currentTime;
    const s = c.createBufferSource();
    s.buffer = this.nb;
    const f = c.createBiquadFilter();
    f.type = type || 'bandpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = c.createGain();
    this.env(g, t, 0.005, dur, v);
    s.connect(f);
    f.connect(g);
    this.out(g, wet == null ? 0.2 : wet);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.05);
  },
  tone(type, f0, f1, dur, v, wet, delay) {
    if (!this.c) return;
    const c = this.c,
      t = c.currentTime + (delay || 0);
    const o = c.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = c.createGain();
    this.env(g, t, 0.005, dur, v);
    o.connect(g);
    this.out(g, wet == null ? 0.2 : wet);
    o.start(t);
    o.stop(t + dur + 0.05);
  },
  drone() {
    const c = this.c;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 260;
    f.Q.value = 4;
    const g = c.createGain();
    g.gain.value = 0.045;
    this.df = f;
    this.dg = g;
    [55, 55.35, 82.6].forEach((fr, i) => {
      const o = c.createOscillator();
      o.type = i < 2 ? 'sawtooth' : 'sine';
      o.frequency.value = fr;
      o.connect(f);
      o.start();
    });
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.07;
    const lg = c.createGain();
    lg.gain.value = 140;
    lfo.connect(lg);
    lg.connect(f.frequency);
    lfo.start();
    f.connect(g);
    this.out(g, 0.5);
    setInterval(() => {
      if (Math.random() < 0.5) this.tone('sine', 1400 + Math.random() * 800, 800, 0.18, 0.05, 0.9);
    }, 2600);
    setInterval(() => {
      if (this.tension > 0.5) {
        this.tone('sine', 55, 40, 0.25, 0.35 * this.tension, 0.3);
        this.tone('sine', 55, 40, 0.22, 0.25 * this.tension, 0.3, 0.28);
      }
    }, 1100);
  },
  setTension(v) {
    this.tension = v;
    if (!this.c) return;
    const t = this.c.currentTime;
    this.dg.gain.setTargetAtTime(0.045 + v * 0.05, t, 0.8);
    this.df.frequency.setTargetAtTime(260 + v * 380, t, 0.8);
  },
  swing(h) {
    this.noise(h ? 0.26 : 0.15, h ? 2400 : 3600, h ? 260 : 500, 1.1, h ? 0.5 : 0.32, 'bandpass', 0.15);
  },
  hit(c) {
    this.tone('sine', c ? 170 : 140, 38, 0.2, 0.75, 0.1);
    this.noise(0.09, c ? 2600 : 1800, 500, 0.7, 0.45, 'bandpass', 0.12);
    if (c) this.tone('square', 90, 30, 0.25, 0.18, 0.3);
  },
  clang() {
    this.tone('square', 1900, 1700, 0.12, 0.1, 0.4);
    this.tone('triangle', 2600, 2400, 0.2, 0.08, 0.5);
    this.noise(0.06, 5000, 3000, 3, 0.2, 'bandpass', 0.2);
  },
  kill() {
    this.tone('sine', 110, 28, 0.45, 0.8, 0.35);
    this.noise(0.3, 900, 90, 0.6, 0.5, 'lowpass', 0.4);
  },
  hurt() {
    this.noise(0.22, 700, 180, 1.5, 0.55, 'bandpass', 0.2);
    this.tone('triangle', 180, 70, 0.2, 0.3, 0.1);
  },
  jump() {
    this.noise(0.08, 900, 1800, 1, 0.12, 'bandpass', 0.05);
  },
  land() {
    this.noise(0.07, 500, 120, 1, 0.16, 'lowpass', 0.05);
  },
  dash() {
    this.noise(0.22, 400, 3000, 0.8, 0.28, 'bandpass', 0.2);
  },
  coin() {
    this.tone('square', 1320, 1320, 0.06, 0.05, 0.3);
    this.tone('square', 1760, 1760, 0.12, 0.05, 0.3, 0.05);
  },
  tick() {
    const n = performance.now();
    if (n - (this._tk || 0) < 60) return;
    this._tk = n;
    this.tone('triangle', 1500, 1250, 0.03, 0.05, 0.04);
  },
  chest() {
    this.noise(0.4, 180, 900, 2, 0.35, 'bandpass', 0.4);
    this.tone('sine', 220, 110, 0.5, 0.2, 0.5);
  },
  slam() {
    this.tone('sine', 80, 25, 0.6, 0.9, 0.4);
    this.noise(0.4, 600, 60, 0.5, 0.6, 'lowpass', 0.4);
  },
  growl() {
    this.noise(0.6, 240, 120, 6, 0.35, 'bandpass', 0.4);
  },
  shriek() {
    this.tone('sawtooth', 900, 1600, 0.35, 0.08, 0.6);
    this.tone('sawtooth', 930, 1500, 0.35, 0.06, 0.6);
  },
  drink() {
    for (let i = 0; i < 3; i++) this.tone('sine', 300 + i * 60, 200, 0.08, 0.1, 0.2, i * 0.09);
  },
  door() {
    this.tone('sine', 60, 30, 1.4, 0.6, 0.8);
    this.noise(1.2, 300, 80, 0.7, 0.3, 'lowpass', 0.8);
  },
  reveal(r) {
    const base = [196, 247, 294, 262, 220, 147][r];
    const ch = [[1], [1, 1.5], [1, 1.26, 1.5], [1, 1.26, 1.5, 2], [1, 1.19, 1.5, 1.78, 2], [1, 1.19, 1.5, 1.78, 2, 2.38]][r];
    ch.forEach((m, i) => this.tone(r >= 3 ? 'triangle' : 'sine', base * m, base * m, 1.6 + r * 0.4, 0.12 + r * 0.03, 0.6, i * 0.06));
    if (r >= 3) {
      this.tone('sine', base / 2, base / 2, 2.6, 0.25, 0.8);
    }
    if (r >= 4) {
      this.tone('sawtooth', base / 4, base / 4, 2.4, 0.06, 0.9);
    }
    if (r === 5) {
      this.tone('sine', base / 4, base / 4, 4, 0.4, 0.9);
      this.noise(2.5, 200, 2000, 1, 0.2, 'bandpass', 0.9);
    }
  },
  lock() {
    this.tone('triangle', 520, 780, 0.07, 0.12, 0.15);
    this.noise(0.03, 3000, 2000, 2, 0.08, 'bandpass', 0);
  },
  perfect() {
    [1, 1.25, 1.5, 2].forEach((m, i) => this.tone('sine', 660 * m, 660 * m, 0.6, 0.1, 0.5, i * 0.045));
  },
  tease() {
    this.tone('sawtooth', 73, 70, 1.3, 0.07, 0.8);
    this.tone('sine', 36.7, 36.7, 1.5, 0.3, 0.8);
    this.tone('triangle', 587, 580, 0.9, 0.05, 0.9, 0.1);
  },
  spin() {
    this.noise(0.3, 1200, 4200, 1.2, 0.3, 'bandpass', 0.2);
  },
  abyssStat() {
    this.tone('sine', 55, 30, 1.6, 0.7, 0.8);
    this.tone('sawtooth', 880, 1400, 0.5, 0.07, 0.8);
    this.tone('sawtooth', 905, 1350, 0.5, 0.05, 0.8);
    this.noise(1, 150, 1800, 1, 0.25, 'bandpass', 0.8);
  },
  pickup() {
    this.tone('square', 220, 180, 0.08, 0.12, 0.4);
    this.noise(0.35, 3500, 600, 3, 0.25, 'bandpass', 0.6);
    this.tone('sine', 440, 438, 1.2, 0.08, 0.8, 0.05);
  },
  roar() {
    this.noise(1.6, 140, 60, 3, 0.7, 'bandpass', 0.8);
    this.tone('sawtooth', 70, 40, 1.8, 0.16, 0.8);
    this.tone('sawtooth', 73, 38, 1.8, 0.12, 0.8);
    this.tone('sine', 35, 25, 2, 0.5, 0.8);
  },
  bell() {
    [1, 2.4, 3.9, 5.2].forEach((m, i) => this.tone('sine', 110 * m, 110 * m * 0.995, 3.5 - i * 0.6, 0.24 / (i + 1), 0.9));
  },
  thunder() {
    this.noise(2.5, 400, 40, 0.5, 0.5, 'lowpass', 0.9);
  },
  boom(v) {
    this.tone('sine', 60, 25, 1.2, 0.35 * (v || 1), 0.9);
    this.noise(0.8, 300, 50, 0.6, 0.3 * (v || 1), 'lowpass', 0.9);
  },
  chain() {
    for (let i = 0; i < 4; i++) this.tone('square', 1800 + Math.random() * 600, 1500, 0.04, 0.04, 0.3, i * 0.05);
  },
  cast() {
    this.noise(0.35, 300, 2400, 2, 0.35, 'bandpass', 0.4);
    this.tone('sawtooth', 220, 110, 0.3, 0.08, 0.4);
  },
  lvl() {
    [1, 1.25, 1.5, 2, 2.5].forEach((m, i) => this.tone('triangle', 330 * m, 330 * m, 1, 0.11, 0.6, i * 0.08));
  },
  scream() {
    this.tone('sawtooth', 600, 1400, 0.8, 0.08, 0.8);
    this.tone('sawtooth', 620, 1300, 0.8, 0.06, 0.8);
    this.noise(0.8, 2000, 900, 2, 0.15, 'bandpass', 0.8);
  },
  slow() {
    this.tone('sine', 900, 200, 0.9, 0.15, 0.9);
    this.noise(0.8, 3000, 300, 1, 0.15, 'bandpass', 0.8);
  },
  ting() {
    this.tone('sine', 2600, 2600, 0.6, 0.08, 0.7);
    this.tone('sine', 3900, 3900, 0.4, 0.04, 0.7);
  },
  wind() {
    this.noise(2.2, 300, 900, 0.8, 0.12, 'bandpass', 0.7);
  },
};

