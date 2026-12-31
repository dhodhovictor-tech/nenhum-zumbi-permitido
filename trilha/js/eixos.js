// A cara de cada diferencial: contorno da tampa, jeito da carcaça, braços, nervuras e pintura de cada eixo de verdade.
// Medidas em relação ao raio da bola (b). Tampa atrás = salisbury (Dana, AAM, Ford); costas lisas e miolo solto na frente = banjo (Toyota, Mitsubishi, Suzuki, Land Rover, caminhão).
const V = Math.PI * 2, X = [1, 0, 0], N = 48;
const ESMALTE = ['#4b5156', 0.28, 0.36], TAMPA = ['#33373a', 0.3, 0.32], CRU = ['#726a62', 0.35, 0.7], OXIDO = ['#6a4536', 0.2, 0.72], CINZA = ['#7f878a', 0.25, 0.48], PRATA = ['#c3c7c7', 0.62, 0.4], GRAFITE = ['#44494c', 0.4, 0.5], VERDEM = ['#4b5a48', 0.15, 0.5];

// ---- contornos: raio em cada ângulo, para uma forma poder virar a outra
const liso = (r, n) => { for (; n > 0; n--) r = r.map((v, i) => (r[(i + N - 1) % N] + v * 2 + r[(i + 1) % N]) / 4); return r; };
const poli = (pts, n = 2) => liso(Array.from({ length: N }, (_, i) => { const a = i / N * V, c = Math.cos(a), s = Math.sin(a); let m = 9; for (let k = 0; k < pts.length; k++) { const [x, y] = pts[k], [u, w] = pts[(k + 1) % pts.length], ex = u - x, ey = w - y, d = c * ey - s * ex; if (Math.abs(d) < 1e-9) continue; const t = (x * ey - y * ex) / d, q = (x * s - y * c) / d; if (t > 0 && q >= -1e-6 && q <= 1.000001 && t < m) m = t; } return m; }), n);
const sup = (a, b, p = 2) => Array.from({ length: N }, (_, i) => { const t = i / N * V; return (Math.abs(Math.cos(t) / a) ** p + Math.abs(Math.sin(t) / b) ** p) ** (-1 / p); });
const RED = sup(1, 1), lado2 = p => [...p, ...p.map(([x, y]) => [-x, y]).reverse()];
const FORMA = {
  redonda: RED,
  dana27: poli([[0.9, 0.3], [0.44, 0.96], [-0.44, 0.96], [-0.9, 0.3], [-0.8, -0.62], [-0.3, -0.97], [0.3, -0.97], [0.8, -0.62]], 2),
  dana30: sup(0.86, 1.0, 3.1).map((r, i) => Math.min(r, 0.84 / Math.max(0.001, Math.abs(Math.cos(i / N * V))))), // lados retos, em cima e embaixo redondo
  dana44: poli([[0.93, 0.3], [0.5, 0.97], [-0.5, 0.97], [-0.93, 0.3], [-0.84, -0.55], [-0.4, -0.98], [0.4, -0.98], [0.84, -0.55]], 1), // o "bolinho": lados retos, pontas em ângulo
  dana60: poli([[1.12, 0.34], [0.72, 0.96], [-0.62, 0.96], [-0.98, 0.56], [-0.98, -0.56], [-0.62, -0.96], [0.72, -0.96], [1.12, -0.34]], 1), // um D deitado
  dana70: poli([[1.2, 0.4], [0.78, 0.98], [-0.68, 0.98], [-1.08, 0.6], [-1.08, -0.6], [-0.68, -0.98], [0.78, -0.98], [1.2, -0.4]], 1),
  dana80: poli([[1.16, 0.46], [0.66, 1], [-0.66, 1], [-1.16, 0.46], [-1.16, -0.46], [-0.66, -1], [0.66, -1], [1.16, -0.46]], 0.0),
  gm: sup(1, 0.97).map((r, i) => r * (1 + 0.05 * Math.cos(i / N * V) - 0.035 * Math.max(0, -Math.sin(i / N * V)) ** 3)), // quase redonda, com a barriga da coroa para um lado
  ford: sup(1.0, 0.95, 4.2), // quadrada de cantos moles
  nissan: poli([[1.02, 0.12], [0.8, 0.72], [0.3, 0.98], [-0.42, 0.98], [-0.94, 0.52], [-0.94, -0.52], [-0.42, -0.98], [0.3, -0.98], [0.8, -0.72], [1.02, -0.12]], 0),
  oval: sup(1.12, 0.92, 2.2),
  pera: poli([[0.98, 0.1], [0.66, 0.8], [0.1, 0.99], [-0.56, 0.86], [-0.96, 0.24], [-0.92, -0.44], [-0.4, -0.97], [0.42, -0.97], [0.9, -0.5]], 2),
  larga: poli([[1.2, 0], [0.92, 0.72], [0.34, 0.99], [-0.34, 0.99], [-0.92, 0.72], [-1.2, 0], [-0.92, -0.72], [-0.34, -0.99], [0.34, -0.99], [0.92, -0.72]], 1),
  oitava: poli(Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) / 8 * V; return [Math.cos(a) * 1.04, Math.sin(a) * 1.04]; }), 0),
  caixa: poli(lado2([[0.92, -0.8], [0.92, 0.8], [0.76, 0.96]].concat([[0, 0.96]])).concat([[-0.76, -0.96], [0.76, -0.96]]).sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0])), 0),
  losango: poli([[1.08, 0], [0.42, 0.95], [-0.42, 0.95], [-1.08, 0], [-0.42, -0.95], [0.42, -0.95]], 2),
};
// ---- casca de várias fatias: cada camada = [distância, escala, quanto já virou a segunda forma, desvio x, desvio y]. Aponta para z (eixo 'z') ou para o lado ('x')
const casca = (K, A, cam, o, dir, pal, B = RED, vinco = 0.6) => {
  const z = !!dir[2], q = dir[2] || dir[0], pos = [], an = cam.map(([t, e, m = 0, ux = 0, uy = 0]) => A.map((r, i) => { const a = i / N * V, R = (r * (1 - m) + B[i] * m) * e, x = Math.cos(a) * R + ux, y = Math.sin(a) * R + uy; return z ? [o[0] + x, o[1] + y, o[2] + q * t] : [o[0] + q * t, o[1] + y, o[2] + x]; })), vira = z ? q < 0 : q > 0;
  const tri = (a, b, c) => vira ? pos.push(...a, ...c, ...b) : pos.push(...a, ...b, ...c);
  for (let k = 0; k < an.length - 1; k++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = an[k][i], b = an[k][j], c = an[k + 1][i], d = an[k + 1][j]; tri(a, b, d); tri(a, d, c); }
  return K.solta(pos, pal, vinco);
};
// parafusos igualmente espaçados seguindo o contorno
const roda = (K, F, n, o, s, R, r, pal = 'aco') => { const P = F.map((v, i) => [Math.cos(i / N * V) * v * R, Math.sin(i / N * V) * v * R]), D = [0]; for (let i = 0; i < N; i++) { const a = P[i], b = P[(i + 1) % N]; D.push(D[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); } for (let k = 0; k < n; k++) { const d = (k + 0.5) / n * D[N]; let i = 0; while (D[i + 1] < d) i++; const f = (d - D[i]) / (D[i + 1] - D[i]), a = P[i], b = P[(i + 1) % N]; K.paraf([o[0] + a[0] + (b[0] - a[0]) * f, o[1] + a[1] + (b[1] - a[1]) * f, o[2]], [0, 0, s], r, pal); } };
// aleta que acompanha o corpo: pts = [ao longo, borda de fora, borda de dentro], nas direções u e v, com a espessura em n
const vez = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const aleta = (K, pts, o, u, v, esp, pal) => {
  const n = vez(u, v), pos = [], P = (p, q, k) => [0, 1, 2].map(i => o[i] + u[i] * p + v[i] * q + n[i] * k * esp / 2), Q = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d); if (pts.at(-1)[0] < pts[0][0]) pts = [...pts].reverse();
  for (let i = 0; i < pts.length - 1; i++) { const [a, f, d] = pts[i], [b, g, e] = pts[i + 1]; Q(P(a, d, 1), P(b, e, 1), P(b, g, 1), P(a, f, 1)); Q(P(a, f, -1), P(b, g, -1), P(b, e, -1), P(a, d, -1)); Q(P(a, f, 1), P(b, g, 1), P(b, g, -1), P(a, f, -1)); Q(P(a, d, -1), P(b, e, -1), P(b, e, 1), P(a, d, 1)); }
  { const [a, f, d] = pts[0], [b, g, e] = pts.at(-1); Q(P(a, d, -1), P(a, d, 1), P(a, f, 1), P(a, f, -1)); Q(P(b, e, 1), P(b, e, -1), P(b, g, -1), P(b, g, 1)); } K.solta(pos, pal, 0.3);
};
const asa = (K, n, dx, y, b, s, r, pal, z = -1.15, vao = 0.52, lados = [-1, 1]) => { for (let i = 0; i < n; i++) for (const q of lados) aleta(K, [[b * 0.28, -b * z, 0], [b * 0.7, -b * z * 0.62, 0], [b * 1.42, r * 1.3, 0]], [dx, y + (n > 1 ? i / (n - 1) - 0.5 : 0) * vao * b, 0], [q, 0, 0], [0, 0, -s], 0.009, pal); }; // entre o pescoço do pinhão e o cano
const meia = (F, h, vert) => { let m = 0; for (let i = 0; i < N; i++) { const a = i / N * V, x = Math.cos(a) * F[i], y = Math.sin(a) * F[i], [p, q] = vert ? [x, y] : [y, x]; if (q > 0 && Math.abs(p - h) < 0.09) m = Math.max(m, q); } return m; };
// tampa parafusada: aba, bojo e aletas fundidas
const TRAVA = { bl1: 'acoE', bl2: 'vermelho', bl3: 'aluminio', bl4: 'ferrugem', bl5: 'azul', bl8: 'acoE', bl10: 'acoE', bl7: 'chassi' };
function tampa(K, F, T, o, s, b, pal, n, cromo) {
  const p = (T.fundo || 0.34) * b, m = T.bojo ?? 0.6, u = (T.des || 0) * b; casca(K, F, [[0, b * 0.97], [0.01, b * 0.97], [0.013, b * 0.955], [0.013, b * 0.8, 0], [p * 0.55, b * 0.7, m * 0.5, u * 0.5], [p * 0.9, b * 0.5, m, u], [p, b * 0.3, 1, u], [p, 0, 1, u]], o, [0, 0, s], pal); roda(K, F, n, [o[0], o[1], o[2] + s * 0.01], s, b * 0.885, Math.min(0.0085, b * 0.046), cromo);
  if (T.ale) { const [q, tipo, sal = 0.02] = T.ale; for (let i = 0; i < q; i++) { const h = (i - (q - 1) / 2) / (q - 1) * 1.28, L = meia(F, h, tipo === 'v') * 1.5 * b; if (!L) continue; const c = p * (1 - h * h * 0.45) + sal; aleta(K, [[-L / 2, p * 0.25, 0], [-L * 0.36, c * 0.82, 0], [-L * 0.15, c, 0], [L * 0.15, c, 0], [L * 0.36, c * 0.82, 0], [L / 2, p * 0.25, 0]], tipo === 'v' ? [o[0] + h * b, o[1], o[2]] : [o[0], o[1] + h * b, o[2]], tipo === 'v' ? [0, 1, 0] : [1, 0, 0], [0, 0, s], 0.0075, pal); } }
  const bj = T.plug || [0.4, 0.05]; K.paraf([o[0] + bj[0] * b, o[1] + bj[1] * b, o[2] + s * p * 0.72], [0, 0, s], 0.0095, 'latao');
}

