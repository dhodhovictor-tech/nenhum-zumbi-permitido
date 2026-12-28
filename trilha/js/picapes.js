// Lataria dos carros mais novos, de frente curva. Medidas em metros a partir do chão; +z é a frente, +x a esquerda.
// A frente e a traseira são desenhadas "abertas" numa folha: u = distância andada na pele a partir do meio do carro, y = altura.
// O casco dobra essa folha em volta da quina, então farol, grade e para-choque acompanham a curva.
import * as THREE from 'three';
import { toCreasedNormals } from '../lib/BufferGeometryUtils.js';
import { dupla, face, secao } from './carrocerias.js';

const lim = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
const interp = (L, x) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) { const t = (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0]), s = t * t * (3 - 2 * t); return mix(L[i - 1][1], L[i][1], s); } return L.at(-1)[1]; };
const reta = (L, x) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) return mix(L[i - 1][1], L[i][1], (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L.at(-1)[1]; };
const geo = (p, ang = 0.6) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return toCreasedNormals(g, ang); };
const corta = (P, e, v, s) => { const R = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], da = (a[e] - v) * s, db = (b[e] - v) * s; if (da >= 0) R.push(a); if (da * db < 0) { const t = da / (da - db); R.push([mix(a[0], b[0], t), mix(a[1], b[1], t)]); } } return R; };
// contorno inteiro a partir da metade esquerda, de cima para baixo
export const meio = L => [...L, ...L.slice().reverse().map(([u, y]) => [-u, y])];
// contorno de cantos arredondados; r pode ser um número ou um por canto
export const mole = (L, r = 0.02, n = 4) => L.flatMap((p, i) => { const a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length], q = Array.isArray(r) ? r[i % r.length] : r, la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), d = Math.min(q, la * 0.48, lb * 0.48); if (d < 0.002) return [p]; const A = [mix(p[0], a[0], d / la), mix(p[1], a[1], d / la)], B = [mix(p[0], b[0], d / lb), mix(p[1], b[1], d / lb)]; return [...Array(n + 1)].map((_, k) => { const t = k / n; return [0, 1].map(e => (1 - t) ** 2 * A[e] + 2 * t * (1 - t) * p[e] + t * t * B[e]); }); });

// hx meia largura, z ponta do nariz, bow quanto o meio avança, R e Rz tamanho da quina, perfil [[altura, quanto sai]], dir 1 = frente, -1 = traseira
// corta a chapa em triângulos; contorno espelhado às vezes engana o cortador, então confere a área e tenta com a peça girada
const recorta = (B, area) => {
  const quer = B.reduce((s, P) => s + area(P), 0), todos = B.flat(); let bom = [], erro = 1e9;
  for (const a of [0, 0.13, -0.21, 0.7, 1.1, -0.9, 1.9, 2.6]) { const c = Math.cos(a), n = Math.sin(a), V = q => new THREE.Vector2(q[0] * c - q[1] * n, q[0] * n + q[1] * c), F = THREE.ShapeUtils.triangulateShape(B[0].map(V), B.slice(1).map(h => h.map(V))), e = Math.abs(F.reduce((s, f) => s + Math.abs(area(f.map(i => todos[i]))), 0) - quer); if (e < erro) { erro = e; bom = F; } if (e < 1e-4 * Math.abs(quer) + 1e-7) break; }
  recorta.erro = Math.max(recorta.erro || 0, erro / (Math.abs(quer) + 1e-6)); return bom;
};
export class Casco {
  constructor(k, { hx, z, bow = 0.08, R = 0.2, Rz = 0.26, perfil = [[0, 0]], dir = 1, pot = 2.2 }) {
    Object.assign(this, { k, hx, dir, perfil, zq: z - bow - Rz }); const P = [], xk = hx - R;
    for (let i = 0; i <= 14; i++) { const x = xk * i / 14; P.push([x, z - bow * (x / xk) ** pot]); }
    for (let i = 1; i <= 18; i++) { const t = i / 18 * Math.PI / 2; P.push([xk + R * Math.sin(t) ** 0.92, z - bow - Rz * (1 - Math.cos(t) ** 0.92)]); } P.push([hx, z - bow - Rz - 3]);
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
    const A = [C, ...H], B = A.map(enc), F = recorta(B, area), todos = B.flat(), g = 0.045, h = 0.06;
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
  // farol fechado: fundo escuro, peças de dentro e lente lisa por cima
  farol(L, { olhos = [], fundo = 'preto', pisca, filete, peças } = {}) {
    this.pel(fundo, L, -0.075, -0.05, { ch: 0.002 }); this.moldura(L);
    if (pisca) this.pel('ambar', pisca, -0.05, -0.035, { ch: 0.004 }); if (peças) peças();
    for (const [u, y, r, aro = 'cromo'] of olhos) this.em3(u, y, -0.045, () => this.k.farolR(0, 0, 0, r, aro));
    if (filete) this.pel('branco', filete, -0.04, -0.018, { ch: 0.003 });
    this.pel('vidro', L, -0.002, 0.002, { ch: 0.001 });
  }
  moldura(L, m = 'preto', r = 0.005) { this.fio(m, [...L, L[0]], r, 0.001, 5); }
}

// Capô que vai da base do para-brisa até a linha de cima da frente. alt(x) = altura na base, topo = [[x, y]] na frente, ressalto(t, v) = quanto levanta
const capo = (k, C, { z0, base, topo, cai = 2.1, lado = 0.012, res = () => 0, d = 0, m = 'lata' }) => {
  const U = 30, W = 16, G = [], zf = t => { const x = Math.abs(t) * C.hx, y = reta(topo, x), [, z, , nz] = C.em(Math.abs(t) >= 0.999 ? C.uq : C.ux(Math.min(x, C.hx - 0.0005))); return z + C.sai(y, nz) + d; };
  const P = (t, v) => { const a = Math.abs(t), x = t * (C.hx - 0.004), yb = reta(base, a * C.hx), yf = reta(topo, a * C.hx), q = Math.max(0, (v - 0.94) / 0.06), l = Math.max(0, (a - 0.955) / 0.045), y = yf + (yb - yf) * (1 - v ** cai) + res(a, v) - 0.026 * (1 - Math.sqrt(Math.max(0, 1 - q * q))) - lado * (1 - Math.sqrt(Math.max(0, 1 - l * l))); return [x, y, mix(z0, zf(t), v)]; };
  const T = [...Array(U + 1)].map((_, i) => { const s = i / U * 2 - 1; return Math.sign(s) * (1 - (1 - Math.abs(s)) ** 1.25); }), L = [...Array(W + 1)].map((_, i) => 1 - (1 - i / W) ** 1.45);
  for (const v of L) G.push(T.map(t => P(t, v))); const p = []; for (let i = 0; i < W; i++) for (let j = 0; j < U; j++) { const a = G[i][j], b = G[i][j + 1], c = G[i + 1][j], e = G[i + 1][j + 1]; p.push(...a, ...c, ...b, ...b, ...c, ...e); } k.bota(m, geo(p, 0.42));
  const z1 = zf(1); return { P, lado: z => P(1, lim((z - z0) / (z1 - z0), 0, 1))[1], linha: [0.92, 0.8, 0.6, 0.35, 0.12].map(v => { const q = P(1, v); return [q[2], q[1]]; }) };
};

// abas, estribo e retrovisor que todos usam
const abas = (k, D, { ez, yR, rx, ry, a0 }) => { const { hx, xo } = D;
    for (const z of [ez, -ez]) { const g = D.aba || 0.06, m = D.matAba || 'lata', f = z > 0, w = xo - hx; k.aba(m, z, yR, D.matAba ? [[hx - 0.003, rx + g, ry + g], [hx + w * 0.7, rx + g * 0.93, ry + g * 0.93], [xo - 0.006, rx + g * 0.75, ry + g * 0.75], [xo, rx + g * 0.3, ry + g * 0.3], [xo - 0.006, rx - 0.004, ry - 0.004], [hx - 0.03, rx - 0.012, ry - 0.012]] : [[hx - 0.004, rx + g, ry + g], [hx + w * 0.22, rx + g * 0.72, ry + g * 0.72], [hx + w * 0.62, rx + g * 0.4, ry + g * 0.4], [hx + w * 0.93, rx + g * 0.14, ry + g * 0.14], [xo, rx + 0.004, ry + 0.004], [xo - 0.006, rx - 0.007, ry - 0.007], [hx - 0.03, rx - 0.012, ry - 0.012]], f ? a0 + 0.02 : D.abaT ?? a0 + 0.02, f ? D.abaF ?? 0.42 : a0 + 0.02); }
};
const retro = (k, D) => { const { hx, cint } = D;
    { const [x, y, z] = [hx + 0.13, cint + 0.115, D.porta - 0.06]; k.fio('plastico', [[hx - 0.02, cint + 0.03, z + 0.03], [hx + 0.05, y - 0.05, z + 0.01]], 0.03, 8); k.caixa(D.espelho || 'lata', 0.2, 0.155, 0.1, x, y, z, 0.045); k.caixa('plastico', 0.185, 0.05, 0.092, x, y - 0.062, z, 0.02); k.placa('cromo', 0.165, 0.12, 0.03, 0.006, x, y, z - 0.053); k.caixa('ambar', 0.085, 0.012, 0.02, x + 0.03, y + 0.005, z + 0.045, 0.004); }
};
const abaula = (k, hx) => {
  for (const g of k.P.lata) { const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) if (Math.abs(N.getX(i)) > 0.95 && Math.abs(P.getX(i)) > hx - 0.012) { const s = Math.sign(N.getX(i)), t = lim((P.getY(i) - 0.92) * 0.95, -0.4, 0.4), l = Math.hypot(1, t); N.setXYZ(i, s / l, t / l, 0); } }
};
const estribo = (k, D, ez, c) => { const { hx, piso } = D;
    if (D.estribo !== 0) { const m = D.estribo || 'preto', y = piso - 0.075, zz = ez - c; k.caixa(m, 0.13, 0.05, 2 * zz - 0.16, hx - 0.0, y, 0, 0.02); k.caixa('plastico', 0.1, 0.008, 2 * zz - 0.3, hx + 0.005, y + 0.028, 0, 0.003); for (let i = 0; i < 7; i++) k.caixa('radiador', 0.085, 0.005, 0.012, hx + 0.005, y + 0.034, (i - 3) * 0.2, 0.002); for (const z of [0.7, 0, -0.7]) k.tubo('preto', [hx - 0.32, y + 0.06, z], [hx - 0.03, y, z], 0.016, 6); }
};

