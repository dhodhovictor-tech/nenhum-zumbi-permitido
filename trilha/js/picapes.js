// Lataria dos carros mais novos, de frente curva. Medidas em metros a partir do chão; +z é a frente, +x a esquerda.
// A frente e a traseira são desenhadas "abertas" numa folha: u = distância andada na pele a partir do meio do carro, y = altura.
// O casco dobra essa folha em volta da quina, então farol, grade e para-choque acompanham a curva.
import * as THREE from 'three';
import { toCreasedNormals } from '../lib/BufferGeometryUtils.js';
import { caminho, dupla, face, secao, hilux as hilux98, puxador } from './carrocerias.js';
import { campo, esculpe, FINO } from './escultura.js';

const lim = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
const interp = (L, x) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) { const t = (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0]), s = t * t * (3 - 2 * t); return mix(L[i - 1][1], L[i][1], s); } return L.at(-1)[1]; };
const reta = (L, x) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) return mix(L[i - 1][1], L[i][1], (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L.at(-1)[1]; };
const geo = (p, ang = 0.6) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return toCreasedNormals(g, ang); };
const corta = (P, e, v, s) => { const R = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], da = (a[e] - v) * s, db = (b[e] - v) * s; if (da >= 0) R.push(a); if (da * db < 0) { const t = da / (da - db); R.push([mix(a[0], b[0], t), mix(a[1], b[1], t)]); } } return R; };
// contorno inteiro a partir da metade esquerda, de cima para baixo
export const meio = L => [...L, ...L.slice().reverse().map(([u, y]) => [-u, y])];
// contorno de cantos arredondados; r pode ser um número ou um por canto
export const mole = (L, r = 0.02, n = FINO ? 6 : 4) => L.flatMap((p, i) => { const a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length], q = Array.isArray(r) ? r[i % r.length] : r, la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), d = Math.min(q, la * 0.48, lb * 0.48); if (d < 0.002) return [p]; const A = [mix(p[0], a[0], d / la), mix(p[1], a[1], d / la)], B = [mix(p[0], b[0], d / lb), mix(p[1], b[1], d / lb)]; return [...Array(n + 1)].map((_, k) => { const t = k / n; return [0, 1].map(e => (1 - t) ** 2 * A[e] + 2 * t * (1 - t) * p[e] + t * t * B[e]); }); });

// hx meia largura, z ponta do nariz, bow quanto o meio avança, R e Rz tamanho da quina, perfil [[altura, quanto sai]], dir 1 = frente, -1 = traseira
// corta a chapa em triângulos; contorno espelhado às vezes engana o cortador, então confere a área e tenta com a peça girada
const recorta = (B, area) => {
  const quer = B.reduce((s, P) => s + area(P), 0), todos = B.flat(); let bom = [], erro = 1e9;
  for (const a of [0, 0.13, -0.21, 0.7, 1.1, -0.9, 1.9, 2.6, 0.31, -0.47, 1.43, -1.27, 2.2, -2.05, 0.93, -0.05, 2.9, -2.77, 0.05, 1.62]) { const c = Math.cos(a), n = Math.sin(a), V = q => new THREE.Vector2(q[0] * c - q[1] * n, q[0] * n + q[1] * c), F = THREE.ShapeUtils.triangulateShape(B[0].map(V), B.slice(1).map(h => h.map(V))), e = Math.abs(F.reduce((s, f) => s + Math.abs(area(f.map(i => todos[i]))), 0) - quer); if (e < erro) { erro = e; bom = F; } if (e < 1e-4 * Math.abs(quer) + 1e-7) break; }
  recorta.erro = Math.max(recorta.erro || 0, erro / (Math.abs(quer) + 1e-6)); return bom;
};
export class Casco {
  constructor(k, { hx, z, bow = 0.08, R = 0.2, Rz = 0.26, perfil = [[0, 0]], dir = 1, pot = 2.2 }) {
    Object.assign(this, { k, hx, dir, perfil, zq: z - bow - Rz }); const P = [], xk = hx - R;
    for (let i = 0; i <= 20; i++) { const x = xk * i / 20; P.push([x, z - bow * (x / xk) ** pot]); }
    for (let i = 1; i <= 28; i++) { const t = i / 28 * Math.PI / 2; P.push([xk + R * Math.sin(t) ** 0.92, z - bow - Rz * (1 - Math.cos(t) ** 0.92)]); } P.push([hx, z - bow - Rz - 3]);
    const N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return i === 0 ? [0, 1] : i >= P.length - 2 ? [1, 0] : [-dz / l, dx / l]; });
    let u = 0; this.T = P.map((p, i) => { if (i) u += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); return [u, ...p, ...N[i]]; }); this.uq = this.T.at(-2)[0]; // fim da quina
  }
  em(u) { const T = this.T; let i = 1; while (i < T.length - 1 && T[i][0] < u) i++; const a = T[i - 1], b = T[i], t = lim((u - a[0]) / (b[0] - a[0]), 0, 1), q = [1, 2, 3, 4].map(k => mix(a[k], b[k], t)), l = Math.hypot(q[2], q[3]); return [q[0], q[1], q[2] / l, q[3] / l]; }
  uz(z) { return this.uq + this.zq - z * this.dir; } // u de um ponto da lateral reta
  ux(x) { for (let i = 1; i < this.T.length - 1; i++) if (this.T[i][1] >= x) return mix(this.T[i - 1][0], this.T[i][0], (x - this.T[i - 1][1]) / (this.T[i][1] - this.T[i - 1][1])); return this.uq; }
  sai(y, nz) { return interp(this.perfil, y) * Math.max(0, nz) ** 0.8; }
  pt(u, y, d = 0) { const s = u < 0 ? -1 : 1, [x, z, nx, nz] = this.em(Math.abs(u)), o = this.sai(y, nz) + d; return [s * (x + nx * o), y, this.dir * (z + nz * o)]; }
  // chapa de contorno livre dobrada na pele, de d0 (fundo) a d1 (face)
  pel(m, L, d0, d1, { furos = [], ch = 0.005, ang = 0.5 } = {}) {
    const p = [], area = P => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), C = area(L) < 0 ? L.slice().reverse() : L.slice(), H = furos.map(f => area(f) > 0 ? f.slice().reverse() : f.slice());
    const vira = (P, Q) => P.some((a, i) => { const j = (i + 1) % P.length, b = P[j]; return Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-6 && (b[0] - a[0]) * (Q[j][0] - Q[i][0]) + (b[1] - a[1]) * (Q[j][1] - Q[i][1]) <= 0; });
    // o chanfro encolhe quando não cabe na curva
    const enc = P0 => { const P = P0.filter((a, i) => { const b = P0[(i + 1) % P0.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-5; }); P0.length = 0; P0.push(...P); for (const f of [1, 0.7, 0.45, 0.25, 0.1]) { const Q = enc1(P, ch * f); if (!vira(P, Q)) return Q; } return P; };
    const enc1 = (P, ch) => P.map((q, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], n = (s, e) => { const l = Math.hypot(e[0] - s[0], e[1] - s[1]) || 1; return [-(e[1] - s[1]) / l, (e[0] - s[0]) / l]; }, u = n(a, q), w = n(q, b), k = Math.max(0.45, (1 + u[0] * w[0] + u[1] * w[1]) / 2); return [q[0] + (u[0] + w[0]) / 2 / k * ch, q[1] + (u[1] + w[1]) / 2 / k * ch]; });
    const A = [C, ...H], B = A.map(enc), F = recorta(B, area), todos = B.flat(), liso = FINO && /lata|cromo|vidro|refletor|grafite/.test(m), g = liso ? 0.03 : 0.045, h = liso ? 0.05 : 0.07;
    for (const f of F) { const t = f.map(i => todos[i]), us = t.map(q => q[0]), ys = t.map(q => q[1]), reto = Math.min(...us.map(Math.abs)) > this.uq && Math.min(...us) * Math.max(...us) > 0; const u0 = Math.min(...us), u1 = Math.max(...us), y0 = Math.min(...ys), y1 = Math.max(...ys);
      for (let a = reto ? u0 : Math.floor(u0 / g) * g; a < u1 - 1e-6; a += reto ? u1 - u0 + 1 : g) { const S = corta(corta(t, 0, a, 1), 0, reto ? u1 : a + g, -1); if (S.length < 3) continue; for (let b = Math.floor(y0 / h) * h; b < y1; b += h) { const Q = corta(corta(S, 1, b, 1), 1, b + h, -1); for (let i = 1; i < Q.length - 1; i++) p.push(...this.pt(...Q[0], d1), ...this.pt(...Q[i], d1), ...this.pt(...Q[i + 1], d1)); } } }
    A.forEach((P, q) => P.forEach((a, i) => { const j = (i + 1) % P.length, b = P[j], c = B[q][i], d = B[q][j], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.06)); for (let s = 0; s < n; s++) { const I = (A, B, t) => [mix(A[0], B[0], t), mix(A[1], B[1], t)], a0 = I(a, b, s / n), a1 = I(a, b, (s + 1) / n), c0 = I(c, d, s / n), c1 = I(c, d, (s + 1) / n); for (const [X, x, Y, y] of [[c0, d1, a0, d1 - ch], [a0, d1 - ch, a0, d0]]) { const [X2, Y2] = X === c0 ? [c1, a1] : [a1, a1], P0 = this.pt(...X, x), P1 = this.pt(...X2, x), P2 = this.pt(...Y, y), P3 = this.pt(...Y2, y); p.push(...P0, ...P2, ...P1, ...P1, ...P2, ...P3); } } }));
    this.k.bota(m, geo(p, ang));
  }
  fio(m, L, r, d = 0, N = 6) { const P = []; L.forEach((a, i) => { if (!i) return P.push(a); const b = L[i - 1], n = Math.max(1, Math.ceil(Math.abs(a[0] - b[0]) / 0.06)); for (let s = 1; s <= n; s++) P.push([mix(b[0], a[0], s / n), mix(b[1], a[1], s / n)]); }); this.k.fio(m, P.map(q => this.pt(...q, d)), r, N); }
  // peça feita de frente (x, y a partir de 0) assentada na pele no ponto (u, y)
  em3(u, y, d, f) { const k = this.k, n = {}; for (const m in k.P) n[m] = k.P[m].length; f(); const a = this.em(Math.abs(u)), s = u < 0 ? -1 : 1, q = this.pt(u, y, d), ang = Math.atan2(s * a[2], a[3] * this.dir); for (const m in n) for (const g of k.P[m].slice(n[m])) { g.rotateY(ang); g.translate(...q); } }
  adesivo(nome, u, y, w, h, d = 0.004) { this.em3(u, y, d, () => this.k.decal(nome, w, h, 0, 0, 0)); }
  // folha com um desenho do atlas acompanhando a curva
  folha(nome, u0, u1, y0, y1, d) { const g = new THREE.PlaneGeometry(1, 1, 14, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...this.pt(mix(u0, u1, p.getX(i) + 0.5), mix(y0, y1, p.getY(i) + 0.5), d)); g.computeVertexNormals(); this.k.noAtlas(g, nome); this.k.bota('decal', g); }
  // farol de verdade: caixa funda, refletores e projetores encaixados nela e uma lente lisa abaulada por cima.
  // olhos = [u, y, raio, tipo, aro]: 'parab' refletor liso, 'proj' projetor de lente de vidro, 'gomo' refletor facetado
  farol(L, { olhos = [], fundo = 'preto', borda = 'grafite', pisca, filete, peças, fd = -0.045 } = {}) {
    // o refletor encolhe ou anda um pouco para caber inteiro dentro da caixa
    const vao = (u, y) => L.reduce((m, a, i) => { const b = L[(i + 1) % L.length], X = b[0] - a[0], Y = b[1] - a[1], t = lim(((u - a[0]) * X + (y - a[1]) * Y) / (X * X + Y * Y || 1), 0, 1); return Math.min(m, Math.hypot(u - a[0] - t * X, y - a[1] - t * Y)); }, 9); olhos = olhos.map(([u, y, r, ...q]) => { let m = y; for (let d = -0.04; d <= 0.04; d += 0.004) if (vao(u, m) < r + 0.007 && vao(u, y + d) > vao(u, m)) m = y + d; return [u, m, Math.min(r, vao(u, m) - 0.007), ...q]; });
    const alt = Math.max(...L.map(q => q[1])) - Math.min(...L.map(q => q[1]));
    const circ = (u, y, r) => [...Array(28)].map((_, i) => [u + Math.cos(i / 28 * 2 * Math.PI) * r, y + Math.sin(i / 28 * 2 * Math.PI) * r]);
    this.pel(fundo, L, fd - 0.012, fd, { ch: 0.002, furos: olhos.map(([u, y, r]) => circ(u, y, r * 0.97)) }); this.forro(borda, L, 0.007, fd, -0.004);
    if (pisca) this.pel('ambar', pisca, fd, fd + 0.013, { ch: 0.005 }); if (peças) peças();
    for (const [u, y, r, tipo = 'parab', aro] of olhos) this.em3(u, y, fd, () => this.k.olho(r, tipo, aro));
    if (filete) this.pel('led', filete, fd, fd + 0.022, { ch: 0.003 });
    this.pel('vidro', L, -0.004, 0.006, { ch: Math.min(0.012, alt * 0.05), ang: 1.2 }); this.moldura(L, 'radiador', 0.0028);
  }
  // forro inclinado por dentro da caixa do farol
  forro(m, L, e, d0, d1) { const c = [0, 1].map(k => L.reduce((s, q) => s + q[k], 0) / L.length), D = L.map(q => { const l = Math.hypot(q[0] - c[0], q[1] - c[1]) || 1; return [q[0] + (c[0] - q[0]) / l * e, q[1] + (c[1] - q[1]) / l * e]; }), p = []; L.forEach((a, i) => { const j = (i + 1) % L.length, A = this.pt(...a, d1), B = this.pt(...L[j], d1), C = this.pt(...D[i], d0), E = this.pt(...D[j], d0); p.push(...A, ...B, ...C, ...B, ...E, ...C); }); this.k.bota(m, geo(p, 0.6)); }
  moldura(L, m = 'preto', r = 0.005) { this.fio(m, [...L, L[0]], r, 0.001, 5); }
}

// Capô que vai da base do para-brisa até a linha de cima da frente. alt(x) = altura na base, topo = [[x, y]] na frente, ressalto(t, v) = quanto levanta
const capo = (k, C, { z0, base, topo, cai = 2.1, lado = 0.012, res = () => 0, d = 0, m = 'lata' }) => {
  const U = FINO ? 44 : 30, W = FINO ? 24 : 16, G = [], zf = t => { const x = Math.abs(t) * C.hx, y = reta(topo, x), [, z, , nz] = C.em(Math.abs(t) >= 0.999 ? C.uq : C.ux(Math.min(x, C.hx - 0.0005))); return z + C.sai(y, nz) + d; };
  const P = (t, v) => { const a = Math.abs(t), x = t * (C.hx - 0.004), yb = reta(base, a * C.hx), yf = reta(topo, a * C.hx), q = Math.max(0, (v - 0.94) / 0.06), l = Math.max(0, (a - 0.955) / 0.045), y = yf + (yb - yf) * (1 - v ** cai) + res(a, v) - 0.026 * (1 - Math.sqrt(Math.max(0, 1 - q * q))) - lado * (1 - Math.sqrt(Math.max(0, 1 - l * l))); return [x, y, mix(z0, zf(t), v)]; };
  const T = [...Array(U + 1)].map((_, i) => { const s = i / U * 2 - 1; return Math.sign(s) * (1 - (1 - Math.abs(s)) ** 1.25); }), L = [...Array(W + 1)].map((_, i) => 1 - (1 - i / W) ** 1.45);
  for (const v of L) G.push(T.map(t => P(t, v))); const p = []; for (let i = 0; i < W; i++) for (let j = 0; j < U; j++) { const a = G[i][j], b = G[i][j + 1], c = G[i + 1][j], e = G[i + 1][j + 1]; p.push(...a, ...c, ...b, ...b, ...c, ...e); } k.bota(m, geo(p, 0.42));
  const z1 = zf(1); return { P, lado: z => P(1, lim((z - z0) / (z1 - z0), 0, 1))[1], linha: [0.92, 0.8, 0.6, 0.35, 0.12].map(v => { const q = P(1, v); return [q[2], q[1]]; }) };
};

// abas, estribo e retrovisor que todos usam
const abas = (k, D, { ez, yR, rx, ry, a0 }) => { const { hx, xo } = D; if (D.aba === 0) return;
    for (const z of D.semCama ? [ez] : [ez, -ez]) { const g = D.aba || 0.06, m = D.matAba || 'lata', f = z > 0, w = xo - hx; k.aba(m, z, yR, D.abaChata ? [[hx - 0.01, rx + g + 0.004, ry + g + 0.004], [hx + w * 0.55, rx + g, ry + g], [xo - 0.012, rx + g * 0.9, ry + g * 0.9], [xo - 0.002, rx + g * 0.76, ry + g * 0.76], [xo, rx + g * 0.12, ry + g * 0.12], [xo - 0.012, rx - 0.004, ry - 0.004], [hx - 0.03, rx - 0.012, ry - 0.012]] : D.matAba ? [[hx - 0.003, rx + g, ry + g], [hx + w * 0.7, rx + g * 0.93, ry + g * 0.93], [xo - 0.006, rx + g * 0.75, ry + g * 0.75], [xo, rx + g * 0.3, ry + g * 0.3], [xo - 0.006, rx - 0.004, ry - 0.004], [hx - 0.03, rx - 0.012, ry - 0.012]] : [[hx + 0.001, rx + 0.012, ry + 0.012], [hx + 0.005, rx + 0.006, ry + 0.006], [hx + 0.005, rx - 0.002, ry - 0.002], [hx, rx - 0.009, ry - 0.009], [hx - 0.05, rx - 0.013, ry - 0.013]], f ? a0 + 0.02 : D.abaT ?? a0 + 0.02, f ? D.abaF ?? 0.42 : a0 + 0.02); }
};
// retrovisor: concha arredondada na frente, espelho fundo atrás e o pé saindo da ponta da janela. esp = [meia largura, meia altura, fundura]
const retro = (k, D) => { const { hx, cint } = D; if (D.espelho === 0) return; if (k.e.m.retro === 're1') return k.espelhoR([hx, cint - 0.03, D.porta - 0.1], [hx + 0.15, cint + 0.12, D.porta - 0.08]);
  const [w, h, p] = D.esp || [0.122, 0.084, 0.098], x = hx + 0.05 + w, y = cint + 0.045 + h, z = D.porta - 0.1, m = D.espelho || 'lata', U = FINO ? 18 : 12, W = FINO ? 16 : 10;
  const P = (a, b, d = 0, f = 1) => { const s = (1 - Math.abs(b) ** 3.2) ** (1 / 3.2), r = Math.min(1, (Math.abs(a * s) ** 3.2 + Math.abs(b) ** 3.2) ** (1 / 3.2)), t = (a + 1) / 2; return [x + a * s * w * f, y + b * h * f * (1 - 0.12 * t) + 0.012 * t, z - 0.03 * t * t + (d === null ? 0 : p * Math.sqrt(Math.max(0, 1 - r ** 2.6)) + d)]; };
  const S = [...Array(U + 1)].map((_, i) => { const q = i / U * 2 - 1; return Math.sign(q) * (1 - (1 - Math.abs(q)) ** 1.6); }), R = [...Array(W + 1)].map((_, i) => { const q = i / W * 2 - 1; return Math.sign(q) * (1 - (1 - Math.abs(q)) ** 1.6); }); R.push(-0.42); R.sort((a, b) => a - b);
  const casca = (mt, A, B, f, ang = 0.9) => { const q = []; for (let i = 0; i < B.length - 1; i++) for (let j = 0; j < A.length - 1; j++) { const a = f(A[j], B[i]), b = f(A[j + 1], B[i]), c = f(A[j], B[i + 1]), e = f(A[j + 1], B[i + 1]); q.push(...a, ...b, ...c, ...b, ...e, ...c); } k.bota(mt, geo(q, ang)); };
  casca(m, S, R.filter(b => b >= -0.42), (a, b) => P(a, b)); casca('plastico', S, R.filter(b => b <= -0.42), (a, b) => P(a, b));
  if (D.piscaR !== 0) casca('branco', [0.05, 0.3, 0.55, 0.78, 0.93], [-0.3, -0.2, -0.12], (a, b) => P(a, b, 0.003));
  { const n = 40, q = [], c = i => { const t = i / n * Math.PI * 2, a = Math.cos(t), b = Math.sin(t), l = (Math.abs(a) ** 3.2 + Math.abs(b) ** 3.2) ** (1 / 3.2), Y = b / l, s = (1 - Math.abs(Y) ** 3.2) ** (1 / 3.2) || 1e-6; return [lim(a / l / s, -1, 1), Y]; }, O = (i, f, dz) => { const v = P(...c(i), null, f); v[2] += dz; return v; }, e = [], g = []; for (let i = 0; i < n; i++) { for (const [f0, d0, f1, d1] of [[1, 0, 0.965, -0.008], [0.965, -0.008, 0.9, 0.012]]) { const a = O(i, f0, d0), b = O(i + 1, f0, d0), u = O(i, f1, d1), v = O(i + 1, f1, d1); q.push(...a, ...u, ...b, ...b, ...u, ...v); } e.push(...O(i, 0.9, 0.011), ...[x, y + 0.006, z - 0.0075 + 0.011], ...O(i + 1, 0.9, 0.011)); } k.bota('plastico', geo(q, 0.5)); k.bota('cromo', geo(e, 0.5)); }
  k.loft('plastico', [[z - 0.012, 0.8], [z + 0.03, 1], [z + 0.06, 0.75]].map(([zz, f]) => ({ z: zz, p: [[hx - 0.035, cint + 0.012], [hx + 0.03, cint + 0.03], [x - w * 0.45, y - h * 0.78], [x - w * 0.6, y - h * 0.78 + 0.03 * f], [hx + 0.02, cint + 0.03 + 0.04 * f], [hx - 0.035, cint + 0.02 + 0.05 * f], [hx - 0.035, cint + 0.012]] })), 0.7);
};
// esculpe a lateral inteira de uma vez: vincos = [[altura, quanto sai, inclinação]]
const molde = (k, D, { ez, yR, rx, ry }) => {
  const { hx, piso, cint } = D, bojo = D.bojo ?? 0.036, V = (D.vincos || [[D.maca + 0.075, 0.01]]).map(([y, a, t = 0, l]) => [y, a, t, l ?? 0.05]), d = campo({ cint, piso, ez, yR, rx, ry, bojo: D.matAba ? bojo * 0.55 : bojo, vincos: V, ...D.escultura });
  const anel = c => [v => Math.hypot((v[2] - c) / rx, (v[1] - yR) / ry), FINO ? D.escultura?.aro2 ? [1.04, 1.1, ...[0, 0.2, 0.4, 0.6, 0.8, 1].map(t => mix(D.escultura.aro1, D.escultura.aro2, t)), D.escultura.aro2 + 0.06, D.escultura.aro2 + 0.15, D.escultura.aro2 + 0.28] : [1.04, 1.1, 1.12, 1.145, 1.17, 1.19, 1.23, 1.3, 1.4] : [1.1, 1.13, 1.16, 1.19, 1.3], 4e-3], linha = ([y, , t]) => [v => v[1] - t * v[2], [y - 0.045, y - 0.02, y - 0.007, y, y + 0.007, y + 0.02, y + 0.045], 1e-3];
  esculpe(k.P, d, { hx, y0: piso - 0.12, y1: Math.max(cint, D.borda || 0) + 0.02, z0: -3, z1: 3, aneis: [...V.map(linha), anel(ez), anel(-ez)] });
};
const estribo = (k, D, ez, c) => { const { hx, piso } = D;
    if (D.estribo !== 0) { const m = D.estribo || 'preto', y = piso - 0.075, zz = ez - c; k.caixa(m, 0.13, 0.05, 2 * zz - 0.16, hx - 0.0, y, 0, 0.02); k.caixa('plastico', 0.1, 0.008, 2 * zz - 0.3, hx + 0.005, y + 0.028, 0, 0.003); for (let i = 0; i < 7; i++) k.caixa('radiador', 0.085, 0.005, 0.012, hx + 0.005, y + 0.034, (i - 3) * 0.2, 0.002); for (const z of [0.7, 0, -0.7]) k.tubo('preto', [hx - 0.32, y + 0.06, z], [hx - 0.03, y, z], 0.016, 6); }
};