// t: parafusos. f: contorno. r: raio do cano. cor/tubo/capa: pintura. nerv: nervuras do pescoço. bola: junta esférica na ponta (1 aço, 2 cromo). livre: cubo flutuante
export const EIXO = {
  // salisbury Dana: ferro fundido cru, canos pretos, tampa estampada
  dana27: { f: 'dana27', t: 10, r: 0.033, freio: 'tambor', nerv: 1, fundo: 0.26, cor: CRU, plug: [0, -0.35] }, dana30: { f: 'dana30', t: 10, r: 0.034, nerv: 1, fundo: 0.32, cor: 'fundido', capa: ESMALTE },
  dana40: { f: 'gm', t: 10, r: 0.036, nerv: 2, fundo: 0.3, cor: GRAFITE, capa: CINZA }, dana44: { f: 'dana44', t: 10, r: 0.038, nerv: 2, fundo: 0.38, cor: 'fundido', capa: TAMPA, solda: 1 },
  dana44hd: { f: 'dana44', t: 10, r: 0.041, nerv: 3, livre: 1, fundo: 0.4, cor: CRU, capa: 'acoE', solda: 1, topo: 1 }, dana60: { f: 'dana60', t: 10, r: 0.043, nerv: 3, livre: 1, fundo: 0.42, des: 0.08, cor: 'fundido', capa: TAMPA, solda: 2, topo: 1 },
  dana70: { f: 'dana70', t: 10, r: 0.047, nerv: 4, livre: 1, fundo: 0.46, des: 0.1, cor: 'fundidoE', capa: GRAFITE, solda: 2, topo: 1, ale: [2, 'h', 0.006] }, dana80: { f: 'dana80', t: 10, r: 0.05, nerv: 4, livre: 1, freio: 'tambor', fundo: 0.42, cor: CRU, capa: 'fundidoE', solda: 3, topo: 1, ale: [3, 'v', 0.004] },
  // americanas de picape
  aam86: { f: 'gm', t: 10, r: 0.038, freio: 'tambor', nerv: 2, fundo: 0.36, des: 0.08, bojo: 1, cor: ESMALTE, capa: ESMALTE }, ford88: { f: 'ford', t: 10, r: 0.04, nerv: 2, fundo: 0.34, bojo: 0.9, cor: CRU, capa: ['#8d8f8c', 0.5, 0.5], plug: [0, 0.3] }, chr825: { f: 'oval', t: 10, r: 0.037, freio: 'tambor', nerv: 1, fundo: 0.32, bojo: 0.8, cor: GRAFITE, capa: ['#99a0a2', 0.6, 0.42], plug: [0.55, 0] },
  m226: { f: 'nissan', t: 12, r: 0.039, nerv: 3, fundo: 0.4, des: 0.07, cor: ESMALTE, capa: 'fundido', solda: 1 }, aam925: { f: 'pera', t: 12, r: 0.043, nerv: 3, fundo: 0.36, cor: 'fundidoE', capa: ESMALTE, topo: 1 }, aam115: { f: 'larga', t: 14, r: 0.05, nerv: 5, fundo: 0.4, cor: 'fundidoE', capa: PRATA, ale: [9, 'h', 0.012], topo: 1 },
  // brasileiros
  ef1000: { f: 'oitava', t: 10, r: 0.045, nerv: 2, livre: 1, fundo: 0.36, bojo: 1, cor: OXIDO, capa: OXIDO, solda: 1 }, eengesa: { f: 'losango', t: 12, r: 0.042, nerv: 3, fundo: 0.34, cor: 'oliva', capa: 'oliva', topo: 1, ale: [3, 'v', 0.008] }, carraro: { f: 'caixa', chapa: 1, t: 12, r: 0.05, nerv: 4, livre: 1, fundo: 0.24, cor: CINZA, tubo: CINZA, capa: 'acoE', ale: [3, 'h', 0.006] }, tvw: { transeixo: 1, r: 0.02, freio: 'tambor' },
  // banjo: b = parafusos do miolo, cos = formato das costas, mi = formato do miolo, ab = altura e fundo da boca do braço e até onde ele vai
  etoy8: { banjo: 10, cos: 'toy', mi: [6, 0.36, 0.5], ab: [0.62, 0.4, 0.17], r: 0.037, bola: 1, cor: ESMALTE }, etoy82: { banjo: 10, cos: 'toy2', mi: [8, 0.4, 0.62], ab: [0.7, 0.44, 0.22], r: 0.038, cor: ESMALTE, tirante: 1 }, eband: { banjo: 10, cos: 'band', mi: [4, 0.42, 0.7], ab: [0.8, 0.5, 0.15], r: 0.041, bola: 1, cor: CINZA },
  emit8: { banjo: 8, cos: 'mit', mi: [5, 0.36, 0.45], ab: [0.55, 0.4, 0.15], r: 0.035, cor: ESMALTE }, emit9: { banjo: 10, cos: 'mit', mi: [6, 0.4, 0.55], ab: [0.72, 0.42, 0.26], r: 0.04, cor: GRAFITE, esq: 1 }, emit95: { banjo: 10, cos: 'mit2', mi: [8, 0.42, 0.62], ab: [0.8, 0.44, 0.28], r: 0.041, cor: ESMALTE, esq: 2 },
  gm12: { f: 'gm', t: 12, r: 0.04, freio: 'tambor', nerv: 2, fundo: 0.37, bojo: 1, cor: CRU, capa: ESMALTE, topo: 1 },
  eford9: { banjo: 10, cos: 'nove', mi: [8, 0.46, 0.7], ab: [0.74, 0.46, 0.2], r: 0.04, cor: ESMALTE, freio: 'tambor', esq: 1 },
  esuz: { banjo: 8, cos: 'suz', mi: [3, 0.38, 0.4], ab: [0.5, 0.36, 0.12], r: 0.031, bola: 1, cor: GRAFITE, junta: 1 }, ejim: { banjo: 8, cos: 'jim', mi: [4, 0.4, 0.45], ab: [0.58, 0.4, 0.19], r: 0.032, bola: 1, cor: ESMALTE, junta: 1 },
  emerg: { f: 'redonda', t: 10, r: 0.041, nerv: 3, fundo: 0.36, bojo: 0.9, des: 0.06, cor: ESMALTE, capa: CRU, plug: [0, 0.3], bola: 1, topo: 1 },
  rover: { banjo: 10, cos: 'rover', mi: [0, 0.34, 0.5], ab: [0.42, 0.4, 0.09], r: 0.037, bola: 2, cor: ESMALTE }, ecbt: { banjo: 10, cos: 'cbt', mi: [4, 0.44, 0.7], ab: [0.66, 0.5, 0.2], r: 0.043, bola: 1, cor: OXIDO },
  eal3: { banjo: 12, cos: 'merc', mi: [6, 0.4, 0.7], ab: [0.56, 0.46, 0.3], quad: 1, r: 0.05, cor: 'chassi', freio: 'tambor' }, ehl4: { banjo: 14, cos: 'merc2', mi: [8, 0.42, 0.76], ab: [0.72, 0.5, 0.42], quad: 1, r: 0.062, cor: 'chassi', freio: 'tambor' }, magirus: { banjo: 14, cos: 'merc2', mi: [8, 0.42, 0.76], ab: [0.74, 0.52, 0.42], quad: 1, r: 0.066, cor: 'chassi', freio: 'tambor' }, lmtv: { banjo: 12, cos: 'merc', mi: [6, 0.4, 0.72], ab: [0.8, 0.6, 0.5], quad: 1, r: 0.07, cor: 'chassi', freio: 'tambor' }, tat805: { meio: 10, r: 0.05, nerv: 4, cor: 'chassi', portal: 1, freio: 'tambor', cone: 0.24, bolota: 1 }, tat813: { meio: 14, r: 0.07, nerv: 6, cor: 'chassi', freio: 'tambor', cone: 0.3, bolota: 1 }, oshk: { banjo: 14, cos: 'merc2', mi: [8, 0.42, 0.76], ab: [0.7, 0.5, 0.42], quad: 1, r: 0.078, cor: 'chassi', freio: 'tambor' }, ee15: { banjo: 12, cos: 'blind', mi: [6, 0.44, 0.7], ab: [0.7, 0.56, 0.3], quad: 1, r: 0.054, cor: 'oliva', freio: 'tambor' },
  // pórtico: carcaça partida ao meio, com as duas metades aparafusadas de pé
  portal: { meio: 12, r: 0.045, nerv: 4, cor: 'oliva', portal: 1, freio: 'tambor', cone: 0.2 }, portal406: { meio: 14, r: 0.052, nerv: 5, cor: VERDEM, portal: 1, freio: 'tambor', cone: 0.26, bolota: 1 }, portal435: { meio: 16, r: 0.058, nerv: 6, cor: 'chassi', portal: 1, cone: 0.32, bolota: 1 }, portalv: { f: 'redonda', t: 12, r: 0.042, nerv: 2, cor: 'chassi', capa: PRATA, fundo: 0.3, portal: 1, freio: 'tambor', ale: [5, 'v', 0.006] },
  jpxt: { freio: 'tambor' }, jpxd: {},
};
const COSTAS = { // costas do banjo: [distância, raio] em b, com degrau onde a solda ou a aba aparece
  toy: [[0, 0.98], [0.06, 0.98], [0.07, 0.92], [0.28, 0.84], [0.46, 0.58], [0.54, 0.26], [0.55, 0]], toy2: [[0, 0.98], [0.16, 0.98], [0.17, 0.9], [0.4, 0.8], [0.56, 0.6], [0.58, 0.56], [0.58, 0]], band: [[0, 1], [0.2, 0.99], [0.4, 0.84], [0.56, 0.56], [0.63, 0.24], [0.64, 0]],
  mit: [[0, 0.97], [0.05, 0.97], [0.06, 0.88], [0.34, 0.7], [0.4, 0.62], [0.36, 0.5], [0.36, 0]], mit2: [[0, 0.98], [0.05, 0.98], [0.06, 0.9], [0.36, 0.76], [0.44, 0.66], [0.44, 0.44], [0.52, 0.4], [0.52, 0]], suz: [[0, 0.96], [0.2, 0.92], [0.42, 0.7], [0.54, 0.36], [0.56, 0]], jim: [[0, 0.97], [0.1, 0.97], [0.3, 0.86], [0.44, 0.7], [0.46, 0.5], [0.4, 0.42], [0.4, 0]],
  nove: [[0, 0.97], [0.05, 0.97], [0.06, 0.9], [0.3, 0.87], [0.42, 0.78], [0.5, 0.55], [0.52, 0.3], [0.52, 0]],
  rover: [[0, 1], [0.04, 1], [0.05, 0.9], [0.24, 0.86], [0.3, 0.8], [0.3, 0.3], [0.33, 0.28], [0.33, 0]], cbt: [[0, 1], [0.12, 1], [0.13, 0.9], [0.3, 0.86], [0.5, 0.62], [0.58, 0.34], [0.6, 0]],
  merc: [[0, 1], [0.1, 1], [0.12, 0.96], [0.12, 0.84], [0.36, 0.72], [0.48, 0.4], [0.5, 0]], merc2: [[0, 1], [0.12, 1], [0.14, 0.96], [0.14, 0.82], [0.3, 0.78], [0.52, 0.6], [0.56, 0.3], [0.62, 0.28], [0.62, 0]], blind: [[0, 1], [0.1, 1], [0.12, 0.98], [0.12, 0.8], [0.34, 0.76], [0.38, 0.7], [0.38, 0]],
};