// Picape de cabine dupla. D traz as medidas e os desenhos de cada marca
function picape(k, e, D) {
  const pc0 = e.m.parachoque === 'pc0', { hx, piso, cint, zt, zc, F, borda } = D, ez = e.entre / 2, yR = e.r0 + 0.01, rx = D.rx || e.r0 + 0.095, ry = D.ry || e.r0 + 0.08, xo = D.xo;
  const C = new Casco(k, { hx, ...D.nariz }), B = new Casco(k, { hx, dir: -1, z: -zt, bow: 0.02, R: 0.1, Rz: 0.1, ...D.rabo }), a0 = Math.asin((piso - yR) / ry), c = Math.cos(a0) * rx;
  const cp = capo(k, C, { z0: D.zp0, ...D.capo }), arco = y => C.uz(ez + (rx - 0.012) * Math.sqrt(Math.max(0, 1 - ((y - yR) / ry) ** 2))), arcoT = y => B.uz(-ez - (rx - 0.012) * Math.sqrt(Math.max(0, 1 - ((y - yR) / ry) ** 2)));
  const rec = D.rec || 0, zl = C.zq - rec, yf = D.yf || Math.max(0.55, yR + ry * Math.sqrt(Math.max(0, 1 - ((zl - ez) / rx) ** 2)) + 0.004);
  dupla(k, e, { hx, piso, cint, ez, zt: -B.zq, zc, yR, rx, ry, borda, pb: D.pb || 0.6, porta: D.porta, meio: D.meio, maca: D.maca, puxa: D.puxa || 'lata', nariz: [[zl, yf], [zl, rec ? cp.lado(zl) : cp.P(1, 1)[1] + 0.02]], linha: [...cp.linha.filter(q => q[0] < zl - 0.02), [D.zp0 - 0.05, cint]], alto: D.alto });
  // a lateral é chapa plana, mas a luz corre nela como numa porta abaulada
  abaula(k, hx);
  // folga do capô, vinco da porta, abas e estribo
  for (const s of [1, -1]) { const f = D.junta || 0.86; k.risco3([...Array(17)].map((_, i) => { const q = cp.P(s * f, i / 16 * 0.94); return [q[0], q[1] + 0.003, q[2]]; })); }
  k.par(() => {
    abas(k, D, { ez, yR, rx, ry, a0 });
    const vinco = (y, r, a = 0) => { for (const [z0, z1] of [[D.zp0, D.meio + 0.008], [D.meio - 0.012, zc + 0.01], [zc - 0.04, -B.zq + 0.01]]) k.fio('lata', [[hx + 0.001, y + a * z0, z0], [hx + 0.001, y + a * z1, z1]], r); }; for (const v of D.vincos || [[D.maca + 0.075, 0.008]]) vinco(...v);
    k.risco([[zc + 0.02, cint - 0.01], [zc + 0.02, cint - 0.05]], hx + 0.004);
    estribo(k, D, ez, c);
    k.caixa('preto', 0.03, 0.09, 2 * (ez - c) - 0.02, hx - 0.03, piso - 0.03, 0, 0.012);
    // retrovisor grande com pisca
    retro(k, D);
    k.gancho(0.34, D.yb - 0.16, F - 0.06); k.caixa('preto', 0.05, 0.09, 0.26, 0.34, D.yb - 0.13, F - 0.24, 0.01);
    for (const z of [zc - 0.62, zt + 0.24]) k.fio('ferro', [[hx - 0.045, borda - 0.1, z], [hx - 0.075, borda - 0.12, z], [hx - 0.045, borda - 0.15, z]], 0.006, 5);
    k.caixa('plastico', 0.075, 0.03, zc - zt - 0.14, hx - 0.035, borda + 0.012, (zc + zt) / 2, 0.012); // protetor da borda
    if (D.rack) { const y = D.teto + 0.045, x = D.lb / 2 - 0.07; k.fio(D.rack, [[x, y - 0.05, D.zs - 0.12], [x, y + 0.012, D.zs - 0.24], [x, y + 0.012, zc + 0.36], [x, y - 0.05, zc + 0.2]], 0.017, 10); }
  });
  // para-lama de dentro, base do para-brisa e parede atrás da grade
  k.caixa('plastico', hx * 1.62, 0.014, 0.15, 0, reta(D.capo.base, 0) + 0.004, D.zp0 - 0.03, 0.005); k.loft('lata', [[D.zp0 - 0.1, hx * 2 - 0.06], [D.zp0 + 0.01, hx * 2 - 0.03]].map(([z, w]) => ({ z, p: secao(w, cint - 0.2, reta(D.capo.base, 0.5) - 0.006, 0.07, 0.012) })), 0.6);
  k.caixa('preto', hx * 1.5, 0.5, 0.05, 0, 0.8, C.zq - 0.02, 0);
  const cx = { k, e, D, C, B, arco, arcoT, pc0, ez, cp, yf, rec, simples: () => k.caixa('preto', hx * 1.5, 0.16, 0.1, 0, D.yb, C.zq + 0.12, 0.02) }; D.frente(cx); D.tras(cx);
  if (D.barra) { const m = D.barra, z = zc - 0.13, w = hx - 0.09; k.par(() => { k.fio(m, [[w, borda + 0.01, z - 0.02], [w - 0.05, D.teto - 0.27, z], [w - 0.15, D.teto - 0.17, z], [0, D.teto - 0.155, z]], 0.034, 12); k.fio(m, [[w - 0.055, D.teto - 0.3, z], [w - 0.01, borda + 0.13, z - 0.34], [w, borda + 0.01, z - 0.62]], 0.028, 10); k.caixa(m, 0.09, 0.028, 0.66, w, borda + 0.026, z - 0.31, 0.012); }); }
  k.vidraca({ w: D.lb, y0: cint - 0.015, y1: D.teto - 0.03, z0: D.zp0 - 0.05, z1: D.zs, mat: 'lata', borda: 0.045, limpa: 'baixo', raio: 0.12 });
  k.painel({ x: 0, y: cint - 0.09, z: D.zp0 - 0.28, w: hx * 2 - 0.18, h: 0.2, mat: 'plastico', rel: 'relogioS', rw: 0.4, rh: 0.12, rx: 0.36 });
  return { hx, cint, piso, zp: D.porta, zt, zc, zg: C.zq, F, yb: D.yb, lp: 1.6, yt: D.teto, zs: D.zs, lb: D.lb, tomba: 0.15, zb: D.meio, xs: hx - 0.05, ys: cint - 0.16, arco: Math.max(rx, ry) + 0.005, est: [0, 0.5, zt], estBaixo: zt + 0.42, janelaT: 1.2, paraC: 'nenhum', banco: 0.04, teto: 'rigido', porta: 1, corTeto: 'lata', alarga: xo, cofre: cint - 0.22, janelaUma: 1, redondo: 1, liso: 1, coluna: D.coluna || 0.12, moderna: { inclina: D.inclina }, ...D.mais };
}
// Pedaços que se repetem nas traseiras: tampa com puxador, câmera, placa e para-choque de degrau
const tampa = ({ k, D, B }, { y0 = 0.62, u = B.ux(D.hx - 0.17), alca = 'plastico', degrau = 'cromo', cava = 0 } = {}) => {
  const y1 = D.borda + 0.005; B.pel('lata', mole(meio([[u, y1], [u + 0.01, y0 + 0.08], [u - 0.02, y0]]), 0.02), -0.05, 0.004); if (cava) { B.fio('lata', [[-u + 0.05, cava], [u - 0.05, cava]], 0.011, 0.004); }
  B.pel('radiador', mole(meio([[0.13, y1 - 0.055], [0.125, y1 - 0.125]]), 0.015), 0, 0.007); B.pel(alca, mole(meio([[0.12, y1 - 0.055], [0.12, y1 - 0.088]]), 0.01), 0, 0.02); B.em3(0, y1 - 0.108, 0.006, () => k.domo('radiador', 0, 0, 0, 0.012, 0.01, 1));
  k.caixa('lata', (B.hx - 0.1) * 2, 0.03, 0.05, 0, y1 - 0.01, -B.zq - 0.075, 0.014);
  if (degrau) { const U = B.uq + 0.1, L = mole(meio([[U, D.yp + 0.1], [U, D.yp - 0.05], [B.ux(D.hx - 0.22), D.yp - 0.075]]), 0.03); B.pel(degrau, L, -0.03, 0.075, { ch: 0.02 }); k.caixa('plastico', D.hx * 1.55, 0.012, 0.09, 0, D.yp + 0.104, D.zt - 0.02, 0.004); B.pel('radiador', mole(meio([[0.24, D.yp + 0.075], [0.24, D.yp - 0.055]]), 0.015), 0.07, 0.078); B.adesivo('placa', 0, D.yp + 0.01, 0.4, 0.125, 0.082); k.par(() => { B.pel('freio', mole([[0.5, D.yp + 0.02], [0.62, D.yp + 0.02], [0.62, D.yp - 0.02], [0.5, D.yp - 0.02]], 0.01), 0.07, 0.081); k.caixa('ferro', 0.05, 0.08, 0.2, 0.4, D.yp - 0.02, D.zt + 0.06, 0.01); }); }
};
// quina da caçamba com a lanterna: L é o contorno dela em (u, y)
const quina = ({ k, D, B }, L, { y0 = 0.62, re, pisca, u = B.ux(D.hx - 0.17) + 0.008, escuro } = {}) => k.par(() => {
  const y1 = D.borda + 0.005, f = B.uq + 0.01; B.pel('lata', [[u, y1], [f, y1], [f, y0], [u, y0]], -0.05, 0.002, { ch: 0.002 }); B.pel('preto', L, -0.01, 0.012, { ch: 0.002 }); const c = [L.reduce((s, q) => s + q[0], 0) / L.length, L.reduce((s, q) => s + q[1], 0) / L.length], enc = L.map(([a, b]) => [mix(a, c[0], 0.07), mix(b, c[1], 0.035)]);
  B.pel(escuro ? 'freio' : 'freio', enc, 0.01, 0.024, { ch: 0.008 }); if (re) B.pel('branco', re, 0.018, 0.028, { ch: 0.004 }); if (pisca) B.pel('ambar', pisca, 0.018, 0.028, { ch: 0.004 });
});