// Cabine fechada: laterais inclinadas com as janelas recortadas, teto em arco e vidros curvos na frente e atrás, tudo emendando.
// zA/zs = pé e topo do para-brisa, pk = ponto mais alto do teto, zR/zT = pé e topo da traseira, jan = [[z de trás, z da frente, inclinação atrás, inclinação na frente]]
export const cabine = (k, D) => () => {
  const { cint, teto } = D, X0 = D.hx - (D.ombro ?? 0.05), tomba = D.tomba ?? 0.2, zA = D.zA ?? D.zp0 - 0.06, zs = D.zs, zR = D.zR, zT = D.zT ?? zR + 0.05, rr = D.rr ?? 0.09, pk = D.pk ?? mix(zs, zT, 0.45), dh = D.dh ?? 0.085, dr = D.dr ?? 0.02, drop = D.drop ?? 0.075, pot = D.potT ?? 4, bA = D.bA ?? 0.14, bT = D.bT ?? 0.07, mT = D.corTeto || 'lata', mL = D.corLado || 'lata';
  const top = z => z > pk ? teto - dh * ((z - pk) / (zs - pk)) ** 2 : teto - dr * ((pk - z) / (pk - zT)) ** 2, yE = z => D.beiral ?? top(z) - drop, X = y => X0 - tomba * (y - cint);
  const pilar = y => mix(zA, zs, (y - cint) / (yE(zs) - cint)), tras = y => mix(zR, zT, (y - cint) / (yE(zT + rr) - cint)) + rr;
  const seca = (a, z) => { const y = yE(z), q = Math.min(1, Math.abs(a)); return [a * X(y), y + (D.beiral ? top(z) - y : drop) * Math.sqrt(Math.max(0, 1 - q ** pot)), z]; };
  const T = [...Array(37)].map((_, i) => { const s = i / 18 - 1; return Math.sign(s) * (1 - (1 - Math.abs(s)) ** 1.9); }), V = n => [...Array(n + 1)].map((_, i) => i / n);
  const malha = (m, f, U, W) => { const p = []; for (let i = 0; i < W.length - 1; i++) for (let j = 0; j < U.length - 1; j++) { const a = f(U[j], W[i]), b = f(U[j + 1], W[i]), c = f(U[j], W[i + 1]), d = f(U[j + 1], W[i + 1]); p.push(...a, ...b, ...c, ...b, ...d, ...c); } k.bota(m, geo(p, 0.5)); };
  const zF = a => zs + bT * (1 - Math.abs(a) ** 2.2), arr = a => rr * (1 - Math.sqrt(Math.max(0, 1 - Math.abs(a) ** 7)));
  malha(mT, (a, v) => seca(a, mix(zF(a), zT + arr(a), v)), T, V(22));
  // para-brisa e vidro de trás: a = lado (-1 a 1), v = de baixo para cima
  const frente = d => (a, v) => { const t = seca(a, zF(a)), b = [a * X0, cint + 0.012 * (1 - a * a), zA + bA * (1 - Math.abs(a) ** 2.2)], g = 0.018 * Math.sin(Math.PI * v); return [mix(b[0], t[0], v), mix(b[1], t[1], v) + g * 0.6 + d * 0.6, mix(b[2], t[2], v) + g * 0.8 + d * 0.8]; };
  const fundo2 = d => (a, v) => { const t = seca(a, zT + arr(a)), b = [a * X0, cint, zR + arr(a)]; return [mix(b[0], t[0], v), mix(b[1], t[1], v), mix(b[2], t[2], v) - d]; };
  const corte = (U, a, b) => [a, ...U.filter(u => u > a + 0.004 && u < b - 0.004), b];
  const quadro = (f, mat, aG, v0, v1, fr, vid, inv, bm = mat) => { const S = (m, a, b, c, d, e) => malha(m, (x, y) => f(e)(inv ? -x : x, y), corte(T, a, b), V(8).map(t => mix(c, d, t))); const p = fr / X0, q = fr / (yE(zs) - cint);
    S(mat, -1, -aG, 0, 1, 0); S(mat, aG, 1, 0, 1, 0); S(mat, -aG, aG, v1, 1, 0); S(bm, -aG, aG, 0, v0, 0); S('radiador', -aG, -aG + p, v0, v1, 0.002); S('radiador', aG - p, aG, v0, v1, 0.002); S('radiador', -aG + p, aG - p, v1 - q, v1, 0.002); S('radiador', -aG + p, aG - p, v0, v0 + q, 0.002); S(vid, -aG + p, aG - p, v0 + q, v1 - q, 0.001); };
  quadro(frente, D.corFrente || mL, 1 - (D.colA ?? 0.05) / X0, D.vB ?? 0.05, D.vF ?? 0.955, 0.028, 'vidroP', 0, D.vB ? D.corFrente || mL : 'plastico');
  if (D.testa) for (const [f, inv] of [[frente, 0], [fundo2, 1]]) malha(mT, (x, y) => f(0.012)(inv ? -x : x, y), T, [D.testa, mix(D.testa, 1, 0.5), 1, 1.004]); // o teto de outra cor desce até em cima dos vidros
  if (!D.semFundo) { const [aG, v0, v1] = D.vig || [0.8, 0.12, 0.86]; quadro(fundo2, mL, aG, v0, v1, 0.026, D.vidT || 'vidroF', 1); }
  // laterais
  const zJ = D.jan[0][1], soleira = z => cint + (D.jy ?? 0.018) + (D.sobe || 0) * lim((zJ - z) / (zJ - D.jan.at(-1)[0]), 0, 1) ** 1.3;
  const J = D.jan.map(([a, b, ia = 0, ib = null, rd = 0]) => { const y0 = soleira(b), alto = z => yE(z) - (D.jt ?? 0.042), L = [], tz = a + ia + rd; let fz = b; if (ib === 'A') { const g = D.colA2 ?? 0.075; let y = y0; const P = []; for (let i = 0; i <= 8; i++) { y = mix(y0, alto(zs), i / 8); P.push([pilar(y) - g, y]); } while (P.length > 2 && P.at(-1)[1] > alto(P.at(-1)[0])) P.pop(); L.push([b, y0], ...(D.vela ? [[b, y0 + D.vela]] : [])); const Q = P.filter(q => q[0] < b - 0.004); L.push(...Q); fz = Q.at(-1)?.[0] ?? b; } else { L.push([b, y0]); fz = b + (ib || 0); L.push([fz, alto(fz)]); }
    for (let i = 1; i <= 8; i++) { const z = mix(fz, tz, i / 8); L.push([z, alto(z)]); } if (rd) for (let i = 1; i <= 7; i++) { const g = i / 7 * Math.PI / 2; L.push([a + rd * (1 - Math.sin(g)), alto(tz) - rd * 0.95 * (1 - Math.cos(g))]); } for (let i = 0; i < (D.sobe ? 5 : 1); i++) { const z = mix(a, b, i / 5); L.push([z, soleira(z)]); } return mole(L, D.jr ?? 0.03, 3); });
  const inc = (m, g, d = 0) => { const q = g.index ? g.toNonIndexed() : g, P = q.attributes.position; for (let i = 0; i < P.count; i++) P.setX(i, P.getX(i) - tomba * Math.max(0, P.getY(i) - cint) + d); q.computeVertexNormals(); k.bota(m, q); };
  const S = new THREE.Shape(), topo = V(14).map(t => { const z = mix(zs, zT + rr, t); return [z, yE(z)]; }); S.moveTo(zA, cint - 0.02); S.lineTo(zA, cint); for (const q of topo) S.lineTo(...q); S.lineTo(zR + rr, cint); S.lineTo(zR + rr, cint - 0.02); S.closePath();
  const cam = L => { const h = new THREE.Path(); L.forEach((q, i) => i ? h.lineTo(...q) : h.moveTo(...q)); h.closePath(); return h; }; J.forEach(L => S.holes.push(cam(L)));
  k.par(() => {
    const g0 = k.bota; let solto = []; k.bota = (m, g) => solto.push([m, g]); k.chapa(mL, S, X0, 0.03); delete k.bota; for (const [m, g] of solto) inc(m, g);
    const lad = (m, L, x) => { const g = new THREE.ShapeGeometry(cam2(L)), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, x, P.getY(i), P.getX(i)); if (g.index) { const I = g.index.array; for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]; } inc(m, g); }, cam2 = L => { const h = new THREE.Shape(); L.forEach((q, i) => i ? h.lineTo(...q) : h.moveTo(...q)); h.closePath(); return h; };
    J.forEach(L => { lad('vidroF', L, X0 - 0.014); k.fio(D.friso || 'plastico', [...L, L[0]].map(([z, y]) => [X(y) - 0.002, y, z]), 0.008, 5); });
    // colunas pretas entre os vidros
    if (D.colB !== 0) for (let i = 1; i < J.length; i++) { const b = D.jan[i - 1], a = D.jan[i], z0 = a[1], z1 = b[0]; if ((D.colB || [])[i - 1] === 0) continue; const y0 = soleira(z0) - 0.006, y1 = yE(z0) - 0.036; lad('radiador', [[z1 + 0.03, y0], [z1 + 0.03 + (b[2] || 0), y1], [z0 - 0.03 + (a[3] || 0), y1], [z0 - 0.03, y0]], X0 + 0.004); }
    // ombro: a lataria dobra para dentro na linha da cintura
    const n = 6, om = D.hx - X0, zo = [zA + 0.12, zA - 0.05, mix(zA, zR, 0.5), zR + (D.ombroT ?? 0.02)], p = []; for (let i = 0; i < zo.length - 1; i++) for (let j = 0; j < n; j++) { const q = (z, t) => [D.hx - om * (1 - Math.cos(t * Math.PI / 2)) - 0.0, cint - 0.002 + 0.02 * Math.sin(t * Math.PI / 2), z], a = q(zo[i], j / n), b = q(zo[i], (j + 1) / n), c = q(zo[i + 1], j / n), d = q(zo[i + 1], (j + 1) / n); p.push(...a, ...b, ...c, ...b, ...d, ...c); } k.bota('lata', geo(p, 0.6));
    if (D.cromado) k.fio('cromo', [[X0 + 0.004, cint + 0.012, D.jan[0][1] + 0.0], [X0 + 0.004, cint + 0.012, D.jan.at(-1)[0]]], 0.007, 6);
    if (D.rack) { const L = [], a = zs - 0.12, b = (D.rackT ?? zT + rr + 0.12), at = z => { const y = yE(z); return X(y) - 0.075; }; for (let i = 0; i <= 10; i++) { const z = mix(a, b, i / 10), t = i / 10; L.push([at(z), seca(at(z) / X(yE(z)), z)[1] + 0.014 + (D.rackH ?? 0.03) * Math.min(1, Math.sin(Math.PI * t) * 2.6), z]); } k.fio(D.rack, L, 0.016, 8); for (const t of [0.3, 0.7]) { const z = mix(a, b, t); k.caixa(D.rack, 0.026, 0.05, 0.08, at(z), seca(at(z) / X(yE(z)), z)[1] + 0.012, z, 0.01); } }
  });
  if (D.antena !== 0) { const z = zs - 0.1; k.tubo('preto', [0, top(z) + 0.0, z], [0, top(z) + 0.02, z], 0.018, 10); k.tubo('preto', [0, top(z) + 0.01, z], [0, top(z) + 0.2, z - 0.13], 0.004, 5); }
  // limpadores e retrovisor de dentro
  { const f = frente(0.012); for (const a of [-0.42, 0.36]) { const P = (x, v) => f(x, v); k.tubo('preto', P(a, 0.05), P(a - 0.2, 0.14), 0.006, 5); k.tubo('preto', P(a + 0.12, 0.09), P(a - 0.5, 0.16), 0.006, 5); k.tubo('preto', P(a, 0.02), P(a, 0.07), 0.013, 8); } }
  k.placa('plastico', 0.2, 0.055, 0.02, 0.02, 0, yE(zs) - 0.02, zs - 0.04);
};
// santantônio moldado, continuação da cabine por cima da caçamba
const asa = (k, D, m = 'lata', L = 0.5) => { const z0 = D.zc + 0.015, y1 = D.teto - 0.09, x = D.hx - 0.075, t = D.tomba ?? 0.2, b = D.borda; k.par(() => { const S = new THREE.Shape(); S.moveTo(z0, b - 0.02); S.lineTo(z0, y1); S.lineTo(z0 - 0.1, y1 - 0.004); S.bezierCurveTo(z0 - 0.3, y1 - 0.02, z0 - 0.24, b + 0.1, z0 - L - 0.1, b + 0.03); S.lineTo(z0 - L - 0.12, b - 0.02); S.closePath(); const fora = [], g = k.bota; k.bota = (m, q) => fora.push([m, q]); k.chapa(m, S, x, 0.09); delete k.bota; for (const [m, q0] of fora) { const q = q0.index ? q0.toNonIndexed() : q0, P = q.attributes.position; for (let i = 0; i < P.count; i++) P.setX(i, P.getX(i) - t * Math.max(0, P.getY(i) - D.cint)); q.computeVertexNormals(); k.bota(m, q); } }); const w = (x - t * (y1 - D.cint)) * 2 - 0.02; k.caixa(m, w, 0.075, 0.15, 0, y1 - 0.03, z0 - 0.09, 0.03); k.caixa('freio', 0.26, 0.02, 0.01, 0, y1 - 0.025, z0 - 0.167, 0.004); };