// centro do eixo rígido: [dx,y] = centro da bola, s = lado da tampa. Devolve a ponta do pinhão
export function bola(K, id, T, dx, y, b, s, bl, w) {
  const zp = -s * b * 1.45, cor = T.cor || 'fundido', trava = TRAVA[bl], cr = bl === 'bl2' ? 'cromo' : 'aco', o = z => [dx, y, z], F = FORMA[T.f] || RED, tb = T.tubo || (T.cor === 'oliva' || T.banjo || T.meio ? cor : 'chassi');
  const cano = (x0, q) => K.cil([x0, y, 0], [q * w, y, 0], T.r, tb, 18), nariz = (R, z0, pal) => K.torno([[0, b * R], [Math.abs(zp - z0) * 0.5, b * (R * 0.5 + 0.18)], [Math.abs(zp - z0) - 0.004, b * 0.34], [Math.abs(zp - z0) - 0.004, 0]], o(z0), [0, 0, -s], pal, 22);
  if (T.transeixo) { // conjunto do Fusca: caixa de alumínio com duas tampas laterais e o câmbio saindo para a frente
    for (const q of [-1, 1]) { cano(dx + q * b * 0.7, q); K.torno([[0, b * 0.98], [b * 0.1, b * 0.98], [b * 0.1, b * 0.86], [b * 0.3, b * 0.62], [b * 0.42, b * 0.5], [b * 0.42, 0]], [dx + q * b * 0.52, y, 0], [q, 0, 0], PRATA, 28); K.coroa([dx + q * b * 0.6, y, 0], [q, 0, 0], b * 0.92, 8, 0.0062, 'zinco'); for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * V; K.cx([dx + q * b * 0.74, y + Math.sin(a) * b * 0.66, Math.cos(a) * b * 0.66], [b * 0.3, 0.007, b * 0.4], PRATA, 0.002, [-a, 0, 0]); } K.torno([[0, 0.05], [0.014, 0.056], [0.02, 0.044], [0.03, 0.05], [0.036, 0.038], [0.046, 0.042], [0.05, 0.024]], [dx + q * b * 1.0, y, 0], [q, 0, 0], 'borracha', 18); }
    K.cil([dx - b * 0.54, y, 0], [dx + b * 0.54, y, 0], b * 0.95, PRATA, 30); casca(K, sup(0.72, 0.8, 4), [[0, b], [b * 0.9, b * 0.95], [b * 0.95, b * 1.04], [b * 1.02, b * 1.04], [b * 1.05, b * 0.9], [b * 1.42, b * 0.7], [b * 1.42, 0]], o(0), [0, 0, -s], PRATA); for (let i = 0; i < 5; i++) K.cx([dx, y, -s * b * (0.3 + i * 0.14)], [b * 1.5, b * 1.62, 0.007], PRATA, 0.002); casca(K, sup(0.95, 0.8, 5), [[0, b * 0.9], [b * 0.5, b * 0.9], [b * 0.52, b * 0.8], [b * 0.52, 0]], o(0), [0, 0, s], PRATA); K.paraf([dx, y - b * 0.95, 0], [0, -1, 0], 0.012, 'aco'); return zp;
  }
  if (T.meio) { // Unimog: duas metades em pé, cones compridos e anel de parafusos no meio
    const L = b * 1.5 + T.cone * 0.4; for (const q of [-1, 1]) { K.torno([[0, b], [b * 0.25, b * 0.97], [b * 0.6, b * 0.76], [b * 1.0, T.r * 1.7], [L + T.cone * 0.6, T.r * 1.12], [L + T.cone * 0.62, T.r]], [dx, y, 0], [q, 0, 0], cor, 30); cano(dx + q * L, q); for (let i = 0; i < T.nerv; i++) { const a = (i + 0.5) / T.nerv * V; aleta(K, [[b * 0.1, b * 0.985, b * 0.5], [b * 0.6, b * 0.9, b * 0.4], [b * 1.05, b * 0.62, T.r], [L + T.cone * 0.4, T.r * 1.25, T.r]], [dx, y, 0], [q, 0, 0], [0, Math.sin(a), Math.cos(a)], 0.011, cor); } K.torno([[0, T.r * 1.35], [0.012, T.r * 1.35], [0.014, T.r]], [dx + q * (L + T.cone * 0.55), y, 0], [q, 0, 0], cor, 20); }
    K.cil([dx - 0.013, y, 0], [dx + 0.013, y, 0], b * 1.0, cor, 36); for (const q of [-1, 1]) K.coroa([dx + q * 0.013, y, 0], [q, 0, 0], b * 0.93, T.meio, 0.007, trava ? 'zinco' : 'aco'); // o anel fica dentro do raio: não come vão livre
    nariz(0.6, -s * b * 0.55, cor); if (T.bolota) { K.torno([[0, b * 0.5], [b * 0.12, b * 0.62], [b * 0.32, b * 0.62], [b * 0.4, b * 0.5], [b * 0.4, 0]], o(zp + s * b * 0.42), [0, 0, -s], cor, 26); K.coroa(o(zp + s * b * 0.1), [0, 0, -s], b * 0.54, 8, 0.007); } // esfera que segura o tubo do cardã
    casca(K, sup(0.5, 0.5), [[0, b], [0.012, b], [0.013, b * 0.8], [0.02, b * 0.7], [0.02, 0]], o(s * b * 0.8), [0, 0, s], trava || cor); K.coroa(o(s * b * 0.8 + s * 0.01), [0, 0, s], b * 0.42, 6, 0.006, cr);
    if (bl === 'bl4') solda(K, dx, y, s * b * 0.8 + s * 0.02, b * 0.3, s); return zp;
  }
  if (T.banjo) {
    const [ha, fa, La] = T.ab, C = COSTAS[T.cos], sec = sup(ha * b, fa * b, T.quad ? 5 : 2.6).map((r, i, a) => a[(i + N / 4) % N]), z0 = s * b * 0.08, red = sup(T.r, T.r, T.quad ? 6 : 2), S = sup(fa * b, ha * b, T.quad ? 5 : 2.4);
    for (const q of [-1, 1]) { casca(K, S, [[0, 1], [b * 0.35, 1, 0.12], [b * 0.35 + La * 0.5, 1, 0.62], [b * 0.35 + La, 1, 0.98], [b * 0.35 + La + 0.01, 1, 1]], [dx + q * b * 0.55, y, 0], [q, 0, 0], cor, red); if (T.quad) { casca(K, sup(T.r * 1.05, T.r * 1.05, 6), [[0, 1], [Math.max(0.02, w - Math.abs(dx + q * (b * 0.9 + La)) * 1) , 1]], [dx + q * (b * 0.9 + La), y, 0], [q, 0, 0], cor); } else cano(dx + q * (b * 0.85 + La), q); }
    K.cil(o(z0), o(-s * b * 0.4), b, cor, 34); K.torno(C.map(([t, r]) => [t * b, r * b]), o(z0), [0, 0, s], cor, 34, 0.45); const pc = (t, r = 0.0095) => K.paraf(o(z0 + s * b * t), [0, 0, s], r, 'latao');
    const alt = r => { for (let i = 0; i < C.length - 1; i++) if (r <= C[i][1] && r >= C[i + 1][1]) { const [t0, r0] = C[i], [t1, r1] = C[i + 1]; return r0 === r1 ? t1 : t0 + (t1 - t0) * (r0 - r) / (r0 - r1); } return 0; }; // altura das costas a essa distância do centro
    const raios = (n, a0, r0, r1, h, esp = 0.01) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * V, P = Array.from({ length: 7 }, (_, k) => { const r = r0 + (r1 - r0) * k / 6, z = alt(r); return [r * b, (z + h * (k === 6 ? 0.3 : 1)) * b, Math.max(0, z - 0.12) * b]; }); aleta(K, P, o(z0), [Math.cos(a), Math.sin(a), 0], [0, 0, s], esp, cor); } };
    // detalhe das costas de cada fabricante
    if (T.cos === 'toy') { K.paraf([dx + b * 0.5, y + b * 0.1, z0 + s * b * 0.4], [0.5, 0, s], 0.011, 'latao'); K.torno([[0, b * 0.99], [0.005, b * 1.0], [0.01, b * 0.93]], o(z0 + s * b * 0.05), [0, 0, s], 'acoE', 34); }
    if (T.cos === 'toy2') { raios(3, V / 4, 0.1, 0.55, 0.035); K.coroa(o(z0 + s * b * 0.15), [0, 0, s], b * 0.94, 10, 0.004, cor); K.paraf([dx + b * 0.62, y - b * 0.05, z0 + s * b * 0.42], [0.6, 0, s], 0.011, 'latao'); }
    if (T.cos === 'band') { for (const h of [-0.42, 0, 0.42]) { const Y1 = Math.sqrt(0.97 - h * h); aleta(K, Array.from({ length: 11 }, (_, i) => { const v = (i / 5 - 1) * Y1, z = alt(Math.min(0.999, Math.hypot(h, v))); return [v * b, (z + (i % 10 ? 0.07 : 0.01)) * b, Math.max(0, z - 0.12) * b]; }), [dx + h * b, y, z0], [0, 1, 0], [0, 0, s], 0.011, cor); } K.cx([dx, y - b * 0.35, z0 + s * b * 0.58], [0.05, 0.03, 0.03], cor, 0.005); K.paraf([dx, y - b * 0.35, z0 + s * b * 0.68], [0, 0, s], 0.01, 'latao'); }
    if (T.cos === 'mit' || T.cos === 'mit2') { pc(T.cos === 'mit' ? 0.36 : 0.52, 0.012); if (T.cos === 'mit2') K.coroa(o(z0 + s * b * 0.44), [0, 0, s], b * 0.54, 6, 0.005, cor); for (const q of [-1, 1]) for (const v of T.esq ? [-1, 1].slice(0, T.esq) : []) aleta(K, [[b * 0.45, b * 0.88, b * 0.4], [b * 1.0, b * (ha + 0.1), b * 0.4], [b * 1.7, b * ha * 0.62, b * 0.2]], [dx, y, 0], [q, 0, 0], [0, -v, 0], 0.012, cor); }
    if (T.junta) { for (const q of [-1, 1]) K.cx([dx + q * (b * 1.0 + La * 0.4), y, 0], [La + b * 0.35, 0.007, (T.ab[1] * 1.9) * b], 'acoE', 0.002); if (T.cos === 'suz') K.torno([[0, b * 0.2], [b * 0.06, b * 0.2], [b * 0.06, 0]], o(z0 + s * b * 0.53), [0, 0, s], cor, 18); else raios(4, V / 8, 0.5, 0.94, 0.05, 0.012); pc(T.cos === 'suz' ? 0.59 : 0.4); }
    if (T.cos === 'rover') { K.torno([[0, b * 0.99], [0.006, b * 1.0], [0.012, b * 0.92]], o(z0 + s * b * 0.03), [0, 0, s], 'acoE', 36); K.paraf([dx + b * 0.5, y + b * 0.18, z0 + s * b * 0.3], [0, 0, s], 0.013, 'latao'); K.paraf([dx, y - b * 0.62, z0 + s * b * 0.3], [0, 0, s], 0.009, 'latao'); }
    if (T.cos === 'cbt') { raios(8, V / 16, 0.28, 0.96, 0.09, 0.012); pc(0.6, 0.011); }
    if (T.quad) { K.coroa(o(z0 + s * b * 0.11), [0, 0, s], b * 0.92, T.banjo, 0.0085, 'aco'); if (T.cos === 'merc2') { K.coroa(o(z0 + s * b * 0.62), [0, 0, s], b * 0.2, 6, 0.006); raios(6, 0, 0.32, 0.8, 0.1, 0.013); } else if (T.cos === 'merc') pc(0.5, 0.014); else { for (const v of [-1, 1]) K.cx([dx, y + v * b * 0.3, z0 + s * b * 0.38], [b * 1.3, 0.014, b * 0.1], cor, 0.004); K.cx([dx, y, z0 + s * b * 0.42], [b * 0.8, b * 0.42, 0.014], 'chassi', 0.004); for (const q of [-1, 1]) for (const v of [-1, 1]) K.paraf([dx + q * b * 0.32, y + v * b * 0.13, z0 + s * b * 0.46], [0, 0, s], 0.007); } }
    // miolo que sai pela frente: aqui mora o bloqueio, então é ele que muda de cor
    const [n, bn, lg] = T.mi, zm = -s * b * 0.4, mo = trava || (T.cor === OXIDO ? 'fundidoE' : ['#7c7f7d', 0.5, 0.55]), H = b * 1.05; K.cil(o(zm), o(zm - s * b * 0.09), b * 0.99, mo, 34); K.coroa(o(zm - s * b * 0.09), [0, 0, -s], b * 0.9, T.banjo, T.quad ? 0.0095 : 0.0072, cr);
    K.torno(n ? [[0, b * 0.78], [H * 0.3, b * lg], [H * 0.7, b * (bn + 0.04)], [H * 0.96, b * bn], [H * 0.96, 0]] : [[0, b * 0.8], [H * 0.18, b * 0.76], [H * 0.42, b * 0.52], [H * 0.8, b * 0.38], [H * 0.96, b * 0.34], [H * 0.96, 0]], o(zm - s * b * 0.05), [0, 0, -s], mo, 26);
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * V; aleta(K, [[b * 0.08, b * 0.8, b * 0.3], [H * 0.35, b * (lg + 0.12), b * 0.3], [H * 0.72, b * (bn + 0.13), b * 0.3], [H * 0.9, b * (bn + 0.02), b * 0.3]], o(zm), [0, 0, -s], [Math.cos(a), Math.sin(a), 0], T.quad ? 0.014 : 0.0105, mo); } if (T.cos === 'merc2' || T.cos === 'blind') K.cil([dx + b * 0.55, y + b * 0.2, zm - s * b * 0.1], [dx + b * 0.55, y + b * 0.2, zm - s * b * 0.4], 0.02, 'acoE', 12);
    if (T.tirante) for (const q of [-1, 1]) aleta(K, [[b * 0.6, b * 0.86, b * 0.4], [b * 1.2, b * (ha + 0.06), b * 0.4], [b * 1.7, b * ha * 0.6, b * 0.2]], [dx, y, 0], [q, 0, 0], [0, 1, 0], 0.012, cor); if (bl === 'bl4') solda(K, dx, y, zm - s * b * 0.12, b * 0.68, -s); return zp;
  }
  // salisbury: a carcaça inteira segue o contorno da tampa e afina até o pinhão
  const zt = s * b * 0.62, L = b * 2.05;
  for (const q of [-1, 1]) { const x0 = dx + q * b * 0.7; cano(x0, q); if (T.chapa) K.cx([dx + q * b * 1.05, y, 0], [b * 0.8, T.r * 2.5, T.r * 2.5], cor, 0.006); else { K.torno([[0, b * 0.62], [b * 0.35, b * 0.5], [b * 0.62, T.r * 1.42], [b * 0.82, T.r * 1.34], [b * 0.84, T.r]], [x0 - q * b * 0.1, y, 0], [q, 0, 0], cor, 22); for (let i = 0; i < (T.solda || 0); i++) for (const v of [-1, 1]) K.cil([x0 + q * b * (0.5 + i * 0.1), y, v * T.r * 1.2], [x0 + q * b * (0.5 + i * 0.1), y, v * T.r * 1.48], 0.0085, 'acoE', 10); } }
  if (T.chapa) { casca(K, F, [[0, b * 0.98], [b * 1.05, b * 0.98], [b * 1.06, b * 0.94], [b * 1.06, 0]], o(zt), [0, 0, -s], cor, RED, 0.4); nariz(0.55, zt - s * b * 1.0, 'acoE'); K.coroa(o(zt - s * b * 1.06), [0, 0, -s], b * 0.66, 8, 0.0075); for (const q of [-1, 1]) for (const v of [-1, 1]) aleta(K, [[b * 0.9, b * 0.86, 0], [b * 1.05, b * 0.8, 0], [b * 1.8, T.r * 1.05, 0]], [dx, y, 0], [q, 0, 0], [0, v, 0], 0.014, cor); for (const q of [-1, 1]) K.cx([dx + q * b * 0.93, y, zt - s * b * 0.52], [0.008, b * 1.86, 0.01], 'acoE', 0.002); }
  else { casca(K, F, [[0, b * 0.985], [b * 0.14, b * 0.985], [b * 0.15, b * 0.93], [b * 0.55, b * 0.93, 0.15], [b * 0.95, b * 0.76, 0.5], [b * 1.35, b * 0.5, 0.85], [b * 1.7, b * 0.38, 1], [L, b * 0.35, 1], [L, 0, 1]], o(zt), [0, 0, -s], cor);
    asa(K, T.nerv, dx, y, b, s, T.r, cor);
    if (T.topo) for (const v of [-1, 1]) aleta(K, [[-b * 0.36, b * 0.95, b * 0.5], [b * 0.33, b * 0.86, b * 0.4], [b * 0.75, b * 0.62, b * 0.3], [b * 1.2, b * 0.44, b * 0.2]], [dx, y, 0], [0, 0, -s], [0, v, 0], 0.013, cor); }
  const cp = T.chapa && !trava ? T.capa : trava || T.capa || TAMPA; tampa(K, F, bl === 'bl2' || bl === 'bl5' || bl === 'bl3' ? { ...T, ale: T.ale || [5, 'v', 0.004] } : T, o(zt), s, b, cp, T.t, cr);
  if (bl === 'bl4') solda(K, dx, y, zt + s * b * 0.24, b * 0.55, s); if (bl === 'bl3') K.cx([dx, y - b * 0.42, zt + s * b * 0.4], [0.06, 0.026, 0.006], 'amarelo', 0.002); return zp;
}
const solda = (K, x, y, z, R, s) => { for (let i = 0; i < 16; i++) { const a = i / 16 * V; K.esf([x + Math.cos(a) * R, y + Math.sin(a) * R, z], 0.0095, 'acoE', [1, 1, 0.6], 8); } };