// Fachada inteira numa chapa só: da linha do capô até embaixo, com os vãos de farol, grade e boca.
// baixo = contorno de baixo da quina para o meio; furos de um lado só entram espelhados
const fachada = ({ C, D, cp, arco, rec, yf }, { furos = [], doMeio = [], baixo, fim = 0.52 }) => {
  const corte = !baixo; if (corte) { fim = Math.max(yf - 0.004, D.yb + 0.1); const corta1 = f => corta(f, 1, fim + 0.012, 1); furos = furos.map(corta1).filter(f => f.length > 2); doMeio = doMeio.map(corta1).filter(f => f.length > 2); baixo = []; } // com para-choque de aço a chapa acaba atrás dele
  for (const f of furos) for (const q of f) q[0] = Math.min(q[0], arco(q[1]) - 0.016); // nicho não entra na caixa de roda
  const T = u => u <= C.uq ? reta(D.capo.topo, C.em(u)[0]) - 0.02 : cp.lado(C.zq - (u - C.uq)) - 0.004, U = C.uq + rec, L = []; for (let i = 0; i <= 16; i++) { const u = U * i / 16; L.push([u, T(u)]); }
  for (let i = 0; i <= 5; i++) { const y = mix(yf - 0.004, fim, i / 5); if (corte && i < 5) continue; L.push([corte ? Math.min(U, arco(y)) : arco(y), y]); } L.push(...baixo); C.pel('lata', meio(L), -0.06, 0.003, { furos: [...doMeio, ...furos, ...furos.map(f => f.map(([u, y]) => [-u, y]))], ch: 0.004 }); return T;
};
const topoDe = ({ C, D, cp }) => u => u <= C.uq ? reta(D.capo.topo, C.em(u)[0]) - 0.02 : cp.lado(C.zq - (u - C.uq)) - 0.004;
// contorno que nunca passa da linha do capô
const molda = (x, L, r) => { const T = topoDe(x), P = mole(L, r); return P.flatMap((a, i) => { const b = P[(i + 1) % P.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.05)); return [...Array(n)].map((_, j) => [mix(a[0], b[0], j / n), mix(a[1], b[1], j / n)]); }).map(([u, y]) => [u, Math.min(y, T(u) - 0.014)]); };
const barras = (C, m, L, h, d0, d1, r = 0.005) => { for (const [y, w, w2 = w] of L) C.pel(m, mole(meio([[w, y + h / 2], [w2, y - h / 2]]), r), d0, d1, { ch: Math.min(0.006, h / 3) }); };
const aro = (C, m, L, esp, d0, d1, ch = 0.007) => { const c = [L.reduce((s, q) => s + q[0], 0) / L.length, L.reduce((s, q) => s + q[1], 0) / L.length], N = L.length, ar = L.reduce((s, a, i) => { const b = L[(i + 1) % N]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1, D = L.map((q, i) => { const a = L[(i + N - 1) % N], b = L[(i + 1) % N], f = (s, e) => { const l = Math.hypot(e[0] - s[0], e[1] - s[1]) || 1; return [-(e[1] - s[1]) / l * ar, (e[0] - s[0]) / l * ar]; }, u = f(a, q), w = f(q, b), k = Math.max(0.4, (1 + u[0] * w[0] + u[1] * w[1]) / 2); return [q[0] + (u[0] + w[0]) / 2 / k * esp, q[1] + (u[1] + w[1]) / 2 / k * esp]; }); C.pel(m, L, d0, d1, { furos: [D], ch: Math.min(ch, esp * 0.3) }); return D; };
const fundo = (C, L, tela) => { C.pel('radiador', L, -0.1, -0.075, { ch: 0.001 }); if (tela) { const us = L.map(q => q[0]), ys = L.map(q => q[1]); C.folha('tela', Math.min(...us) * 0.97, Math.max(...us) * 0.97, Math.min(...ys) + 0.008, Math.max(...ys) - 0.008, -0.07); } };
const placaF = (C, y, d) => C.adesivo('placa', 0, y, 0.4, 0.125, d);
// tomada de ar em cima do capô
const tomada = (k, z, y, w, l, h, ang = 0.1) => { const Q = (dz, w, h) => ({ z: z + dz, p: [[-w, -0.02], [-w * 0.92, h * 0.75], [-w * 0.72, h], [0, h * 1.08], [w * 0.72, h], [w * 0.92, h * 0.75], [w, -0.02]].reverse().map(([x, q]) => [x, y - dz * ang + q]) }); k.loft('lata', [Q(-l, w * 0.86, 0.004), Q(-l * 0.6, w * 0.95, h * 0.7), Q(-l * 0.15, w, h), Q(0, w * 0.98, h * 0.96)], 0.8); k.placa('radiador', w * 1.62, h * 0.72, 0.014, 0.02, 0, y + h * 0.5, z - 0.004); };

// ---------------------------------------------------------------- Ford Ranger 3.2 Limited (T6): grade hexagonal cromada e farol afilado
function ranger(k, e) {
  const hx = 0.87;
  return picape(k, e, { hx, xo: 0.915, piso: 0.53, cint: 1.265, teto: 1.83, zt: -2.63, zc: -1.0, zs: 0.4, zp0: 1.18, porta: 0.98, meio: -0.06, maca: 1.07, puxa: 'cromo', borda: 1.255, lb: 1.52, F: 2.46, yb: 0.66, yp: 0.63, yf: 0.74, aba: 0.11, rack: 'prata', barra: 'cromo', espelho: 'cromo', estribo: 'preto',
    nariz: { z: 2.42, bow: 0.1, R: 0.24, Rz: 0.34, perfil: [[0.42, -0.09], [0.54, 0.02], [0.72, 0.045], [0.86, 0.02], [1.05, 0], [1.16, -0.05]] },
    capo: { base: [[0, 1.272], [0.5, 1.262], [0.78, 1.225], [0.87, 1.2]], topo: [[0, 1.13], [0.42, 1.12], [0.7, 1.095], [0.87, 1.075]], res: (t, v) => 0.022 * Math.exp(-(((t - 0.52) / 0.07) ** 2)) * (1 - v ** 6) + (t < 0.45 ? 0.012 * (1 - v ** 6) : 0) }, junta: 0.83, vincos: [[1.15, 0.009], [0.76, 0.007, 0.012]],
    frente({ D, C, arco, pc0, simples }) {
      const fr = C.uq, L = mole([[0.475, 1.1], [0.72, 1.08], [fr + 0.1, 1.045], [fr + 0.06, 1.], [0.86, 0.95], [0.62, 0.93], [0.5, 0.975]], 0.018), G = mole(meio([[0.44, 1.115], [0.485, 0.975], [0.42, 0.775]]), 0.03);
      k.par(() => { C.farol(L, { olhos: [[0.6, 1.01, 0.047, 'preto'], [0.76, 1.007, 0.052]], pisca: mole([[fr - 0.04, 1.03], [fr + 0.07, 1.027], [fr + 0.04, 1.], [fr - 0.04, 0.985]], 0.008), filete: mole([[0.53, 0.957], [0.62, 0.945], [0.86, 0.963], [0.86, 0.973], [0.62, 0.957], [0.53, 0.969]], 0.003) });
        C.pel('lata', [[0.86, 0.945], [fr + 0.06, 0.995], [fr + 0.11, 1.047], [fr + 0.11, 0.74], [0.86, 0.74]], -0.05, 0.001, { ch: 0.002 }); });
      C.pel('radiador', G, -0.09, -0.06); C.folha('tela', -0.44, 0.44, 0.79, 1.1, -0.055);
      C.pel('cromo', mole(meio([[0.468, 1.127], [0.512, 0.975], [0.44, 0.758]]), 0.035), -0.05, 0.016, { furos: [mole(meio([[0.432, 1.103], [0.472, 0.975], [0.41, 0.785]]), 0.026)], ch: 0.008 });
      for (const [y, w] of [[1.02, 0.462], [0.895, 0.462]]) C.pel('cromo', mole(meio([[w, y + 0.026], [w, y - 0.02]]), 0.008), -0.04, 0.012, { ch: 0.008 }); C.adesivo('fordOval', 0, 0.957, 0.2, 0.08, 0.026); C.pel('lata', mole(meio([[0.1, 1.005], [0.1, 0.937]]), 0.02), -0.03, 0.02);
      if (!pc0) { const y = D.yb + 0.1, q = Math.min(arco(y), arco(0.76)); C.pel('lata', meio([[0.44, 0.76], [0.5, 0.925], [0.62, 0.878], [0.86, 0.945], [fr + 0.02, 0.945], [q, y], [0.42, y]]), -0.06, 0.002, { ch: 0.002 }); return simples(); }
      const ab = y => arco(y); C.pel('lata', [...[[0.44, 0.755], [0.5, 0.925], [0.62, 0.878], [0.86, 0.945]], [fr + 0.02, 0.945], [ab(0.735), 0.735], [ab(0.62), 0.62], [ab(0.55), 0.55], [0.72, 0.52], [0.5, 0.56], [-0.5, 0.56], [-0.72, 0.52], [-ab(0.55), 0.55], [-ab(0.62), 0.62], [-ab(0.735), 0.735], [-fr - 0.02, 0.945], [-0.86, 0.945], [-0.62, 0.878], [-0.5, 0.925], [-0.44, 0.755]], -0.06, 0.004, { ch: 0.01 });
      C.pel('radiador', mole(meio([[0.42, 0.715], [0.34, 0.6]]), 0.025), 0, 0.01); for (const y of [0.64, 0.677]) C.pel('plastico', mole(meio([[0.375 + (y - 0.64) * 0.7, y + 0.007], [0.375 + (y - 0.64) * 0.7, y - 0.007]]), 0.004), 0.005, 0.018); C.adesivo('placa', 0, 0.66, 0.4, 0.125, 0.026);
      k.par(() => { C.pel('plastico', mole([[0.56, 0.8], [0.88, 0.8], [0.93, 0.74], [0.86, 0.6], [0.6, 0.6], [0.52, 0.7]], 0.025), 0, 0.012, { ch: 0.008 }); C.em3(0.72, 0.7, 0.008, () => k.farolR(0, 0, 0, 0.045, 'cromo')); C.pel('cromo', mole([[0.6, 0.775], [0.86, 0.775], [0.86, 0.76], [0.6, 0.76]], 0.005), 0.01, 0.02); });
      C.pel('prata', mole(meio([[0.6, 0.55], [0.5, 0.47]]), 0.02), -0.04, 0.014, { ch: 0.01 }); for (let i = -2; i < 3; i++) C.pel('radiador', mole([[i * 0.14 - 0.04, 0.525], [i * 0.14 + 0.04, 0.525], [i * 0.14 + 0.034, 0.495], [i * 0.14 - 0.034, 0.495]], 0.006), 0.012, 0.017);
    },
    tras(x) { const { B } = x, a = B.ux(0.735), f = B.uq + 0.075; tampa(x, { cava: 1.0 }); quina(x, mole([[a, 1.2], [f, 1.18], [f - 0.01, 0.77], [a + 0.02, 0.75]], 0.02), { re: mole([[a + 0.025, 0.93], [f - 0.02, 0.925], [f - 0.02, 0.88], [a + 0.028, 0.885]], 0.006), pisca: mole([[a + 0.028, 0.87], [f - 0.02, 0.865], [f - 0.022, 0.82], [a + 0.03, 0.825]], 0.006) }); B.adesivo('ranger', -0.0, 0.87, 0.62, 0.095, 0.008); B.adesivo('fordOval', 0, 1.03, 0.15, 0.06, 0.012); B.adesivo('limited', 0.5, 0.75, 0.2, 0.035, 0.008); B.adesivo('b32', -0.52, 0.75, 0.1, 0.05, 0.008); for (const s of [1, -1]) k.decal('b32', 0.12, 0.06, s * (hx + 0.006), 0.98, 1.09, s * Math.PI / 2); },
  });
}

// ---------------------------------------------------------------- Ford Ranger 3.0 Power Stroke (2010 a 2012): cara reta de F-250, grade de três barras
function ranger30(k, e) {
  const hx = 0.835;
  return picape(k, e, { hx, xo: 0.885, piso: 0.52, cint: 1.17, teto: 1.755, zt: -2.6, zc: -0.93, zs: 0.45, zp0: 1.14, porta: 0.95, meio: -0.08, maca: 1.0, puxa: 'plastico', borda: 1.15, lb: 1.46, F: 2.42, yb: 0.63, yp: 0.6, rec: 0.02, aba: 0.1, matAba: 'lata', inclina: 0.05, junta: 0.8, estribo: 'preto', barra: 'preto', espelho: 'plastico',
    nariz: { z: 2.4, bow: 0.05, R: 0.13, Rz: 0.16, perfil: [[0.42, -0.06], [0.52, 0.02], [0.68, 0.035], [0.76, 0.0], [1.0, 0], [1.1, -0.03]] },
    capo: { base: [[0, 1.18], [0.5, 1.17], [0.76, 1.13], [0.835, 1.1]], topo: [[0, 1.075], [0.42, 1.07], [0.7, 1.05], [0.835, 1.03]], cai: 2.8, res: (t, v) => (t < 0.5 ? 0.024 : 0.024 * Math.exp(-(((t - 0.5) / 0.045) ** 2))) * (1 - v ** 8) }, vincos: [[1.075, 0.008], [0.72, 0.008]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), L = molda(x, [[0.49, T(0.49) - 0.018], [fr + 0.012, T(fr) - 0.018], [fr + 0.012, 0.8], [0.52, 0.8]], 0.022), G = molda(x, meio([[0.45, 1.045], [0.47, 0.79]]), 0.03), boca = mole(meio([[0.5, 0.66], [0.44, 0.565]]), 0.02), N = mole([[0.6, 0.665], [0.76, 0.665], [0.76, 0.565], [0.6, 0.565]], 0.03);
      k.par(() => C.farol(L, { olhos: [[0.6, 0.925, 0.075]], pisca: mole([[0.7, 1.0], [fr + 0.008, 0.99], [fr + 0.008, 0.82], [0.7, 0.82]], 0.012), filete: mole([[0.53, 0.835], [0.68, 0.835], [0.68, 0.815], [0.53, 0.815]], 0.004) }));
      fundo(C, G, 1); aro(C, 'cromo', G, 0.024, -0.05, 0.014); barras(C, 'cromo', [[0.988, 0.445, 0.448], [0.918, 0.45, 0.454], [0.848, 0.455, 0.458]], 0.036, -0.06, 0.01, 0.008); C.pel('cromo', mole(meio([[0.115, 0.975], [0.115, 0.862]]), 0.03), -0.05, 0.014); C.adesivo('fordOval', 0, 0.918, 0.21, 0.084, 0.018);
      if (!pc0) { fachada(x, { furos: [L], doMeio: [G] }); return simples(); }
      fachada(x, { furos: [L, N], doMeio: [G, boca], baixo: [[0.72, 0.5], [0.5, 0.5]] }); fundo(C, boca, 1); C.pel('plastico', mole(meio([[fr + 0.02, 0.745], [fr + 0.02, 0.705]]), 0.012), -0.01, 0.018); k.par(() => { C.pel('plastico', N, -0.06, -0.045); C.em3(0.68, 0.615, -0.03, () => k.farolR(0, 0, 0, 0.04, 'preto')); }); placaF(C, 0.612, 0.012);
      C.pel('plastico', mole(meio([[0.7, 0.505], [0.6, 0.45]]), 0.015), -0.05, 0.006);
    },
    tras(x) { const { B } = x, a = B.ux(0.715), f = B.uq + 0.03; tampa(x, { cava: 0 }); quina(x, mole([[a, 1.11], [f, 1.1], [f, 0.72], [a, 0.71]], 0.012), { u: a - 0.015, re: mole([[a + 0.012, 0.9], [f - 0.01, 0.9], [f - 0.01, 0.84], [a + 0.012, 0.84]], 0.004), pisca: mole([[a + 0.012, 1.09], [f - 0.01, 1.085], [f - 0.01, 1.02], [a + 0.012, 1.02]], 0.004) }); B.pel('lata', mole(meio([[0.52, 0.95], [0.52, 0.78]]), 0.02), 0, 0.012); B.adesivo('ranger', 0, 0.865, 0.7, 0.107, 0.017); B.adesivo('fordOval', 0.52, 1.03, 0.13, 0.052, 0.008); B.adesivo('xlt', -0.52, 1.03, 0.12, 0.044, 0.008); for (const s of [1, -1]) { k.decal('ranger', 0.26, 0.04, s * (hx + 0.006), 0.93, 1.08, s * Math.PI / 2); k.decal('b30', 0.09, 0.05, s * (hx + 0.006), 0.86, 1.08, s * Math.PI / 2); } },
  });
}

// ---------------------------------------------------------------- Chevrolet S10 Executive 2.8 (2011): farol trapézio, barra com a gravata cortando a grade
function s10v(k, e) {
  const hx = 0.82;
  return picape(k, e, { hx, xo: 0.872, piso: 0.51, cint: 1.13, teto: 1.72, zt: -2.6, zc: -0.93, zs: 0.4, zp0: 1.13, porta: 0.94, meio: -0.09, maca: 0.965, puxa: 'lata', borda: 1.12, lb: 1.42, F: 2.4, yb: 0.62, yp: 0.585, rec: 0.03, aba: 0.105, matAba: 'lata', inclina: 0.08, junta: 0.82, estribo: 'lata', barra: 'cromo', espelho: 'lata',
    nariz: { z: 2.39, bow: 0.1, R: 0.17, Rz: 0.22, perfil: [[0.42, -0.07], [0.52, 0.02], [0.7, 0.04], [0.8, 0.0], [0.95, -0.01], [1.06, -0.06]] },
    capo: { base: [[0, 1.14], [0.5, 1.13], [0.74, 1.09], [0.82, 1.06]], topo: [[0, 1.0], [0.4, 0.995], [0.68, 0.985], [0.82, 0.965]], cai: 2.3, res: (t, v) => 0.028 * (t < 0.42 ? 1 : Math.exp(-(((t - 0.42) / 0.05) ** 2))) * (1 - v ** 5) }, vincos: [[1.03, 0.009], [0.68, 0.012]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), L = molda(x, [[0.45, T(0.45) - 0.016], [0.7, T(0.7) - 0.016], [fr + 0.02, T(fr) - 0.016], [fr + 0.005, 0.835], [0.72, 0.79], [0.5, 0.79]], 0.024), G = molda(x, meio([[0.42, 0.965], [0.455, 0.79], [0.4, 0.745]]), 0.02), boca = mole(meio([[0.44, 0.69], [0.4, 0.56]]), 0.03), N = mole([[0.56, 0.665], [0.78, 0.665], [0.76, 0.56], [0.58, 0.56]], 0.035);
      k.par(() => C.farol(L, { olhos: [[0.56, 0.875, 0.058, 'preto'], [0.7, 0.88, 0.055]], pisca: mole([[0.79, 0.94], [fr + 0.01, 0.925], [fr, 0.845], [0.79, 0.825]], 0.01) }));
      fundo(C, G, 1); C.pel('lata', mole(meio([[0.44, 0.895], [0.452, 0.838]]), 0.008), -0.06, 0.012, { ch: 0.012 }); aro(C, 'cromo', G, 0.012, -0.05, 0.007); C.adesivo('gravata', 0, 0.867, 0.29, 0.102, 0.018);
      if (!pc0) { fachada(x, { furos: [L], doMeio: [G] }); return simples(); }
      fachada(x, { furos: [L, N], doMeio: [G, boca], baixo: [[0.72, 0.5], [0.45, 0.515]] }); fundo(C, boca, 1); barras(C, 'plastico', [[0.625, 0.415, 0.41]], 0.022, -0.06, -0.01); placaF(C, 0.62, 0.02); k.par(() => { C.pel('plastico', N, -0.06, -0.045); C.em3(0.67, 0.612, -0.028, () => k.farolR(0, 0, 0, 0.042, 'cromo')); });
      C.pel('prata', mole(meio([[0.4, 0.52], [0.34, 0.45]]), 0.02), -0.05, 0.01);
    },
    tras(x) { const { B } = x, a = B.ux(0.7), f = B.uq + 0.03; tampa(x, { cava: 0.0 }); quina(x, mole([[a, 1.08], [f, 1.07], [f, 0.68], [a + 0.01, 0.67]], 0.014), { u: a - 0.012, re: mole([[a + 0.014, 0.86], [f - 0.01, 0.86], [f - 0.01, 0.8], [a + 0.016, 0.8]], 0.004), pisca: mole([[a + 0.012, 0.95], [f - 0.01, 0.95], [f - 0.01, 0.88], [a + 0.014, 0.88]], 0.004) }); B.adesivo('chevrolet', 0, 0.85, 0.62, 0.083, 0.008); B.adesivo('s10', 0.47, 1.0, 0.17, 0.057, 0.008); B.adesivo('executive', -0.46, 1.0, 0.24, 0.039, 0.008); for (const s of [1, -1]) { k.decal('s10', 0.16, 0.053, s * (hx + 0.006), 0.92, 1.06, s * Math.PI / 2); k.decal('executive', 0.2, 0.033, s * (hx + 0.006), 0.92, 0.3, s * Math.PI / 2); } },
  });
}