// Picape de cabine dupla. D traz as medidas e os desenhos de cada marca
export function picape(k, e, D) {
  const pc0 = e.m.parachoque === 'pc0', { hx, piso, cint, zt, zc, F, borda } = D, ez = e.entre / 2, yR = e.r0 + 0.01, rx = D.rx || e.r0 + 0.095, ry = D.ry || e.r0 + 0.08, xo = D.xo;
  const C = new Casco(k, { hx, ...D.nariz }), B = new Casco(k, { hx, dir: -1, z: -zt, bow: 0.02, R: 0.1, Rz: 0.1, ...D.rabo }), a0 = Math.asin((piso - yR) / ry), c = Math.cos(a0) * rx;
  const cp = capo(k, C, { z0: D.zp0, ...D.capo }), arco = y => C.uz(ez + (rx - 0.012) * Math.sqrt(Math.max(0, 1 - ((y - yR) / ry) ** 2))), arcoT = y => B.uz(-ez - (rx - 0.012) * Math.sqrt(Math.max(0, 1 - ((y - yR) / ry) ** 2)));
  const rec = D.rec || 0, zl = C.zq - rec, yf = D.yf || Math.max(0.55, yR + ry * Math.sqrt(Math.max(0, 1 - ((zl - ez) / rx) ** 2)) + 0.004);
  dupla(k, e, { hx, piso, cint, ez, zt: -B.zq, zc, yR, rx, ry, borda, pb: D.pb || 0.6, porta: D.porta, meio: D.meio, maca: D.maca, puxa: D.puxa || 'lata', nariz: [[zl + (rec > 0.03 ? 0.012 : 0), yf], [zl + (rec > 0.03 ? 0.012 : 0), rec ? cp.lado(zl) : cp.P(1, 1)[1] + 0.02]], linha: [...cp.linha.filter(q => q[0] < zl - 0.02), [D.zp0 - 0.05, cint]], alto: D.alto, jota: D.jota, cs: D.cs, semCama: D.semCama });
  // folga do capô, vinco da porta, abas e estribo
  for (const s of [1, -1]) { const f = D.junta || 0.86; k.risco3([...Array(33)].map((_, i) => { const q = cp.P(s * (f[1] ? f[0] + (f[1] - f[0]) * i / 32 : f), i / 32 * 0.975); return [q[0], q[1] + 0.0045, q[2]]; })); }
  k.par(() => {
    abas(k, D, { ez, yR, rx, ry, a0 });
    k.risco([[zc + 0.02, cint - 0.01], [zc + 0.02, cint - 0.05]], hx + 0.004);
    estribo(k, D, ez, c);
    k.caixa('preto', 0.03, 0.09, 2 * (ez - c) - 0.02, hx - 0.03, piso - 0.03, 0, 0.012);
    // retrovisor grande com pisca
    retro(k, D);
    k.gancho(0.34, D.yb - 0.16, F - 0.06); k.caixa('preto', 0.05, 0.09, 0.26, 0.34, D.yb - 0.13, F - 0.24, 0.01);
    if (!D.semCama) for (const z of [zc - 0.62, zt + 0.24]) k.fio('ferro', [[hx - 0.045, borda - 0.1, z], [hx - 0.075, borda - 0.12, z], [hx - 0.045, borda - 0.15, z]], 0.006, 5);
    if (!D.semCama) k.caixa('plastico', 0.075, 0.03, zc - zt - 0.14, hx - 0.035, borda + 0.012, (zc + zt) / 2, 0.012); // protetor da borda
    if (D.rack && !D.jan) { const y = D.teto + 0.045, x = D.lb / 2 - 0.07; k.fio(D.rack, [[x, y - 0.05, D.zs - 0.12], [x, y + 0.012, D.zs - 0.24], [x, y + 0.012, zc + 0.36], [x, y - 0.05, zc + 0.2]], 0.017, 10); }
  });
  // para-lama de dentro, base do para-brisa e parede atrás da grade
  k.caixa('plastico', hx * 1.62, 0.014, 0.15, 0, reta(D.capo.base, 0) + 0.004, D.zp0 - 0.03, 0.005); k.loft('lata', [[D.zp0 - 0.1, hx * 2 - 0.06], [D.zp0 + 0.01, hx * 2 - 0.03]].map(([z, w]) => ({ z, p: secao(w, cint - 0.2, reta(D.capo.base, 0.5) - 0.006, 0.07, 0.012) })), 0.6);
  k.caixa('preto', hx * 1.5, 0.5, 0.05, 0, 0.8, C.zq - 0.02, 0);
  const cx = { k, e, D, C, B, arco, arcoT, pc0, ez, cp, yf, rec, simples: () => k.caixa('preto', hx * 1.5, 0.16, 0.1, 0, D.yb, C.zq + 0.12, 0.02) }; D.frente(cx); D.tras(cx);
  if (D.asa) asa(k, D, D.asa); if (D.barra) { const m = D.barra, z = zc - 0.13, w = hx - 0.11, bt = D.barraY ?? D.teto - 0.155; k.par(() => { k.fio(m, [[w, borda + 0.01, z - 0.02], [w - 0.05, bt - 0.115, z], [w - 0.15, bt - 0.015, z], [0, bt, z]], 0.034, 12); k.fio(m, [[w - 0.055, bt - 0.145, z], [w - 0.01, borda + 0.13, z - 0.34], [w, borda + 0.01, z - 0.62]], 0.028, 10); k.caixa(m, 0.09, 0.028, 0.66, w, borda + 0.026, z - 0.31, 0.012); }); }
  molde(k, D, { ez, yR, rx, ry });
  // chapa de dentro da caçamba, lisa: a de fora é esculpida e por dentro ficaria manchada
  if (!D.semCama) { const a = zc - 0.04 + Math.min(0, D.jota || 0), b = -B.zq + 0.035, n = 44, L = [[a, borda - 0.004]]; for (let i = 0; i <= n; i++) { const z = mix(a, b, i / n), d = (z + ez) / (rx + 0.004); L.push([z, Math.max(0.655, Math.abs(d) < 1 ? yR + (ry + 0.004) * Math.sqrt(1 - d * d) : 0)]); } L.push([b, borda - 0.004]); k.par(() => { k.chapa('lata', caminho(s => { L.forEach((q, i) => s[i ? 'lineTo' : 'moveTo'](...q)); s.closePath(); }), hx - 0.06, 0.012); for (let i = 1; i < 6; i++) { const z = mix(a, b, i / 6), y = Math.max(0.67, ...L.slice(1, -1).filter(q => Math.abs(q[0] - z) < 0.07).map(q => q[1] + 0.03)); if (borda - y > 0.14) k.caixa('lata', 0.012, borda - y - 0.05, 0.045, hx - 0.076, (borda + y) / 2 - 0.01, z, 0.005); } }); }
  if (!D.jan) k.vidraca({ w: D.lb, y0: cint - 0.015, y1: D.teto - 0.03, z0: D.zp0 - 0.05, z1: D.zs, mat: 'lata', borda: 0.045, limpa: 'baixo', raio: 0.12 });
  k.painel({ x: 0, y: cint - 0.09, z: D.zp0 - 0.28, w: hx * 2 - 0.18, h: 0.2, mat: 'plastico', rel: 'relogioS', rw: 0.4, rh: 0.12, rx: 0.36 });
  return { hx, cint, piso, zp: D.porta, zt, zc, zg: C.zq, F, yb: D.yb, lp: 1.6, yt: D.teto, zs: D.zs, lb: D.lb, tomba: 0.15, zb: D.meio, xs: hx - 0.05, ys: cint - 0.16, arco: Math.max(rx, ry) + 0.005, est: [0, 0.5, zt], estBaixo: zt + 0.42, janelaT: 1.2, paraC: 'nenhum', banco: -0.02, teto: 'rigido', porta: 1, corTeto: 'lata', alarga: xo, cofre: cint - 0.22, janelaUma: 1, redondo: 1, liso: 1, coluna: D.coluna || 0.12, moderna: { inclina: D.inclina }, cabine: D.jan && cabine(k, { zR: zc, ...D }), ...D.mais };
}
// Pedaços que se repetem nas traseiras: tampa com puxador, câmera, placa e para-choque de degrau
export const tampa = ({ k, D, B }, { y0 = 0.62, u = B.ux(D.hx - 0.17), alca = 'plastico', degrau = 'cromo', cava = 0 } = {}) => {
  const y1 = D.borda + 0.005; B.pel('lata', mole(meio([[u, y1], [u + 0.01, y0 + 0.08], [u - 0.02, y0]]), 0.02), -0.05, 0.004); if (cava) { B.fio('lata', [[-u + 0.05, cava], [u - 0.05, cava]], 0.011, 0.004); }
  B.pel('radiador', mole(meio([[0.13, y1 - 0.055], [0.125, y1 - 0.125]]), 0.015), 0, 0.007); B.pel(alca, mole(meio([[0.12, y1 - 0.055], [0.12, y1 - 0.088]]), 0.01), 0, 0.02); B.em3(0, y1 - 0.108, 0.006, () => k.domo('radiador', 0, 0, 0, 0.012, 0.01, 1));
  k.caixa('lata', (B.hx - 0.1) * 2, 0.03, 0.05, 0, y1 - 0.01, -B.zq - 0.075, 0.014);
  if (degrau) { const U = B.uq + 0.1, L = mole(meio([[U, D.yp + 0.095], [U, D.yp + 0.0], [B.ux(D.hx - 0.12), D.yp - 0.06]]), 0.03); B.pel(degrau, L, -0.03, 0.07, { ch: 0.022 }); k.caixa('plastico', D.hx * 1.5, 0.012, 0.09, 0, D.yp + 0.098, D.zt - 0.02, 0.004); B.pel('plastico', mole(meio([[0.42, D.yp + 0.1], [0.36, D.yp + 0.045], [0.33, D.yp - 0.07]]), 0.015), 0.05, 0.08, { ch: 0.008 }); B.pel('plastico', mole(meio([[B.ux(D.hx - 0.16), D.yp - 0.055], [B.ux(D.hx - 0.24), D.yp - 0.1]]), 0.015), -0.03, 0.055); B.adesivo('placa', 0, D.yp + 0.01, 0.4, 0.125, 0.082); k.par(() => {  k.caixa('ferro', 0.05, 0.08, 0.2, 0.4, D.yp - 0.02, D.zt + 0.06, 0.01); }); }
};
// quina da caçamba com a lanterna: L é o contorno dela em (u, y)
export const quina = ({ k, D, B }, L, { y0 = 0.62, re, pisca, u = B.ux(D.hx - 0.17) + 0.008, escuro } = {}) => k.par(() => {
  const y1 = D.borda + 0.005, f = B.uq + 0.01; B.pel('lata', [[u, y1], [f, y1], [f, y0], [u, y0]], -0.05, 0.002, { ch: 0.002 }); B.pel('preto', L, -0.01, 0.012, { ch: 0.002 }); const c = [L.reduce((s, q) => s + q[0], 0) / L.length, L.reduce((s, q) => s + q[1], 0) / L.length], enc = L.map(([a, b]) => [mix(a, c[0], 0.07), mix(b, c[1], 0.035)]);
  B.pel(escuro ? 'freio' : 'freio', enc, 0.01, 0.024, { ch: 0.008 }); if (re) B.pel('branco', re, 0.018, 0.028, { ch: 0.004 }); if (pisca) B.pel('ambar', pisca, 0.018, 0.028, { ch: 0.004 });
});

// lanterna com fundura: copos espelhados lá dentro e lente vermelha lisa por cima. vaos = [[u, y, largura, altura, raio do copo, 'V' vermelho | 'B' claro | 'A' âmbar]]
export const lanterna = ({ k, D, B }, L, vaos, { y0 = 0.62, u = B.ux(D.hx - 0.17) + 0.008 } = {}) => k.par(() => {
  const y1 = D.borda + 0.005, f = B.uq + 0.01; B.pel('lata', [[u, y1], [f, y1], [f, y0], [u, y0]], -0.05, 0.002, { ch: 0.002 }); B.pel('radiador', L, -0.012, 0.011, { ch: 0.003 });
  const c = [0, 1].map(q => L.reduce((s, p) => s + p[q], 0) / L.length), E = L.map(([a, b]) => { const l = Math.hypot(a - c[0], b - c[1]) || 1; return [a - (a - c[0]) / l * 0.006, b - (b - c[1]) / l * 0.006]; }), cl = [];
  B.pel('refletor', E, 0.009, 0.0115, { ch: 0.001 });
  for (const [a, y, w, h, r, cor] of vaos) {
    const R = mole([[a - w / 2, y + h / 2], [a + w / 2, y + h / 2], [a + w / 2, y - h / 2], [a - w / 2, y - h / 2]], Math.min(w, h) * 0.2); if (cor !== 'V') cl.push([R, cor]); B.pel('radiador', aroDe(R, 1.05), 0.0115, 0.014, { ch: 0.001, furos: [R] });
    if (r) B.em3(a, y, 0.0125, () => { for (let i = 0; i < 4; i++) { const p = r * (0.28 + i * 0.18), q = p + r * 0.18; k.torno3('refletor', [[p, 0.001 + i * 0.0012], [q - 0.002, 0.003 + i * 0.0016], [q, 0.001 + i * 0.0012]], 26, 0.3); } k.domo('cromo', 0, 0, 0.001, r * 0.24, 0.007, 1); });
  }
  B.pel('vidroV', E, 0.02, 0.032, { ch: 0.009, furos: cl.map(q => q[0]) }); for (const [R, cor] of cl) B.pel(cor === 'A' ? 'vidroA' : 'vidro', R, 0.02, 0.0305, { ch: 0.004 });
});
const aroDe = (R, f) => { const c = [0, 1].map(q => R.reduce((s, p) => s + p[q], 0) / R.length); return R.map(p => [c[0] + (p[0] - c[0]) * f, c[1] + (p[1] - c[1]) * f]); };

