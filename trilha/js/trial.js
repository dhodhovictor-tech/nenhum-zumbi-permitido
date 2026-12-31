// Trial de pedra: cinco zonas curtas entre estacas, sem relógio. Perde menos quem não encosta, não para e não dá ré. Sem tela: a pista, as portas e o juiz.
import { sorteio, passo } from './terreno.js';

export const VALE = { estaca: 5, re: 3, parou: 1, fora: 10, zona: 30 }, ZONAS = 5; // zona: o máximo que se perde em uma, e o que custa não terminar
// tamanho da pedra por categoria, e folga da porta além da largura do carro
export const PEDRA = {
  original: { laje: 0.2, pedras: 0.22, degraus: 0.24, matacoes: 0.36, lajedo: 1.6, folga: 1.25 },
  preparado: { laje: 0.32, pedras: 0.34, degraus: 0.42, matacoes: 0.52, lajedo: 2.6, folga: 1.15 },
  monstro: { laje: 0.46, pedras: 0.42, degraus: 0.58, matacoes: 0.72, lajedo: 3.4, folga: 1.2 },
  caminhao: { laje: 0.3, pedras: 0.34, degraus: 0.36, matacoes: 0.46, lajedo: 2.2, folga: 1.5 },
  classico: { laje: 0.26, pedras: 0.28, degraus: 0.34, matacoes: 0.46, lajedo: 2.2, folga: 1.2 },
};
export const NOMEZ = { laje: 'Laje', pedras: 'Pedreira', degraus: 'Escada', matacoes: 'Matacões', lajedo: 'Lombo' };
const TIPOS = ['laje', 'pedras', 'lajedo', 'degraus', 'matacoes'];
export const raioDe = e => e.entre / Math.tan(0.62 * (e.esterco || 1)) + 1.4; // quanto o carro precisa para virar, medido no chão firme

// as zonas da edição: a ordem muda, e cada uma cresce com o carro. A porta fica onde ele consegue virar sem ré, com pouca sobra
export function zonas(cat, ed, e) {
  const r = sorteio(ed * 41 + 9), P = PEDRA[cat], l = TIPOS.slice(); for (let i = l.length - 1; i > 0; i--) { const k = r() * (i + 1) | 0; [l[i], l[k]] = [l[k], l[i]]; }
  return l.map((t, i) => { const d = 2.2 + 0.25 * i + r() * 0.5, R = raioDe(e), n = i < 2 ? 2 : 3, vao = Math.max(6.5, Math.sqrt(Math.max(1, 4 * R * d - d * d)) * (1.42 - 0.05 * i)) + e.comp * 0.12; let l0 = r() < 0.5 ? -1 : 1; const us = Array.from({ length: n }, () => (l0 = -l0) * d / 2);
    const z0 = 3, zs = us.map((_, k) => z0 + vao * (k + 0.85)), len = zs.at(-1) + vao * 0.85 + 3; return { t, alt: P[t], len, us: [0, ...us, 0], zs: [z0, ...zs, len - 3], meia: (e.larg + P.folga) / 2 }; });
}
export function secoesDe(cat, ed, e) {
  const S = [{ t: 'livre', len: 30, sobe: 0, clareira: true }]; zonas(cat, ed, e).forEach((q, i) => S.push({ t: q.t, len: Math.round(q.len), sobe: 0, clareira: true, meia: 7.4, zona: i, portas: q.zs.map((z, k) => ({ z, u: q.us[k], m: q.meia })), ...(q.t === 'lajedo' ? { alt: q.alt, casca: 0.14, torta: 0.3 } : q.t === 'laje' ? { alt: q.alt, limo: 0.2, torta: 0.35 } : { alt: q.alt }) }, { t: 'livre', len: Math.round(e.comp + 12), sobe: 0, clareira: true })); return S;
}