// ---------------------------------------------------------------- Chevrolet S10 High Country 2.8 (2020): grade em dois andares e farol fino
function s10n(k, e) {
  const hx = 0.875;
  return picape(k, e, { hx, xo: 0.92, piso: 0.53, cint: 1.26, teto: 1.83, zt: -2.64, zc: -0.95, zs: 0.38, zp0: 1.16, porta: 0.97, meio: -0.06, maca: 1.075, puxa: 'cromo', borda: 1.25, lb: 1.53, F: 2.46, yb: 0.65, yp: 0.63, rec: 0.12, aba: 0.12, inclina: 0.16, rack: 'preto', barra: 'preto', espelho: 'cromo', junta: 0.84,
    nariz: { z: 2.43, bow: 0.12, R: 0.24, Rz: 0.32, perfil: [[0.42, -0.1], [0.55, 0.01], [0.72, 0.045], [0.92, 0.03], [1.04, 0], [1.14, -0.05]] },
    capo: { base: [[0, 1.27], [0.5, 1.255], [0.78, 1.22], [0.875, 1.19]], topo: [[0, 1.125], [0.42, 1.12], [0.7, 1.1], [0.875, 1.08]], res: (t, v) => 0.026 * Math.exp(-(((t - 0.46) / 0.08) ** 2)) * (1 - v ** 6) }, vincos: [[1.155, 0.01], [0.74, 0.009, -0.01]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), L = molda(x, [[0.445, T(0.445) - 0.014], [0.7, T(0.7) - 0.014], [fr + 0.1, T(fr + 0.1) - 0.02], [fr + 0.05, 1.0], [0.82, 0.965], [0.465, 1.0]], 0.014), G = molda(x, meio([[0.405, T(0) - 0.014], [0.43, 1.0]]), 0.01), Q = mole(meio([[0.52, 0.935], [0.47, 0.74], [0.4, 0.715]]), 0.025), boca = mole(meio([[0.42, 0.675], [0.36, 0.58]]), 0.02), N = mole([[0.63, 0.9], [0.83, 0.895], [0.93, 0.8], [0.9, 0.63], [0.7, 0.62]], 0.025);
      k.par(() => C.farol(L, { olhos: [[0.54, 1.045, 0.036, 'preto'], [0.68, 1.04, 0.038, 'preto'], [0.8, 1.032, 0.036]], pisca: mole([[fr - 0.03, 1.06], [fr + 0.08, 1.05], [fr + 0.05, 1.015], [fr - 0.03, 1.0]], 0.006), filete: mole([[0.475, 1.013], [0.82, 0.984], [fr + 0.02, 1.01], [fr + 0.02, 1.0], [0.82, 0.97], [0.475, 1.003]], 0.003) }));
      fundo(C, G, 1); barras(C, 'cromo', [[1.012, 0.42, 0.428]], 0.018, -0.06, 0.012); fundo(C, Q, 1); aro(C, 'cromo', Q, 0.016, -0.05, 0.012); barras(C, 'cromo', [[0.87, 0.492, 0.485], [0.805, 0.475, 0.468]], 0.014, -0.06, 0.0); C.adesivo('gravata', 0, 0.968, 0.3, 0.106, 0.02);
      if (!pc0) { fachada(x, { furos: [L], doMeio: [G,Q] }); return simples(); }
      fachada(x, { furos: [L, N], doMeio: [G, Q, boca], baixo: [[0.72, 0.51], [0.46, 0.54]] }); fundo(C, boca, 0); placaF(C, 0.665, 0.03);
      k.par(() => { C.pel('plastico', N, -0.06, -0.03); C.em3(0.76, 0.72, -0.025, () => k.farolR(0, 0, 0, 0.04, 'cromo')); C.pel('cromo', mole([[0.655, 0.876], [0.81, 0.871], [0.8, 0.853], [0.682, 0.857], [0.722, 0.65], [0.704, 0.65]], 0.006), -0.035, 0.0, { ch: 0.004 }); });
      C.pel('prata', mole(meio([[0.54, 0.545], [0.44, 0.465]]), 0.02), -0.05, 0.014);
    },
    tras(x) { const { B } = x, a = B.ux(0.735), f = B.uq + 0.09; tampa(x, { cava: 1.03 }); quina(x, mole([[a, 1.2], [f, 1.19], [f - 0.03, 0.8], [a + 0.01, 0.78]], 0.02), { re: mole([[a + 0.02, 0.93], [f - 0.04, 0.93], [f - 0.045, 0.875], [a + 0.022, 0.875]], 0.006) }); B.pel('cromo', mole(meio([[0.55, 0.93], [0.55, 0.915]]), 0.004), 0, 0.012); B.adesivo('gravata', 0, 0.99, 0.2, 0.07, 0.01); B.adesivo('s10', 0.5, 0.82, 0.17, 0.057, 0.008); B.adesivo('high', -0.47, 0.82, 0.27, 0.039, 0.008); for (const s of [1, -1]) { k.decal('high', 0.26, 0.038, s * (hx + 0.006), 1.03, 0.62, s * Math.PI / 2); k.fio('cromo', [[s * (hx + 0.002), 1.268, 0.86], [s * (hx + 0.002), 1.268, -0.92]], 0.007); } },
  });
}

// ---------------------------------------------------------------- Toyota Hilux SRV 3.0 D-4D (2015): grade cromada de três barras, farol grande e tomada de ar
function hilux30(k, e) {
  const hx = 0.865;
  return picape(k, e, { hx, xo: 0.915, piso: 0.53, cint: 1.235, teto: 1.82, zt: -2.6, zc: -0.95, zs: 0.4, zp0: 1.12, porta: 0.93, meio: -0.08, maca: 1.05, puxa: 'cromo', borda: 1.215, lb: 1.5, F: 2.4, yb: 0.65, yp: 0.62, rec: 0.13, aba: 0.1, matAba: 'lata', inclina: 0.18, estribo: 'prata', barra: 'cromo', espelho: 'cromo', junta: 0.85,
    nariz: { z: 2.39, bow: 0.13, R: 0.26, Rz: 0.36, perfil: [[0.42, -0.1], [0.55, 0.01], [0.7, 0.04], [0.84, 0.01], [1.0, -0.005], [1.12, -0.06]] },
    capo: { base: [[0, 1.245], [0.5, 1.235], [0.76, 1.2], [0.865, 1.165]], topo: [[0, 1.09], [0.4, 1.085], [0.68, 1.075], [0.865, 1.05]], cai: 1.9, res: (t, v) => 0.018 * Math.exp(-(((t - 0.4) / 0.07) ** 2)) * (1 - v ** 6) }, vincos: [[1.13, 0.009], [0.74, 0.012]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), L = molda(x, [[0.45, T(0.45) - 0.014], [0.72, T(0.72) - 0.012], [fr + 0.12, T(fr + 0.12) - 0.016], [fr + 0.05, 0.96], [0.86, 0.87], [0.56, 0.835], [0.48, 0.88]], 0.022), G = molda(x, meio([[0.425, 1.06], [0.45, 0.9], [0.385, 0.8]]), 0.03), boca = mole(meio([[0.52, 0.72], [0.45, 0.58]]), 0.035), N = mole([[0.63, 0.74], [0.85, 0.75], [0.88, 0.64], [0.68, 0.6]], 0.03);
      k.par(() => C.farol(L, { olhos: [[0.585, 0.95, 0.068], [0.755, 0.965, 0.06, 'preto']], fundo: 'grafite', pisca: mole([[0.87, 1.02], [fr + 0.09, 1.02], [fr + 0.03, 0.965], [0.87, 0.905]], 0.014), filete: mole([[0.53, 0.862], [0.6, 0.85], [0.83, 0.88], [0.83, 0.893], [0.6, 0.863], [0.53, 0.875]], 0.004) }));
      fundo(C, G); aro(C, 'cromo', G, 0.03, -0.05, 0.016, 0.011); barras(C, 'cromo', [[0.985, 0.43, 0.434], [0.925, 0.434, 0.43], [0.865, 0.42, 0.4]], 0.022, -0.06, 0.006); C.em3(0, 0.99, 0.018, () => { k.placa('cromo', 0.15, 0.11, 0.045, 0.016, 0, 0, 0); k.placa('plastico', 0.13, 0.092, 0.04, 0.01, 0, 0, 0.006); k.decal('emblemaT', 0.13, 0.091, 0, 0, 0.0125); });
      if (!pc0) { fachada(x, { furos: [L], doMeio: [G] }); return simples(); }
      fachada(x, { furos: [L, N], doMeio: [G, boca], baixo: [[0.74, 0.5], [0.5, 0.525]] }); fundo(C, boca, 1); barras(C, 'plastico', [[0.655, 0.49, 0.48]], 0.03, -0.06, -0.01); placaF(C, 0.65, 0.02);
      k.par(() => { C.pel('plastico', N, -0.06, -0.035); C.em3(0.76, 0.675, -0.022, () => k.farolR(0, 0, 0, 0.044, 'cromo')); }); C.pel('plastico', mole(meio([[0.5, 0.53], [0.42, 0.455]]), 0.02), -0.05, 0.008);
      tomada(k, 1.88, 1.185, 0.24, 0.34, 0.052, 0.16);
    },
    tras(x) { const { B } = x, a = B.ux(0.725), f = B.uq + 0.08; tampa(x, { cava: 0.98 }); quina(x, mole([[a, 1.17], [f, 1.15], [f - 0.02, 0.77], [a + 0.015, 0.75]], 0.024), { re: mole([[a + 0.02, 0.87], [f - 0.03, 0.87], [f - 0.032, 0.8], [a + 0.026, 0.8]], 0.006), pisca: mole([[a + 0.02, 0.95], [f - 0.025, 0.945], [f - 0.03, 0.885], [a + 0.022, 0.885]], 0.006) }); B.adesivo('toyotaB', 0, 0.87, 0.6, 0.135, 0.008); B.adesivo('hilux', 0.47, 1.06, 0.24, 0.046, 0.008); B.adesivo('srv', -0.48, 1.06, 0.12, 0.048, 0.008); B.adesivo('d4d', -0.48, 0.73, 0.11, 0.073, 0.008); for (const s of [1, -1]) { k.decal('d4d', 0.12, 0.08, s * (hx + 0.006), 0.98, 1.0, s * Math.PI / 2); k.decal('srv', 0.13, 0.052, s * (hx + 0.006), 1.0, -2.28, s * Math.PI / 2); } },
  });
}