// Fachada inteira numa chapa só: da linha do capô até embaixo, com os vãos de farol, grade e boca.
// baixo = contorno de baixo da quina para o meio; furos de um lado só entram espelhados
export const fachada = ({ C, D, cp, arco, rec, yf }, { furos = [], doMeio = [], baixo, fim = 0.52 }) => {
  const corte = !baixo; if (corte) { fim = Math.max(yf - 0.004, D.yb + 0.1); const corta1 = f => corta(f, 1, fim + 0.012, 1); furos = furos.map(corta1).filter(f => f.length > 2); doMeio = doMeio.map(corta1).filter(f => f.length > 2); baixo = []; } // com para-choque de aço a chapa acaba atrás dele
  const T = u => u <= C.uq ? reta(D.capo.topo, C.em(u)[0]) - 0.02 : cp.lado(C.zq - (u - C.uq)) - 0.004, U = C.uq + rec, L = []; for (let i = 0; i <= 90; i++) { const u = U * i / 90; L.push([u, T(u)]); }
  const y1 = T(U), a1 = arco(yf - 0.004), borda = y => y > yf - 0.004 ? mix(Math.min(a1, corte || fim > yf ? U : a1), U, Math.min(1, (y - yf + 0.004) / (y1 - yf + 0.004))) : arco(y); for (const f of furos) for (const q of f) q[0] = Math.min(q[0], borda(q[1]) - 0.02); // nicho não entra na caixa de roda
  for (let i = 0; i <= 12; i++) { const y = mix(yf - 0.004, fim, i / 12); if ((corte || fim > yf - 0.03) && i < 12) continue; L.push([corte || fim > yf ? Math.min(U, arco(y)) : arco(y), y]); } L.push(...baixo); C.pel('lata', meio(L), -0.06, 0.003, { furos: [...doMeio, ...furos, ...furos.map(f => f.map(([u, y]) => [-u, y]))], ch: 0.004 }); return T;
};
export const topoDe = ({ C, D, cp }) => u => u <= C.uq ? reta(D.capo.topo, C.em(u)[0]) - 0.02 : cp.lado(C.zq - (u - C.uq)) - 0.004;
// contorno que nunca passa da linha do capô
export const molda = (x, L, r) => { const T = topoDe(x), P = mole(L, r); return P.flatMap((a, i) => { const b = P[(i + 1) % P.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.02)); return [...Array(n)].map((_, j) => [mix(a[0], b[0], j / n), mix(a[1], b[1], j / n)]); }).map(([u, y]) => [u, Math.min(y, T(Math.abs(u)) - 0.022, T(Math.abs(u) + 0.018) - 0.012)]); };
export const barras = (C, m, L, h, d0, d1, r = 0.005) => { for (const [y, w, w2 = w] of L) C.pel(m, mole(meio([[w, y + h / 2], [w2, y - h / 2]]), r), d0, d1, { ch: Math.min(0.006, h / 3) }); };
export const aro = (C, m, L0, esp, d0, d1, ch = 0.007) => { const L = L0.flatMap((a, i) => { const b = L0[(i + 1) % L0.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.015)); return [...Array(n)].map((_, j) => [mix(a[0], b[0], j / n), mix(a[1], b[1], j / n)]); }), N = L.length, ar = L.reduce((s, a, i) => { const b = L[(i + 1) % N]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1, D = L.map((q, i) => { const a = L[(i + N - 1) % N], b = L[(i + 1) % N], f = (s, e) => { const l = Math.hypot(e[0] - s[0], e[1] - s[1]) || 1; return [-(e[1] - s[1]) / l * ar, (e[0] - s[0]) / l * ar]; }, u = f(a, q), w = f(q, b), k = Math.max(0.4, (1 + u[0] * w[0] + u[1] * w[1]) / 2); return [q[0] + (u[0] + w[0]) / 2 / k * esp, q[1] + (u[1] + w[1]) / 2 / k * esp]; }), longe = q => L.every((a, i) => { const b = L[(i + 1) % N], x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * x + (q[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(q[0] - a[0] - t * x, q[1] - a[1] - t * y) > esp * 0.93; }); { const J = D.filter(longe); D.length = 0; D.push(...J); } C.pel(m, L, d0, d1, { furos: [D], ch: Math.min(ch, esp * 0.3) }); return D; };
export const fundo = (C, L, tela) => { C.pel('radiador', L, -0.1, -0.075, { ch: 0.001 }); if (tela) { const us = L.map(q => q[0]), ys = L.map(q => q[1]); C.folha('tela', Math.min(...us) * 0.97, Math.max(...us) * 0.97, Math.min(...ys) + 0.008, Math.max(...ys) - 0.008, -0.07); } };
export const placaF = (C, y, d) => C.adesivo('placa', 0, y, 0.4, 0.125, d);
// tomada de ar em cima do capô
const tomada = (k, z, y, w, l, h, ang = 0.1) => { const Q = (dz, w, h) => ({ z: z + dz, p: [[-w, -0.02], [-w * 0.92, h * 0.75], [-w * 0.72, h], [0, h * 1.08], [w * 0.72, h], [w * 0.92, h * 0.75], [w, -0.02]].reverse().map(([x, q]) => [x, y - dz * ang + q]) }); k.loft('lata', [Q(-l, w * 0.86, 0.004), Q(-l * 0.6, w * 0.95, h * 0.7), Q(-l * 0.15, w, h), Q(0, w * 0.98, h * 0.96)], 0.8); k.placa('radiador', w * 1.62, h * 0.72, 0.014, 0.02, 0, y + h * 0.5, z - 0.004); };

// ---------------------------------------------------------------- Ford Ranger 3.2 Limited (2017): grade hexagonal cromada e farol afilado
function ranger(k, e) {
  const hx = 0.9;
  return picape(k, e, { hx, xo: 0.925, piso: 0.47, cint: 1.265, teto: 1.8, zt: -2.74, zc: -1.13, pb: 0.56, zs: 0.52, zp0: 1.18, porta: 0.98, meio: -0.13, maca: 1.08, puxa: 'cromo', borda: 1.345, lb: 1.52, F: 2.46, yb: 0.66, yp: 0.63, yf: 0.74, rec: 0.1, rack: 'prata', rackH: 0.02, asa: 'lata', espelho: 'cromo', estribo: 'cinza', bojo: 0.058, escultura: { quina: 0.55, largo: 0.6, aro1: 1.08, aro2: 1.42, barriga: 1.15 },
    pk: -0.3, dh: 0.1, sobe: 0.02, jan: [[-0.1, 0.86, 0, 'A'], [-0.98, -0.17, 0.07, 0]], vela: 0.06, cromado: 1,
    nariz: { z: 2.44, bow: 0.09, R: 0.2, Rz: 0.27, perfil: [[0.42, -0.07], [0.52, 0.03], [0.68, 0.05], [0.8, 0.035], [0.88, 0.005], [1.1, 0], [1.2, -0.03]] },
    capo: { base: [[0, 1.275], [0.5, 1.265], [0.78, 1.238], [0.9, 1.215]], topo: [[0, 1.185], [0.42, 1.178], [0.7, 1.155], [0.9, 1.125]], cai: 2.7, res: (t, v) => 0.03 * Math.exp(-(((t - 0.54) / 0.06) ** 2)) * (1 - v ** 6) + (t < 0.45 ? 0.014 * (1 - v ** 6) : 0) }, junta: 0.925, vincos: [[1.165, 0.013, 0.012, 0.06], [0.74, 0.01, 0.012, 0.045]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), F0 = molda(x, meio([[0.44, T(0.4) - 0.004], [0.5, 1.142], [0.548, 1.065], [0.512, 0.975], [0.475, 0.925]]), 0.016), G = molda(x, meio([[0.41, 1.112], [0.452, 1.1], [0.492, 1.058], [0.462, 0.985], [0.442, 0.945]]), 0.014);
      const L = molda(x, [[0.552, T(0.55) - 0.016], [0.78, T(0.78) - 0.01], [fr + 0.09, T(fr + 0.09) - 0.012], [fr + 0.085, 1.1], [fr + 0.01, 1.028], [0.84, 1.005], [0.6, 0.992], [0.572, 1.02], [0.588, 1.065]], 0.014), barra = mole(meio([[0.525, 0.892], [0.488, 0.8]]), 0.012), boca = mole(meio([[0.478, 0.788], [0.432, 0.716]]), 0.012), N = mole([[0.63, 0.785], [0.86, 0.8], [0.885, 0.775], [0.86, 0.715], [0.65, 0.7]], 0.014);
      k.par(() => C.farol(L, { borda: 'preto', olhos: [[0.865, 1.072, 0.042, 'proj', 'cromo'], [0.735, 1.06, 0.044, 'parab']], peças: () => { C.pel('refletor', mole([[0.615, 1.1], [0.685, 1.105], [0.68, 1.02], [0.625, 1.016]], 0.01), -0.05, -0.034, { ch: 0.012 }); C.pel('ambar', mole([[fr - 0.02, 1.115], [fr + 0.05, 1.112], [fr + 0.04, 1.08], [fr - 0.02, 1.07]], 0.008), -0.045, -0.03, { ch: 0.006 }); }, filete: mole([[0.6, 1.005], [0.84, 1.018], [fr, 1.04], [fr + 0.055, 1.095], [fr + 0.048, 1.1], [fr - 0.005, 1.048], [0.84, 1.027], [0.612, 1.014], [0.62, 1.07], [0.612, 1.07]], 0.002) }));
      // moldura cromada grossa com o nome gravado em cima, miolo preto e duas barras que não encostam nos lados
      C.pel('radiador', G, -0.1, -0.075, { ch: 0.001 }); C.folha('tela', -0.47, 0.47, 0.95, 1.105, -0.066); C.pel('cromo', F0, -0.05, 0.03, { furos: [G], ch: 0.013 }); C.adesivo('rangerG', 0, 1.137, 0.5, 0.026, 0.0325);
      for (const [y, w, h] of [[1.068, 0.395, 0.046], [0.985, 0.375, 0.046]]) { C.pel('cromo', mole(meio([[w, y + h / 2], [w - 0.008, y - h / 2]]), 0.008), -0.06, 0.012, { ch: 0.01 }); C.pel('preto', mole(meio([[w + 0.045, y + h / 4], [w + 0.04, y - h / 4]]), 0.003), -0.07, -0.03, { ch: 0.002 }); } for (const y of [1.026]) barras(C, 'plastico', [[y, 0.45, 0.45]], 0.008, -0.07, -0.035);
      C.pel('cromo', [...Array(40)].map((_, i) => [Math.cos(i / 40 * 6.2832) * 0.135, 1.028 + Math.sin(i / 40 * 6.2832) * 0.056]), -0.04, 0.02, { ch: 0.006 }); C.adesivo('fordOval', 0, 1.028, 0.246, 0.098, 0.0215);
      if (!pc0) { fachada(x, { furos: [L], doMeio: [F0] }); return simples(); }
      fachada(x, { furos: [L, N], doMeio: [F0, boca], baixo: [[0.84, 0.6], [0.6, 0.585]], fim: 0.6 });
      C.pel('cromo', barra, -0.03, 0.03, { ch: 0.016 }); fundo(C, boca, 0); C.folha('tela', -0.46, 0.46, 0.72, 0.785, -0.03); aro(C, 'preto', boca, 0.01, -0.05, 0.006); placaF(C, 0.835, 0.056);
      // vinco do para-choque que nasce na grade, dá a volta e desce para a roda
      k.par(() => { C.fio('radiador', [[0.55, 0.925], [0.6, 0.915], [fr + 0.02, 0.93], [fr + 0.1, 0.945]], 0.0028, 0.004); C.pel('grafite', N, -0.055, -0.035, { ch: 0.004 }); C.forro('plastico', N, 0.012, -0.035, 0); for (let i = 0; i < 4; i++) C.pel('cinza', mole([[0.665 + i * 0.02, 0.775], [0.672 + i * 0.02, 0.775], [0.69 + i * 0.02, 0.715], [0.683 + i * 0.02, 0.715]], 0.001), -0.04, -0.028, { ch: 0.001 }); C.em3(0.815, 0.752, -0.028, () => k.neblina(0, 0, 0, 0.034, 'proj', 'cromo')); });
      // filete prata com recortes e a saia preta embaixo
      C.pel('grafite', mole([[-0.56, 0.665], [0.56, 0.665], [0.64, 0.6], [0.52, 0.6], [0.45, 0.635], [0.36, 0.635], [0.32, 0.615], [0.2, 0.615], [0.16, 0.635], [-0.16, 0.635], [-0.2, 0.615], [-0.32, 0.615], [-0.36, 0.635], [-0.45, 0.635], [-0.52, 0.6], [-0.64, 0.6]], 0.006), -0.02, 0.016, { ch: 0.006 }); C.pel('plastico', mole(meio([[0.86, 0.615], [0.8, 0.5]]), 0.02), -0.09, 0.004, { ch: 0.012 }); for (const u of [-0.72, -0.4, 0.4, 0.72]) C.em3(u, 0.688, 0.003, () => k.domo('radiador', 0, 0, 0, 0.009, 0.003, 1));
    },
    tras(x) { const { B } = x, a = B.ux(0.775), f = B.uq + 0.07, m = B.ux(0.845); tampa(x, { cava: 0, u: a - 0.012 }); lanterna(x, mole([[a, 1.27], [f - 0.02, 1.255], [f + 0.012, 1.1], [f - 0.004, 0.8], [a + 0.012, 0.775]], [0.02, 0.05, 0.05, 0.03, 0.02]), [[m, 1.19, 0.1, 0.11, 0.046, 'V'], [m, 1.03, 0.092, 0.115, 0.042, 'B'], [m + 0.002, 0.885, 0.09, 0.115, 0.042, 'B']], { u: a - 0.004 }); B.pel('lata', mole(meio([[0.66, 0.965], [0.66, 0.79]]), 0.02), 0, 0.009, { ch: 0.006 }); B.adesivo('ranger', 0, 0.876, 1.16, 0.135, 0.0135); B.adesivo('fordOval', 0, 1.115, 0.17, 0.068, 0.012);
      // saída de ar cromada no para-lama
      for (const s of [1, -1]) { k.placa('radiador', 0.2, 0.075, 0.02, 0.014, s * (hx + 0.002), 1.135, 1.09, s * Math.PI / 2); k.caixa('cromo', 0.014, 0.018, 0.17, s * (hx + 0.012), 1.145, 1.09, 0.006); k.decal('b32', 0.09, 0.045, s * (hx + 0.012), 1.115, 1.09, s * Math.PI / 2); k.decal('limited', 0.24, 0.042, s * (hx + 0.006), 0.66, 0.8, s * Math.PI / 2); k.decal('x4', 0.26, 0.139, s * (hx + 0.006), 1.2, -2.24, s * Math.PI / 2); } },
  });
}

// ---------------------------------------------------------------- Ford Ranger 3.0 Power Stroke (2010 a 2012): farol grande, grade preta de colmeia e para-choque cromado
function ranger30(k, e) {
  const hx = 0.862;
  return picape(k, e, { hx, xo: 0.905, piso: 0.47, cint: 1.17, teto: 1.72, zt: -2.66, zc: -1.06, pb: 0.55, zs: 0.52, zp0: 1.14, porta: 0.95, meio: -0.15, maca: 1.02, puxa: 'plastico', borda: 1.19, lb: 1.46, F: 2.42, yb: 0.63, yp: 0.6, rec: 0.02, junta: 0.925, estribo: 0, barra: 'preto', barraY: 1.69, espelho: 'lata', bojo: 0.05, escultura: { quina: 0.86, largo: 0.6, barriga: 0.8 },
    pk: -0.3, dh: 0.08, ombro: 0.04, jan: [[-0.11, 0.84, 0, 'A'], [-0.93, -0.2, 0.03, 0]], colB: [0], colA2: 0.085,
    nariz: { z: 2.4, bow: 0.05, R: 0.13, Rz: 0.16, perfil: [[0.42, -0.07], [0.52, -0.025], [0.6, 0.008], [0.67, 0.012], [0.735, -0.012], [0.78, -0.022], [0.86, 0], [1.02, 0], [1.12, -0.03]] },
    capo: { base: [[0, 1.185], [0.5, 1.175], [0.76, 1.145], [0.862, 1.12]], topo: [[0, 1.112], [0.42, 1.108], [0.7, 1.09], [0.862, 1.06]], cai: 3, res: (t, v) => (t < 0.5 ? 0.026 : 0.026 * Math.exp(-(((t - 0.5) / 0.045) ** 2))) * (1 - v ** 8) }, vincos: [[1.07, 0.007], [0.72, 0.006]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), L = molda(x, [[0.482, T(0.49) - 0.01], [fr - 0.02, T(fr - 0.02) - 0.008], [fr + 0.05, T(fr + 0.05) - 0.012], [fr + 0.065, 1.0], [fr + 0.02, 0.925], [0.74, 0.888], [0.52, 0.876], [0.488, 0.9]], [0.02, 0.05, 0.05, 0.05, 0.05, 0.05, 0.03, 0.03]), G = molda(x, meio([[0.45, 1.095], [0.458, 0.95], [0.42, 0.862], [0.385, 0.838]]), 0.02), boca = mole(meio([[0.4, 0.725], [0.365, 0.605]]), 0.02), Nb = mole([[0.505, 0.71], [0.665, 0.71], [0.68, 0.685], [0.66, 0.6], [0.535, 0.595]], 0.022);
      k.par(() => C.farol(L, { fundo: 'refletor', borda: 'cromo', olhos: [[0.6, 0.972, 0.076, 'gomo', 0], [0.742, 0.99, 0.058, 'gomo', 0]], peças: () => { for (let i = 0; i < 3; i++) C.pel('refletor', mole([[0.505 + i * 0.012, 1.04], [0.513 + i * 0.012, 1.04], [0.513 + i * 0.012, 0.91], [0.505 + i * 0.012, 0.91]], 0.002), -0.05, -0.034, { ch: 0.006 }); C.pel('ambar', mole([[fr - 0.03, 1.03], [fr + 0.04, 1.02], [fr + 0.045, 0.985], [fr + 0.01, 0.94], [fr - 0.03, 0.935]], 0.014), -0.05, -0.03, { ch: 0.012 }); C.pel('refletor', mole([[0.8, 1.04], [fr - 0.045, 1.035], [fr - 0.045, 0.94], [0.8, 0.92]], 0.012), -0.05, -0.034, { ch: 0.014 }); } }));
      // colmeia preta, três barras cromadas largas e as duas colunas cromadas do lado
      fundo(C, G, 1); aro(C, 'cromo', G, 0.02, -0.05, 0.016, 0.01); k.par(() => C.pel('cromo', mole([[0.335, 1.06], [0.415, 1.06], [0.418, 0.95], [0.385, 0.875], [0.325, 0.875], [0.335, 0.95]], 0.012), -0.055, 0.004, { ch: 0.014 })); for (const [y, w, h] of [[1.05, 0.34, 0.036], [0.962, 0.34, 0.05], [0.88, 0.33, 0.03]]) C.pel('cromo', mole(meio([[w, y + h / 2], [w, y - h / 2]]), 0.007), -0.06, 0.0, { ch: 0.014 });
      C.pel('cromo', [...Array(40)].map((_, i) => [Math.cos(i / 40 * 6.2832) * 0.128, 0.962 + Math.sin(i / 40 * 6.2832) * 0.053]), -0.04, 0.01, { ch: 0.006 }); C.adesivo('fordOval', 0, 0.962, 0.232, 0.093, 0.0115);
      if (!pc0) { fachada(x, { furos: [L], doMeio: [G] }); return simples(); }
      fachada(x, { furos: [L], doMeio: [G], baixo: [[0.7, 0.735]], fim: 0.735 });
      // cinta de plástico preto que passa por baixo dos faróis e sobe na quina
      const Q = fr + 0.13, ar = y => Math.min(fr + 0.24, x.arco(y) + 0.002); C.pel('plastico', meio([[0.385, 0.826], [0.432, 0.85], [0.485, 0.868], [0.74, 0.878], [fr + 0.03, 0.915], [fr + 0.1, 0.95], [fr + 0.15, 0.9], [fr + 0.17, 0.765]]), -0.03, 0.016, { ch: 0.012 });
      C.pel('plastico', mole(meio([[Q, 0.79], [Q, 0.745]]), 0.012), -0.05, 0.058, { ch: 0.014 });
      // para-choque cromado: face alta, quina de baixo chanfrada, bocas pretas
      C.pel('cromo', mole(meio([[Q, 0.768], [Q + 0.012, 0.66], [fr + 0.02, 0.565], [0.74, 0.512]]), [0.018, 0.04, 0.05, 0.03]), -0.05, 0.07, { ch: 0.024, furos: [boca, Nb, Nb.map(([u, y]) => [-u, y])] }); C.pel('radiador', boca, -0.03, 0.02); C.folha('tela', -0.37, 0.37, 0.612, 0.718, 0.023); placaF(C, 0.735, 0.076);
      k.par(() => { C.pel('radiador', mole([[0.49, 0.72], [0.69, 0.72], [0.69, 0.585], [0.51, 0.585]], 0.02), 0.0, 0.024); C.em3(0.592, 0.652, 0.03, () => k.neblina(0, 0, 0, 0.04, 'parab', 'cinza')); });
      C.pel('plastico', mole(meio([[0.76, 0.525], [0.68, 0.44]]), 0.015), -0.05, 0.034);
    },
    tras(x) { const { B } = x, a = B.ux(0.745), f = B.uq + 0.04, m = B.ux(0.803); tampa(x, { cava: 0 }); lanterna(x, mole([[a, 1.15], [f, 1.14], [f, 0.74], [a, 0.73]], 0.018), [[m, 1.055, 0.088, 0.13, 0.04, 'V'], [m, 0.925, 0.088, 0.09, 0.036, 'B'], [m, 0.805, 0.088, 0.1, 0.038, 'V']], { u: a - 0.015 }); B.pel('lata', mole(meio([[0.54, 0.97], [0.54, 0.8]]), 0.02), 0, 0.012); B.adesivo('ranger', 0, 0.885, 0.74, 0.113, 0.017); B.adesivo('fordOval', 0.54, 1.06, 0.13, 0.052, 0.008); B.adesivo('xlt', -0.54, 1.06, 0.12, 0.044, 0.008); for (const s of [1, -1]) { k.decal('ranger', 0.26, 0.04, s * (hx + 0.006), 0.98, 1.07, s * Math.PI / 2); k.decal('b30', 0.09, 0.05, s * (hx + 0.006), 0.92, 1.07, s * Math.PI / 2); } k.par(() => { for (const [a, b] of [[0.93, -0.07], [-0.1, -0.88]]) k.caixa('lata', 0.026, 0.055, a - b, hx + 0.006, 0.79, (a + b) / 2, 0.011); }); },
  });
}

// ---------------------------------------------------------------- Chevrolet S10 Executive 2.8 (2011): farol trapézio, barra com a gravata, protetor preto e tomada de ar
function s10v(k, e) {
  const hx = 0.85;
  return picape(k, e, { hx, xo: 0.876, piso: 0.46, cint: 1.13, teto: 1.69, zt: -2.7, zc: -1.0, zs: 0.52, zp0: 1.13, porta: 0.94, meio: -0.11, maca: 0.985, puxa: 'plastico', borda: 1.15, lb: 1.42, F: 2.4, yb: 0.62, yp: 0.585, rec: 0.03, aba: 0.055, junta: 0.925, estribo: 'prata', espelho: 'plastico', rack: 'prata', rackH: 0.02, asa: 0,
    pk: -0.3, dh: 0.09, ombro: 0.05, tomba: 0.24, jan: [[-0.07, 0.82, 0, 'A'], [-0.87, -0.15, 0.04, 0]], colB: [0], colA2: 0.08,
    nariz: { z: 2.39, bow: 0.1, R: 0.17, Rz: 0.22, perfil: [[0.42, -0.07], [0.52, 0.02], [0.7, 0.04], [0.8, 0.0], [0.95, -0.01], [1.06, -0.06]] },
    capo: { base: [[0, 1.14], [0.5, 1.13], [0.74, 1.1], [0.85, 1.07]], topo: [[0, 1.01], [0.4, 1.005], [0.68, 0.99], [0.85, 0.965]], cai: 2.3, res: (t, v) => 0.028 * (t < 0.42 ? 1 : Math.exp(-(((t - 0.42) / 0.05) ** 2))) * (1 - v ** 5) }, vincos: [[1.03, 0.009], [0.68, 0.012]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), L = molda(x, [[0.47, T(0.47) - 0.014], [0.72, T(0.72) - 0.014], [fr + 0.05, T(fr + 0.05) - 0.016], [fr + 0.02, 0.81], [0.74, 0.79], [0.525, 0.79]], 0.018), G = molda(x, meio([[0.435, 0.985], [0.46, 0.93], [0.405, 0.77]]), 0.02), boca = mole(meio([[0.44, 0.69], [0.4, 0.56]]), 0.03), N = mole([[0.6, 0.68], [0.78, 0.69], [0.78, 0.6], [0.63, 0.59]], 0.03);
      k.par(() => C.farol(L, { fundo: 'refletor', olhos: [[0.6, 0.885, 0.068], [0.755, 0.89, 0.056]], pisca: mole([[0.66, 0.822], [fr + 0.01, 0.838], [fr + 0.01, 0.815], [0.66, 0.8]], 0.004), peças: () => C.pel('ambar', mole([[fr + 0.0, 0.93], [fr + 0.04, 0.925], [fr + 0.03, 0.85], [fr + 0.0, 0.84]], 0.008), -0.05, -0.034) }));
      fundo(C, G, 1); aro(C, 'preto', G, 0.018, -0.05, 0.007); C.pel('lata', mole(meio([[0.455, 0.905], [0.448, 0.862]]), 0.006), -0.06, 0.012, { ch: 0.01 }); C.adesivo('gravata', 0, 0.884, 0.2, 0.071, 0.018); C.pel('ambar', [[-0.001, 0.884], [0, 0.885], [0.001, 0.884]], 0, 0.001);
      if (!pc0) { fachada(x, { furos: [L], doMeio: [G] }); return simples(); }
      fachada(x, { furos: [L, N], doMeio: [G, boca], baixo: [[0.72, 0.5], [0.45, 0.515]] }); fundo(C, boca, 1); k.par(() => { C.pel('plastico', N, -0.06, -0.045); C.em3(0.7, 0.638, -0.02, () => k.farolQ(0, 0, 0, 0.12, 0.062, 'cromo', 0.028)); });
      // protetor preto da Executive, com o nome gravado
      const P = mole(meio([[0.5, 0.775], [0.46, 0.7], [0.44, 0.53], [0.38, 0.49]]), 0.03); C.pel('plastico', P, -0.02, 0.05, { ch: 0.016 }); C.pel('radiador', mole(meio([[0.34, 0.585], [0.31, 0.54]]), 0.012), 0.04, 0.053); C.adesivo('s10', 0, 0.735, 0.17, 0.057, 0.055); placaF(C, 0.64, 0.056);
      tomada(k, 1.86, 1.09, 0.25, 0.32, 0.05, 0.15);
    },
    tras(x) { const { B } = x, a = B.ux(0.735), f = B.uq + 0.03; tampa(x, { cava: 0.0, degrau: 'lata' }); quina(x, mole([[a, 1.11], [f, 1.1], [f, 0.7], [a + 0.01, 0.69]], 0.016), { u: a - 0.012, re: mole([[a + 0.014, 0.87], [f - 0.01, 0.87], [f - 0.01, 0.8], [a + 0.016, 0.8]], 0.005), pisca: mole([[a + 0.012, 0.97], [f - 0.01, 0.965], [f - 0.01, 0.885], [a + 0.014, 0.885]], 0.005) }); B.adesivo('chevrolet', 0, 0.86, 0.66, 0.088, 0.008); B.adesivo('s10', 0.5, 1.02, 0.17, 0.057, 0.008); B.adesivo('executive', -0.48, 1.02, 0.24, 0.039, 0.008);
      for (const s of [1, -1]) { k.decal('s10', 0.2, 0.066, s * (hx + 0.006), 1.0, -2.25, s * Math.PI / 2); k.decal('executive', 0.34, 0.056, s * (hx + 0.006), 0.735, 0.72, s * Math.PI / 2); }
      // santantônio triangular preto e aba escura na frente do teto
      k.par(() => { const S = new THREE.Shape(); S.moveTo(-1.0, 1.16); S.lineTo(-1.04, 1.6); S.lineTo(-1.14, 1.6); S.lineTo(-1.72, 1.2); S.lineTo(-1.72, 1.16); S.closePath(); const h = new THREE.Path(); h.moveTo(-1.08, 1.22); h.lineTo(-1.58, 1.22); h.lineTo(-1.11, 1.53); h.closePath(); S.holes.push(h); k.chapa('preto', S, 0.76, 0.05); }); k.caixa('preto', 1.46, 0.06, 0.09, 0, 1.58, -1.09, 0.02);
      k.loft('preto', [[0.61, 1.1, 1.588], [0.55, 1.2, 1.61], [0.3, 1.2, 1.67], [0.2, 1.14, 1.68]].map(([z, w, y]) => ({ z, p: secao(w, y - 0.02, y + 0.02, 0.02, 0.01) })), 0.6); },
  });
}

// ---------------------------------------------------------------- Chevrolet S10 High Country 2.8 (2020): grade em dois andares ligada nos faróis e santantônio moldado
function s10n(k, e) {
  const hx = 0.905;
  return picape(k, e, { hx, xo: 0.922, piso: 0.475, cint: 1.26, teto: 1.79, zt: -2.76, zc: -1.09, zs: 0.48, zp0: 1.16, porta: 0.97, meio: -0.16, maca: 1.095, puxa: 'cromo', borda: 1.345, lb: 1.53, F: 2.46, yb: 0.65, yp: 0.63, rec: 0.12, aba: 0.05, rack: 'preto', rackH: 0.02, asa: 'lata', espelho: 'cromo', junta: 0.925,
    pk: -0.35, dh: 0.1, vela: 0.05, cromado: 1, jan: [[-0.13, 0.86, 0, 'A'], [-0.94, -0.2, 0.06, 0]],
    nariz: { z: 2.43, bow: 0.12, R: 0.24, Rz: 0.32, perfil: [[0.42, -0.1], [0.55, 0.01], [0.72, 0.045], [0.92, 0.03], [1.04, 0], [1.14, -0.05]] },
    capo: { base: [[0, 1.268], [0.5, 1.255], [0.78, 1.225], [0.905, 1.19]], topo: [[0, 1.13], [0.42, 1.125], [0.7, 1.11], [0.905, 1.09]], res: (t, v) => 0.026 * Math.exp(-(((t - 0.46) / 0.08) ** 2)) * (1 - v ** 6) }, vincos: [[1.165, 0.014], [0.74, 0.009, -0.01]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), L = molda(x, [[0.665, T(0.665) - 0.012], [0.8, T(0.8) - 0.012], [fr + 0.13, T(fr + 0.13) - 0.016], [fr + 0.09, 1.03], [0.95, 0.955], [0.64, 0.885], [0.625, 0.95]], 0.016), G = molda(x, meio([[0.64, T(0.64) - 0.03], [0.6, 1.0]]), 0.012), Q = mole(meio([[0.605, 0.885], [0.5, 0.725], [0.44, 0.705]]), 0.025), F1 = mole([[0.665, 0.855], [0.92, 0.875], [0.92, 0.835], [0.7, 0.79]], 0.01), N = mole([[0.62, 0.71], [0.92, 0.76], [0.92, 0.66], [0.84, 0.6], [0.68, 0.58]], 0.03), bx = mole(meio([[0.56, 0.665], [0.52, 0.64], [0.5, 0.49]]), 0.02);
      k.par(() => C.farol(L, { fundo: 'preto', olhos: [[0.735, 1.02, 0.05], [0.87, 1.035, 0.042, 'parab']], peças: () => { C.pel('refletor', mole([[0.66, 1.095], [0.69, 1.095], [0.7, 0.93], [0.67, 0.92]], 0.006), -0.05, -0.03); C.pel('ambar', mole([[fr + 0.01, 1.075], [fr + 0.09, 1.07], [fr + 0.07, 1.04], [fr + 0.01, 1.01]], 0.006), -0.05, -0.035); }, filete: mole([[0.65, 0.9], [0.95, 0.967], [fr + 0.05, 1.012], [fr + 0.05, 1.0], [0.95, 0.955], [0.65, 0.888]], 0.003) }));
      fundo(C, G, 1); barras(C, 'plastico', [[1.05, 0.61, 0.6]], 0.016, -0.06, -0.015); C.pel('cromo', mole(meio([[0.63, 1.012], [0.6, 0.978]]), 0.01), -0.03, 0.014, { ch: 0.008 }); C.pel('cromo', mole(meio([[0.63, 0.915], [0.605, 0.885]]), 0.01), -0.03, 0.013, { ch: 0.008 });
      fundo(C, Q, 1); aro(C, 'cromo', Q, 0.022, -0.05, 0.013, 0.01); barras(C, 'plastico', [[0.825, 0.54, 0.525], [0.765, 0.5, 0.485]], 0.018, -0.06, -0.008); C.adesivo('gravata', 0, 0.928, 0.33, 0.117, 0.02);
      if (!pc0) { fachada(x, { furos: [L], doMeio: [G, Q] }); return simples(); }
      fachada(x, { furos: [L, N, F1], doMeio: [G, Q], baixo: [[0.72, 0.5], [0.52, 0.5]] }); C.pel('plastico', bx, -0.02, 0.03, { ch: 0.012 }); C.pel('radiador', mole(meio([[0.46, 0.625], [0.42, 0.53]]), 0.015), 0.02, 0.033); placaF(C, 0.59, 0.052);
      k.par(() => { C.pel('radiador', F1, -0.05, -0.02); C.pel('plastico', N, -0.06, -0.03); C.em3(0.78, 0.67, -0.02, () => k.neblina(0, 0, 0, 0.044, 'parab', 'cromo')); });
      C.pel('plastico', mole(meio([[0.66, 0.51], [0.56, 0.45]]), 0.02), -0.05, 0.01);
    },
    tras(x) { const { B } = x, a = B.ux(0.775), f = B.uq + 0.07; tampa(x, { cava: 1.09 }); quina(x, mole([[a, 1.215], [f, 1.205], [f - 0.01, 0.79], [a + 0.01, 0.775]], 0.03), { re: mole([[a + 0.024, 0.985], [f - 0.02, 0.985], [f - 0.02, 0.92], [a + 0.026, 0.92]], 0.01), pisca: mole([[a + 0.024, 0.905], [f - 0.022, 0.905], [f - 0.022, 0.85], [a + 0.026, 0.85]], 0.01) }); B.adesivo('gravata', 0, 1.06, 0.24, 0.085, 0.01); B.adesivo('s10', 0.52, 0.86, 0.17, 0.057, 0.008); B.adesivo('high', -0.49, 0.86, 0.27, 0.039, 0.008);
      for (const s of [1, -1]) { k.decal('x4', 0.28, 0.15, s * (hx + 0.006), 1.17, -2.25, s * Math.PI / 2); k.decal('high', 0.15, 0.022, s * (0.83), 1.46, -1.13, s * Math.PI / 2); k.placa('plastico', 1.95, 0.05, 0.012, 0.014, s * (hx + 0.002), 0.63, -0.02, s * Math.PI / 2); } },
  });
}