// diferencial independente, preso no chassi. partida = caixa em duas metades em pé; senão tampa na frente
const MIOLO = {
  ifstoy: { f: 'redonda', t: 10, cor: ['#6f7170', 0.45, 0.6], capa: ESMALTE, fundo: 0.34, nerv: 3 }, ifsmit: { f: 'oval', t: 10, cor: PRATA, fundo: 0.3, ale: [5, 'v', 0.004], nerv: 5 }, ifsmit7: { f: 'redonda', t: 8, cor: PRATA, fundo: 0.22, nerv: 2, plug: [0, 0.2] },
  aam725: { partida: 10, cor: ['#aeb2b0', 0.6, 0.5], nerv: 6, atua: 1 }, dana35i: { f: 'dana44', t: 10, cor: CRU, capa: TAMPA, fundo: 0.34, nerv: 2 }, dana44i: { f: 'dana44', t: 10, cor: 'aluminio', capa: PRATA, fundo: 0.36, ale: [7, 'h', 0.01], nerv: 6, atua: 1 },
  r180: { f: 'ford', t: 8, cor: ['#a9adab', 0.6, 0.52], fundo: 0.3, ale: [9, 'h', 0.02], nerv: 4, orelha: 1 }, jpxd: { f: 'caixa', t: 8, cor: GRAFITE, capa: CINZA, fundo: 0.24, nerv: 3 }, jpxt: { f: 'caixa', t: 8, cor: GRAFITE, capa: CINZA, fundo: 0.24, nerv: 5, orelha: 1 },
};
export function bolaPresa(K, id, x, b, bl) {
  const T = MIOLO[id] || MIOLO.ifstoy, F = FORMA[T.f] || RED, cor = T.cor, trava = TRAVA[bl], o = z => [x, 0, z];
  if (T.partida) { for (const q of [-1, 1]) K.torno([[0, b * 0.98], [b * 0.3, b * 0.95], [b * 0.62, b * 0.7], [b * 0.8, 0.054], [b * 0.8, 0]], o(0), [q, 0, 0], q > 0 && trava || cor, 28); K.cil([x - 0.011, 0, 0], [x + 0.011, 0, 0], b * 1.06, cor, 34); for (const q of [-1, 1]) K.coroa([x + q * 0.011, 0, 0], [q, 0, 0], b * 1.0, T.partida, 0.006); for (let i = 0; i < T.nerv; i++) { const a = (i + 0.5) / T.nerv * V; for (const q of [-1, 1]) aleta(K, [[0, b * 1.02, b * 0.5], [b * 0.4, b * 0.99, b * 0.5], [b * 0.78, b * 0.6, b * 0.3]], [x, 0, 0], [q, 0, 0], [0, Math.sin(a), Math.cos(a)], 0.008, cor); } K.torno([[0, b * 0.7], [b * 0.5, b * 0.52], [b * 0.95, 0.05], [b * 0.95, 0]], o(-b * 0.45), [0, 0, -1], cor, 20); }
  else {
    casca(K, F, [[0, b * 0.97], [b * 0.12, b * 0.97], [b * 0.13, b * 0.9], [b * 0.7, b * 0.88, 0.3], [b * 1.2, b * 0.62, 0.8], [b * 1.7, 0.058, 1], [b * 2.1, 0.052, 1], [b * 2.1, 0, 1]], o(b * 0.7), [0, 0, -1], cor);
    tampa(K, F, bl === 'bl2' || bl === 'bl5' ? { ...T, ale: T.ale || [5, 'v', 0.004] } : T, o(b * 0.7), 1, b, trava || T.capa || cor, T.t, bl === 'bl2' ? 'cromo' : 'aco'); if (bl === 'bl4') solda(K, x, 0, b * 0.95, b * 0.5, 1);
    asa(K, T.nerv, x, 0, b, 1, 0.044, cor, -1.05, 0.62, [x < 0 ? 1 : -1]);
  }
  const lg = x < 0 ? 1 : -1; K.cil([x, 0, 0], [lg * 0.2, 0, 0], 0.046, cor, 18); for (let i = 0; i < 5; i++) K.cx([x + lg * (b * 0.8 + i * 0.028), 0, 0], [0.006, b * (1.35 - i * 0.12), 0.05], cor, 0.002); for (const [a, c] of [[-0.21, -0.17], [0.19, 0.23]]) K.cil([a, 0, 0], [c, 0, 0], 0.062, 'acoE', 20);
  if (T.atua) { K.cil([lg * 0.1, 0.045, 0.02], [lg * 0.17, 0.045, 0.02], 0.024, 'preto', 14); K.cil([lg * 0.17, 0.045, 0.02], [lg * 0.18, 0.045, 0.02], 0.012, 'cromo', 10); } // liga e desliga o semieixo
  if (T.orelha) for (const q of [-1, 1]) { K.cx([x + q * b * 0.85, b * 0.5, b * 0.72], [b * 0.7, 0.05, 0.022], cor, 0.008, [0, 0, q * 0.3]); K.cil([x + q * b * 1.15, b * 0.6, b * 0.6], [x + q * b * 1.15, b * 0.6, b * 0.86], 0.026, 'borracha', 14); }
}