// ---------------------------------------------------------------- Mitsubishi L200 Triton HPE 3.2 (2012): toda redonda, janela de trás em curva
function triton(k, e) {
  const hx = 0.855;
  return picape(k, e, { hx, xo: 0.905, piso: 0.53, cint: 1.2, teto: 1.775, zt: -2.5, zc: -0.99, zs: 0.38, zp0: 1.15, porta: 0.95, meio: -0.06, maca: 1.02, puxa: 'cromo', borda: 1.15, lb: 1.47, F: 2.36, yb: 0.65, yp: 0.6, rec: 0.12, aba: 0.13, inclina: 0.36, rack: 'prata', barra: 'cromo', espelho: 'cromo', junta: 0.84, coluna: 0.1,
    nariz: { z: 2.36, bow: 0.17, R: 0.32, Rz: 0.42, perfil: [[0.42, -0.1], [0.55, 0.01], [0.68, 0.04], [0.82, 0.02], [0.96, -0.01], [1.08, -0.07]] },
    capo: { base: [[0, 1.21], [0.5, 1.2], [0.76, 1.165], [0.855, 1.135]], topo: [[0, 1.03], [0.36, 1.035], [0.66, 1.05], [0.855, 1.04]], cai: 1.75, res: (t, v) => 0.024 * Math.exp(-(((t - 0.4 + 0.12 * v) / 0.09) ** 2)) * (1 - v ** 7) }, vincos: [[1.1, 0.008], [0.72, 0.008, 0.02]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), L = molda(x, [[0.36, T(0.36) - 0.02], [0.62, T(0.62) - 0.014], [fr + 0.11, T(fr + 0.11) - 0.016], [fr + 0.02, 0.97], [0.8, 0.87], [0.56, 0.835], [0.42, 0.86]], 0.035), G = molda(x, meio([[0.325, 1.0], [0.36, 0.92], [0.3, 0.785]]), 0.04), boca = mole(meio([[0.5, 0.71], [0.42, 0.57]]), 0.05), N = mole([[0.63, 0.73], [0.84, 0.74], [0.88, 0.63], [0.7, 0.585]], 0.05);
      k.par(() => C.farol(L, { olhos: [[0.52, 0.94, 0.068], [0.69, 0.965, 0.06, 'preto']], fundo: 'grafite', pisca: mole([[0.82, 1.02], [fr + 0.07, 1.025], [fr + 0.0, 0.975], [0.82, 0.905]], 0.016) }));
      fundo(C, G, 1); aro(C, 'cromo', G, 0.016, -0.05, 0.01); barras(C, 'cromo', [[0.935, 0.345, 0.35], [0.865, 0.345, 0.33]], 0.034, -0.06, 0.012, 0.012); C.em3(0, 0.905, 0.03, () => k.decal('mitsu', 0.17, 0.15, 0, 0, 0));
      if (!pc0) { fachada(x, { furos: [L], doMeio: [G] }); return simples(); }
      fachada(x, { furos: [L, N], doMeio: [G, boca], baixo: [[0.72, 0.5], [0.48, 0.525]] }); fundo(C, boca, 1); barras(C, 'plastico', [[0.64, 0.47, 0.455]], 0.028, -0.06, -0.012); placaF(C, 0.645, 0.02);
      k.par(() => { C.pel('plastico', N, -0.06, -0.035); C.em3(0.765, 0.665, -0.02, () => k.farolR(0, 0, 0, 0.05, 'cromo')); }); C.pel('prata', mole(meio([[0.46, 0.53], [0.36, 0.455]]), 0.03), -0.05, 0.01);
    },
    tras(x) { const { B } = x, a = B.ux(0.71), f = B.uq + 0.09; tampa(x, { cava: 0.0 }); quina(x, mole([[a, 1.11], [f, 1.09], [f - 0.03, 0.78], [a + 0.02, 0.73]], 0.045), { re: mole([[a + 0.026, 0.86], [f - 0.04, 0.86], [f - 0.045, 0.81], [a + 0.03, 0.8]], 0.008), pisca: mole([[a + 0.02, 0.94], [f - 0.03, 0.935], [f - 0.035, 0.875], [a + 0.026, 0.875]], 0.008) }); B.pel('cromo', mole(meio([[0.42, 0.925], [0.42, 0.895]]), 0.012), 0, 0.02); B.adesivo('mitsu', 0, 0.98, 0.1, 0.088, 0.008); B.adesivo('l200', 0.46, 0.83, 0.2, 0.05, 0.008); B.adesivo('triton', -0.44, 0.83, 0.26, 0.057, 0.008); for (const s of [1, -1]) { k.decal('triton', 0.28, 0.061, s * (hx + 0.006), 0.96, 0.62, s * Math.PI / 2); k.decal('b32', 0.1, 0.05, s * (hx + 0.006), 0.95, 1.05, s * Math.PI / 2); } },
  });
}

// ---------------------------------------------------------------- Mitsubishi L200 Triton Sport HPE-S 2.4 (2023): escudo cromado e farol fino lá em cima
function tritonS(k, e) {
  const hx = 0.86;
  return picape(k, e, { hx, xo: 0.905, piso: 0.53, cint: 1.25, teto: 1.81, zt: -2.6, zc: -0.99, zs: 0.38, zp0: 1.15, porta: 0.95, meio: -0.06, maca: 1.06, puxa: 'cromo', borda: 1.22, lb: 1.49, F: 2.46, yb: 0.65, yp: 0.62, rec: 0.12, aba: 0.1, matAba: 'lata', inclina: 0.32, rack: 'prata', barra: 'preto', espelho: 'cromo', junta: 0.83, coluna: 0.1,
    nariz: { z: 2.43, bow: 0.12, R: 0.24, Rz: 0.3, perfil: [[0.42, -0.1], [0.55, 0.01], [0.74, 0.05], [0.9, 0.03], [1.04, 0], [1.16, -0.05]] },
    capo: { base: [[0, 1.26], [0.5, 1.25], [0.76, 1.215], [0.86, 1.185]], topo: [[0, 1.14], [0.36, 1.14], [0.66, 1.125], [0.86, 1.1]], cai: 2.6, res: (t, v) => 0.024 * Math.exp(-(((t - 0.45) / 0.07) ** 2)) * (1 - v ** 7) + (t < 0.4 ? 0.01 * (1 - v ** 8) : 0) }, vincos: [[1.14, 0.011], [0.75, 0.01, 0.015]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), L = molda(x, [[0.4, T(0.4) - 0.014], [0.7, T(0.7) - 0.014], [fr + 0.1, T(fr + 0.1) - 0.02], [fr + 0.04, 1.045], [0.78, 1.02], [0.46, 1.035]], 0.014), G = molda(x, meio([[0.375, T(0.2) - 0.016], [0.42, 1.03], [0.5, 0.77], [0.42, 0.7]]), 0.03), boca = mole(meio([[0.4, 0.66], [0.34, 0.575]]), 0.02), N = mole([[0.62, 0.93], [0.88, 0.94], [0.92, 0.84], [0.88, 0.64], [0.66, 0.62]], 0.03);
      k.par(() => C.farol(L, { olhos: [[0.54, 1.075, 0.033, 'preto'], [0.68, 1.072, 0.034]], pisca: mole([[fr - 0.05, 1.085], [fr + 0.08, 1.08], [fr + 0.04, 1.055], [fr - 0.05, 1.04]], 0.006), filete: mole([[0.45, 1.05], [0.78, 1.034], [fr, 1.045], [fr, 1.036], [0.78, 1.024], [0.46, 1.04]], 0.003) }));
      fundo(C, G, 1); barras(C, 'grafite', [[1.045, 0.4, 0.405], [0.955, 0.43, 0.44], [0.865, 0.46, 0.468]], 0.038, -0.065, -0.004, 0.01); barras(C, 'cromo', [[1.02, 0.41, 0.412], [0.93, 0.44, 0.442]], 0.008, -0.06, 0.002); C.em3(0, 0.99, 0.022, () => k.decal('mitsu', 0.18, 0.158, 0, 0, 0));
      k.par(() => C.pel('cromo', mole([[0.375, 1.1], [0.44, 1.02], [0.56, 0.99], [0.565, 0.955], [0.5, 0.935], [0.535, 0.76], [0.42, 0.69], [0.3, 0.69], [0.3, 0.715], [0.41, 0.72], [0.485, 0.78], [0.44, 0.96], [0.34, 1.1]], 0.012), -0.04, 0.022, { ch: 0.01 }));
      if (!pc0) { fachada(x, { furos: [L], doMeio: [G] }); return simples(); }
      fachada(x, { furos: [L, N], doMeio: [G, boca], baixo: [[0.72, 0.51], [0.46, 0.54]] }); fundo(C, boca, 0); placaF(C, 0.665, 0.04);
      k.par(() => { C.pel('plastico', N, -0.06, -0.035); C.em3(0.77, 0.85, -0.025, () => k.farolR(0, 0, 0, 0.048, 'preto')); C.em3(0.775, 0.72, -0.025, () => k.farolR(0, 0, 0, 0.038, 'cromo')); C.pel('ambar', mole([[0.69, 0.795], [0.86, 0.795], [0.86, 0.777], [0.69, 0.777]], 0.006), -0.035, -0.015); }); C.pel('prata', mole(meio([[0.56, 0.55], [0.46, 0.465]]), 0.02), -0.05, 0.014);
    },
    tras(x) { const { B } = x, a = B.ux(0.725), f = B.uq + 0.1; tampa(x, { cava: 1.02 }); quina(x, mole([[a - 0.02, 1.19], [f, 1.17], [f - 0.05, 0.98], [f - 0.05, 0.77], [a + 0.02, 0.75], [a + 0.015, 1.02]], 0.02), { re: mole([[a + 0.028, 0.86], [f - 0.065, 0.86], [f - 0.065, 0.8], [a + 0.03, 0.8]], 0.006), pisca: mole([[a + 0.026, 0.94], [f - 0.06, 0.94], [f - 0.062, 0.885], [a + 0.028, 0.885]], 0.006) }); B.adesivo('mitsubishi', 0, 0.93, 0.5, 0.053, 0.008); B.adesivo('triton', 0.46, 0.83, 0.26, 0.057, 0.008); B.adesivo('sport', -0.46, 0.83, 0.2, 0.045, 0.008); for (const s of [1, -1]) k.decal('sport', 0.24, 0.054, s * (hx + 0.006), 0.99, 0.62, s * Math.PI / 2); },
  });
}