// ---------------------------------------------------------------- Toyota Hilux SRV 3.0 D-4D (2015): grade cromada, farol grande e claro, tomada de ar
function hilux30(k, e) {
  const hx = 0.895;
  return picape(k, e, { hx, xo: 0.918, piso: 0.47, cint: 1.235, teto: 1.78, zt: -2.72, zc: -1.05, zs: 0.5, zp0: 1.12, porta: 0.93, meio: -0.11, maca: 1.07, puxa: 'cromo', borda: 1.255, lb: 1.5, F: 2.4, yb: 0.65, yp: 0.62, rec: 0.13, aba: 0.055, estribo: 'prata', barra: 'cromo', espelho: 'cromo', junta: 0.925,
    pk: -0.3, dh: 0.095, jan: [[-0.07, 0.82, 0, 'A'], [-0.91, -0.15, 0.05, 0]], colB: [0], colA2: 0.085, vela: 0.05,
    nariz: { z: 2.39, bow: 0.13, R: 0.26, Rz: 0.36, perfil: [[0.42, -0.1], [0.55, 0.01], [0.7, 0.04], [0.84, 0.01], [1.0, -0.005], [1.12, -0.06]] },
    capo: { base: [[0, 1.242], [0.5, 1.235], [0.76, 1.205], [0.895, 1.165]], topo: [[0, 1.1], [0.4, 1.095], [0.68, 1.085], [0.895, 1.055]], cai: 1.9, res: (t, v) => 0.022 * Math.exp(-(((t - 0.4) / 0.07) ** 2)) * (1 - v ** 6) }, vincos: [[1.14, 0.01], [0.74, 0.012]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), L = molda(x, [[0.47, T(0.47) - 0.012], [0.74, T(0.74) - 0.012], [fr + 0.15, T(fr + 0.15) - 0.016], [fr + 0.09, 0.97], [0.93, 0.885], [0.6, 0.855], [0.5, 0.88]], 0.022), G = molda(x, meio([[0.44, 1.075], [0.455, 0.98], [0.395, 0.84]]), 0.03), boca = mole(meio([[0.55, 0.755], [0.48, 0.6]]), 0.035), N = mole([[0.65, 0.76], [0.82, 0.775], [0.84, 0.67], [0.69, 0.65]], 0.045);
      k.par(() => C.farol(L, { fundo: 'refletor', olhos: [[0.6, 0.965, 0.068], [0.765, 0.975, 0.055]], peças: () => { C.pel('ambar', mole([[fr - 0.02, 1.02], [fr + 0.1, 1.02], [fr + 0.06, 0.975], [fr - 0.02, 0.95]], 0.014), -0.05, -0.036); C.pel('cinza', mole([[0.52, 0.885], [0.61, 0.868], [0.88, 0.893], [0.88, 0.905], [0.61, 0.882], [0.52, 0.898]], 0.004), -0.05, -0.028); } }));
      fundo(C, G, 1); aro(C, 'cromo', G, 0.034, -0.05, 0.02, 0.013); barras(C, 'cinza', [[1.0, 0.43, 0.43], [0.945, 0.428, 0.415], [0.895, 0.405, 0.39]], 0.026, -0.06, 0.004); for (const [y, w] of [[1.015, 0.43], [0.96, 0.425], [0.91, 0.4]]) C.pel('cromo', meio([[w, y], [w, y - 0.006]]), -0.04, 0.007, { ch: 0.002 }); C.em3(0, 0.985, 0.012, () => k.decal('emblemaT', 0.2, 0.14, 0, 0, 0.012)); C.pel('cinza', mole(meio([[0.09, 1.04], [0.09, 0.93]]), 0.03), -0.05, 0.012);
      if (!pc0) { fachada(x, { furos: [L], doMeio: [G] }); return simples(); }
      fachada(x, { furos: [L, N], doMeio: [G, boca], baixo: [[0.74, 0.5], [0.5, 0.525]] }); fundo(C, boca, 1); barras(C, 'plastico', [[0.655, 0.5, 0.49]], 0.03, -0.06, -0.01); placaF(C, 0.7, 0.02);
      k.par(() => { C.pel('plastico', N, -0.06, -0.035); C.em3(0.75, 0.71, -0.018, () => k.neblina(0, 0, 0, 0.044, 'parab', 'cromo')); }); C.pel('plastico', mole(meio([[0.5, 0.53], [0.42, 0.455]]), 0.02), -0.05, 0.008);
      tomada(k, 1.88, 1.19, 0.24, 0.34, 0.052, 0.16);
    },
    tras(x) { const { B } = x, a = B.ux(0.765), f = B.uq + 0.07; tampa(x, { cava: 0 }); quina(x, mole([[a, 1.19], [f, 1.17], [f - 0.01, 0.77], [a + 0.015, 0.75]], 0.026), { re: mole([[a + 0.024, 1.02], [f - 0.02, 1.01], [f - 0.02, 0.95], [a + 0.026, 0.955]], 0.008), pisca: mole([[a + 0.024, 0.94], [f - 0.02, 0.935], [f - 0.022, 0.87], [a + 0.026, 0.875]], 0.008) }); B.pel('cromo', mole(meio([[0.32, 0.985], [0.32, 0.945]]), 0.012), 0, 0.016); B.adesivo('toyotaB', 0.5, 1.12, 0.26, 0.058, 0.008); B.adesivo('hilux', -0.5, 1.12, 0.26, 0.05, 0.008); B.adesivo('srv', -0.52, 0.84, 0.13, 0.052, 0.008); B.adesivo('d4d', 0.52, 0.84, 0.11, 0.073, 0.008);
      for (const s of [1, -1]) { k.decal('hilux', 0.22, 0.042, s * (hx + 0.006), 1.0, 0.78, s * Math.PI / 2); k.decal('x4', 0.28, 0.15, s * (hx + 0.006), 1.1, -2.22, s * Math.PI / 2); k.caixa('ambar', 0.012, 0.03, 0.05, s * (hx + 0.002), 1.01, 1.07, 0.006); } },
  });
}

// ---------------------------------------------------------------- Mitsubishi L200 Triton HPE 3.2 (2012): toda redonda, janela de trás em curva
function triton(k, e) {
  const hx = 0.885;
  return picape(k, e, { hx, xo: 0.92, piso: 0.45, cint: 1.215, teto: 1.78, zt: -2.66, zc: -1.17, jota: 0.32, pb: 0.54, zs: 0.5, zp0: 1.17, porta: 0.96, meio: -0.14, maca: 1.05, puxa: 'cromo', borda: 1.2, lb: 1.47, F: 2.36, yb: 0.65, yp: 0.6, rec: 0.14, rack: 'prata', rackH: 0.015, barra: 'cromo', espelho: 'cromo', junta: 0.925, bojo: 0.05, escultura: { quina: 0.3, largo: 0.62 },
    pk: -0.2, dh: 0.125, dr: 0.07, rr: 0.13, zT: -1.06, tomba: 0.25, jr: 0.07, sobe: 0.075, jan: [[-0.1, 0.85, 0, 'A'], [-0.86, -0.18, -0.07, 0]], vela: 0.05, cromado: 1,
    nariz: { z: 2.37, bow: 0.18, R: 0.36, Rz: 0.44, perfil: [[0.42, -0.1], [0.53, 0.02], [0.68, 0.05], [0.82, 0.03], [0.96, 0], [1.06, -0.025], [1.14, -0.09]] },
    capo: { base: [[0, 1.225], [0.5, 1.215], [0.76, 1.19], [0.885, 1.155]], topo: [[0, 1.085], [0.36, 1.09], [0.66, 1.1], [0.885, 1.09]], cai: 2, res: (t, v) => 0.026 * Math.exp(-(((t - 0.42 + 0.14 * v) / 0.09) ** 2)) * (1 - v ** 7) }, vincos: [[1.12, 0.01, 0, 0.08], [0.71, 0.009, 0.015, 0.07]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), L = molda(x, [[0.42, T(0.42) - 0.014], [0.64, T(0.64) - 0.012], [fr + 0.12, T(fr + 0.12) - 0.018], [fr + 0.07, 1.015], [0.9, 0.93], [0.66, 0.892], [0.48, 0.905]], [0.03, 0.05, 0.03, 0.04, 0.09, 0.09, 0.05]), G = molda(x, meio([[0.37, 1.065], [0.435, 0.95], [0.385, 0.9]]), 0.028), boca = mole(meio([[0.55, 0.835], [0.53, 0.7], [0.42, 0.585]]), 0.05), N = mole([[0.67, 0.79], [0.83, 0.8], [0.86, 0.69], [0.79, 0.655], [0.7, 0.665]], 0.045);
      k.par(() => C.farol(L, { fundo: 'refletor', borda: 'refletor', olhos: [[0.575, 0.998, 0.066, 'parab'], [0.735, 1.004, 0.056, 'proj']], peças: () => { C.pel('ambar', mole([[fr - 0.05, 1.075], [fr + 0.06, 1.07], [fr + 0.03, 1.025], [fr - 0.05, 0.985]], 0.02), -0.05, -0.03, { ch: 0.014 }); C.pel('refletor', mole([[0.82, 1.07], [fr - 0.07, 1.072], [fr - 0.07, 0.99], [0.83, 0.955]], 0.016), -0.05, -0.034, { ch: 0.012 }); } }));
      fundo(C, G, 1); aro(C, 'cromo', G, 0.014, -0.05, 0.012); barras(C, 'cromo', [[1.03, 0.37, 0.385], [0.985, 0.395, 0.408], [0.94, 0.41, 0.4]], 0.016, -0.06, 0.004, 0.006); C.em3(0, 0.99, 0.024, () => k.decal('mitsu', 0.19, 0.167, 0, 0, 0));
      if (!pc0) { fachada(x, { furos: [L], doMeio: [G] }); return simples(); }
      fachada(x, { furos: [L, N], doMeio: [G, boca], baixo: [[0.74, 0.5], [0.48, 0.52]] }); fundo(C, boca, 1); barras(C, 'plastico', [[0.775, 0.53, 0.525], [0.64, 0.455, 0.44]], 0.022, -0.06, -0.012); placaF(C, 0.705, 0.02);
      k.par(() => { C.pel('plastico', N, -0.06, -0.04); C.forro('plastico', N, 0.014, -0.04, 0); C.em3(0.765, 0.73, -0.03, () => k.neblina(0, 0, 0, 0.048, 'parab', 'cromo')); }); C.pel('prata', mole(meio([[0.5, 0.545], [0.4, 0.46]]), 0.035), -0.05, 0.016);
    },
    tras(x) { const { B } = x, a = B.ux(0.73), f = B.uq + 0.13; tampa(x, { cava: 0.0, degrau: 'lata' }); const L = mole([[a, 1.135], [f + 0.08, 1.12], [f + 0.13, 1.03], [f + 0.06, 0.93], [a + 0.09, 0.82], [a + 0.012, 0.815]], [0.03, 0.05, 0.07, 0.09, 0.05, 0.03]); quina(x, L, { pisca: mole([[a + 0.018, 1.122], [a + 0.1, 1.118], [a + 0.1, 1.03], [a + 0.06, 1.0], [a + 0.018, 1.01]], 0.02), re: [...Array(20)].map((_, i) => [a + 0.06 + Math.cos(i / 20 * 6.2832) * 0.036, 0.868 + Math.sin(i / 20 * 6.2832) * 0.036]) }); k.par(() => { aro(B, 'cromo', L, 0.012, -0.004, 0.026); B.pel('freio', mole([[B.uq - 0.05, 0.72], [B.uq + 0.03, 0.72], [B.uq + 0.03, 0.63], [B.uq - 0.05, 0.63]], 0.012), 0.0, 0.026); }); B.pel('cromo', mole(meio([[0.17, 1.02], [0.17, 0.985]]), 0.012), 0, 0.018); B.adesivo('mitsu', 0, 0.9, 0.15, 0.132, 0.008); B.adesivo('l200', 0.48, 1.04, 0.2, 0.05, 0.008); B.adesivo('triton', -0.46, 1.04, 0.26, 0.057, 0.008); for (const s of [1, -1]) { k.decal('triton', 0.28, 0.061, s * (hx + 0.006), 0.66, 0.72, s * Math.PI / 2); k.caixa('ambar', 0.012, 0.03, 0.05, s * (hx + 0.002), 1.0, 1.06, 0.006); } },
  });
}

// ---------------------------------------------------------------- Mitsubishi L200 Outdoor (2010): frente inclinada, dois redondos no farol, plásticos grafite
function l200(k, e) {
  const hx = 0.82; k.M.grafite.color.set('#565a5c');
  return picape(k, e, { hx, xo: 0.892, piso: 0.46, cint: 1.17, teto: 1.73, zt: -2.54, zc: -1.05, zs: 0.4, zp0: 1.1, porta: 0.93, meio: -0.13, maca: 1.02, puxa: 'plastico', borda: 1.17, lb: 1.42, F: 2.44, pb: 0.55, yb: 0.67, yp: 0.61, rec: 0.16, aba: 0.12, matAba: 'grafite', espelho: 'lata', junta: 0.925, estribo: 0, rack: 'grafite', rackH: 0.035, bojo: 0.03, escultura: { quina: 0.2, largo: 0.55, barriga: 0.8 },
    pk: -0.3, dh: 0.09, dr: 0.02, rr: 0.09, zT: -0.93, tomba: 0.22, ombro: 0.045, jr: 0.035, jan: [[-0.09, 0.8, 0, 'A'], [-0.87, -0.18, 0.06, 0]], colB: [0], vela: 0,
    nariz: { z: 2.38, bow: 0.13, R: 0.24, Rz: 0.34, perfil: [[0.42, 0], [0.76, 0.012], [0.84, 0.005], [0.95, -0.02], [1.06, -0.075], [1.12, -0.12]] },
    capo: { base: [[0, 1.185], [0.5, 1.175], [0.7, 1.15], [0.82, 1.115]], topo: [[0, 1.03], [0.36, 1.03], [0.6, 1.028], [0.82, 1.03]], cai: 1.9, res: (t, v) => 0.026 * Math.exp(-(((t - 0.6 + 0.2 * v) / 0.06) ** 2)) * (1 - v ** 7) }, vincos: [[1.085, 0.009, 0, 0.05], [0.86, 0.005]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), L = molda(x, [[0.435, T(0.435) - 0.014], [0.62, T(0.62) - 0.012], [fr + 0.1, T(fr + 0.1) - 0.018], [fr + 0.05, 0.95], [fr - 0.02, 0.835], [0.52, 0.825], [0.47, 0.86]], [0.02, 0.05, 0.03, 0.03, 0.045, 0.045, 0.03]), G = molda(x, meio([[0.36, 0.995], [0.38, 0.95], [0.32, 0.83], [0.26, 0.805]]), 0.02);
      k.par(() => C.farol(L, { fundo: 'preto', olhos: [[0.71, 0.925, 0.072, 'parab'], [0.557, 0.912, 0.052, 'parab']], peças: () => C.pel('ambar', mole([[fr - 0.02, 0.99], [fr + 0.05, 0.985], [fr + 0.02, 0.93], [fr - 0.03, 0.88]], 0.014), -0.05, -0.03, { ch: 0.012 }) }));
      // grade na cor do carro com tela e os três diamantes
      fundo(C, G, 1); aro(C, 'lata', molda(x, meio([[0.405, 1.012], [0.425, 0.945], [0.355, 0.81], [0.28, 0.782]]), 0.03), 0.045, -0.05, 0.022, 0.014); aro(C, 'preto', G, 0.008, -0.06, 0.012); barras(C, 'plastico', [[0.955, 0.36, 0.355], [0.905, 0.345, 0.335], [0.855, 0.315, 0.3]], 0.012, -0.066, -0.02); C.em3(0, 0.902, 0.03, () => k.decal('mitsu', 0.16, 0.141, 0, 0, 0));
      fachada(x, { furos: [L], doMeio: [G], baixo: pc0 ? [[0.7, 0.735]] : 0, fim: 0.735 }); tomada(k, 1.78, 1.09, 0.17, 0.32, 0.055, 0.17); if (!pc0) return simples();
      // para-choque grafite que emenda no alargador
      const Q = fr + 0.2, bo = mole(meio([[0.4, 0.725], [0.35, 0.6]]), 0.03), N = mole([[0.53, 0.715], [0.72, 0.725], [0.72, 0.62], [0.56, 0.6]], 0.035);
      C.pel('grafite', meio([...[0.835, 0.79, 0.74, 0.69, 0.64, 0.59].map(y => [Math.min(Q + 0.1, x.arco(y) + 0.012), y]), [x.arco(0.56) - 0.02, 0.56], [0.72, 0.51], [0.45, 0.515]]), -0.06, 0.07, { ch: 0.03, furos: [bo, N, N.map(([u, y]) => [-u, y])] }); C.pel('radiador', bo, -0.02, 0.01); C.folha('tela', -0.36, 0.36, 0.61, 0.715, 0.014); C.pel('grafite', mole(meio([[0.38, 0.675], [0.37, 0.65]]), 0.006), 0, 0.05); placaF(C, 0.7, 0.075); C.fio('radiador', [[-0.62, 0.775], [0.62, 0.775]], 0.004, 0.07);
      k.par(() => { C.pel('radiador', N, 0.0, 0.02); C.em3(0.635, 0.665, 0.03, () => k.neblina(0, 0, 0, 0.045, 'parab', 'cinza')); });
      C.pel('prata', mole(meio([[0.5, 0.535], [0.42, 0.455]]), 0.025), -0.04, 0.05, { ch: 0.012 }); for (const i of [-1.5, -0.5, 0.5, 1.5]) C.pel('radiador', mole([[i * 0.17 - 0.05, 0.515], [i * 0.17 + 0.05, 0.515], [i * 0.17 + 0.04, 0.48], [i * 0.17 - 0.04, 0.48]], 0.01), 0.045, 0.053);
    },
    tras(x) { const { B } = x, a = B.ux(0.7), f = B.uq + 0.16, L = mole([[a, 1.12], [f - 0.05, 1.11], [f, 1.02], [f - 0.06, 0.9], [f - 0.09, 0.78], [a + 0.01, 0.77]], [0.02, 0.03, 0.05, 0.05, 0.03, 0.02]); tampa(x, { cava: 1.02, degrau: 'grafite', u: B.ux(0.69) });
      // lanterna: moldura grafite pontuda com os redondos dentro
      k.par(() => { const y1 = 1.175, g = B.uq + 0.17, u = B.ux(0.695); B.pel('lata', [[u, y1], [g, y1], [g, 0.62], [u, 0.62]], -0.05, 0.002, { ch: 0.002 }); B.pel('grafite', L, -0.01, 0.014, { ch: 0.006 }); for (const [y, r, m] of [[1.04, 0.052, 'freio'], [0.935, 0.044, 'branco'], [0.845, 0.04, 'ambar']]) B.em3(a + 0.066, y, 0.014, () => { k.torno3('cromo', [[r * 1.02, -0.004], [r * 1.1, 0.008], [r * 1.18, 0.004], [r * 1.2, -0.004]], 36, 1); k.torno3(m, [...Array(7)].map((_, i) => { const q = 1e-4 + r * i / 6; return [q, 0.014 * (1 - (q / r) ** 2)]; }), 32, 1.5); }); });
      B.adesivo('mitsu', 0, 0.93, 0.13, 0.114, 0.008); B.adesivo('l200', -0.46, 0.93, 0.24, 0.06, 0.008); B.adesivo('outdoor', 0.45, 0.93, 0.3, 0.047, 0.008);
      k.par(() => { for (const [a, b] of [[0.915, -0.12], [-0.145, -0.9], [-2.12, -2.36]]) k.caixa('grafite', 0.03, 0.09, a - b, hx - 0.002, 0.78, (a + b) / 2, 0.012);
        k.fio('preto', [[hx - 0.16, 0.45, 0.98], [hx + 0.05, 0.415, 0.86], [hx + 0.05, 0.415, -0.86], [hx - 0.16, 0.45, -0.98]], 0.036, 14); k.caixa('plastico', 0.07, 0.01, 1.3, hx + 0.05, 0.452, 0, 0.004); k.caixa('ambar', 0.014, 0.034, 0.075, hx + 0.004, 1.0, 1.03, 0.007);
        // santantônio curto encostado na cabine e a asa do teto
        k.fio('grafite', [[0.71, 1.19, -1.17], [0.63, 1.56, -1.16], [0.54, 1.64, -1.16], [0, 1.655, -1.16]], 0.034, 12); k.fio('grafite', [[0.635, 1.53, -1.17], [0.71, 1.19, -1.52]], 0.028, 12); k.caixa('grafite', 0.09, 0.028, 0.44, 0.71, 1.196, -1.34, 0.012); });
      k.loft('grafite', [[-0.86, 1.0, 1.775], [-0.92, 1.08, 1.79], [-1.02, 1.08, 1.786], [-1.06, 1.04, 1.776]].map(([z, w, y]) => ({ z, p: secao(w, y - 0.018, y + 0.018, 0.016, 0.01) })), 0.7); k.par(() => k.caixa('grafite', 0.05, 0.07, 0.12, 0.44, 1.745, -0.9, 0.015)); k.caixa('freio', 0.24, 0.016, 0.01, 0, 1.776, -1.062, 0.004);
      for (const s of [1, -1]) k.decal('outdoor', 0.36, 0.057, s * (hx + 0.015), 0.78, 0.42, s * Math.PI / 2); },
  });
}

