// Som todo sintetizado: motor (calculado em js/motores.js), barro, água, chuva, guincho e bicharada.
import { giros, volta, ajusta } from './motores.js';
const TAXA = 32000, prontos = new Map(); // motores já calculados
// Um motor tocando: as voltas gravadas, o assobio da turbina e a válvula de alívio. O jogador tem um, e o rival do duelo tem outro
class Ronco {
  constructor(som, para) {
    const x = this.x = som.x, g = () => { const k = x.createGain(); k.gain.value = 0; k.connect(para); return k; }, canta = () => { const o = x.createOscillator(), k = g(); o.connect(k); o.start(); return [o, k]; }; this.som = som; this.para = para; this.gm = g(); [this.ot, this.gt] = canta(); [this.ot2, this.gt2] = canta(); this.tAnt = 0;
    const s = this.sp = x.createBufferSource(), f = x.createBiquadFilter(), v = g(); s.buffer = som.ruido; s.loop = true; f.type = 'bandpass'; f.frequency.value = 3000; f.Q.value = 3; s.connect(f); f.connect(v); s.start(0, Math.random()); this.sopro = { v: v.gain, f: f.frequency };
  }
  cala(t) { for (const p of [this.gm.gain, this.gt.gain, this.gt2.gain, this.sopro.v]) { p.cancelScheduledValues(t); p.setTargetAtTime(0, t, 0.05); } }
  fecha() { const t = this.x.currentTime; this.chave = ''; this.cala(t); this.desmonta(); for (const o of [this.ot, this.ot2, this.sp]) o.stop(t + 0.5); }
  // Prepara as voltas do motor montado: um pedaço por vez, para não travar a tela
  carrega(e) {
    const m = e.m, tb = m.turbo, k = [e.id, m.motor, tb, m.escape, m.bomba, m.preparo].join(); if (k === this.chave) return; this.chave = k;
    const M = e.curva.M, corte = e.curva.corte, p = ajusta(m.motor, { carro: e.id, turbina: +tb.slice(2), solto: m.escape === 'es1' ? 1 : 0, bomba: { bo1: 1.3, bo2: 1.08, bo3: 1.2 }[m.bomba] || 1, brabo: { pr2: 2, pr3: 1.5 }[m.preparo] || 0 });
    const usa = L => { if (this.chave !== k) return; this.desmonta(); const x = this.x, t = x.currentTime + 0.03; this.ron = { p, L: L.map(q => { const s = x.createBufferSource(), g = x.createGain(); s.buffer = q.b; s.loop = true; s.playbackRate.value = M.lenta / q.giro; g.gain.value = 0; s.connect(g); g.connect(this.gm); s.start(t); return { ...q, s, g }; }) }; };
    if (prontos.has(k)) return usa(prontos.get(k)); this.desmonta();
    const G = giros(M, corte), L = [], faz = i => { if (this.chave !== k) return; const c = i % 2, q = volta(M, p, G[i >> 1], c, corte, TAXA), b = this.x.createBuffer(1, q.y.length, TAXA); b.copyToChannel(q.y, 0); L.push({ b, giro: q.giro, i: i >> 1, c }); if (i + 1 < G.length * 2) this.espera ? faz(i + 1) : setTimeout(faz, 4, i + 1); else { if (prontos.size > 7) prontos.delete(prontos.keys().next().value); prontos.set(k, L); usa(L); } }; faz(0);
  }
  desmonta() { const R = this.ron; this.ron = null; if (R) for (const q of R.L) { q.g.gain.setTargetAtTime(0, this.x.currentTime, 0.03); q.s.stop(this.x.currentTime + 0.25); } }
  toca(e, giro, acel, turbo, vivo) {
    const x = this.x, t = x.currentTime, S = (p, v, k = 0.05) => p.setTargetAtTime(v, t, k), M = e.curva.M; this.carrega(e); const R = this.ron;
    const lenta = Math.max(0, 1 - (giro / M.lenta - 1) * 2); this.bamba = (this.bamba || 0) * 0.93 + (Math.random() - 0.5) * 0.012; giro *= 1 + this.bamba * lenta * (0.4 + (R ? R.p.manco : 0) * 4); // a lenta respira
    if (R) { // todas as voltas tocam juntas e no mesmo ângulo do virabrequim; só muda o volume de cada uma
      const n = R.L.length / 2, a = R.L[0].giro, z = Math.min(n - 1, Math.max(0, Math.log(giro / a) / Math.log(R.L.at(-1).giro / a) * (n - 1))), pe = Math.min(1, Math.max(0, acel * 1.15));
      for (const q of R.L) { const w = Math.max(0, 1 - Math.abs(z - q.i)) ** 0.7; S(q.s.playbackRate, giro / q.giro, 0.04); S(q.g.gain, w * (q.c ? pe : 1 - pe), 0.05); }
      S(this.gm.gain, vivo ? R.p.vol * (R.p.inj ? 0.3 + 0.32 * giro / e.curva.corte + 0.52 * acel : 0.42 + 0.34 * giro / e.curva.corte + 0.4 * acel) : 0, vivo ? 0.06 : 0.12);
    }
    // turbina: assobio que sobe com a pressão e o sopro do ar junto
    const [fT, vT] = R?.p.turbo || [2000, 0], pr = vivo ? Math.min(1.6, turbo) : 0; S(this.gt.gain, Math.min(0.011, pr * 0.007) * vT * (0.3 + 0.7 * acel)); S(this.ot.frequency, fT * (1 + pr * 1.7) + giro * 0.12, 0.09); S(this.sopro.v, Math.min(0.05, pr * 0.028) * vT * (0.35 + 0.65 * acel)); S(this.sopro.f, fT * (0.9 + pr * 0.9), 0.09);
    // biturbo: a segunda turbina só canta quando o motor passa do meio do giro
    { const meio = R?.p.bi && e.curva.bi ? Math.min(1, Math.max(0, (giro / e.curva.corte - 0.3) / 0.2)) : 0; S(this.gt2.gain, Math.min(0.01, pr * 0.0065) * vT * meio * (0.3 + 0.7 * acel)); S(this.ot2.frequency, fT * 0.56 * (1 + pr * 1.3 * meio) + giro * 0.1, 0.14); }
    // gasolina turbinada espirra na válvula de alívio; diesel não tem borboleta, então só solta um sopro curto
    if (vivo && this.tAnt - turbo > 0.02 && turbo > 0.35 && acel < 0.35 && t - (this.ue || 0) > 1.2) { this.ue = t; M.comb === 'd' ? this.som.espirra(0.05, 1500, 0.22, this.para) : this.som.espirra(0.22, 3800, 0.4, this.para); } this.tAnt = turbo;
  }
}
export class Som {
  constructor() { this.mudo = false; try { this.mudo = localStorage.getItem('barro.mudo') === '1'; } catch {} }
  liga() { // só pode começar depois de um toque
    if (this.x) { this.x.resume?.(); return; }
    const X = window.AudioContext || window.webkitAudioContext; if (!X) return;
    const x = this.x = new X(), g = (v, para) => { const k = x.createGain(); k.gain.value = v; k.connect(para); return k; };
    this.geral = g(this.mudo ? 0 : 0.8, x.destination); const cp = x.createDynamicsCompressor(); cp.connect(this.geral); this.sai = cp;
    this.lata = g(1.5, this.geral); // pancada não passa pelo compressor: ele achatava a batida debaixo do ronco
    const n = x.sampleRate * 2, b = this.ruido = x.createBuffer(1, n, x.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const chiado = (tipo, fr, q) => { const s = x.createBufferSource(); s.buffer = b; s.loop = true; const k = x.createBiquadFilter(); k.type = tipo; k.frequency.value = fr; k.Q.value = q; const v = g(0, cp); s.connect(k); k.connect(v); s.start(0, Math.random()); return { v: v.gain, f: k.frequency }; };
    this.barro = chiado('bandpass', 420, 1.1); this.agua = chiado('bandpass', 900, 0.6); this.chuva = chiado('highpass', 2600, 0.3); this.chao = chiado('lowpass', 190, 0.5);
    this.ralo = chiado('bandpass', 1150, 1.6); this.ralo2 = chiado('bandpass', 2700, 2.2);
    this.meu = new Ronco(this, cp);
    this.gg = g(0, cp); const w = this.og = x.createOscillator(); w.type = 'sawtooth'; w.frequency.value = 310; const wf = x.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 900; w.connect(wf); wf.connect(this.gg); w.start();
  }
  alterna() { this.mudo = !this.mudo; try { localStorage.setItem('barro.mudo', this.mudo ? '1' : '0'); } catch {} if (this.geral) this.geral.gain.value = this.mudo ? 0 : 0.8; return this.mudo; }
  tique(j, clima, ativo) {
    if (!this.x || this.demo) return; const t = this.x.currentTime, S = (p, v, k = 0.06) => p.setTargetAtTime(v, t, k);
    this.meu.toca(j.e, j.motor ? j.giro : Math.max(j.e.curva.lenta * 0.35, j.giro), j.acel, j.turbo, ativo && j.motor);
    let b = 0; for (const q of j.rodas) b += (q.barro > 0.05 || q.fundo > 0.08 ? 1 : 0.12) * Math.min(1, (Math.abs(q.desliza) * 0.25 + Math.abs(j.frente) * 0.05)) / j.rodas.length;
    S(this.barro.v, ativo ? b * 0.9 : 0); S(this.barro.f, 300 + b * 500 + Math.random() * 160, 0.03);
    S(this.agua.v, ativo ? Math.min(1, j.agua * 3) * Math.min(0.5, 0.06 + Math.abs(j.frente) * 0.12) : 0); const mar = clima === 'praia' || clima === 'tarde'; S(this.chuva.v, clima === 'chuva' ? 0.075 : this.vento ? 0.01 + this.vento * 0.06 : mar ? 0.012 + 0.014 * (1 + Math.sin(t * 0.7)) : 0.004, mar ? 0.3 : 0.06); // vento e onda vão e vêm
     S(this.chao.v, ativo ? Math.min(0.5, Math.abs(j.frente) * 0.045) : 0);
    const gu = j.guincho || j.puxaTras; S(this.gg.gain, ativo && gu ? 0.09 : 0); if (gu) S(this.og.frequency, 340 - Math.min(110, gu.tensao * 0.008));
    this.lataria(j, ativo, t, S);
    if (clima !== 'chuva' && !mar && t > (this.pio || 0)) { this.pio = t + 1.5 + Math.random() * 5; this.passaro(); }
  }
  // O carro de quem te desafiou: o mesmo ronco calculado, ouvido de onde está a câmera. Longe fica baixo e abafado pelo mato, e o tom muda quando ele passa
  vizinho(c, cam, dt, ativo) {
    if (!this.x || this.demo) return; const x = this.x, V = this.viz;
    const p = c?.j.p, dx = p ? p[0] - cam.position.x : 0, dy = p ? p[1] - cam.position.y : 0, dz = p ? p[2] - cam.position.z : 0, d = Math.hypot(dx, dy, dz);
    if (!c || V && V.c !== c) { if (V) { this.viz = null; V.r.fecha(); setTimeout(() => V.nos.forEach(n => n.disconnect()), 600); } return; }
    if (!V) { if (!this.meu.ron) return; const lp = x.createBiquadFilter(), g = x.createGain(), pan = x.createStereoPanner?.(); lp.type = 'lowpass'; lp.Q.value = 0.4; g.gain.value = 0; lp.connect(g); if (pan) { g.connect(pan); pan.connect(this.sai); } else g.connect(this.sai); this.viz = { c, lp, g, pan, r: new Ronco(this, lp), nos: [lp, g, ...(pan ? [pan] : [])], d, v: 0 }; return; }
    const t = x.currentTime, S = (q, v, k = 0.08) => q.setTargetAtTime(v, t, k), m = cam.matrixWorld.elements; if (dt > 0) V.v += (Math.max(-20, Math.min(20, (d - V.d) / dt)) - V.v) * Math.min(1, dt * 4); V.d = d;
    S(V.g.gain, ativo && d < 140 ? Math.min(1.1, 1.9 / (1 + (d / 9) ** 1.2)) : 0); S(V.lp.frequency, 500 + 9000 / (1 + (d / 14) ** 1.3)); if (V.pan) S(V.pan.pan, Math.max(-0.85, Math.min(0.85, (dx * m[0] + dy * m[1] + dz * m[2]) / Math.max(d, 4))));
    const e = c.pe; V.r.toca(c.j.e, e.giro * (1 - V.v / 340), e.acel, e.turbo, ativo);
  }
  // Oficina: liga, deixa na lenta, dá duas aceleradas e desliga
  mostra(e) {
    this.liga(); if (!this.x) return; this.cala(); const cv = e.curva, t0 = performance.now(); let g = 0, a = 0, tb = 0, ant = t0, deu = 0; this.partida(cv.M);
    this.demo = setInterval(() => { const ag = performance.now(), dt = Math.min(0.1, (ag - ant) / 1000), t = (ag - t0) / 1000; ant = ag; if (!this.meu.ron && !deu) return; deu = 1;
      const pe = t > 2.8 && t < 3.5 ? 0.6 : t > 5 && t < 7 ? 1 : 0, vivo = t > 0.75 && t < 9; a += Math.max(-6 * dt, Math.min(4 * dt, pe - a)); const alvo = vivo ? cv.lenta + (cv.corte * 0.93 - cv.lenta) * a : 0; g += (alvo - g) * Math.min(1, dt * (a > 0.05 ? 3.2 : vivo ? 2.2 : 5)); const q = cv.bar ? cv.pressao(g) * a : 0; tb += (q - tb) * Math.min(1, dt * 3);
      this.meu.toca(e, Math.max(g, cv.lenta * 0.3), a, tb, vivo); if (t > 9.6) this.cala(); }, 30);
    this.meu.carrega(e);
  }
  cala() { if (!this.demo) return; clearInterval(this.demo); this.demo = 0; const t = this.x.currentTime; this.meu.cala(t); }
  partida(M) { const x = this.x; if (M.id === 'la360') return this.partidaMopar(); const d = M.comb === 'd', n = d ? 7 : 6, p = d ? 0.115 : 0.095; for (let i = 0; i < n; i++) { const t = x.currentTime + 0.05 + i * p, o = x.createOscillator(), g = x.createGain(), f = x.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(d ? 150 : 215, t); o.frequency.linearRampToValueAtTime(d ? 95 : 150, t + p * 0.8); f.type = 'bandpass'; f.frequency.value = d ? 620 : 900; f.Q.value = 1.4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.015); g.gain.linearRampToValueAtTime(0.03, t + p); o.connect(f); f.connect(g); g.connect(this.sai); o.start(t); o.stop(t + p); } } // motor de arranque
  // arranque de redução dos Chrysler antigos: gira o motor devagar e canta agudo, num sobe e desce a cada compressão
  partidaMopar() {
    const x = this.x, t0 = x.currentTime + 0.05, n = 6, p = 0.125, fim = t0 + n * p + 0.12, g = x.createGain(), f = x.createBiquadFilter(), o = x.createOscillator(), h = x.createOscillator(), gh = x.createGain(); o.type = 'sawtooth'; h.type = 'square'; gh.gain.value = 0.22; f.type = 'bandpass'; f.frequency.value = 1250; f.Q.value = 1.1; g.gain.setValueAtTime(0, t0);
    for (let i = 0; i < n; i++) { const t = t0 + i * p; for (const [q, k] of [[o, 1], [h, 2.02]]) { q.frequency.setValueAtTime(330 * k, t); q.frequency.linearRampToValueAtTime(415 * k, t + p * 0.45); q.frequency.linearRampToValueAtTime(325 * k, t + p * 0.98); } g.gain.linearRampToValueAtTime(0.14, t + p * 0.4); g.gain.linearRampToValueAtTime(0.045, t + p * 0.98); }
    for (const [q, k] of [[o, 1], [h, 2.02]]) q.frequency.linearRampToValueAtTime(190 * k, fim); g.gain.linearRampToValueAtTime(0, fim); o.connect(f); h.connect(gh); gh.connect(f); f.connect(g); g.connect(this.sai); o.start(t0); h.start(t0); o.stop(fim); h.stop(fim);
  }
  env(v, d, para = this.sai) { const g = this.x.createGain(), t = this.x.currentTime; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); g.connect(para); return g; }
  pancada(f) { const x = this.x, o = x.createOscillator(); o.frequency.setValueAtTime(130, x.currentTime); o.frequency.exponentialRampToValueAtTime(38, x.currentTime + 0.14); o.connect(this.env(0.6 * f, 0.2, this.lata)); o.start(); o.stop(x.currentTime + 0.25); const s = x.createBufferSource(); s.buffer = this.ruido; const k = x.createBiquadFilter(); k.type = 'lowpass'; k.frequency.value = 900; s.connect(k); k.connect(this.env(0.4 * f, 0.12, this.lata)); s.start(0, Math.random()); s.stop(x.currentTime + 0.2); }
  // Pancada por baixo do jipe. corpo: [Hz do começo, Hz do fim, segundos, volume] do baque; faixas: [Hz, Q, volume, segundos] de cada peça que vibra junto.
  // As faixas são ruído filtrado: cada batida sai um pouco diferente da outra
  baque(f, corpo, faixas, atraso = 0) {
    const x = this.x, t = x.currentTime + atraso, v = (0.8 + Math.random() * 0.4), al = 0.94 + Math.random() * 0.12;
    const cai = (vol, d) => { const g = x.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(Math.max(0.0002, vol), t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + d); g.connect(this.lata); return g; };
    if (corpo) { const [a, b, d, vol] = corpo, o = x.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(a * al, t); o.frequency.exponentialRampToValueAtTime(b * al, t + d * 0.7); o.connect(cai(vol * f * v, d)); o.start(t); o.stop(t + d + 0.02); }
    for (const [hz, q, vol, d] of faixas) { const s = x.createBufferSource(), k = x.createBiquadFilter(); s.buffer = this.ruido; k.type = q ? 'bandpass' : 'lowpass'; k.frequency.value = hz * al; if (q) k.Q.value = q; s.connect(k); k.connect(cai(vol * f * v * (q > 3 ? 2 : 1), d)); s.start(t, Math.random() * 1.5); s.stop(t + d + 0.02); }
  }
  // Suspensão e assoalho: cada pancada que a física anotou tem a sua voz
  lataria(j, ativo, t, S) {
    const s = j.sons, u = this.uP || (this.uP = {}), e = j.e, dir = Math.min(1, 0.35 + 0.0002 * e.massa), pode = (k, min, pausa) => { const f = s[k]; s[k] = 0; if (!ativo || f < min || t - (u[k] || 0) < pausa) return 0; u[k] = t; return Math.sqrt(f) * dir; }; let f;
    if (f = pode('batente', 0.1, 0.13)) this.baque(f, [105, 46, 0.2, 0.62], [[320, 1.2, 0.5, 0.1], [780, 4, 0.22, 0.12], [1900, 5, 0.1, 0.07]]); // fim de curso: soco seco na borracha, a carroceria responde
    if (f = pode('estica', 0.15, 0.22)) this.baque(f, [165, 95, 0.09, 0.2], [[640, 5, 0.3, 0.09], [1480, 6, 0.2, 0.07], [2600, 5, 0.08, 0.05]]); // abriu até o fim: tranco metálico, mais fino
    if (f = pode('mola', 0.08, 0.16)) { this.baque(f, [88, 58, 0.13, 0.2], [[230, 0.9, 0.24, 0.09]]); if (!e.molas || e.molas === 'feixe') for (let i = 0; i < 3; i++) this.baque(f, null, [[1150 + 260 * i, 4, 0.1, 0.045]], 0.012 + i * 0.024 + Math.random() * 0.01); } // feixe de molas chacoalha as lâminas
    if (f = pode('chao', 0.1, 0.17)) this.baque(f, [82, 40, 0.24, 0.6], [[260, 1, 0.6, 0.13], [520, 5, 0.55, 0.2], [1120, 7, 0.24, 0.17], [2350, 6, 0.1, 0.09]]); // assoalho na pedra: bumbo de chapa
    if (f = pode('lama', 0.15, 0.25)) this.baque(f, [70, 38, 0.2, 0.42], [[420, 0.7, 0.55, 0.17], [1300, 0.8, 0.16, 0.24]]); // barriga no barro: ploft
    if (f = pode('diff', 0.12, 0.2)) this.baque(f, [190, 120, 0.08, 0.28], [[880, 9, 0.5, 0.16], [1730, 10, 0.24, 0.13], [3100, 9, 0.09, 0.08]]); // bola do diferencial: ferro maciço na pedra
    if (f = pode('casca', 0.12, 0.18)) this.pancada(f);
    const r = ativo ? s.raspa : 0; s.raspa = 0; S(this.ralo.v, r * 0.3, r ? 0.03 : 0.07); S(this.ralo2.v, r * r * 0.1, 0.04); if (r) S(this.ralo.f, 900 + Math.random() * 700, 0.05); // chapa arrastando
  }
  espirra(vol = 0.22, topo = 3800, dura = 0.4, para = this.sai) { const x = this.x, s = x.createBufferSource(), k = x.createBiquadFilter(); s.buffer = this.ruido; k.type = 'bandpass'; k.frequency.setValueAtTime(topo, x.currentTime); k.frequency.exponentialRampToValueAtTime(900, x.currentTime + 0.35); s.connect(k); k.connect(this.env(vol, dura, para)); s.start(0, Math.random()); s.stop(x.currentTime + 0.45); }
  passaro() { const x = this.x, t = x.currentTime, n = 2 + (Math.random() * 4 | 0), b = 2300 + Math.random() * 1800; for (let i = 0; i < n; i++) { const o = x.createOscillator(), g = x.createGain(), q = t + i * 0.13; o.frequency.setValueAtTime(b, q); o.frequency.exponentialRampToValueAtTime(b * (1.2 + Math.random() * 0.3), q + 0.07); g.gain.setValueAtTime(0, q); g.gain.linearRampToValueAtTime(0.018, q + 0.015); g.gain.linearRampToValueAtTime(0, q + 0.09); o.connect(g); g.connect(this.sai); o.start(q); o.stop(q + 0.1); } }
  // trovão: chiado bem grave que rola e some
  trovao(espera) { if (!this.x) return; const x = this.x, t = x.currentTime + espera, s = x.createBufferSource(), k = x.createBiquadFilter(), g = x.createGain(); s.buffer = this.ruido; s.loop = true; k.type = 'lowpass'; k.frequency.setValueAtTime(420, t); k.frequency.exponentialRampToValueAtTime(60, t + 2.8); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5, t + 0.06); g.gain.linearRampToValueAtTime(0.2, t + 0.5); g.gain.linearRampToValueAtTime(0.38, t + 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + 3); s.connect(k); k.connect(g); g.connect(this.sai); s.start(t); s.stop(t + 3.1); }
  buzina() { if (!this.x) return; for (const f of [311, 392]) { const o = this.x.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(this.env(0.09, 0.45)); o.start(); o.stop(this.x.currentTime + 0.5); } }
  nota(fs, passo = 0.12) { if (!this.x) return; fs.forEach((f, i) => setTimeout(() => { const o = this.x.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.connect(this.env(0.2, 0.35)); o.start(); o.stop(this.x.currentTime + 0.4); }, i * passo * 1000)); }
}