// ---------------------------------------------------------------- Nissan Frontier SV Attack 2.5 (D40, 2014): quadrada, grade com escoras em V
function frontier40(k, e) {
  const hx = 0.87;
  return picape(k, e, { hx, xo: 0.925, piso: 0.52, cint: 1.215, teto: 1.79, zt: -2.6, zc: -1.0, zs: 0.4, zp0: 1.17, porta: 0.96, meio: -0.06, maca: 1.035, puxa: 'lata', borda: 1.2, lb: 1.51, F: 2.45, yb: 0.65, yp: 0.61, rec: 0.06, aba: 0.12, matAba: 'lata', inclina: 0.06, rack: 'prata', barra: 'preto', espelho: 'lata', junta: 0.82,
    nariz: { z: 2.42, bow: 0.07, R: 0.16, Rz: 0.2, perfil: [[0.42, -0.08], [0.54, 0.01], [0.7, 0.035], [0.8, 0.0], [1.0, -0.01], [1.13, -0.04]] },
    capo: { base: [[0, 1.225], [0.5, 1.215], [0.76, 1.175], [0.87, 1.145]], topo: [[0, 1.105], [0.4, 1.1], [0.7, 1.085], [0.87, 1.06]], cai: 2.6, res: (t, v) => (t < 0.36 ? 0.022 : 0.022 * Math.exp(-(((t - 0.36) / 0.05) ** 2))) * (1 - v ** 8) }, vincos: [[1.115, 0.01], [0.72, 0.012]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), L = molda(x, [[0.475, T(0.475) - 0.016], [0.75, T(0.75) - 0.016], [fr + 0.05, T(fr + 0.05) - 0.018], [fr + 0.03, 0.9], [0.8, 0.85], [0.54, 0.84]], 0.022), G = molda(x, meio([[0.44, 1.075], [0.505, 0.83], [0.46, 0.8]]), 0.022), boca = mole(meio([[0.47, 0.72], [0.41, 0.575]]), 0.025), N = mole([[0.6, 0.71], [0.8, 0.71], [0.82, 0.6], [0.64, 0.585]], 0.03);
      k.par(() => C.farol(L, { olhos: [[0.62, 0.955, 0.078]], pisca: mole([[0.75, 1.045], [fr + 0.035, 1.02], [fr + 0.02, 0.91], [0.75, 0.87]], 0.014), filete: mole([[0.57, 0.866], [0.71, 0.866], [0.71, 0.853], [0.57, 0.853]], 0.004) }));
      fundo(C, G, 1); aro(C, 'cromo', G, 0.03, -0.05, 0.014, 0.01); k.par(() => C.pel('cromo', mole([[0.1, 1.05], [0.155, 1.05], [0.26, 0.82], [0.2, 0.82]], 0.006), -0.06, 0.008)); C.adesivo('nissan', 0, 0.955, 0.17, 0.143, 0.024); C.em3(0, 0.955, 0.012, () => k.tubo('cromo', [0, 0, -0.06], [0, 0, 0.008], 0.076, 28));
      if (!pc0) { fachada(x, { furos: [L], doMeio: [G] }); return simples(); }
      fachada(x, { furos: [L, N], doMeio: [G, boca], baixo: [[0.72, 0.5], [0.46, 0.52]] }); fundo(C, boca, 1); barras(C, 'plastico', [[0.65, 0.45, 0.44]], 0.026, -0.06, -0.01); placaF(C, 0.65, 0.02);
      k.par(() => { C.pel('plastico', N, -0.06, -0.04); C.em3(0.71, 0.648, -0.026, () => k.farolR(0, 0, 0, 0.046, 'cromo')); }); C.pel('plastico', mole(meio([[0.56, 0.515], [0.48, 0.445]]), 0.02), -0.05, 0.01);
    },
    tras(x) { const { B } = x, a = B.ux(0.745), f = B.uq + 0.04; tampa(x, { cava: 0.0 }); B.fio('lata', [[-0.6, 1.0], [0.6, 1.0]], 0.01, 0.003); B.fio('lata', [[-0.6, 0.76], [0.6, 0.76]], 0.01, 0.003); quina(x, mole([[a, 1.15], [f, 1.14], [f, 0.74], [a, 0.73]], 0.016), { re: mole([[a + 0.014, 0.9], [f - 0.012, 0.9], [f - 0.012, 0.84], [a + 0.014, 0.84]], 0.005), pisca: mole([[a + 0.014, 0.98], [f - 0.012, 0.98], [f - 0.012, 0.92], [a + 0.014, 0.92]], 0.005) }); B.adesivo('frontier', 0, 0.88, 0.7, 0.112, 0.008); B.adesivo('nissan', 0.5, 1.07, 0.09, 0.076, 0.008); B.adesivo('attack', -0.5, 1.07, 0.18, 0.04, 0.008); for (const s of [1, -1]) { k.decal('attack', 0.42, 0.093, s * (hx + 0.006), 0.98, -2.2, s * Math.PI / 2); k.decal('frontier', 0.24, 0.038, s * (hx + 0.006), 0.96, 1.06, s * Math.PI / 2); } },
  });
}

// ---------------------------------------------------------------- Nissan Frontier LE 2.3 biturbo (D23, 2019): grade em V cromada e filete de LED
function frontier23(k, e) {
  const hx = 0.87;
  return picape(k, e, { hx, xo: 0.92, piso: 0.53, cint: 1.265, teto: 1.84, zt: -2.6, zc: -0.97, zs: 0.36, zp0: 1.15, porta: 0.95, meio: -0.07, maca: 1.07, puxa: 'cromo', borda: 1.245, lb: 1.52, F: 2.46, yb: 0.66, yp: 0.63, rec: 0.13, aba: 0.12, inclina: 0.24, rack: 'prata', barra: 'cromo', espelho: 'cromo', junta: 0.84,
    nariz: { z: 2.43, bow: 0.14, R: 0.26, Rz: 0.34, perfil: [[0.42, -0.1], [0.56, 0.01], [0.74, 0.045], [0.9, 0.02], [1.05, 0], [1.16, -0.05]] },
    capo: { base: [[0, 1.275], [0.5, 1.26], [0.78, 1.23], [0.87, 1.2]], topo: [[0, 1.13], [0.4, 1.13], [0.7, 1.115], [0.87, 1.09]], cai: 2.1, res: (t, v) => 0.03 * Math.exp(-(((t - 0.52 + 0.14 * v) / 0.075) ** 2)) * (1 - v ** 7) }, vincos: [[1.16, 0.011, -0.012], [0.74, 0.01, 0.015]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), L = molda(x, [[0.465, T(0.46) - 0.014], [0.72, T(0.72) - 0.014], [fr + 0.12, T(fr + 0.12) - 0.02], [fr + 0.05, 1.03], [0.84, 0.965], [0.66, 0.95], [0.53, 0.9], [0.49, 0.95]], 0.016), G = molda(x, meio([[0.44, T(0.3) - 0.018], [0.455, 0.98], [0.37, 0.76]]), 0.03), boca = mole(meio([[0.46, 0.7], [0.38, 0.59]]), 0.025), N = mole([[0.62, 0.85], [0.88, 0.86], [0.92, 0.74], [0.86, 0.64], [0.68, 0.63]], 0.03);
      k.par(() => C.farol(L, { olhos: [[0.62, 1.03, 0.05, 'preto'], [0.76, 1.035, 0.044]], pisca: mole([[fr - 0.05, 1.075], [fr + 0.09, 1.065], [fr + 0.04, 1.035], [fr - 0.05, 0.995]], 0.008), filete: mole([[0.48, 1.09], [0.5, 1.09], [0.515, 0.96], [0.545, 0.925], [0.66, 0.968], [0.85, 0.982], [0.85, 0.97], [0.66, 0.955], [0.54, 0.906], [0.5, 0.95]], 0.004) }));
      fundo(C, G, 1); barras(C, 'plastico', [[1.05, 0.42, 0.42], [0.96, 0.42, 0.41], [0.87, 0.385, 0.375], [0.82, 0.36, 0.352]], 0.014, -0.065, -0.012);
      C.pel('cromo', mole([[-0.44, 1.095], [-0.37, 1.095], [-0.385, 0.985], [-0.3, 0.815], [0.3, 0.815], [0.385, 0.985], [0.37, 1.095], [0.44, 1.095], [0.46, 0.985], [0.365, 0.752], [-0.365, 0.752], [-0.46, 0.985]], 0.016), -0.05, 0.02, { ch: 0.012 }); C.em3(0, 0.99, 0.004, () => k.tubo('cromo', [0, 0, -0.06], [0, 0, 0.008], 0.086, 28)); C.adesivo('nissan', 0, 0.99, 0.19, 0.16, 0.016);
      if (!pc0) { fachada(x, { furos: [L], doMeio: [G] }); return simples(); }
      fachada(x, { furos: [L, N], doMeio: [G, boca], baixo: [[0.72, 0.51], [0.48, 0.54]] }); fundo(C, boca, 1); placaF(C, 0.655, 0.03);
      k.par(() => { C.pel('plastico', N, -0.06, -0.035); C.em3(0.78, 0.72, -0.022, () => k.farolR(0, 0, 0, 0.042, 'cromo')); C.pel('cromo', mole([[0.65, 0.83], [0.87, 0.838], [0.88, 0.818], [0.67, 0.808]], 0.006), -0.035, -0.004); }); C.pel('prata', mole(meio([[0.52, 0.548], [0.42, 0.465]]), 0.025), -0.05, 0.012);
    },
    tras(x) { const { B } = x, a = B.ux(0.73), f = B.uq + 0.09; tampa(x, { cava: 1.0 }); quina(x, mole([[a, 1.2], [f, 1.18], [f - 0.03, 0.8], [a + 0.02, 0.78]], 0.022), { re: mole([[a + 0.024, 0.9], [f - 0.04, 0.9], [f - 0.045, 0.85], [a + 0.026, 0.85]], 0.006), pisca: mole([[a + 0.02, 0.97], [f - 0.035, 0.97], [f - 0.04, 0.92], [a + 0.024, 0.92]], 0.006) }); B.adesivo('frontier', 0, 0.87, 0.66, 0.106, 0.008); B.adesivo('nissan', 0, 1.055, 0.12, 0.1, 0.012); for (const s of [1, -1]) k.fio('cromo', [[s * (hx + 0.002), 1.272, 0.84], [s * (hx + 0.002), 1.272, -0.93]], 0.007); },
  });
}