// ---------------------------------------------------------------- Mitsubishi L200 Triton Savana 2.4 (linha 2024): amarela, com moldura, para-choque e alargadores de plástico fosco, snorkel e plataforma no teto
// tubo achatado que segue pontos no plano da lateral: [z, y, x do meio, meia largura no plano, meia espessura]
const faixa3 = (k, m, L, ang = 0.9) => { const c = (a, b, t) => a + (b - a) * t, Q = []; for (let i = 0; i < L.length - 1; i++) for (let j = 0; j < 5; j++) { const t = j / 5, A = L[Math.max(0, i - 1)], B = L[i], C = L[i + 1], D = L[Math.min(L.length - 1, i + 2)]; Q.push(B.map((_, e) => 0.5 * (2 * B[e] + (C[e] - A[e]) * t + (2 * A[e] - 5 * B[e] + 4 * C[e] - D[e]) * t * t + (3 * B[e] - A[e] - 3 * C[e] + D[e]) * t ** 3))); } Q.push(L.at(-1)); const N = 20, p = [], P = Q.map((q, i) => { const u = Q[Math.max(0, i - 1)], v = Q[Math.min(Q.length - 1, i + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, nz = -(v[1] - u[1]) / l, ny = (v[0] - u[0]) / l; return [...Array(N + 1)].map((_, j) => { const w = j / N * Math.PI * 2, s = Math.sign(Math.cos(w)) * Math.abs(Math.cos(w)) ** 0.55, r = Math.sign(Math.sin(w)) * Math.abs(Math.sin(w)) ** 0.55; return [q[2] + r * q[4], q[1] + ny * s * q[3], q[0] + nz * s * q[3]]; }); }); for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < N; j++) p.push(...P[i][j], ...P[i + 1][j], ...P[i][j + 1], ...P[i][j + 1], ...P[i + 1][j], ...P[i + 1][j + 1]); for (const e of [P[0], P.at(-1)]) for (let j = 1; j < N - 1; j++) p.push(...e[0], ...e[j], ...e[j + 1]); k.bota(m, geo(p, ang)); };
function tritonS(k, e) {
  const hx = 0.888; k.M.grafite.color.set('#434547'); k.M.grafite.roughness = 0.82;
  return picape(k, e, { hx, xo: 0.952, piso: 0.46, cint: 1.25, teto: 1.79, zt: -2.72, zc: -1.16, jota: 0.3, pb: 0.55, zs: 0.52, zp0: 1.17, porta: 0.96, meio: -0.12, maca: 1.085, puxa: 'lata', borda: 1.285, lb: 1.49, F: 2.46, yb: 0.6, yp: 0.62, rec: 0.12, espelho: 'vidroE', junta: 0.925, aba: 0.115, matAba: 'grafite', abaChata: 1, bojo: 0.055, escultura: { quina: 0.4, largo: 0.7 },
    pk: -0.2, dh: 0.11, dr: 0.055, rr: 0.14, zT: -0.98, tomba: 0.24, jr: 0.05, sobe: 0.05, jan: [[-0.09, 0.85, 0, 'A'], [-0.93, -0.16, 0.15, 0]], vela: 0.05,
    nariz: { z: 2.45, bow: 0.1, R: 0.17, Rz: 0.23, perfil: [[0.4, -0.1], [0.5, 0.0], [0.62, 0.04], [0.72, 0.045], [0.9, 0.03], [1.02, 0.005], [1.16, -0.01], [1.24, -0.05]] },
    capo: { base: [[0, 1.262], [0.5, 1.255], [0.76, 1.23], [0.888, 1.2]], topo: [[0, 1.185], [0.36, 1.185], [0.66, 1.176], [0.888, 1.15]], cai: 3, res: (t, v) => 0.03 * Math.exp(-(((t - 0.45) / 0.06) ** 2)) * (1 - v ** 7) + (t < 0.4 ? 0.012 * (1 - v ** 8) : 0) }, vincos: [[1.165, 0.013, 0.006, 0.07], [0.775, 0.012, 0.035, 0.07]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), L = molda(x, [[0.565, T(0.56) - 0.022], [0.76, T(0.76) - 0.022], [fr + 0.115, T(fr + 0.115) - 0.026], [fr + 0.09, 1.09], [0.92, 1.05], [0.66, 1.005], [0.485, 0.985], [0.5, 1.03]], 0.008);
      const G = molda(x, meio([[0.545, T(0.4) - 0.012], [0.468, 1.02], [0.45, 0.965]]), 0.012), vao = mole(meio([[0.6, 0.94], [0.6, 0.66]]), 0.01), boca = mole(meio([[0.44, 0.87], [0.505, 0.79], [0.47, 0.685]]), 0.014), N = mole([[0.785, 0.9], [0.915, 0.905], [0.94, 0.87], [0.94, 0.715], [0.925, 0.695], [0.86, 0.75], [0.815, 0.795]], 0.01);
      const led = P => C.pel('led', mole(P, 0.003), -0.045, -0.022, { ch: 0.003 });
      k.par(() => C.farol(L, { olhos: [[0.74, 1.075, 0.03, 'proj'], [0.83, 1.088, 0.028, 'proj'], [0.915, 1.1, 0.024, 'parab']], pisca: mole([[fr + 0.01, 1.125], [fr + 0.08, 1.12], [fr + 0.07, 1.105], [fr + 0.01, 1.095]], 0.005), peças: () => { for (const d of [0, 0.075]) { led([[0.535 + d, 1.022 + d * 0.12], [0.55 + d, 1.022 + d * 0.12], [0.6 + d, 1.108 + d * 0.1], [0.585 + d, 1.108 + d * 0.1]]); led([[0.535 + d, 1.022 + d * 0.12], [0.6 + d, 1.034 + d * 0.12], [0.603 + d, 1.022 + d * 0.12], [0.538 + d, 1.01 + d * 0.12]]); } }, filete: mole([[0.7, 1.036], [0.92, 1.066], [fr + 0.06, 1.09], [fr + 0.06, 1.082], [0.92, 1.057], [0.7, 1.027]], 0.002) }));
      // grade de cima: fundo preto e duas barras largas de plástico
      fundo(C, G, 1); barras(C, 'plastico', [[1.122, 0.515, 0.495]], 0.044, -0.06, 0.004, 0.01); barras(C, 'plastico', [[1.05, 0.482, 0.468]], 0.036, -0.06, 0.01, 0.01); barras(C, 'preto', [[1.086, 0.49, 0.485], [1.012, 0.465, 0.46]], 0.01, -0.06, -0.018, 0.003);
      if (!pc0) { fachada(x, { furos: [L], doMeio: [G] }); C.em3(0, 1.05, 0.03, () => k.decal('mitsu', 0.2, 0.176, 0, 0, 0)); return simples(); }
      fachada(x, { furos: [L, N], doMeio: [G, vao], baixo: [[0.9, 0.64], [0.6, 0.645]], fim: 0.64 });
      // escudo fosco: barra embaixo da grade, colunas inclinadas dos lados e a boca de colmeia no meio
      C.pel('grafite', meio([[0.462, 0.985], [0.6, 0.985], [0.655, 0.93], [0.67, 0.89], [0.67, 0.76], [0.72, 0.705], [0.93, 0.655], [0.93, 0.62], [0.5, 0.6]]), -0.05, 0.042, { ch: 0.02, furos: [boca] });
      C.fio('plastico', [[0.655, 0.93], [0.67, 0.89], [0.67, 0.76], [0.72, 0.705], [0.93, 0.655]], 0.006, 0.02); C.fio('plastico', [[-0.655, 0.93], [-0.67, 0.89], [-0.67, 0.76], [-0.72, 0.705], [-0.93, 0.655]], 0.006, 0.02);
      C.pel('radiador', boca, -0.05, -0.035); for (let l = 0; l < 6; l++) for (let c = -5; c <= 5; c++) { const u = (c + (l % 2) / 2) * 0.092, y = 0.852 - l * 0.031; if (Math.abs(u) > (y > 0.79 ? 0.43 : 0.45) - 0.02) continue; C.pel('plastico', mole([[u - 0.043, y + 0.006], [u - 0.03, y + 0.013], [u + 0.03, y + 0.013], [u + 0.043, y + 0.006], [u + 0.043, y - 0.001], [u + 0.03, y + 0.006], [u - 0.03, y + 0.006], [u - 0.043, y - 0.001]], 0.002), -0.05, 0.006, { ch: 0.002 }); }
      placaF(C, 0.865, 0.052); C.em3(0, 1.03, 0.05, () => k.decal('mitsu', 0.2, 0.176, 0, 0, 0));
      // caixa vertical do farol de neblina
      k.par(() => { C.pel('preto', N, -0.07, -0.05); C.forro('radiador', N, 0.012, -0.05, 0); for (const [y, h] of [[0.866, 0.046], [0.808, 0.05], [0.748, 0.05]]) C.pel('refletor', mole([[0.835 - (y > 0.85 ? 0.03 : 0), y + h / 2], [0.925, y + h / 2], [0.925, y - h / 2], [0.845 + (y < 0.76 ? 0.02 : -0.01), y - h / 2]], 0.006), -0.055, -0.03, { ch: 0.01 }); C.em3(0.885, 0.808, -0.028, () => k.neblina(0, 0, 0, 0.026, 'proj', 'cromo')); C.pel('vidro', N, -0.006, 0.003, { ch: 0.004 }); });
      // para-choque de baixo: pontas grossas que emendam no alargador e protetor preto brilhante no meio
      const Q = fr + 0.24, ar = y => Math.min(Q, x.arco(y) + 0.014); C.pel('grafite', meio([[0.44, 0.635], [0.56, 0.648], [0.9, 0.665], ...[0.65, 0.6, 0.55, 0.5].map(y => [ar(y), y]), [ar(0.47) - 0.02, 0.465], [0.66, 0.45], [0.56, 0.485], [0.44, 0.545]]), -0.06, 0.075, { ch: 0.026 });
      C.pel('vidroE', mole(meio([[0.5, 0.56], [0.44, 0.49]]), 0.014), -0.04, 0.05, { ch: 0.012 }); C.pel('radiador', mole(meio([[0.46, 0.485], [0.4, 0.42]]), 0.01), -0.06, 0.0); barras(C, 'plastico', [[0.455, 0.42]], 0.012, -0.05, 0.01);
    },
    tras(x) { const { B, D } = x, a = B.ux(0.765), f = B.uq + 0.1; tampa(x, { cava: 1.06, degrau: 'grafite', alca: 'lata' }); const L = mole([[a, 1.245], [f + 0.02, 1.225], [f - 0.03, 1.0], [f - 0.02, 0.8], [a + 0.03, 0.775], [a + 0.02, 1.0]], 0.02); quina(x, L, { escuro: 1, re: mole([[a + 0.04, 0.93], [f - 0.045, 0.93], [f - 0.045, 0.87], [a + 0.04, 0.87]], 0.008), pisca: mole([[a + 0.04, 0.86], [f - 0.045, 0.86], [f - 0.04, 0.805], [a + 0.045, 0.805]], 0.008) });
      B.adesivo('mitsubishi', 0, 0.95, 0.56, 0.06, 0.008); B.adesivo('savana', 0.47, 0.83, 0.3, 0.05, 0.008); B.adesivo('triton', -0.47, 0.83, 0.26, 0.057, 0.008);
      // faixa 4x4 na soleira das portas e o nome no canto da caçamba
      for (const s of [1, -1]) { k.decal('faixaS', 1.62, 0.152, s * (hx + 0.006), 0.63, 0.09, s * Math.PI / 2); k.decal('savana', 0.3, 0.05, s * (hx + 0.006), 1.235, -2.4, s * Math.PI / 2); }
      // plataforma de aço no teto: laterais furadas, travessas e o defletor inclinado na frente
      if (['te0', 'te3'].includes(k.e.m.teto) && k.e.m.bagageiro === 'ba0') { const y = D.teto + 0.055, z0 = -0.92, z1 = 0.36, w = 0.6; k.par(() => { const S = new THREE.Shape(); S.moveTo(z0, y); S.lineTo(z1, y); S.lineTo(z1 - 0.1, y + 0.095); S.lineTo(z0 + 0.03, y + 0.095); S.closePath(); for (let i = 0; i < 4; i++) { const a = z0 + 0.1 + i * 0.27, h = new THREE.Path(); h.moveTo(a, y + 0.026); h.lineTo(a + 0.03, y + 0.07); h.lineTo(a + 0.22, y + 0.07); h.lineTo(a + 0.19, y + 0.026); h.closePath(); S.holes.push(h); } k.chapa('plastico', S, w, 0.014); k.caixa('plastico', 0.05, 0.014, z1 - z0 - 0.04, w - 0.02, y + 0.004, (z0 + z1) / 2, 0.004); for (const z of [z1 - 0.2, z0 + 0.12]) { k.caixa('preto', 0.03, 0.085, 0.07, w - 0.06, y - 0.036, z, 0.008); } });
        for (let i = 0; i < 9; i++) k.caixa('plastico', w * 2 - 0.03, 0.016, 0.06, 0, y + 0.006, z0 + 0.05 + i * 0.145, 0.005); k.loft('plastico', [[z1 + 0.012, y - 0.028, y - 0.016], [z1 - 0.095, y + 0.086, y + 0.098]].map(([z, a, b]) => ({ z, p: [[-w, a], [w, a], [w, b], [-w, b], [-w, a]] })), 0.4); k.caixa('plastico', w * 2 - 0.02, 0.085, 0.014, 0, y + 0.05, z0 + 0.03, 0.004); }
    },
    // snorkel que sai do para-lama direito, sobe colado na coluna e deita em cima do teto
    mais: { snork: () => { const X = y => hx - 0.05 - 0.24 * (y - 1.25); const L = [[1.5, 1.035, hx - 0.005, 0.03, 0.02], [1.4, 1.085, hx + 0.012, 0.075, 0.032], [1.24, 1.165, hx + 0.012, 0.1, 0.04], [1.09, 1.27, X(1.27) + 0.045, 0.085, 0.045], [0.9, 1.43, X(1.43) + 0.036, 0.062, 0.042], [0.68, 1.62, X(1.62) + 0.03, 0.056, 0.04], [0.5, 1.735, X(1.72) + 0.02, 0.055, 0.042], [0.32, 1.785, X(1.74) + 0.012, 0.052, 0.046], [0.17, 1.797, X(1.74) + 0.012, 0.047, 0.046]].map(([z, y, x, a, b]) => [z, y, -x, a, b]); faixa3(k, 'grafite', L); for (const [z, y] of [[1.33, 1.13], [1.16, 1.21]]) k.tubo('preto', [-hx - 0.045, y, z], [-hx - 0.056, y, z], 0.009, 10); k.caixa('radiador', 0.06, 0.07, 0.012, -(X(1.74) + 0.012), 1.798, 0.166, 0.004); } },
  });
}

// ---------------------------------------------------------------- Nissan Frontier SV Attack 2.5 (D40, 2014): grade de três partes, para-lama musculoso
function frontier40(k, e) {
  const hx = 0.898;
  return picape(k, e, { hx, xo: 0.93, piso: 0.47, cint: 1.215, teto: 1.765, zt: -2.65, zc: -1.08, zs: 0.52, zp0: 1.17, porta: 0.96, meio: -0.06, maca: 1.05, puxa: 'lata', borda: 1.255, lb: 1.51, F: 2.45, yb: 0.65, yp: 0.61, rec: 0.06, aba: 0.085, rack: 'prata', rackH: 0.035, barra: 'preto', espelho: 'lata', junta: 0.925,
    pk: -0.3, dh: 0.09, jan: [[-0.02, 0.86, 0, 'A'], [-0.92, -0.1, 0.02, 0]], colB: [0], colA2: 0.085, jr: 0.02,
    nariz: { z: 2.42, bow: 0.09, R: 0.18, Rz: 0.24, perfil: [[0.42, -0.08], [0.54, 0.01], [0.7, 0.04], [0.79, 0.005], [1.0, -0.01], [1.13, -0.04]] },
    capo: { base: [[0, 1.225], [0.5, 1.215], [0.76, 1.185], [0.898, 1.15]], topo: [[0, 1.105], [0.4, 1.1], [0.7, 1.085], [0.898, 1.055]], cai: 2.6, res: (t, v) => (t < 0.36 ? 0.022 : 0.022 * Math.exp(-(((t - 0.36) / 0.05) ** 2))) * (1 - v ** 8) }, vincos: [[1.115, 0.01], [0.72, 0.012]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), L = molda(x, [[0.53, T(0.53) - 0.014], [0.76, T(0.76) - 0.014], [fr + 0.09, T(fr + 0.09) - 0.018], [fr + 0.07, 0.95], [0.86, 0.86], [0.575, 0.84]], 0.02), G = molda(x, meio([[0.5, 1.08], [0.54, 0.84]]), 0.018), boca = mole(meio([[0.5, 0.72], [0.44, 0.585]]), 0.025), N = mole([[0.62, 0.725], [0.8, 0.73], [0.82, 0.62], [0.66, 0.6]], 0.045);
      k.par(() => C.farol(L, { fundo: 'refletor', olhos: [[0.665, 0.94, 0.076], [0.812, 0.99, 0.036]], peças: () => { C.pel('ambar', mole([[fr - 0.04, 1.04], [fr + 0.06, 1.025], [fr + 0.05, 0.95], [fr - 0.04, 0.9]], 0.014), -0.05, -0.036); } }));
      // colmeia cromada em três janelas, com as escoras largas
      C.pel('radiador', G, -0.1, -0.06, { ch: 0.001 }); for (let s = -1; s < 2; s += 2) for (let i = -9; i < 10; i++) { const u0 = i * 0.075, P = []; for (let q = 0; q <= 6; q++) { const y = 0.845 + q * 0.0375, u = u0 + s * (q * 0.0375 - 0.11); if (Math.abs(u) < 0.49 + (1.08 - y) * 0.14) P.push([u, y]); } if (P.length > 1) C.fio('prata', P, 0.0075, -0.035, 5); }
      aro(C, 'cromo', G, 0.018, -0.05, 0.012, 0.008); k.par(() => C.pel('cromo', mole([[0.155, 1.075], [0.225, 1.075], [0.305, 0.845], [0.225, 0.845]], 0.006), -0.06, 0.014, { ch: 0.01 })); C.em3(0, 0.96, 0.006, () => k.tubo('cromo', [0, 0, -0.06], [0, 0, 0.008], 0.08, 28)); C.adesivo('nissan', 0, 0.96, 0.18, 0.152, 0.018);
      if (!pc0) { fachada(x, { furos: [L], doMeio: [G] }); return simples(); }
      fachada(x, { furos: [L, N], doMeio: [G, boca], baixo: [[0.72, 0.5], [0.46, 0.52]] }); C.fio('lata', [[-fr, 0.785], [0, 0.785], [fr, 0.785]], 0.014, 0.004); fundo(C, boca, 1); barras(C, 'plastico', [[0.65, 0.48, 0.47]], 0.026, -0.06, -0.01); placaF(C, 0.66, 0.02);
      k.par(() => { C.pel('plastico', N, -0.06, -0.04); C.em3(0.725, 0.668, -0.02, () => k.neblina(0, 0, 0, 0.047, 'parab', 'cromo')); }); C.pel('prata', mole(meio([[0.56, 0.52], [0.48, 0.445]]), 0.02), -0.05, 0.012);
    },
    tras(x) { const { B } = x, a = B.ux(0.775), f = B.uq + 0.045; tampa(x, { cava: 0.0 }); B.fio('lata', [[-0.62, 1.06], [0.62, 1.06]], 0.01, 0.003); B.fio('lata', [[-0.62, 0.8], [0.62, 0.8]], 0.01, 0.003); quina(x, mole([[a, 1.2], [f, 1.19], [f, 0.77], [a, 0.76]], 0.018), { re: mole([[a + 0.014, 0.93], [f - 0.012, 0.93], [f - 0.012, 0.86], [a + 0.014, 0.86]], 0.006), pisca: mole([[a + 0.014, 0.85], [f - 0.012, 0.85], [f - 0.012, 0.79], [a + 0.014, 0.79]], 0.006) }); B.adesivo('frontier', 0.42, 0.86, 0.4, 0.064, 0.008); B.adesivo('nissan', 0, 1.13, 0.13, 0.11, 0.008); B.adesivo('attack', -0.5, 0.86, 0.22, 0.049, 0.008); for (const s of [1, -1]) k.decal('attack', 0.46, 0.102, s * (hx + 0.006), 1.1, -2.12, s * Math.PI / 2); },
  });
}

