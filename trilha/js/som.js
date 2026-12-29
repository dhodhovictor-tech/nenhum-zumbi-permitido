// Som todo sintetizado: motor (calculado em js/motores.js), barro, água, chuva, guincho e bicharada.
import { giros, volta, ajusta } from './motores.js';
const TAXA = 32000, prontos = new Map(); // motores já calculados
export class Som {
  constructor() { this.mudo = false; try { this.mudo = localStorage.getItem('barro.mudo') === '1'; } catch {} }
  liga() { // só pode começar depois de um toque
    if (this.x) { this.x.resume?.(); return; }
    const X = window.AudioContext || window.webkitAudioContext; if (!X) return;
    const x = this.x = new X(), g = (v, para) => { const k = x.createGain(); k.gain.value = v; k.connect(para); return k; };
    this.geral = g(this.mudo ? 0 : 0.8, x.destination); const cp = x.createDynamicsCompressor(); cp.connect(this.geral); this.sai = cp;
    const n = x.sampleRate * 2, b = this.ruido = x.createBuffer(1, n, x.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.gm = g(0, cp);
    const chiado = (tipo, fr, q) => { const s = x.createBufferSource(); s.buffer = b; s.loop = true; const k = x.createBiquadFilter(); k.type = tipo; k.frequency.value = fr; k.Q.value = q; const v = g(0, cp); s.connect(k); k.connect(v); s.start(0, Math.random()); return { v: v.gain, f: k.frequency }; };
    this.barro = chiado('bandpass', 420, 1.1); this.agua = chiado('bandpass', 900, 0.6); this.chuva = chiado('highpass', 2600, 0.3); this.chao = chiado('lowpass', 190, 0.5);
    this.gt = g(0, cp); this.ot = x.createOscillator(); this.ot.type = 'sine'; this.ot.connect(this.gt); this.ot.start(); this.tAnt = 0; this.sopro = chiado('bandpass', 3000, 3);
    this.gg = g(0, cp); const w = this.og = x.createOscillator(); w.type = 'sawtooth'; w.frequency.value = 310; const wf = x.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 900; w.connect(wf); wf.connect(this.gg); w.start();
  }
  alterna() { this.mudo = !this.mudo; try { localStorage.setItem('barro.mudo', this.mudo ? '1' : '0'); } catch {} if (this.geral) this.geral.gain.value = this.mudo ? 0 : 0.8; return this.mudo; }
  tique(j, clima, ativo) {
    if (!this.x || this.demo) return; const t = this.x.currentTime, S = (p, v, k = 0.06) => p.setTargetAtTime(v, t, k);
    this.ronca(j.e, j.motor ? j.giro : Math.max(j.e.curva.lenta * 0.35, j.giro), j.acel, j.turbo, ativo && j.motor);
    let b = 0; for (const q of j.rodas) b += (q.barro > 0.05 || q.fundo > 0.08 ? 1 : 0.12) * Math.min(1, (Math.abs(q.desliza) * 0.25 + Math.abs(j.frente) * 0.05)) / 4;
    S(this.barro.v, ativo ? b * 0.9 : 0); S(this.barro.f, 300 + b * 500 + Math.random() * 160, 0.03);
    S(this.agua.v, ativo ? Math.min(1, j.agua * 3) * Math.min(0.5, 0.06 + Math.abs(j.frente) * 0.12) : 0); const mar = clima === 'praia' || clima === 'tarde'; S(this.chuva.v, clima === 'chuva' ? 0.075 : this.vento ? 0.01 + this.vento * 0.06 : mar ? 0.012 + 0.014 * (1 + Math.sin(t * 0.7)) : 0.004, mar ? 0.3 : 0.06); // vento e onda vão e vêm
     S(this.chao.v, ativo ? Math.min(0.5, Math.abs(j.frente) * 0.045) : 0);
    S(this.gg.gain, ativo && j.guincho ? 0.09 : 0); if (j.guincho) S(this.og.frequency, 340 - Math.min(110, j.guincho.tensao * 0.008));
    if (ativo && j.batida > 1.2 && t - (this.ub || 0) > 0.18) { this.ub = t; this.pancada(Math.min(1, j.batida / 5)); }
    if (clima !== 'chuva' && !mar && t > (this.pio || 0)) { this.pio = t + 1.5 + Math.random() * 5; this.passaro(); }
  }
  // Prepara as voltas do motor montado: um pedaço por vez, para não travar a tela
  carrega(e) {
    const m = e.m, tb = m.turbo, k = [e.id, m.motor, tb, m.escape, m.bomba, m.preparo].join(); if (k === this.chave) return; this.chave = k;
    const M = e.curva.M, corte = e.curva.corte, p = ajusta(m.motor, { carro: e.id, turbina: +tb.slice(2), solto: m.escape === 'es1' ? 1 : 0, bomba: { bo1: 1.3, bo2: 1.08, bo3: 1.2 }[m.bomba] || 1, brabo: { pr2: 2, pr3: 1.5 }[m.preparo] || 0 });
    const usa = L => { if (this.chave !== k) return; this.desmonta(); const x = this.x, t = x.currentTime + 0.03; this.ron = { p, L: L.map(q => { const s = x.createBufferSource(), g = x.createGain(); s.buffer = q.b; s.loop = true; s.playbackRate.value = M.lenta / q.giro; g.gain.value = 0; s.connect(g); g.connect(this.gm); s.start(t); return { ...q, s, g }; }) }; };
    if (prontos.has(k)) return usa(prontos.get(k)); this.desmonta();
    const G = giros(M, corte), L = [], faz = i => { if (this.chave !== k) return; const c = i % 2, q = volta(M, p, G[i >> 1], c, corte, TAXA), b = this.x.createBuffer(1, q.y.length, TAXA); b.copyToChannel(q.y, 0); L.push({ b, giro: q.giro, i: i >> 1, c }); if (i + 1 < G.length * 2) this.espera ? faz(i + 1) : setTimeout(faz, 4, i + 1); else { if (prontos.size > 7) prontos.delete(prontos.keys().next().value); prontos.set(k, L); usa(L); } }; faz(0);
  }
  desmonta() { const R = this.ron; this.ron = null; if (R) for (const q of R.L) { q.g.gain.setTargetAtTime(0, this.x.currentTime, 0.03); q.s.stop(this.x.currentTime + 0.25); } }
  ronca(e, giro, acel, turbo, vivo) {
    const x = this.x, t = x.currentTime, S = (p, v, k = 0.05) => p.setTargetAtTime(v, t, k), M = e.curva.M; this.carrega(e); const R = this.ron;
    const lenta = Math.max(0, 1 - (giro / M.lenta - 1) * 2); this.bamba = (this.bamba || 0) * 0.93 + (Math.random() - 0.5) * 0.012; giro *= 1 + this.bamba * lenta * (0.4 + (R ? R.p.manco : 0) * 4); // a lenta respira
    if (R) { // todas as voltas tocam juntas e no mesmo ângulo do virabrequim; só muda o volume de cada uma
      const n = R.L.length / 2, a = R.L[0].giro, z = Math.min(n - 1, Math.max(0, Math.log(giro / a) / Math.log(R.L.at(-1).giro / a) * (n - 1))), pe = Math.min(1, Math.max(0, acel * 1.15));
      for (const q of R.L) { const w = Math.max(0, 1 - Math.abs(z - q.i)); S(q.s.playbackRate, giro / q.giro, 0.04); S(q.g.gain, w * (q.c ? pe : 1 - pe), 0.05); }
      S(this.gm.gain, vivo ? R.p.vol * (0.42 + 0.34 * giro / e.curva.corte + 0.4 * acel) : 0, vivo ? 0.06 : 0.12);
    }
    // turbina: assobio que sobe com a pressão e o sopro do ar junto
    const [fT, vT] = R?.p.turbo || [2000, 0], pr = vivo ? Math.min(1.6, turbo) : 0; S(this.gt.gain, Math.min(0.022, pr * 0.013) * vT * (0.3 + 0.7 * acel)); S(this.ot.frequency, fT * (1 + pr * 1.7) + giro * 0.12, 0.09); S(this.sopro.v, Math.min(0.05, pr * 0.028) * vT * (0.35 + 0.65 * acel)); S(this.sopro.f, fT * (0.9 + pr * 0.9), 0.09);
    // gasolina turbinada espirra na válvula de alívio; diesel não tem borboleta, então só solta um sopro curto
    if (vivo && this.tAnt - turbo > 0.02 && turbo > 0.35 && acel < 0.35 && t - (this.ue || 0) > 1.2) { this.ue = t; M.comb === 'd' ? this.espirra(0.05, 1500, 0.22) : this.espirra(); } this.tAnt = turbo;
  }
  // Oficina: liga, deixa na lenta, dá duas aceleradas e desliga
  mostra(e) {
    this.liga(); if (!this.x) return; this.cala(); const cv = e.curva, t0 = performance.now(); let g = 0, a = 0, tb = 0, ant = t0, deu = 0; this.partida(cv.M);
    this.demo = setInterval(() => { const ag = performance.now(), dt = Math.min(0.1, (ag - ant) / 1000), t = (ag - t0) / 1000; ant = ag; if (!this.ron && !deu) return; deu = 1;
      const pe = t > 2.8 && t < 3.5 ? 0.6 : t > 5 && t < 7 ? 1 : 0, vivo = t > 0.75 && t < 9; a += Math.max(-6 * dt, Math.min(4 * dt, pe - a)); const alvo = vivo ? cv.lenta + (cv.corte * 0.93 - cv.lenta) * a : 0; g += (alvo - g) * Math.min(1, dt * (a > 0.05 ? 3.2 : vivo ? 2.2 : 5)); const q = cv.bar ? cv.pressao(g) * a : 0; tb += (q - tb) * Math.min(1, dt * 3);
      this.ronca(e, Math.max(g, cv.lenta * 0.3), a, tb, vivo); if (t > 9.6) this.cala(); }, 30);
    this.carrega(e);
  }
  cala() { if (!this.demo) return; clearInterval(this.demo); this.demo = 0; const t = this.x.currentTime; for (const p of [this.gm.gain, this.gt.gain, this.sopro.v]) { p.cancelScheduledValues(t); p.setTargetAtTime(0, t, 0.05); } }
  partida(M) { const x = this.x, d = M.comb === 'd', n = d ? 7 : 6, p = d ? 0.115 : 0.095; for (let i = 0; i < n; i++) { const t = x.currentTime + 0.05 + i * p, o = x.createOscillator(), g = x.createGain(), f = x.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(d ? 150 : 215, t); o.frequency.linearRampToValueAtTime(d ? 95 : 150, t + p * 0.8); f.type = 'bandpass'; f.frequency.value = d ? 620 : 900; f.Q.value = 1.4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.015); g.gain.linearRampToValueAtTime(0.03, t + p); o.connect(f); f.connect(g); g.connect(this.sai); o.start(t); o.stop(t + p); } } // motor de arranque
  env(v, d, para = this.sai) { const g = this.x.createGain(), t = this.x.currentTime; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); g.connect(para); return g; }
  pancada(f) { const x = this.x, o = x.createOscillator(); o.frequency.setValueAtTime(130, x.currentTime); o.frequency.exponentialRampToValueAtTime(38, x.currentTime + 0.14); o.connect(this.env(0.55 * f, 0.2)); o.start(); o.stop(x.currentTime + 0.25); const s = x.createBufferSource(); s.buffer = this.ruido; const k = x.createBiquadFilter(); k.type = 'lowpass'; k.frequency.value = 900; s.connect(k); k.connect(this.env(0.35 * f, 0.12)); s.start(0, Math.random()); s.stop(x.currentTime + 0.2); }
  espirra(vol = 0.22, topo = 3800, dura = 0.4) { const x = this.x, s = x.createBufferSource(), k = x.createBiquadFilter(); s.buffer = this.ruido; k.type = 'bandpass'; k.frequency.setValueAtTime(topo, x.currentTime); k.frequency.exponentialRampToValueAtTime(900, x.currentTime + 0.35); s.connect(k); k.connect(this.env(vol, dura)); s.start(0, Math.random()); s.stop(x.currentTime + 0.45); }
  passaro() { const x = this.x, t = x.currentTime, n = 2 + (Math.random() * 4 | 0), b = 2300 + Math.random() * 1800; for (let i = 0; i < n; i++) { const o = x.createOscillator(), g = x.createGain(), q = t + i * 0.13; o.frequency.setValueAtTime(b, q); o.frequency.exponentialRampToValueAtTime(b * (1.2 + Math.random() * 0.3), q + 0.07); g.gain.setValueAtTime(0, q); g.gain.linearRampToValueAtTime(0.018, q + 0.015); g.gain.linearRampToValueAtTime(0, q + 0.09); o.connect(g); g.connect(this.sai); o.start(q); o.stop(q + 0.1); } }
  // trovão: chiado bem grave que rola e some
  trovao(espera) { if (!this.x) return; const x = this.x, t = x.currentTime + espera, s = x.createBufferSource(), k = x.createBiquadFilter(), g = x.createGain(); s.buffer = this.ruido; s.loop = true; k.type = 'lowpass'; k.frequency.setValueAtTime(420, t); k.frequency.exponentialRampToValueAtTime(60, t + 2.8); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5, t + 0.06); g.gain.linearRampToValueAtTime(0.2, t + 0.5); g.gain.linearRampToValueAtTime(0.38, t + 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + 3); s.connect(k); k.connect(g); g.connect(this.sai); s.start(t); s.stop(t + 3.1); }
  buzina() { if (!this.x) return; for (const f of [311, 392]) { const o = this.x.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(this.env(0.09, 0.45)); o.start(); o.stop(this.x.currentTime + 0.5); } }
  nota(fs, passo = 0.12) { if (!this.x) return; fs.forEach((f, i) => setTimeout(() => { const o = this.x.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.connect(this.env(0.2, 0.35)); o.start(); o.stop(this.x.currentTime + 0.4); }, i * passo * 1000)); }
}