// ================================================================ Jipes fechados, com a mesma pele curva
function jipao(k, e, D) {
  const pc0 = e.m.parachoque === 'pc0', { hx, piso, cint, F } = D, ez = e.entre / 2, yR = e.r0 + 0.01, rx = D.rx || e.r0 + 0.095, ry = D.ry || e.r0 + 0.08, pb = D.pb || piso + 0.03, rec = D.rec || 0;
  const C = new Casco(k, { hx, ...D.nariz }), B = new Casco(k, { hx, dir: -1, z: -D.zt, bow: 0.02, R: 0.1, Rz: 0.1, ...D.rabo }), a0 = Math.asin((piso - yR) / ry), c = Math.cos(a0) * rx, ab = Math.asin((pb - yR) / ry), cb = Math.cos(ab) * rx;
  const cp = capo(k, C, { z0: D.zp0, ...D.capo }), arco = y => C.uz(ez + (rx - 0.012) * Math.sqrt(Math.max(0, 1 - ((y - yR) / ry) ** 2))), zl = C.zq - rec, yf = Math.max(D.yf || 0.55, yR + ry * Math.sqrt(Math.max(0, 1 - ((zl - ez) / rx) ** 2)) + 0.004), an = Math.asin(Math.min(1, (yf - yR) / ry)), zr = -B.zq, dentro = zl - ez < rx;
  const S = new THREE.Shape(); S.moveTo(zl, yf); S.lineTo(zl, rec ? cp.lado(zl) : cp.P(1, 1)[1] + 0.02); for (const q of cp.linha) if (q[0] < zl - 0.02) S.lineTo(...q); S.lineTo(D.zp0 - 0.05, cint); S.lineTo(zr, cint); S.lineTo(zr, pb); S.lineTo(-ez - cb, pb); S.absellipse(-ez, yR, rx, ry, Math.PI - ab, a0, true); S.lineTo(ez - c, piso); S.absellipse(ez, yR, rx, ry, Math.PI - a0, dentro ? an : Math.asin((yf - yR) / ry), true); S.closePath();
  k.par(() => {
    k.chapa('lata', S, hx, 0.03); k.caixa('lata', 0.2, 0.26, 0.9, hx - 0.13, piso + 0.24, -ez, 0.05); abas(k, D, { ez, yR, rx, ry, a0 }); estribo(k, D, ez, c); retro(k, D); k.caixa('preto', 0.03, 0.09, 2 * (ez - c) - 0.02, hx - 0.03, piso - 0.03, 0, 0.012); k.gancho(0.34, D.yb - 0.14, F - 0.04);
    const X = hx + 0.004, zp = D.porta, zm = D.meio, y0 = piso + 0.04; k.risco([[zp, cint - 0.01], [zp + 0.012, y0 + 0.06], [zp - 0.03, y0], [zm + 0.03, y0], [zm, y0 + 0.04], [zm, cint - 0.01]], X);
    if (D.fundo) k.risco([[zm - 0.012, y0 + 0.01], [-ez + c + 0.04, y0 + 0.01], [-ez + c - 0.03, y0 + 0.12], [D.fundo, yR + ry + 0.05], [D.fundo, cint - 0.01]], X);
    for (const z of D.fundo ? [zm + 0.13, D.fundo + 0.13] : [zm + 0.13]) { k.placa('radiador', 0.13, 0.062, 0.022, 0.008, hx + 0.003, D.maca, z, Math.PI / 2); k.caixa(D.puxa || 'lata', 0.02, 0.028, 0.125, hx + 0.015, D.maca + 0.006, z, 0.009); }
    for (const [y, q] of D.vincos || []) for (const [a, b] of [[D.zp0, zp + 0.012], [zp - 0.012, zm + 0.008], ...(D.fundo ? [[zm - 0.012, D.fundo + 0.008], [D.fundo - 0.012, zr]] : [[zm - 0.012, zr]])]) k.fio('lata', [[hx + 0.001, y, a], [hx + 0.001, y, b]], q);
    k.caixa('couro', 0.6, 0.13, 0.42, 0.32, piso + 0.29, D.banco2 ?? zm - 0.42, 0.05); { const g = new THREE.BoxGeometry(0.6, 0.46, 0.1); g.rotateX(-0.14); g.translate(0.32, piso + 0.54, (D.banco2 ?? zm - 0.42) - 0.22); k.bota('couro', g); }
    if (D.rack && ['te0', 'te3'].includes(e.m.teto) && e.m.bagageiro === 'ba0') { const y = D.teto + 0.045, x = D.lb / 2 - 0.07, a = D.zs - 0.14, b = D.zt + 0.2; k.fio(D.rack, [[x, y - 0.05, a], [x, y + 0.012, a - 0.12], [x, y + 0.012, b + 0.14], [x, y - 0.05, b]], 0.017, 10); k.caixa(D.rack, 0.03, 0.06, 0.07, x, y - 0.02, (a + b) / 2, 0.01); }
  });
  abaula(k, hx); for (const s of [1, -1]) { const f = D.junta || 0.86; k.risco3([...Array(17)].map((_, i) => { const q = cp.P(s * f, i / 16 * 0.94); return [q[0], q[1] + 0.003, q[2]]; })); }
  k.caixa('plastico', hx * 1.62, 0.014, 0.12, 0, reta(D.capo.base, 0) + 0.004, D.zp0 - 0.03, 0.005); k.loft('lata', [[D.zp0 - 0.1, hx * 2 - 0.06], [D.zp0 + 0.01, hx * 2 - 0.03]].map(([z, w]) => ({ z, p: secao(w, cint - 0.2, reta(D.capo.base, 0.5) - 0.006, 0.07, 0.012) })), 0.6);
  k.caixa('preto', hx * 1.5, 0.46, 0.05, 0, D.meiaF || 0.8, C.zq - 0.02, 0);
  // pele de trás numa peça só, até embaixo
  B.pel('lata', meio([[B.uq + 0.01, cint], [B.uq + 0.01, pb]]), -0.04, 0.002, { ch: 0.002 }); k.caixa('lata', hx * 2 - 0.2, 0.03, 0.08, 0, cint - 0.012, D.zt + 0.05, 0.01);
  const x = { k, e, D, C, B, arco, pc0, ez, cp, yf, rec, pb, simples: () => k.caixa('preto', hx * 1.5, 0.16, 0.1, 0, D.yb, C.zq + 0.06, 0.02) }; D.frente(x); D.tras(x);
  k.vidraca({ w: D.lb, y0: cint - 0.015, y1: D.teto - 0.03, z0: D.zp0 - 0.05, z1: D.zs, mat: 'lata', borda: 0.045, limpa: 'baixo', raio: D.raioV || 0.1 }); k.painel({ x: 0, y: cint - 0.09, z: D.zp0 - 0.26, w: hx * 2 - 0.18, h: 0.2, mat: 'plastico', rel: 'relogioS', rw: 0.4, rh: 0.12, rx: 0.36 });
  return { hx, cint, piso, zp: D.porta, zt: D.zt, zg: C.zq, F, yb: D.yb, lp: 1.6, yt: D.teto, zs: D.zs, lb: D.lb, tomba: D.tomba || 0.15, zb: D.meio, xs: hx - 0.05, ys: cint - 0.16, arco: Math.max(rx, ry) + 0.005, est: [D.estX || 0, D.estY || 0.95, D.zt], ze: D.zt - 0.02, janelaT: 1.05, paraC: 'nenhum', banco: 0.02, teto: 'rigido', porta: 1, corTeto: 'lata', alarga: D.xo, cofre: cint - 0.2, janelaUma: 1, redondo: 1, liso: 1, canto: B.R || 0.1, cantoLiso: 1, coluna: 0.05, moderna: { inclina: D.inclina ?? 0.03, divide: D.divide }, ...D.mais };
}

// ---------------------------------------------------------------- Troller T4 3.2 (2015 a 2021): caixote moderno, faixa preta com o nome e farol redondo
function troller32(k, e) {
  const hx = 0.865;
  return jipao(k, e, { hx, xo: 0.985, piso: 0.67, cint: 1.255, teto: 1.93, zt: -1.76, zp0: 0.72, zs: 0.36, porta: 0.55, meio: -0.55, banco2: -1.0, maca: 1.11, puxa: 'plastico', lb: 1.52, F: 1.9, yb: 0.68, yf: 0.83, aba: 0.1, matAba: 'plastico', espelho: 'plastico', junta: 0.78, rec: 0.02, estX: -0.05, estY: 1.06, tomba: 0.12,
    nariz: { z: 1.86, bow: 0.05, R: 0.14, Rz: 0.14, perfil: [[0.5, 0], [0.8, 0.02], [0.9, 0], [1.12, -0.005], [1.2, -0.05]] }, rabo: { R: 0.09, Rz: 0.09 },
    capo: { base: [[0, 1.262], [0.6, 1.255], [0.8, 1.23], [0.865, 1.205]], topo: [[0, 1.155], [0.55, 1.15], [0.78, 1.13], [0.865, 1.11]], cai: 3, res: (t, v) => 0.022 * Math.exp(-(((t - 0.52) / 0.05) ** 2)) * (1 - v ** 8) - (t < 0.42 ? 0.006 : 0) * (1 - v ** 8) }, vincos: [[1.17, 0.009], [0.83, 0.01]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), G = molda(x, meio([[0.76, 1.1], [0.76, 0.895], [0.72, 0.87]]), 0.03), boca = mole(meio([[0.42, 0.74], [0.38, 0.64]]), 0.02), N = mole([[0.56, 0.76], [0.74, 0.76], [0.74, 0.64], [0.6, 0.64]], 0.02);
      // faixa preta de lado a lado, nome em relevo e farol redondo com anel de LED
      C.pel('radiador', G, -0.06, -0.025, { ch: 0.002 }); aro(C, 'plastico', G, 0.022, -0.05, 0.012); barras(C, 'plastico', [[0.925, 0.44, 0.44], [1.075, 0.44, 0.44]], 0.02, -0.05, 0.004); C.folha('tela', -0.44, 0.44, 0.9, 1.095, -0.018); C.adesivo('trollerN', 0, 1.0, 0.68, 0.1, 0.004);
      k.par(() => { C.em3(0.605, 0.995, -0.02, () => { k.farolR(0, 0, 0.012, 0.086, 'cromo'); k.tubo('preto', [0, 0, -0.02], [0, 0, 0.004], 0.104, 28); }); C.pel('ambar', mole([[0.712, 1.05], [0.742, 1.05], [0.742, 0.94], [0.712, 0.94]], 0.008), -0.03, 0.0); C.pel('ambar', mole([[fr + 0.03, 0.99], [fr + 0.075, 0.99], [fr + 0.075, 0.965], [fr + 0.03, 0.965]], 0.004), 0, 0.008); });
      if (!pc0) { C.pel('lata', meio([[fr, 0.872], [fr, 0.8]]), -0.05, 0.002); return simples(); }
      fachada(x, { doMeio: [G], baixo: [[0.7, 0.79]], fim: 0.79 });
      // para-choque de plástico saltado, com neblina, gancho e protetor
      C.pel('plastico', meio(mole([[0, 0.815], [0.7, 0.815], [fr + 0.02, 0.8], [fr + 0.02, 0.66], [0.66, 0.6], [0, 0.6]], 0.02).filter(q => q[0] > 0.001)), -0.02, 0.085, { furos: [boca, N, N.map(([u, y]) => [-u, y])], ch: 0.012 }); C.pel('radiador', boca, 0, 0.03); C.folha('tela', -0.39, 0.39, 0.65, 0.735, 0.034); placaF(C, 0.7, 0.092); k.par(() => { C.pel('radiador', N, 0, 0.03); C.em3(0.655, 0.7, 0.05, () => k.farolR(0, 0, 0, 0.042, 'preto')); C.em3(0.47, 0.66, 0.09, () => k.fio('xadrez', [[0, 0.03, -0.02], [0, 0.03, 0.03], [0, -0.03, 0.03], [0, -0.03, -0.02]], 0.011, 8)); });
      C.pel('prata', mole(meio([[0.46, 0.615], [0.38, 0.52]]), 0.02), -0.03, 0.07);
      k.par(() => { for (let i = 0; i < 4; i++) k.caixa('radiador', 0.1, 0.01, 0.014, 0.56, reta([[1.0, 1.262], [1.4, 1.235]], 0.98 + i * 0.03) + 0.002, 0.98 + i * 0.034, 0.003); });
    },
    tras({ k, B, D, pb }) {
      const f = B.uq, a = B.ux(0.66), g = B.ux(0.6); B.fio('radiador', [[-g, 1.25], [-g, 0.8], [g, 0.8], [g, 1.25]], 0.004, 0.003); B.pel('radiador', mole([[-0.46, 1.1], [-0.34, 1.1], [-0.34, 1.05], [-0.46, 1.05]], 0.01), 0, 0.01); B.adesivo('trollerN', 0.44, 1.17, 0.26, 0.038, 0.008); B.adesivo('b32', 0.52, 0.88, 0.1, 0.05, 0.008);
      k.par(() => { const L = mole([[a, 1.19], [f + 0.05, 1.18], [f + 0.05, 0.9], [a, 0.89]], 0.014); B.pel('preto', L, -0.01, 0.012, { ch: 0.002 }); B.pel('freio', mole([[a + 0.01, 1.18], [f + 0.04, 1.17], [f + 0.04, 1.06], [a + 0.01, 1.055]], 0.01), 0.008, 0.024); B.pel('ambar', mole([[a + 0.01, 1.045], [f + 0.04, 1.045], [f + 0.04, 0.985], [a + 0.01, 0.985]], 0.006), 0.008, 0.02); B.pel('branco', mole([[a + 0.01, 0.975], [f + 0.04, 0.975], [f + 0.04, 0.905], [a + 0.01, 0.905]], 0.006), 0.008, 0.02); });
      B.pel('plastico', mole(meio([[f + 0.06, 0.79], [f + 0.06, 0.66], [0.6, 0.62]]), 0.02), -0.03, 0.075, { ch: 0.014 }); B.adesivo('placa', 0, 0.71, 0.4, 0.125, 0.082); k.par(() => B.pel('freio', mole([[0.52, 0.735], [0.66, 0.735], [0.66, 0.69], [0.52, 0.69]], 0.01), 0.07, 0.082));
      for (const s of [1, -1]) { k.decal('trollerN', 0.36, 0.053, s * (hx + 0.006), 1.085, -1.38, s * Math.PI / 2); k.decal('x4', 0.2, 0.107, s * (hx + 0.006), 0.96, 0.2, s * Math.PI / 2); }
      k.par(() => { k.placa('radiador', 0.16, 0.09, 0.015, 0.012, hx + 0.002, 1.09, 0.655, Math.PI / 2); for (let i = 0; i < 3; i++) k.caixa('plastico', 0.012, 0.012, 0.13, hx + 0.014, 1.065 + i * 0.025, 0.655, 0.004); });
    }, mais: { corTeto: 'plastico', janelaT: 1.1 },
  });
}