// ---------------------------------------------------------------- Nissan Frontier LE 2.3 biturbo (D23, 2019): grade em V cromada e farol grande espichado
function frontier23(k, e) {
  const hx = 0.9;
  return picape(k, e, { hx, xo: 0.922, piso: 0.475, cint: 1.265, teto: 1.81, zt: -2.67, zc: -1.08, zs: 0.5, zp0: 1.15, porta: 0.95, meio: -0.1, maca: 1.09, puxa: 'cromo', borda: 1.3, lb: 1.52, F: 2.46, yb: 0.66, yp: 0.63, rec: 0.13, aba: 0.06, rack: 'prata', rackH: 0.045, barra: 'cromo', espelho: 'cromo', estribo: 'prata', junta: 0.925,
    pk: -0.28, dh: 0.105, dr: 0.035, tomba: 0.22, jan: [[-0.07, 0.84, 0, 'A'], [-0.93, -0.15, 0.1, 0]], vela: 0.05, cromado: 1, jr: 0.035,
    nariz: { z: 2.43, bow: 0.14, R: 0.26, Rz: 0.34, perfil: [[0.42, -0.1], [0.56, 0.01], [0.74, 0.045], [0.9, 0.02], [1.05, 0], [1.16, -0.05]] },
    capo: { base: [[0, 1.275], [0.5, 1.262], [0.78, 1.235], [0.9, 1.2]], topo: [[0, 1.14], [0.4, 1.14], [0.7, 1.125], [0.9, 1.095]], cai: 2.1, res: (t, v) => 0.034 * Math.exp(-(((t - 0.52 + 0.14 * v) / 0.075) ** 2)) * (1 - v ** 7) }, vincos: [[1.17, 0.014, -0.012], [0.74, 0.01, 0.015]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), L = molda(x, [[0.46, T(0.46) - 0.012], [0.74, T(0.74) - 0.012], [fr + 0.12, T(fr + 0.12) - 0.02], [fr + 0.07, 1.03], [0.92, 0.96], [0.7, 0.93], [0.52, 0.9], [0.475, 0.94]], 0.016), G = molda(x, meio([[0.43, T(0.3) - 0.016], [0.45, 0.96], [0.4, 0.845]]), 0.025), boca = mole(meio([[0.56, 0.745], [0.47, 0.6]]), 0.03), N = mole([[0.67, 0.815], [0.92, 0.835], [0.93, 0.74], [0.86, 0.665], [0.72, 0.655]], 0.03);
      k.par(() => C.farol(L, { fundo: 'refletor', olhos: [[0.6, 1.02, 0.056], [0.74, 1.03, 0.048]], peças: () => { C.pel('cinza', mole([[0.665, 1.1], [0.675, 1.1], [0.675, 0.945], [0.665, 0.945]], 0.002), -0.05, -0.028); C.pel('ambar', mole([[fr - 0.0, 1.08], [fr + 0.08, 1.07], [fr + 0.05, 1.04], [fr - 0.0, 1.0]], 0.008), -0.05, -0.036); }, filete: mole([[0.49, 1.09], [0.505, 1.09], [0.505, 0.945], [0.54, 0.92], [0.7, 0.947], [0.92, 0.982], [0.92, 0.97], [0.7, 0.935], [0.53, 0.906], [0.49, 0.935]], 0.004) }));
      fundo(C, G, 1); barras(C, 'plastico', [[1.075, 0.33, 0.33], [1.03, 0.33, 0.33], [0.985, 0.33, 0.33], [0.94, 0.33, 0.32], [0.895, 0.31, 0.3]], 0.016, -0.065, 0.0);
      C.pel('cromo', mole([[-0.435, 1.105], [-0.325, 1.105], [-0.335, 0.985], [-0.285, 0.875], [0.285, 0.875], [0.335, 0.985], [0.325, 1.105], [0.435, 1.105], [0.455, 0.965], [0.4, 0.84], [-0.4, 0.84], [-0.455, 0.965]], 0.014), -0.05, 0.024, { ch: 0.014 }); k.par(() => C.pel('radiador', mole([[0.375, 1.08], [0.39, 1.08], [0.405, 0.965], [0.375, 0.9], [0.36, 0.9], [0.385, 0.965]], 0.004), 0.015, 0.026)); C.em3(0, 0.99, 0.008, () => k.tubo('cromo', [0, 0, -0.06], [0, 0, 0.008], 0.09, 28)); C.adesivo('nissan', 0, 0.99, 0.2, 0.168, 0.02);
      if (!pc0) { fachada(x, { furos: [L], doMeio: [G] }); return simples(); }
      fachada(x, { furos: [L, N], doMeio: [G, boca], baixo: [[0.72, 0.51], [0.48, 0.54]] }); fundo(C, boca, 1); barras(C, 'plastico', [[0.665, 0.51, 0.5]], 0.02, -0.06, -0.01); placaF(C, 0.69, 0.03);
      k.par(() => { C.pel('plastico', N, -0.06, -0.035); C.em3(0.8, 0.735, -0.018, () => k.neblina(0, 0, 0, 0.042, 'parab', 'cromo')); C.pel('cromo', mole([[0.67, 0.812], [0.92, 0.832], [0.92, 0.812], [0.705, 0.793], [0.735, 0.675], [0.718, 0.662]], 0.006), -0.035, 0.008, { ch: 0.006 }); }); C.pel('prata', mole(meio([[0.52, 0.548], [0.42, 0.465]]), 0.025), -0.05, 0.012);
    },
    tras(x) { const { B } = x, a = B.ux(0.775), f = B.uq + 0.11; tampa(x, { cava: 1.06 }); quina(x, mole([[a, 1.235], [f, 1.215], [f - 0.05, 1.02], [f - 0.05, 0.82], [a + 0.02, 0.79]], 0.025), { re: mole([[a + 0.024, 1.0], [f - 0.065, 1.0], [f - 0.065, 0.93], [a + 0.026, 0.925]], 0.01), pisca: mole([[a + 0.024, 0.915], [f - 0.065, 0.92], [f - 0.065, 0.865], [a + 0.028, 0.86]], 0.01) }); B.adesivo('frontier', 0.45, 0.9, 0.42, 0.067, 0.008); B.adesivo('nissan', 0, 1.12, 0.16, 0.135, 0.012); },
  });
}

// ================================================================ Jipes fechados, com a mesma pele curva
export function jipao(k, e, D) {
  const pc0 = e.m.parachoque === 'pc0', { hx, piso, cint, F } = D, ez = e.entre / 2, yR = e.r0 + 0.01, rx = D.rx || e.r0 + 0.095, ry = D.ry || e.r0 + 0.08, pb = D.pb || piso + 0.03, rec = D.rec || 0;
  const C = new Casco(k, { hx, ...D.nariz }), B = new Casco(k, { hx, dir: -1, z: -D.zt, bow: 0.02, R: 0.1, Rz: 0.1, ...D.rabo }), a0 = Math.asin((piso - yR) / ry), c = Math.cos(a0) * rx, ab = Math.asin((pb - yR) / ry), cb = Math.cos(ab) * rx;
  const cp = capo(k, C, { z0: D.zp0, ...D.capo }), arco = y => C.uz(ez + (rx - 0.012) * Math.sqrt(Math.max(0, 1 - ((y - yR) / ry) ** 2))), zl = C.zq - rec, yf = Math.max(D.yf || 0.55, yR + ry * Math.sqrt(Math.max(0, 1 - ((zl - ez) / rx) ** 2)) + 0.004), an = Math.asin(Math.min(1, (yf - yR) / ry)), zr = -B.zq, dentro = zl - ez < rx;
  const S = new THREE.Shape(); S.moveTo(zl, yf); S.lineTo(zl, rec ? cp.lado(zl) : cp.P(1, 1)[1] + 0.02); for (const q of cp.linha) if (q[0] < zl - 0.02) S.lineTo(...q); S.lineTo(D.zp0 - 0.05, cint); S.lineTo(zr, cint); S.lineTo(zr, pb); S.lineTo(-ez - cb, pb); S.absellipse(-ez, yR, rx, ry, Math.PI - ab, a0, true); S.lineTo(ez - c, piso); S.absellipse(ez, yR, rx, ry, Math.PI - a0, dentro ? an : Math.asin((yf - yR) / ry), true); S.closePath();
  k.par(() => {
    k.chapa('lata', S, hx, 0.03); if (D.caixaR !== 0) k.caixa(D.aba === 0 ? 'preto' : 'lata', 0.2, 0.26, 0.9, hx - 0.13, piso + 0.24, -ez, 0.05); abas(k, D, { ez, yR, rx, ry, a0 }); estribo(k, D, ez, c); retro(k, D); k.caixa('preto', 0.03, 0.09, 2 * (ez - c) - 0.02, hx - 0.03, piso - 0.03, 0, 0.012); k.gancho(0.34, D.yb - 0.14, F - 0.04);
    const X = hx + 0.004, zp = D.porta, zm = D.meio, y0 = piso + 0.04; k.risco([[zp, cint - 0.01], [zp + 0.012, y0 + 0.06], [zp - 0.03, y0], [zm + 0.03, y0], [zm, y0 + 0.04], [zm, cint - 0.01]], X);
    if (D.fundo) k.risco([[zm - 0.012, y0 + 0.01], [-ez + c + 0.04, y0 + 0.01], [-ez + c - 0.03, y0 + 0.12], [D.fundo, yR + ry + 0.05], [D.fundo, cint - 0.01]], X);
    for (const z of D.fundo ? [zm + 0.13, D.fundo + 0.13] : [zm + 0.13]) { puxador(k, D.puxa || 'lata', hx + 0.002, D.maca, z); }
    k.caixa('couro', 0.6, 0.13, 0.42, 0.32, piso + 0.29, D.banco2 ?? zm - 0.42, 0.05); { const g = new THREE.BoxGeometry(0.6, 0.46, 0.1); g.rotateX(-0.14); g.translate(0.32, piso + 0.54, (D.banco2 ?? zm - 0.42) - 0.22); k.bota('couro', g); }
    if (D.rack && !D.jan && ['te0', 'te3'].includes(e.m.teto) && e.m.bagageiro === 'ba0') { const y = D.teto + 0.045, x = D.lb / 2 - 0.07, a = D.zs - 0.14, b = D.zt + 0.2; k.fio(D.rack, [[x, y - 0.05, a], [x, y + 0.012, a - 0.12], [x, y + 0.012, b + 0.14], [x, y - 0.05, b]], 0.017, 10); k.caixa(D.rack, 0.03, 0.06, 0.07, x, y - 0.02, (a + b) / 2, 0.01); }
  });
  for (const s of [1, -1]) { const f = D.junta || 0.86; k.risco3([...Array(33)].map((_, i) => { const q = cp.P(s * (f[1] ? f[0] + (f[1] - f[0]) * i / 32 : f), i / 32 * 0.975); return [q[0], q[1] + 0.0045, q[2]]; })); }
  k.caixa('plastico', hx * 1.62, 0.014, 0.12, 0, reta(D.capo.base, 0) + 0.004, D.zp0 - 0.03, 0.005); k.loft('lata', [[D.zp0 - 0.1, hx * 2 - 0.06], [D.zp0 + 0.01, hx * 2 - 0.03]].map(([z, w]) => ({ z, p: secao(w, cint - 0.2, reta(D.capo.base, 0.5) - 0.006, 0.07, 0.012) })), 0.6);
  k.caixa('preto', hx * 1.5, 0.46, 0.05, 0, D.meiaF || 0.8, C.zq - 0.02, 0);
  // pele de trás numa peça só, até embaixo
  B.pel('lata', meio([[B.uq + 0.01, cint], [B.uq + 0.01, pb]]), -0.04, 0.002, { ch: 0.002 }); k.caixa('lata', hx * 2 - 0.2, 0.03, 0.08, 0, cint - 0.012, D.zt + 0.05, 0.01);
  const x = { k, e, D, C, B, arco, pc0, ez, cp, yf, rec, pb, simples: () => k.caixa('preto', hx * 1.5, 0.16, 0.1, 0, D.yb, C.zq + 0.06, 0.02) }; D.frente(x); D.tras(x); molde(k, { bojo: 0.02, borda: cint, ...D }, { ez, yR, rx, ry });
  if (!D.jan) k.vidraca({ w: D.lb, y0: cint - 0.015, y1: D.teto - 0.03, z0: D.zp0 - 0.05, z1: D.zs, mat: 'lata', borda: 0.045, limpa: 'baixo', raio: D.raioV || 0.1 }); k.painel({ x: 0, y: cint - 0.09, z: D.zp0 - 0.26, w: hx * 2 - 0.18, h: 0.2, mat: 'plastico', rel: 'relogioS', rw: 0.4, rh: 0.12, rx: 0.36 });
  return { hx, cint, piso, zp: D.porta, zt: D.zt, zg: C.zq, F, yb: D.yb, lp: 1.6, yt: D.teto, zs: D.zs, lb: D.lb, tomba: D.tomba || 0.15, zb: D.meio, xs: hx - 0.05, ys: cint - 0.16, arco: Math.max(rx, ry) + 0.005, est: [D.estX || 0, D.estY || 0.95, D.zt], ze: D.zt - 0.02, janelaT: 1.05, paraC: 'nenhum', banco: -0.02, teto: 'rigido', porta: 1, corTeto: 'lata', alarga: D.xo, cofre: cint - 0.2, janelaUma: 1, redondo: 1, liso: 1, canto: B.R || 0.1, cantoLiso: 1, coluna: 0.05, moderna: { inclina: D.inclina ?? 0.03, divide: D.divide }, cabine: D.jan && cabine(k, { zR: D.zt, ...D }), ...D.mais };
}

// ---------------------------------------------------------------- Troller T4 3.2 (2015 a 2021): máscara cinza com farol arredondado, para-lama destacado e painel cinza atrás da roda
function troller32(k, e) {
  const hx = 0.885;
  return jipao(k, e, { hx, xo: 0.985, matAba: 'lata', piso: 0.67, cint: 1.27, teto: 1.92, zt: -1.76, zp0: 0.76, zs: 0.42, porta: 0.55, meio: -0.55, banco2: -1.0, maca: 1.15, puxa: 'plastico', lb: 1.5, F: 1.9, yb: 0.68, yf: 0.83, aba: 0.12, abaT: 0.74, espelho: 'plastico', junta: 0.925, rec: 0.02, estX: -0.05, estY: 1.1, estribo: 0,
    pk: -0.2, dh: 0.05, dr: 0.012, tomba: 0.15, ombro: 0.035, rr: 0.1, bA: 0.08, bT: 0.05, jan: [[-0.48, 0.42, 0, 'A'], [-1.42, -0.72, 0.03, 0.0]], colB: [0], colA2: 0.09, jt: 0.06, jy: 0.03, jr: 0.05, corTeto: 'grafite', vig: [0.8, 0.1, 0.84], antena: 0,
    nariz: { z: 1.86, bow: 0.05, R: 0.14, Rz: 0.14, perfil: [[0.5, 0], [0.8, 0.02], [0.9, 0], [1.12, -0.005], [1.2, -0.05]] }, rabo: { R: 0.09, Rz: 0.09 },
    capo: { base: [[0, 1.278], [0.6, 1.27], [0.8, 1.245], [0.885, 1.215]], topo: [[0, 1.165], [0.55, 1.16], [0.78, 1.135], [0.885, 1.09]], cai: 3, res: (t, v) => 0.026 * Math.exp(-(((t - 0.56) / 0.05) ** 2)) * (1 - v ** 8) }, vincos: [[1.2, 0.01]],
    frente(x) {
      const { C, pc0, simples, ez } = x, fr = C.uq, T = topoDe(x), M = molda(x, meio([[0.64, 1.15], [0.71, 1.05], [0.68, 0.9], [0.55, 0.842]]), 0.03), G = mole(meio([[0.35, 1.03], [0.38, 0.95], [0.34, 0.885]]), 0.02), L = mole([[0.42, 1.082], [0.6, 1.082], [0.62, 1.03], [0.6, 0.94], [0.44, 0.94], [0.41, 1.02]], 0.045), P = mole(meio([[0.72, 0.8], [0.78, 0.74], [0.76, 0.66], [0.6, 0.63]]), 0.008), boca = mole(meio([[0.42, 0.768], [0.4, 0.69]]), 0.02);
      C.pel('cinza', M, -0.05, 0.022, { ch: 0.016, furos: [G, L, L.map(([u, y]) => [-u, y])] }); fundo(C, G, 1); C.folha('tela', -0.35, 0.35, 0.888, 1.027, -0.02);
      C.pel('cinza', mole(meio([[0.37, 1.112], [0.35, 1.04]]), 0.014), 0.01, 0.036, { ch: 0.01 }); C.adesivo('trollerN', 0, 1.076, 0.5, 0.074, 0.041); C.pel('xadrez', mole(meio([[0.045, T(0) + 0.012], [0.03, T(0) - 0.016]]), 0.006), 0.0, 0.016);
      k.par(() => { C.pel('preto', L, -0.06, -0.03, { ch: 0.002 }); C.em3(0.515, 1.03, -0.012, () => { k.farolR(0, 0, 0.006, 0.076, 'cromo'); }); C.pel('vidro', L, 0.004, 0.008, { ch: 0.001 }); C.pel('branco', mole([[fr + 0.01, 0.975], [fr + 0.1, 0.96], [fr + 0.1, 0.925], [fr + 0.01, 0.935]], 0.01), -0.01, 0.012); });
      fachada(x, { doMeio: [M], baixo: pc0 ? [[0.7, 0.83]] : [[0.7, 0.8]], fim: pc0 ? 0.83 : 0.8 });
      // painel cinza com dobradiças atrás da roda da frente e saia embaixo da porta
      k.par(() => { const S = new THREE.Shape(); S.moveTo(0.545, 1.235); S.lineTo(0.74, 1.225); S.lineTo(0.725, 1.12); S.lineTo(0.64, 1.02); S.lineTo(0.655, 0.8); S.lineTo(0.545, 0.74); S.closePath(); k.chapa('cinza', S, hx + 0.012, 0.014); k.placa('radiador', 0.13, 0.05, 0.008, 0.01, hx + 0.012, 1.18, 0.64, Math.PI / 2); for (const y of [1.1, 0.83]) k.caixa('cinza', 0.03, 0.045, 0.13, hx + 0.018, y, 0.56, 0.01); k.caixa('verde', 0.006, 0.04, 0.055, hx + 0.016, 1.09, 0.665, 0.004);
        k.loft('cinza', [[0.68, 0.045], [0.4, 0.075], [-0.5, 0.075], [-0.72, 0.045]].map(([z, w]) => ({ z, p: secao(w * 2, 0.6, 0.755, 0.025, 0.012).map(([a, b]) => [a + hx - 0.01, b]) })), 0.6);
        for (let i = 0; i < 4; i++) k.caixa('radiador', 0.1, 0.01, 0.014, 0.56, reta([[1.0, 1.274], [1.4, 1.246]], 0.98 + i * 0.03) + 0.002, 0.98 + i * 0.034, 0.003); });
      if (!pc0) return simples();
      C.pel('cinza', P, -0.04, 0.08, { ch: 0.018, furos: [boca] }); C.pel('radiador', boca, 0, 0.045); placaF(C, 0.725, 0.056); C.pel('prata', mole(meio([[0.66, 0.665], [0.56, 0.545]]), 0.03), -0.03, 0.09, { ch: 0.018 }); k.caixa('preto', hx * 1.4, 0.1, 0.1, 0, 0.77, C.zq + 0.05, 0.02);
      k.par(() => { C.pel('radiador', mole([[0.53, 0.765], [0.63, 0.765], [0.63, 0.71], [0.53, 0.71]], 0.012), 0.05, 0.084); C.em3(0.74, 0.83, 0.02, () => { k.tubo('preto', [0, 0, -0.05], [0, 0, 0.03], 0.062, 22); k.farolR(0, 0, 0.02, 0.05, 'preto'); }); C.em3(0.48, 0.63, 0.09, () => k.fio('xadrez', [[0, 0.03, -0.02], [0, 0.03, 0.03], [0, -0.03, 0.03], [0, -0.03, -0.02]], 0.011, 8)); });
    },
    tras({ k, B, D, pb }) {
      const f = B.uq, a = B.ux(0.68), g = B.ux(0.62); B.fio('radiador', [[-g, 1.265], [-g, 0.82], [g, 0.82], [g, 1.265]], 0.004, 0.003); B.pel('plastico', mole([[-0.5, 1.2], [-0.4, 1.2], [-0.4, 1.09], [-0.5, 1.09]], 0.015), 0, 0.015); B.adesivo('trollerN', 0.44, 1.21, 0.26, 0.038, 0.008); B.adesivo('b32', 0.52, 0.9, 0.1, 0.05, 0.008);
      // lanterna com grade por cima
      k.par(() => { const L = mole([[a + 0.02, 1.16], [f + 0.09, 1.15], [f + 0.08, 0.97], [a + 0.03, 0.96]], 0.025); B.pel('preto', L, -0.01, 0.012, { ch: 0.002 }); B.pel('freio', mole([[a + 0.035, 1.147], [f + 0.077, 1.138], [f + 0.07, 0.982], [a + 0.043, 0.973]], 0.02), 0.008, 0.026); B.pel('branco', mole([[a + 0.05, 1.035], [f + 0.06, 1.035], [f + 0.058, 1.0], [a + 0.053, 1.0]], 0.006), 0.02, 0.029); for (const y of [1.1, 1.055]) B.fio('lata', [[a + 0.03, y], [f + 0.08, y]], 0.005, 0.03); });
      B.pel('cinza', mole(meio([[f + 0.2, 0.85], [f + 0.15, 0.68], [0.6, 0.62]]), 0.03), -0.03, 0.128, { ch: 0.02 }); B.pel('radiador', mole(meio([[0.3, 0.81], [0.28, 0.67]]), 0.02), 0.07, 0.132); B.adesivo('placa', 0, 0.74, 0.4, 0.125, 0.137); k.par(() => B.pel('freio', mole([[0.5, 0.74], [0.64, 0.74], [0.64, 0.7], [0.5, 0.7]], 0.01), 0.08, 0.133));
      for (const s of [1, -1]) { k.decal('trollerN', 0.2, 0.03, s * (hx - 0.115), 1.81, -1.56, s * Math.PI / 2); k.decal('x4', 0.3, 0.16, s * (hx + 0.006), 0.9, 0.3, s * Math.PI / 2); }
      if (['te0', 'te3'].includes(k.e.m.teto)) aerofolio(k, 'grafite', 1.36, 1.895, -1.72);
    },
  });
}
// aba em cima do vidro de trás
const aerofolio = (k, m, w, y, z) => { k.loft(m, [[z + 0.12, 0.97, 0, 0.03], [z - 0.03, 1, -0.004, 0.036], [z - 0.14, 0.97, -0.03, 0.03], [z - 0.17, 0.95, -0.045, 0.012]].map(([a, f, d, h]) => ({ z: a, p: secao(w * f, y + d - h / 2, y + d + h / 2, 0.012, 0.006) })).reverse(), 0.6); k.caixa('freio', 0.26, 0.018, 0.02, 0, y - 0.045, z - 0.168, 0.004); };