// o juiz acompanha o carro e devolve o que aconteceu neste passo: [{ k, n, texto }]
export class Juiz {
  constructor(T, e) { this.T = T; this.e = e; this.z = T.trechos.filter(s => s.zona !== undefined).map(s => ({ s, nome: NOMEZ[s.t], pts: 0, fim: false, limpa: false, portas: s.portas.map(p => ({ ...p, z: s.z0 + p.z, x: T.centro(s.z0 + p.z) + p.u, foi: 0, caiu: [0, 0] })) })); this.i = 0; this.dentro = false; this.#zera(); }
  #zera() { this.parado = 0; this.jaParou = false; this.volta = 0; this.jaRe = false; this.anda = 0; }
  get zona() { return this.z[this.i]; } get acabou() { return this.i >= this.z.length; } get total() { return this.z.reduce((s, q) => s + q.pts, 0); } get porta() { return this.zona?.portas.find(p => !p.foi); }
  // onde recomeça a zona i, ou onde a prova acaba
  comeco(i) { return i < this.z.length ? this.z[i].portas[0].z - this.e.comp / 2 - 4 : this.z.at(-1).s.z1 + 4; }
  #perde(k, l, texto) { const q = this.zona, n = Math.min(VALE[k], VALE.zona - q.pts); q.pts += n; l.push({ k, n, texto }); }
  passo(dt, j) {
    const l = [], q = this.zona; if (!q) return l; const e = this.e, fr = j.p[2] + Math.abs(j.Z[2]) * e.comp / 2, tr = j.p[2] - Math.abs(j.Z[2]) * e.comp / 2, u1 = q.portas.at(-1);
    if (!this.dentro) { if (fr < q.portas[0].z) return l; this.dentro = true; this.#zera(); l.push({ k: 'entrou', n: 0 }); }
    // estaca dentro da lataria
    for (const p of q.portas) p.caiu.forEach((c, k) => { if (c) return; const dx = p.x + (k ? -1 : 1) * p.m - j.p[0], dz = p.z - j.p[2], u = dx * j.X[0] + dz * j.X[2], f = dx * j.Z[0] + dz * j.Z[2]; if (Math.abs(u) < e.larg / 2 && Math.abs(f) < e.comp / 2) { p.caiu[k] = 1; p.rumo = [j.Z[0] * Math.sign(j.frente || 1), j.Z[2] * Math.sign(j.frente || 1)]; this.#perde('estaca', l, 'Encostou na estaca'); } });
    // porta: vale por onde o meio do carro cruza
    for (const p of q.portas) if (!p.foi && j.p[2] > p.z) { p.foi = 1; if (Math.abs(j.p[0] - p.x) > p.m) { p.foi = 2; this.#perde('fora', l, 'Passou por fora da porta'); } }
    // ré e parada contam uma vez até o carro andar de novo
    const v = j.frente; if (v < -0.12) { this.volta -= v * dt; this.anda = 0; } else if (v > 0.12) { this.anda += v * dt; if (this.anda > 0.35) { this.volta = 0; this.jaRe = this.jaParou = false; } }
    if (this.volta > 0.3 && !this.jaRe) { this.jaRe = true; this.#perde('re', l, 'Deu ré'); }
    if (Math.abs(v) < 0.1) { this.parado += dt; if (this.parado > 1 && !this.jaParou && !this.jaRe) { this.jaParou = true; this.#perde('parou', l, 'Parou'); } } else if (Math.abs(v) > 0.2) this.parado = 0;
    if (tr > u1.z) { this.#fecha(l); }
    return l;
  }
  #fecha(l) { const q = this.zona; q.fim = true; q.limpa = !q.pts; l.push({ k: 'saiu', n: 0, zona: q }); this.i++; this.dentro = false; }
  larga() { const q = this.zona; if (!q) return 0; q.pts = VALE.zona; q.fim = true; q.largou = true; this.i++; this.dentro = false; return this.i; } // desistiu, capotou ou saiu da pista
}
// a linha que passa no meio das portas, para o piloto dos testes e para a fita no chão
export function linhaDe(J, z) { const P = J.z.flatMap(q => q.portas); if (z <= P[0].z) return P[0].x; for (let i = 1; i < P.length; i++) if (z < P[i].z) return P[i - 1].x + (P[i].x - P[i - 1].x) * passo(0, 1, (z - P[i - 1].z) / (P[i].z - P[i - 1].z)); return P.at(-1).x; }