// ---------------------------------------------------------------- Pajero TR4 2.0 (2010): pequeno, quatro portas, estepe na tampa
function tr4(k, e) {
  const hx = 0.775;
  return jipao(k, e, { hx, xo: 0.838, piso: 0.52, cint: 1.1, teto: 1.665, zt: -1.72, zp0: 0.93, zs: 0.3, porta: 0.76, meio: -0.13, fundo: -0.86, divide: [[-0.93, 0.075, 'lata']], banco2: -0.62, maca: 0.975, puxa: 'lata', lb: 1.34, F: 1.9, yb: 0.58, aba: 0.085, matAba: 'plastico', espelho: 'lata', rack: 'prata', estribo: 'plastico', junta: 0.84, rec: 0.08, estX: -0.06, estY: 0.92, inclina: 0.07,
    nariz: { z: 1.88, bow: 0.11, R: 0.2, Rz: 0.26, perfil: [[0.4, -0.06], [0.5, 0.01], [0.62, 0.035], [0.74, 0.0], [0.9, -0.01], [1.0, -0.06]] }, rabo: { R: 0.1, Rz: 0.1 },
    capo: { base: [[0, 1.11], [0.5, 1.1], [0.7, 1.065], [0.775, 1.04]], topo: [[0, 0.965], [0.4, 0.96], [0.62, 0.95], [0.775, 0.925]], cai: 2.2, res: (t, v) => 0.024 * Math.exp(-(((t - 0.5) / 0.06) ** 2)) * (1 - v ** 6) }, vincos: [[1.035, 0.008], [0.66, 0.012]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), L = molda(x, [[0.4, T(0.4) - 0.014], [0.66, T(0.66) - 0.014], [fr + 0.06, T(fr + 0.06) - 0.016], [fr + 0.03, 0.83], [0.7, 0.755], [0.44, 0.745]], 0.024), G = molda(x, meio([[0.365, 0.935], [0.385, 0.8], [0.34, 0.745]]), 0.03), boca = mole(meio([[0.42, 0.665], [0.36, 0.54]]), 0.03), N = mole([[0.53, 0.65], [0.7, 0.655], [0.7, 0.55], [0.56, 0.54]], 0.035);
      k.par(() => C.farol(L, { olhos: [[0.525, 0.845, 0.062], [0.665, 0.85, 0.05, 'preto']], fundo: 'grafite', pisca: mole([[0.735, 0.9], [fr + 0.045, 0.895], [fr + 0.015, 0.84], [0.735, 0.785]], 0.012) }));
      fundo(C, G, 1); aro(C, 'cromo', G, 0.014, -0.05, 0.009); barras(C, 'lata', [[0.845, 0.375, 0.372]], 0.03, -0.055, 0.004); C.em3(0, 0.848, 0.018, () => k.decal('mitsu', 0.14, 0.123, 0, 0, 0));
      if (!pc0) { fachada(x, { furos: [L], doMeio: [G] }); return simples(); }
      fachada(x, { furos: [L, N], doMeio: [G, boca], baixo: [[0.64, 0.47], [0.42, 0.49]], fim: 0.49 }); fundo(C, boca, 1); barras(C, 'plastico', [[0.6, 0.395, 0.388]], 0.022, -0.06, -0.01); placaF(C, 0.6, 0.02); k.par(() => { C.pel('plastico', N, -0.06, -0.035); C.em3(0.62, 0.6, -0.02, () => k.farolR(0, 0, 0, 0.042, 'cromo')); }); C.pel('prata', mole(meio([[0.4, 0.495], [0.32, 0.425]]), 0.02), -0.05, 0.01);
    },
    tras({ k, B, pb }) {
      const f = B.uq, a = B.ux(0.62), g = B.ux(0.56); B.fio('radiador', [[-g, 1.095], [-g, 0.7], [g, 0.7], [g, 1.095]], 0.004, 0.003); B.pel('radiador', mole([[0.44, 0.98], [0.54, 0.98], [0.54, 0.935], [0.44, 0.935]], 0.01), 0, 0.01); B.adesivo('tr4', -0.42, 1.035, 0.16, 0.064, 0.008); B.adesivo('pajero', 0.44, 1.045, 0.2, 0.05, 0.008);
      k.par(() => { const L = mole([[a, 1.085], [f + 0.07, 1.08], [f + 0.05, 0.8], [a + 0.015, 0.78]], 0.02); B.pel('preto', L, -0.01, 0.012, { ch: 0.002 }); B.pel('freio', mole([[a + 0.012, 1.075], [f + 0.06, 1.07], [f + 0.05, 0.94], [a + 0.016, 0.935]], 0.012), 0.008, 0.024); B.pel('ambar', mole([[a + 0.018, 0.925], [f + 0.05, 0.925], [f + 0.046, 0.87], [a + 0.02, 0.87]], 0.006), 0.008, 0.022); B.pel('branco', mole([[a + 0.02, 0.86], [f + 0.045, 0.86], [f + 0.042, 0.81], [a + 0.024, 0.8]], 0.006), 0.008, 0.022); });
      B.pel('lata', mole(meio([[f + 0.1, 0.68], [f + 0.1, 0.5], [0.55, 0.47]]), 0.03), -0.03, 0.08, { ch: 0.016 }); B.pel('plastico', mole(meio([[0.62, 0.64], [0.6, 0.585]]), 0.012), 0.07, 0.088); B.adesivo('placa', 0.0, 0.555, 0.38, 0.12, 0.088); k.par(() => B.pel('freio', mole([[0.5, 0.56], [0.62, 0.56], [0.62, 0.52], [0.5, 0.52]], 0.01), 0.07, 0.086));
      for (const s of [1, -1]) { k.decal('tr4', 0.2, 0.08, s * (hx + 0.006), 0.95, -1.42, s * Math.PI / 2); k.fio('plastico', [[s * (hx + 0.006), 0.735, 0.72], [s * (hx + 0.006), 0.735, -0.1]], 0.018); k.fio('plastico', [[s * (hx + 0.006), 0.735, -0.16], [s * (hx + 0.006), 0.735, -0.62]], 0.018); }
    }, mais: { janelaT: 1.0 },
  });
}

// ---------------------------------------------------------------- Gurgel Carajás (1988): caixa de fibra, estepe deitado no capô
function carajas(k, e) {
  const hx = 0.795;
  return jipao(k, e, { hx, xo: 0.868, piso: 0.58, cint: 1.13, teto: 1.79, zt: -1.96, zp0: 0.82, zs: 0.4, porta: 0.66, meio: -0.42, divide: [[-1.24, 0.07, 'lata']], banco2: -0.98, maca: 0.99, puxa: 'plastico', lb: 1.42, F: 2.0, yb: 0.6, yf: 0.64, aba: 0.055, matAba: 'plastico', espelho: 'plastico', estribo: 0, junta: 0.9, rec: 0.0, raioV: 0.06, tomba: 0.1, inclina: 0.01, meiaF: 0.78,
    nariz: { z: 1.95, bow: 0.025, R: 0.075, Rz: 0.075, perfil: [[0.5, 0], [0.75, 0.008], [0.98, 0], [1.06, -0.03]] }, rabo: { R: 0.07, Rz: 0.07, bow: 0.012 },
    capo: { base: [[0, 1.14], [0.6, 1.135], [0.795, 1.11]], topo: [[0, 1.02], [0.6, 1.02], [0.795, 1.0]], cai: 1.6, res: (t, v) => (t > 0.62 ? 0 : -0.03) * Math.min(1, Math.max(0, (v - 0.12) * 14)) * Math.min(1, Math.max(0, (0.9 - v) * 14)) }, vincos: [[1.06, 0.01], [0.76, 0.012]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, G = mole(meio([[0.72, 0.965], [0.72, 0.79]]), 0.02);
      // moldura preta com farol retangular, pisca na ponta e grade de frisos
      C.pel('radiador', G, -0.06, -0.03, { ch: 0.002 }); aro(C, 'plastico', G, 0.014, -0.05, 0.012); for (let i = 0; i < 5; i++) C.pel('plastico', meio([[0.41, 0.823 + i * 0.03], [0.41, 0.811 + i * 0.03]]), -0.05, 0.002, { ch: 0.002 }); C.em3(0, 0.878, 0.006, () => k.tubo('plastico', [0, 0, -0.03], [0, 0, 0.004], 0.052, 24)); C.adesivo('emblemaG', 0, 0.878, 0.092, 0.092, 0.013);
      k.par(() => { C.em3(0.545, 0.878, -0.004, () => k.farolQ(0, 0, 0, 0.225, 0.135, 'grafite', 0.014)); C.pel('ambar', mole([[0.672, 0.945], [0.708, 0.945], [0.708, 0.81], [0.672, 0.81]], 0.006), -0.04, 0.004); });
      fachada(x, { doMeio: [G], baixo: [[0.7, 0.6]], fim: 0.6 });
      if (!pc0) return simples();
      C.pel('plastico', mole(meio([[fr + 0.07, 0.7], [fr + 0.07, 0.55], [0.66, 0.52]]), 0.02), -0.02, 0.07, { ch: 0.014 }); C.pel('radiador', mole(meio([[0.68, 0.635], [0.68, 0.615]]), 0.004), 0.05, 0.073); placaF(C, 0.585, 0.08); k.par(() => C.em3(0.5, 0.75, 0.06, () => k.farolQ(0, 0, 0, 0.13, 0.07, 'grafite', 0.01)));
    },
    tras({ k, B, pb }) {
      const f = B.uq, g = B.ux(0.6), a = B.ux(0.64); B.fio('radiador', [[-g, 1.125], [-g, 0.72], [g, 0.72], [g, 1.125]], 0.004, 0.003); B.pel('plastico', mole([[-0.1, 0.8], [0.1, 0.8], [0.1, 0.755], [-0.1, 0.755]], 0.01), 0, 0.015); B.adesivo('gurgel', 0.38, 1.03, 0.3, 0.063, 0.008); B.adesivo('carajas', -0.38, 1.03, 0.3, 0.06, 0.008);
      k.par(() => { const L = mole([[a, 1.0], [f + 0.02, 1.0], [f + 0.02, 0.74], [a, 0.74]], 0.01); B.pel('preto', L, -0.01, 0.012, { ch: 0.002 }); for (const [y0, y1, m] of [[0.9, 0.99, 'freio'], [0.83, 0.892, 'ambar'], [0.75, 0.822, 'branco']]) B.pel(m, mole([[a + 0.008, y1], [f + 0.012, y1], [f + 0.012, y0], [a + 0.008, y0]], 0.005), 0.008, 0.022); });
      B.pel('plastico', mole(meio([[f + 0.05, 0.7], [f + 0.05, 0.55], [0.64, 0.52]]), 0.02), -0.03, 0.08, { ch: 0.014 }); B.adesivo('placa', 0, 0.61, 0.38, 0.12, 0.086);
      for (const s of [1, -1]) { k.decal('carajas', 0.34, 0.068, s * (hx + 0.006), 0.965, -1.62, s * Math.PI / 2); k.fio('plastico', [[s * (hx + 0.004), 0.72, 0.62], [s * (hx + 0.004), 0.72, -0.4]], 0.02); }
      // respiro do capô e trava do estepe
      k.par(() => { for (let i = 0; i < 4; i++) k.caixa('radiador', 0.16, 0.012, 0.02, 0.52, 1.132 - i * 0.001, 0.9 + i * 0.032, 0.004); }); k.tubo('preto', [0, 1.06, 1.4], [0, 1.175, 1.4], 0.03, 12); k.caixa('preto', 0.2, 0.016, 0.04, 0, 1.176, 1.4, 0.006);
    }, mais: { estCima: [1.4, 1.015], janelaT: 1.16 },
  });
}

export const PICAPES = { ranger, ranger30, s10v, s10n, hilux30, triton, tritonS, frontier40, frontier23, troller32, tr4, carajas };