// ---------------------------------------------------------------- Pajero TR4 2.0 (2010): capô que desce em V entre as duas bocas de colmeia, janelas escuras corridas e estepe na tampa
function tr4(k, e) {
  const hx = 0.805;
  return jipao(k, e, { hx, xo: 0.845, piso: 0.46, cint: 1.125, teto: 1.74, zt: -1.9, zp0: 0.95, zs: 0.42, porta: 0.78, meio: -0.13, fundo: -0.86, banco2: -0.62, maca: 0.975, puxa: 'lata', lb: 1.34, F: 1.9, yb: 0.58, aba: 0.085, espelho: 'lata', rack: 'preto', rackH: 0.012, estribo: 'prata', junta: 0.925, rec: 0.08, estX: 0.02, estY: 0.98,
    pk: -0.5, dh: 0.085, dr: 0.015, tomba: 0.19, rr: 0.1, ombro: 0.045, jan: [[-0.1, 0.68, 0, 'A'], [-0.84, -0.17, 0, 0], [-1.68, -0.91, 0.08, 0]], colA2: 0.08, jt: 0.05, jr: 0.035, vig: [0.8, 0.08, 0.86],
    nariz: { z: 1.88, bow: 0.12, R: 0.22, Rz: 0.28, perfil: [[0.4, -0.06], [0.5, 0.01], [0.62, 0.04], [0.74, 0.01], [0.9, -0.005], [1.0, -0.06]] }, rabo: { R: 0.1, Rz: 0.1 },
    capo: { base: [[0, 1.11], [0.5, 1.1], [0.7, 1.07], [0.805, 1.04]], topo: [[0, 0.985], [0.4, 0.98], [0.62, 0.965], [0.805, 0.935]], cai: 2.2, res: (t, v) => 0.028 * Math.exp(-(((t - 0.48) / 0.06) ** 2)) * (1 - v ** 6) + (t < 0.4 ? 0.01 : 0) * (1 - v ** 6) }, vincos: [[1.035, 0.008], [0.66, 0.012], [0.86, 0.006]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), L = molda(x, [[0.425, T(0.425) - 0.012], [0.66, T(0.66) - 0.012], [fr + 0.1, T(fr + 0.1) - 0.016], [fr + 0.06, 0.86], [0.76, 0.795], [0.47, 0.785]], 0.026), G = molda(x, [[0.085, 0.962], [0.412, 0.956], [0.405, 0.85], [0.365, 0.793], [0.215, 0.785]], 0.02), boca = mole(meio([[0.48, 0.6], [0.4, 0.51]]), 0.025), N = mole([[0.56, 0.645], [0.7, 0.655], [0.7, 0.56], [0.58, 0.55]], 0.04);
      k.par(() => { C.farol(L, { fundo: 'refletor', olhos: [[0.53, 0.875, 0.058], [0.67, 0.885, 0.052]], peças: () => { C.pel('ambar', mole([[fr + 0.02, 0.912], [fr + 0.08, 0.908], [fr + 0.05, 0.875], [fr + 0.02, 0.86]], 0.008), -0.05, -0.036); C.pel('refletor', mole([[0.745, 0.925], [fr + 0.005, 0.92], [fr + 0.005, 0.85], [0.75, 0.82]], 0.012), -0.05, -0.034, { ch: 0.012 }); } }); fundo(C, G); C.pel('radiador', G, -0.03, -0.02); }); for (const s of [1, -1]) { const us = [0.09, 0.408].map(u => u * s).sort((a, b) => a - b); C.folha('tela', us[0], us[1], 0.8, 0.945, -0.012); } k.par(() => aro(C, 'preto', G, 0.012, -0.03, 0.008));
      const V = G.map(([u, y]) => [u, y]); C.em3(0, 0.865, 0.022, () => k.decal('mitsu', 0.19, 0.167, 0, 0, 0));
      if (!pc0) { fachada(x, { furos: [L, V] }); return simples(); }
      fachada(x, { furos: [L, V, N], doMeio: [boca], baixo: [[0.64, 0.47], [0.42, 0.49]], fim: 0.49 }); fundo(C, boca, 1); C.fio('lata', [[-fr + 0.02, 0.73], [0, 0.735], [fr - 0.02, 0.73]], 0.012, 0.004); placaF(C, 0.67, 0.02); k.par(() => { C.pel('plastico', N, -0.06, -0.035); C.em3(0.635, 0.603, -0.015, () => k.neblina(0, 0, 0, 0.042, 'parab', 'cromo')); }); C.pel('prata', mole(meio([[0.5, 0.505], [0.4, 0.43]]), 0.02), -0.05, 0.022, { ch: 0.012 }); for (let i = -2; i < 3; i++) C.pel('radiador', mole([[i * 0.13 - 0.04, 0.478], [i * 0.13 + 0.04, 0.478], [i * 0.13 + 0.035, 0.455], [i * 0.13 - 0.035, 0.455]], 0.005), 0.018, 0.025);
    },
    tras({ k, B, pb }) {
      const f = B.uq, a = B.ux(0.64), g = B.ux(0.58); B.fio('radiador', [[-g, 1.095], [-g, 0.7], [g, 0.7], [g, 1.095]], 0.004, 0.003); B.pel('radiador', mole([[0.44, 0.98], [0.54, 0.98], [0.54, 0.935], [0.44, 0.935]], 0.01), 0, 0.01); B.adesivo('tr4', -0.42, 1.035, 0.16, 0.064, 0.008); B.adesivo('pajero', 0.44, 1.045, 0.2, 0.05, 0.008);
      k.par(() => { const L = mole([[a, 1.05], [f + 0.13, 1.03], [f + 0.11, 0.82], [a + 0.015, 0.79]], 0.03); B.pel('preto', L, -0.01, 0.012, { ch: 0.002 }); B.pel('freio', mole([[a + 0.012, 1.04], [f + 0.118, 1.02], [f + 0.1, 0.832], [a + 0.026, 0.802]], 0.024), 0.008, 0.024); B.pel('ambar', mole([[a + 0.036, 0.875], [f + 0.086, 0.878], [f + 0.084, 0.85], [a + 0.036, 0.845]], 0.006), 0.018, 0.028); B.pel('branco', mole([[a + 0.034, 0.945], [f + 0.092, 0.945], [f + 0.087, 0.885], [a + 0.034, 0.88]], 0.008), 0.018, 0.028); });
      B.pel('lata', mole(meio([[f + 0.2, 0.7], [f + 0.2, 0.52], [0.55, 0.47]]), 0.04), -0.03, 0.08, { ch: 0.022 }); B.pel('plastico', mole(meio([[0.62, 0.69], [0.6, 0.64]]), 0.012), 0.06, 0.086); B.adesivo('placa', -0.42, 0.76, 0.3, 0.094, 0.01); k.par(() => B.pel('freio', mole([[0.5, 0.57], [0.62, 0.57], [0.62, 0.53], [0.5, 0.53]], 0.01), 0.07, 0.086));
      for (const s of [1, -1]) k.decal('tr4', 0.2, 0.08, s * (hx + 0.006), 0.97, -1.33, s * Math.PI / 2), k.caixa('ambar', 0.014, 0.032, 0.075, s * (hx + 0.002), 0.985, 1.03, 0.007);
      if (['te0', 'te3'].includes(k.e.m.teto)) aerofolio(k, 'lata', 1.12, 1.66, -1.66);
    },
  });
}

// ---------------------------------------------------------------- Gurgel Carajás (1988): fibra angulosa, estepe deitado no capô, faixas laranja e amarela, sem coluna curva nenhuma
function carajas(k, e) {
  const hx = 0.82;
  return jipao(k, e, { hx, xo: 0.872, piso: 0.58, cint: 1.13, teto: 1.78, zt: -1.96, zp0: 0.86, zs: 0.4, porta: 0.66, meio: -0.42, banco2: -0.98, maca: 0.99, puxa: 'plastico', lb: 1.42, F: 2.0, yb: 0.6, yf: 0.7, aba: 0.1, espelho: 'plastico', estribo: 0, junta: 0.9, rec: 0.0, meiaF: 0.82,
    pk: -0.4, dh: 0.03, dr: 0.01, drop: 0.055, potT: 9, tomba: 0.13, rr: 0.05, zT: -1.86, bA: 0.05, bT: 0.03, ombro: 0.03, jan: [[-0.36, 0.5, 0, 'A'], [-1.18, -0.6, 0, 0]], colB: [0], colA: 0.07, colA2: 0.09, jt: 0.07, jy: 0.03, jr: 0.03, vig: [0.84, 0.08, 0.84], antena: 0, vF: 0.93,
    nariz: { z: 1.95, bow: 0.025, R: 0.075, Rz: 0.075, perfil: [[0.5, 0], [0.75, 0.0], [0.98, 0], [1.06, -0.03]] }, rabo: { R: 0.07, Rz: 0.07, bow: 0.012 },
    capo: { base: [[0, 1.14], [0.6, 1.135], [0.82, 1.115]], topo: [[0, 1.025], [0.6, 1.025], [0.82, 1.005]], cai: 1.6, res: (t, v) => (t > 0.5 ? 0 : -0.03) * Math.min(1, Math.max(0, (v - 0.1) * 14)) * Math.min(1, Math.max(0, (0.86 - v) * 14)) }, vincos: [],
    frente(x) {
      const { C, pc0, simples, cp } = x, fr = C.uq, L = mole([[0.42, 0.965], [0.73, 0.965], [0.73, 0.865], [0.42, 0.865]], 0.014), F = [];
      // grade de quadradinhos na própria fibra, farol retangular e pisca comprido embaixo
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const u = -0.255 + i * 0.13, y = 0.835 + j * 0.036; F.push(mole([[u, y], [u + 0.115, y], [u + 0.115, y + 0.026], [u, y + 0.026]], 0.005)); }
      fachada(x, { furos: [L], doMeio: F, baixo: [[0.7, 0.7]], fim: 0.7 }); C.pel('radiador', meio([[0.29, 0.98], [0.29, 0.82]]), -0.05, -0.03, { ch: 0.001 });
      k.par(() => { C.pel('refletor', L, -0.05, -0.03, { ch: 0.001 }); C.moldura(L, 'cromo', 0.004); C.em3(0.565, 0.915, -0.012, () => k.farolQ(0, 0, 0, 0.27, 0.086, 'cromo', 0.012)); C.pel('ambar', mole([[0.42, 0.85], [0.73, 0.85], [0.73, 0.81], [0.42, 0.81]], 0.01), -0.01, 0.012); });
      // respiros, faixas pretas e estepe assentado no rebaixo do capô
      const P = (t, v) => cp.P(t, v); for (const s of [1, -1]) { const g = [], f = [[0.62, 0.05], [0.8, 0.05], [0.84, 0.97], [0.6, 0.97]].map(([a, b]) => [a, b]); const pt = (a, b) => { const t0 = mix(f[0][0], f[3][0], b), t1 = mix(f[1][0], f[2][0], b), q = P(s * mix(t0, t1, a), mix(0.05, 0.96, b)); return [q[0], q[1] + 0.004, q[2]]; }; for (let i = 0; i < 12; i++) { const A = pt(0, i / 12), B2 = pt(1, i / 12), D2 = pt(0, (i + 1) / 12), E2 = pt(1, (i + 1) / 12); s > 0 ? g.push(...A, ...D2, ...B2, ...B2, ...D2, ...E2) : g.push(...A, ...B2, ...D2, ...B2, ...E2, ...D2); } k.bota('preto', geo(g, 0.5)); const q = P(s * 0.3, 0.965); k.caixa('radiador', 0.13, 0.02, 0.02, q[0], q[1] - 0.012, q[2] + 0.004, 0.006); } C.adesivo('gurgel', 0, 0.998, 0.13, 0.027, 0.006);
      if (!pc0) return simples();
      C.pel('plastico', mole(meio([[fr + 0.2, 0.76], [fr + 0.2, 0.62], [0.72, 0.56]]), 0.03), -0.02, 0.09, { ch: 0.02 }); placaF(C, 0.6, 0.096);
    },
    tras({ k, B, pb }) {
      const f = B.uq, g = B.ux(0.62), a = B.ux(0.66); B.fio('radiador', [[-g, 1.125], [-g, 0.75], [g, 0.75], [g, 1.125]], 0.004, 0.003); B.pel('plastico', mole([[-0.1, 0.84], [0.1, 0.84], [0.1, 0.795], [-0.1, 0.795]], 0.01), 0, 0.015); B.adesivo('gurgel', 0.38, 1.05, 0.3, 0.063, 0.008); B.adesivo('carajas', -0.38, 1.05, 0.3, 0.06, 0.008);
      k.par(() => { const L = mole([[a, 1.03], [f + 0.02, 1.03], [f + 0.02, 0.77], [a, 0.77]], 0.01); B.pel('preto', L, -0.01, 0.012, { ch: 0.002 }); for (const [y0, y1, m] of [[0.93, 1.02, 'freio'], [0.86, 0.922, 'ambar'], [0.78, 0.852, 'branco']]) B.pel(m, mole([[a + 0.008, y1], [f + 0.012, y1], [f + 0.012, y0], [a + 0.008, y0]], 0.005), 0.008, 0.022); });
      B.pel('plastico', mole(meio([[f + 0.2, 0.74], [f + 0.2, 0.6], [0.7, 0.54]]), 0.03), -0.03, 0.09, { ch: 0.02 }); B.adesivo('placa', 0, 0.65, 0.38, 0.12, 0.097);
      // faixas amarela, laranja e vermelha: correm baixas, sobem inclinadas e seguem altas até o fim
      const D3 = [['amarelo', 0.0, 0.026], ['laranja', 0.03, 0.036], ['xadrez', 0.07, 0.048]]; for (const [m, d, h] of D3) for (const s of [1, -1]) { const y0 = 0.985 - d, y1 = 1.085 - d, q = [[1.18 - d * 0.2, y0], [-0.52 - d * 0.55, y0], [-0.64 - d * 0.55, y1], [-1.9, y1], [-1.9, y1 - h], [-0.625 - d * 0.55, y1 - h], [-0.505 - d * 0.55, y0 - h], [1.18 - d * 0.2, y0 - h]], S = new THREE.Shape(); q.forEach(([z, y], i) => i ? S.lineTo(z, y) : S.moveTo(z, y)); S.closePath(); const G = new THREE.ShapeGeometry(S).toNonIndexed(), P = G.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, s * (hx + 0.0022), P.getY(i), P.getX(i)); if (s > 0) for (let i = 0; i < P.count; i += 3) { const a = [P.getX(i + 1), P.getY(i + 1), P.getZ(i + 1)]; P.setXYZ(i + 1, P.getX(i + 2), P.getY(i + 2), P.getZ(i + 2)); P.setXYZ(i + 2, ...a); } G.computeVertexNormals(); k.bota(m, G); }
      const duro = ['te0', 'te3'].includes(k.e.m.teto);
      k.par(() => { k.caixa('plastico', 0.03, 0.11, 1.25, hx - 0.004, 0.625, 0.0, 0.01); // saia preta
        for (const y of [0.95, 0.72]) { k.caixa('lata', 0.02, 0.05, 0.1, hx + 0.008, y, 0.68, 0.006); } k.tubo('plastico', [hx - 0.06, 1.16, 0.3], [hx - 0.13, 1.67, 0.27], 0.008, 6);
        if (duro) for (let i = 0; i < 4; i++) { const y = 1.23 + i * 0.105; k.placa('radiador', 0.17, 0.085, 0.014, 0.012, hx - 0.028 - 0.13 * (y - 1.13), y, -1.42, Math.PI / 2); } });
      // bagageiro cromado baixo no teto
      if (duro && k.e.m.bagageiro === 'ba0') { const y = 1.86, w = 0.6; for (const h of [0, 0.05]) k.fio('prata', [[w, y + h, -1.7], [w, y + h, -0.1], [-w, y + h, -0.1], [-w, y + h, -1.7], [w, y + h, -1.7]], 0.012, 8); k.par(() => { for (const z of [-0.14, -0.65, -1.15, -1.66]) k.tubo('prata', [w, 1.76, z], [w, y + 0.05, z], 0.01, 6); }); }
      k.tubo('preto', [0, 1.06, 1.4], [0, 1.165, 1.4], 0.03, 12); k.caixa('preto', 0.2, 0.016, 0.04, 0, 1.166, 1.4, 0.006);
    }, mais: { estCima: [1.4, 0.985] },
  });
}

// ---------------------------------------------------------------- Hilux SR5 1998: lataria reta de carrocerias.js com a cabine e a lateral esculpidas daqui
function hilux(k, e) {
  const D = { hx: 0.79, piso: 0.5, cint: 1.13, borda: 1.12, teto: 1.735, zp0: 1.0, zs: 0.42, zR: -1.06, zT: -0.99, pk: -0.25, dh: 0.075, dr: 0.012, rr: 0.07, tomba: 0.2, ombro: 0.035, jr: 0.03, jan: [[-0.13, 0.78, 0, 'A'], [-0.93, -0.22, 0.03, 0]], colB: [0], colA2: 0.08, vela: 0.05, bojo: 0.022, escultura: { quina: 0.3, largo: 0.5, barriga: 0.7 }, vincos: [[1.03, 0.007], [0.7, 0.005]] };
  const r = hilux98(k, e, cabine(k, D)); molde(k, D, { ez: e.entre / 2, yR: e.r0 + 0.01, rx: 0.465, ry: 0.445 }); return r;
}

export const PICAPES = { l200, hilux, ranger, ranger30, s10v, s10n, hilux30, triton, tritonS, frontier40, frontier23, troller32, tr4, carajas };
