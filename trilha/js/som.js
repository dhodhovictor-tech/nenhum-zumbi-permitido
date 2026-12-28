// Som todo sintetizado: motor, barro, água, chuva, guincho e bicharada.
export class Som {
  constructor() { this.mudo = false; try { this.mudo = localStorage.getItem('barro.mudo') === '1'; } catch {} }
  liga() { // só pode começar depois de um toque
    if (this.x) { this.x.resume?.(); return; }
    const X = window.AudioContext || window.webkitAudioContext; if (!X) return;
    const x = this.x = new X(), g = (v, para) => { const k = x.createGain(); k.gain.value = v; k.connect(para); return k; };
    this.geral = g(this.mudo ? 0 : 0.8, x.destination); const cp = x.createDynamicsCompressor(); cp.connect(this.geral); this.sai = cp;
    const n = x.sampleRate * 2, b = this.ruido = x.createBuffer(1, n, x.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    // motor: duas serras e um grave, com o "batido" da combustão na amplitude
    this.gm = g(0, cp); const f = this.fm = x.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400; f.Q.value = 1.2; f.connect(this.gm);
    this.bate = g(0.65, f); this.osc = [['sawtooth', 1, 0.42], ['square', 0.5, 0.3], ['triangle', 0.25, 0.6]].map(([t, m, v]) => { const o = x.createOscillator(); o.type = t; o.connect(g(v, this.bate)); o.start(); o.m = m; return o; });
    this.lfo = x.createOscillator(); this.lfo.type = 'sawtooth'; this.lfo.connect(g(0.35, this.bate.gain)); this.lfo.start();
    const chiado = (tipo, fr, q) => { const s = x.createBufferSource(); s.buffer = b; s.loop = true; const k = x.createBiquadFilter(); k.type = tipo; k.frequency.value = fr; k.Q.value = q; const v = g(0, cp); s.connect(k); k.connect(v); s.start(0, Math.random()); return { v: v.gain, f: k.frequency }; };
    this.barro = chiado('bandpass', 420, 1.1); this.agua = chiado('bandpass', 900, 0.6); this.chuva = chiado('highpass', 2600, 0.3); this.chao = chiado('lowpass', 190, 0.5);
    this.gt = g(0, cp); this.ot = x.createOscillator(); this.ot.type = 'sine'; this.ot.connect(this.gt); this.ot.start(); this.tAnt = 0;
    this.gg = g(0, cp); const w = this.og = x.createOscillator(); w.type = 'sawtooth'; w.frequency.value = 310; const wf = x.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 900; w.connect(wf); wf.connect(this.gg); w.start();
  }
  alterna() { this.mudo = !this.mudo; try { localStorage.setItem('barro.mudo', this.mudo ? '1' : '0'); } catch {} if (this.geral) this.geral.gain.value = this.mudo ? 0 : 0.8; return this.mudo; }
  tique(j, clima, ativo, gas, diesel) {
    if (!this.x) return; const t = this.x.currentTime, S = (p, v, k = 0.06) => p.setTargetAtTime(v, t, k);
    // frequência de queima real: giro x cilindros / 2
    const M = j.e.curva.M, r = j.rpm, f0 = Math.max(9, j.giro / 60 * M.cil / 2); diesel = M.comb === 'd'; for (const o of this.osc) S(o.frequency, f0 * o.m * (diesel ? 2 : 2.02), 0.04); S(this.lfo.frequency, f0 / (M.cil === 8 ? 4 : 2), 0.04);
    S(this.gm.gain, ativo && j.motor ? 0.13 + r * 0.14 + j.acel * 0.09 : 0); S(this.fm.frequency, (diesel ? 210 : 260) + r * (diesel ? 620 : 1000) + j.acel * 700);
    S(this.gt.gain, ativo ? Math.min(0.03, j.turbo * 0.022) * (0.3 + 0.7 * j.acel) : 0); S(this.ot.frequency, 1700 + Math.min(1.5, j.turbo) * 2600 + r * 900);
    if (ativo && this.tAnt - j.turbo > 0.02 && j.turbo > 0.35 && j.acel < 0.35 && t - (this.ue || 0) > 1.2) { this.ue = t; this.espirra(); } this.tAnt = j.turbo;
    let b = 0; for (const q of j.rodas) b += (q.barro > 0.05 || q.fundo > 0.08 ? 1 : 0.12) * Math.min(1, (Math.abs(q.desliza) * 0.25 + Math.abs(j.frente) * 0.05)) / 4;
    S(this.barro.v, ativo ? b * 0.9 : 0); S(this.barro.f, 300 + b * 500 + Math.random() * 160, 0.03);
    S(this.agua.v, ativo ? Math.min(1, j.agua * 3) * Math.min(0.5, 0.06 + Math.abs(j.frente) * 0.12) : 0); const mar = clima === 'praia' || clima === 'tarde'; S(this.chuva.v, clima === 'chuva' ? 0.075 : mar ? 0.012 + 0.014 * (1 + Math.sin(t * 0.7)) : 0.004, mar ? 0.3 : 0.06); // vento e onda vão e vêm
     S(this.chao.v, ativo ? Math.min(0.5, Math.abs(j.frente) * 0.045) : 0);
    S(this.gg.gain, ativo && j.guincho ? 0.09 : 0); if (j.guincho) S(this.og.frequency, 340 - Math.min(110, j.guincho.tensao * 0.008));
    if (ativo && j.batida > 1.2 && t - (this.ub || 0) > 0.18) { this.ub = t; this.pancada(Math.min(1, j.batida / 5)); }
    if (clima !== 'chuva' && !mar && t > (this.pio || 0)) { this.pio = t + 1.5 + Math.random() * 5; this.passaro(); }
  }
  env(v, d, para = this.sai) { const g = this.x.createGain(), t = this.x.currentTime; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); g.connect(para); return g; }
  pancada(f) { const x = this.x, o = x.createOscillator(); o.frequency.setValueAtTime(130, x.currentTime); o.frequency.exponentialRampToValueAtTime(38, x.currentTime + 0.14); o.connect(this.env(0.55 * f, 0.2)); o.start(); o.stop(x.currentTime + 0.25); const s = x.createBufferSource(); s.buffer = this.ruido; const k = x.createBiquadFilter(); k.type = 'lowpass'; k.frequency.value = 900; s.connect(k); k.connect(this.env(0.35 * f, 0.12)); s.start(0, Math.random()); s.stop(x.currentTime + 0.2); }
  espirra() { const x = this.x, s = x.createBufferSource(), k = x.createBiquadFilter(); s.buffer = this.ruido; k.type = 'bandpass'; k.frequency.setValueAtTime(3800, x.currentTime); k.frequency.exponentialRampToValueAtTime(900, x.currentTime + 0.35); s.connect(k); k.connect(this.env(0.22, 0.4)); s.start(0, Math.random()); s.stop(x.currentTime + 0.45); }
  passaro() { const x = this.x, t = x.currentTime, n = 2 + (Math.random() * 4 | 0), b = 2300 + Math.random() * 1800; for (let i = 0; i < n; i++) { const o = x.createOscillator(), g = x.createGain(), q = t + i * 0.13; o.frequency.setValueAtTime(b, q); o.frequency.exponentialRampToValueAtTime(b * (1.2 + Math.random() * 0.3), q + 0.07); g.gain.setValueAtTime(0, q); g.gain.linearRampToValueAtTime(0.018, q + 0.015); g.gain.linearRampToValueAtTime(0, q + 0.09); o.connect(g); g.connect(this.sai); o.start(q); o.stop(q + 0.1); } }
  buzina() { if (!this.x) return; for (const f of [311, 392]) { const o = this.x.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(this.env(0.09, 0.45)); o.start(); o.stop(this.x.currentTime + 0.5); } }
  nota(fs, passo = 0.12) { if (!this.x) return; fs.forEach((f, i) => setTimeout(() => { const o = this.x.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.connect(this.env(0.2, 0.35)); o.start(); o.stop(this.x.currentTime + 0.4); }, i * passo * 1000)); }
}
