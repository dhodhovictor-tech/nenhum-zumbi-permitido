// A espinha dorsal dos Tatras: no lugar do chassi, um tubo de ponta a ponta. Os diferenciais são gomos desse tubo e cada roda balança sozinha, num meio-eixo com sanfona nas duas pontas e dois tirantes em V.
// Por cima do tubo vai só um quadro leve, que segura a cabine e a carroceria. Medidas em metros; x = esquerda, z = frente, altura contada do centro de gravidade.
import * as THREE from 'three';
import { Kit } from './kit.js';

const V = Math.PI * 2, X = [1, 0, 0], Z = [0, 0, 1], tras = [0, 0, -1], P3 = (x, y, z) => new THREE.Vector3(x, y, z);
// tinta do tubo e do quadro, ferro dos gomos e aço dos tirantes: claros, para dar para ver a mecânica lá embaixo
const TB = ['#8b927d', 0.2, 0.44], GM = ['#9da195', 0.3, 0.46], TR = ['#b3b7b0', 0.45, 0.4], QD = ['#6d745f', 0.15, 0.5], CX = ['#a9ada8', 0.45, 0.46], BR = ['#262726', 0, 0.8];
// y: altura do tubo; r: raio dele; f: raio das flanges; m: meia largura do gomo; x0: onde o meio-eixo articula; dv: abertura do V
const MEDE = {
  tatra813: { y: 0.735, r: 0.13, f: 0.182, m: 0.2, x0: 0.33, dv: 0.42, rs: 0.046, san: 0.105, tir: 0.027 },
  tatra805: { y: 0.6, r: 0.083, f: 0.118, m: 0.128, x0: 0.215, dv: 0.33, rs: 0.032, san: 0.074, tir: 0.0185 },
};
export const temEspinha = e => !!MEDE[e.carroceria];
const roda = (b, k, s) => b.mod.rodas[k * 2 + (s > 0 ? 0 : 1)].position;
const flange = (K, z, y, R, n, g = 0.026) => { K.cil([0, y, z - g], [0, y, z + g], R, GM, 32); K.coroa([0, y, z + g], Z, R * 0.87, n, R * 0.055); K.coroa([0, y, z - g], tras, R * 0.87, n, R * 0.055); };
// sanfona ao longo de y: n gomos de y0 a y1, do raio a ao raio b
const sanfona = (K, y0, y1, a, b, n = 8, x = 0) => { const P = []; for (let i = 0; i <= n * 2; i++) { const t = i / (n * 2), r = a + (b - a) * t; P.push([y0 + (y1 - y0) * t, i % 2 ? r : r * 0.8]); } K.torno([[y0, 0.001], ...P, [y1, 0.001]], [x, 0, 0], [0, 1, 0], BR, 26, 1.3); for (const [y, r] of [[y0, a], [y1, b]]) K.torno([[-0.007, r * 0.86], [-0.007, r * 0.92], [0.007, r * 0.92], [0.007, r * 0.86]], [x, y, 0], [0, 1, 0], 'aco', 26); };

export function espinha(b) {
  const { e, Y } = b, M = MEDE[e.carroceria], K = new Kit(), EZ = b.EZ, y = Y(M.y), oito = EZ.length > 2, zA = EZ[0], zB = EZ.at(-1), w = b.bw - 0.12, up = b.sobe[0];
  for (const z of EZ) gomo(b, K, M, y, z);
  if (oito) meio813(b, K, M, y); else meio805(b, K, M, y);
  // pontas do tubo: nariz com tampa na frente, engate atrás
  const h = M.m * 1.5; for (const [z, s] of [[zA, 1], [zB, -1]]) { K.torno([[0, M.f], [0.03, M.f], [0.05, M.r * 1.02], [M.r * 0.9, M.r], [M.r * 0.95, M.r * 1.2], [M.r * 1.15, M.r * 1.2], [M.r * 1.25, M.r * 0.7], [M.r * 1.25, 0]], [0, y, z + s * h], [0, 0, s], GM, 32); K.coroa([0, y, z + s * (h + M.r * 1.15)], [0, 0, s], M.r * 0.97, 8, M.r * 0.08); }
  quadro(b, K, M, y, oito);
  // tubos de ar e de freio presos na lateral do tubo
  for (const [x, c] of [[M.r * 0.74, 'aco'], [-M.r * 0.74, 'latao']]) K.tubo([[x, y + M.r * 0.76, zA - h], [x, y + M.r * 0.76, 0], [x, y + M.r * 0.76, zB + h]], 0.006, c, 6);
  b.malha(K.fim()); b.fixoGeo = b.lixo.at(-1);

  // meio-eixo com os tirantes: tudo gira junto em volta do pino preso no tubo
  const L = w - M.x0, gT = [1, -1].map(s => meioEixo(b, M, L, s, up));
  b.mod.pivo = M.x0; // a roda inclina junto com o meio-eixo
  EZ.forEach((z, k) => [1, -1].forEach((s, i) => b.elos.push({ m: b.malha(gT[i]), a: () => P3(s * M.x0, y, z), b: () => P3(s * w, roda(b, k, s).y + up, z), escala: L })));
  const no = (k, s, f, dy, d = 0) => () => P3(s * (M.x0 + L * f), y + (roda(b, k, s).y + up - y) * f + dy, EZ[k] + d);
  molas(b, M, y, no, oito);
}

// ---- diferencial: um gomo de ferro no meio do tubo, com uma boca para cada lado
function gomo(b, K, M, y, z) {
  const { m, f, x0 } = M, solta = (z > 0 ? b.e.m.bloqD : b.e.m.bloqT) === 'bl0', h = m * 1.5; K.cx([0, y, z], [m * 1.7, m * 1.78, h * 2 - 0.05], GM, m * 0.32); for (const q of [-1, 1]) flange(K, z + q * (h - 0.012), y, f, 14, 0.02);
  // nervuras, tampa redonda por baixo e bujão
  for (const q of [-0.62, -0.32, 0.32, 0.62]) K.cx([0, y, z + q * h], [m * 1.8, m * 1.88, 0.014], GM, 0.005); K.torno([[0, m * 0.74], [0.018, m * 0.74], [0.024, m * 0.6], [0.036, m * 0.3], [0.038, 0]], [0, y - m * 0.88, z], [0, -1, 0], GM, 28); K.coroa([0, y - m * 0.88 - 0.016, z], [0, -1, 0], m * 0.65, 10, m * 0.05, solta ? 'aco' : 'zinco'); K.paraf([0, y - m * 0.88 - 0.036, z], [0, -1, 0], m * 0.08, 'latao');
  if (!solta) K.par(() => { K.cil([m * 0.72, y + m * 0.72, z - h * 0.45], [m * 0.72, y + m * 0.72, z + h * 0.3], m * 0.17, 'acoE', 16); K.tubo([[m * 0.72, y + m * 0.72, z - h * 0.45], [m * 0.8, y + m * 0.9, z - h * 0.8], [M.r * 0.74, y + M.r * 0.8, z - h * 1.1]], 0.006, 'azul', 6); });
  K.par(() => { const c = m * 0.82, l = x0 - c; K.torno([[0, m * 0.86], [0.022, m * 0.86], [0.03, m * 0.7], [l * 0.55, m * 0.6], [l * 0.6, m * 0.7], [l * 0.78, m * 0.7], [l * 0.82, m * 0.56], [l, m * 0.52], [l, 0]], [c, y, z], X, GM, 28); K.coroa([c + 0.022, y, z], X, m * 0.78, 10, m * 0.05); K.coroa([c + l * 0.78, y, z], X, m * 0.63, 8, m * 0.04); for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * V; K.cx([c + l * 0.3, y + Math.cos(a) * m * 0.66, z + Math.sin(a) * m * 0.66], [l * 0.55, m * 0.16, 0.012], GM, 0.003, [a, 0, 0]); }
    // orelhas dos tirantes, na mesma linha em que o meio-eixo articula
    for (const q of [-1, 1]) { const zq = z + q * M.dv, p = M.tir; K.cx([(M.r * 0.7 + x0 - p) / 2, y, zq], [x0 - p - M.r * 0.7, p * 2.6, p * 4.4], GM, 0.008); for (const d of [-1, 1]) K.cx([x0 - p * 0.2, y, zq + d * p * 1.75], [p * 3.6, p * 2.8, p * 0.9], GM, 0.006); K.cil([x0, y, zq - p * 2.7], [x0, y, zq + p * 2.7], p * 0.55, 'aco', 12); K.coroa([M.r * 1.02, y - p * 0.6, zq], [0, -1, 0], p * 1.1, 2, p * 0.32); } });
}

// ---- meio-eixo, no próprio eixo y: 0 = pino no tubo, L = cubo
function meioEixo(b, M, L, s, up) {
  const T = new Kit(), { rs, san, tir, dv } = M, baixo = s, c = L * 0.27; T.cil([0, -0.02, 0], [0, 0.03, 0], san * 0.95, 'aco', 26); sanfona(T, 0.03, c, san, rs * 1.5, 8); T.cil([0, c, 0], [0, L - c * 1.05, 0], rs, TR, 24); T.torno([[0, rs], [0.008, rs * 1.16], [0.03, rs * 1.16], [0.038, rs]], [0, L * 0.5, 0], [0, 1, 0], 'acoE', 22);
  sanfona(T, L - c * 1.05, L - 0.075, rs * 1.5, san * 1.04, 8); T.cil([0, L - 0.075, 0], [0, L - 0.035, 0], san * 1.16, GM, 28); T.coroa([0, L - 0.075, 0], [0, -1, 0], san * 1.04, 8, san * 0.09); T.cil([0, L - 0.04, 0], [0, L + 0.03, 0], san * 0.8, 'fundidoE', 20);
  // garfo do cubo, que segura a ponta dos tirantes; com pórtico, a caixa que desce até a roda
  const zc = san * 1.55, yl = L - 0.085; T.cx([0, L - 0.05, 0], [san * 1.1, 0.034, zc * 2 + 0.03], GM, 0.012); for (const q of [-1, 1]) { T.cx([0, yl, q * zc], [tir * 2.4, 0.09, tir * 3.4], GM, 0.01); T.cil([0, yl - 0.012, q * (zc - tir * 2.3)], [0, yl - 0.012, q * (zc + tir * 2.3)], tir * 0.55, 'aco', 10); }
  if (up) { T.cx([baixo * up / 2, L - 0.012, 0], [up + 0.15, 0.07, 0.19], GM, 0.03); T.coroa([baixo * up / 2, L - 0.046, 0], [0, -1, 0], 0.085, 8, 0.007); T.cx([baixo * up / 2, L - 0.012, 0], [up * 0.9, 0.084, 0.05], GM, 0.012); }
  // os dois tirantes do V
  for (const q of [-1, 1]) { const a = P3(0, 0, q * dv), f = P3(0, yl - 0.012, q * zc), d = f.clone().sub(a).normalize(); T.cil(a, f, tir, TR, 16); for (const [p, u] of [[a, 1], [f, -1]]) { T.cil(p.clone().addScaledVector(d, u * tir * 1.4), p.clone().addScaledVector(d, u * tir * 4), tir * 1.22, 'acoE', 14); T.torno([[-tir * 1.1, 0], [-tir * 1.1, tir * 1.45], [tir * 1.1, tir * 1.45], [tir * 1.1, 0]], p, Z, TR, 18); T.torno([[-tir * 1.25, 0], [-tir * 1.25, tir * 0.95], [tir * 1.25, tir * 0.95], [tir * 1.25, 0]], p, Z, BR, 14); } }
  T.tubo([[-baixo * san * 0.5, c, 0], [-baixo * rs * 1.25, L * 0.45, 0.01], [-baixo * san * 0.7, L - c, 0.02], [-baixo * san * 0.9, L - 0.06, 0.03]], 0.0055, BR, 6); return T.fim();
}

// ---- quadro leve da carroceria, apoiado no tubo por braços
function quadro(b, K, M, y, oito) {
  const Y = b.Y, x = oito ? 0.43 : 0.37, P = oito ? [[1.05, 3.92], [1.05, 1.35], [1.17, 0.7], [1.17, -3.86]] : [[0.93, b.F - 0.24], [0.93, 0.95], [0.98, 0.45], [0.98, -2.4]], alt = oito ? 0.13 : 0.1; K.par(() => { K.perfil(P.map(([a, z]) => [x, Y(a), z]), 0.06, alt, QD); });
  const em = z => { for (let i = 1; i < P.length; i++) if (z >= P[i][1]) { const [a, p] = P[i - 1], [c, q] = P[i]; return Y(a + (c - a) * (p - z) / (p - q)); } return Y(P.at(-1)[0]); }, BZ = oito ? [3.06, 1.92, 0.62, -0.62, -1.875, -2.97] : [-0.12, -0.72, -1.57];
  for (const z of oito ? [3.85, 1.92, 0.55, -0.62, -1.875, -3.3, -3.8] : [b.F - 0.3, 0.42, -0.5, -1.35, -2.34]) K.cx([0, em(z), z], [x * 2, alt * 0.72, oito ? 0.075 : 0.055], QD, 0.008);
  // braços do tubo até o quadro, com coxim
  K.par(() => { for (const z of BZ) { const t = em(z), r = M.r; K.tubo([[r * 0.55, y + r * 0.8, z], [x * 0.6, (y + r + t) / 2, z], [x - 0.01, t - alt * 0.6, z]], oito ? 0.042 : 0.028, TB, 12); K.cil([x, t - alt * 0.5 - 0.035, z], [x, t - alt * 0.5, z], oito ? 0.05 : 0.036, BR, 16); K.cx([x + 0.035, t, z], [0.022, alt * 0.85, 0.15], QD, 0.005); for (const d of [-0.05, 0.05]) K.paraf([x + 0.046, t, z + d], X, 0.011); }
    for (let i = 0, n = oito ? 18 : 11, a = P[0][1] - 0.3, c = P.at(-1)[1] + 0.2; i <= n; i++) { const z = a + (c - a) * i / n; K.cil([x + 0.029, em(z), z], [x + 0.0315, em(z), z], 0.017, 'preto', 14); } });
}

// ---- 813: V12 na frente, câmbio e a caixa de tampa redonda no meio do tubo
function meio813(b, K, M, y) {
  const { e, Y, EZ } = b, zc = -0.05; K.cil([0, y, EZ[3]], [0, y, EZ[0]], M.r, TB, 36); for (const z of [(EZ[0] + EZ[1]) / 2, EZ[1] - 0.5, EZ[2] + 0.5, (EZ[2] + EZ[3]) / 2]) flange(K, z, y, M.f, 14);
  // caixa de transferência: corpo quadrado, tampa redonda embaixo e uma saída de cada lado
  K.cx([0, y + 0.02, zc], [0.46, 0.4, 0.44], CX, 0.06); for (const q of [-1, 1]) flange(K, zc + q * 0.245, y, M.f, 14, 0.03); K.torno([[0, 0.185], [0.022, 0.185], [0.03, 0.165], [0.042, 0.15], [0.045, 0]], [0, y - 0.175, zc], [0, -1, 0], CX, 36); K.coroa([0, y - 0.196, zc], [0, -1, 0], 0.168, 10, 0.011); K.paraf([0, y - 0.22, zc], [0, -1, 0], 0.017, 'latao'); for (const q of [-0.14, 0.14]) K.cx([0, y + 0.02, zc + q], [0.475, 0.415, 0.014], CX, 0.004);
  K.par(() => { K.cil([0.22, y - 0.01, zc], [0.3, y - 0.01, zc], 0.13, CX, 26); K.cx([0.33, y - 0.01, zc], [0.13, 0.25, 0.32], CX, 0.045); K.coroa([0.395, y - 0.01, zc], X, 0.09, 6, 0.011); for (const q of [-1, 1]) K.cil([0.33, y - 0.02, zc + q * 0.16], [0.33, y - 0.02, zc + q * 0.21], 0.07, 'acoE', 18);
    // eixos finos ao lado do tubo: comando dos bloqueios e a tomada de força
    for (const [a, c] of [[zc + 0.21, EZ[1] - 0.12], [zc - 0.21, EZ[2] + 0.12]]) { const s = Math.sign(c - a), xa = 0.33, xb = 0.29; junta(K, [xa, y - 0.02, a + s * 0.03], [xb, y + 0.13, c], 0.021); K.cx([xb - 0.05, y + 0.12, c + s * 0.02], [0.13, 0.09, 0.09], GM, 0.015); } });
  K.cil([0, y + 0.3, 0.2], [0, y + 0.4, 1.0], 0.05, 'acoE', 16);
  // câmbio e o fundo do V12
  K.cx([0, Y(1.2), 1.72], [0.46, 0.34, 0.95], 'aluminio', 0.05); for (let i = 0; i < 7; i++) K.cx([0, Y(1.2), 1.36 + i * 0.12], [0.475, 0.35, 0.014], 'aluminio', 0.003); K.torno([[0, 0.2], [0.05, 0.26], [0.12, 0.3], [0.2, 0.3], [0.2, 0]], [0, Y(1.24), 2.18], Z, 'aluminio', 30); K.cx([0, Y(1.2), 2.98], [0.4, 0.3, 1.2], 'fundido', 0.06); for (let i = 0; i < 6; i++) K.cx([0, Y(1.09), 2.5 + i * 0.19], [0.42, 0.1, 0.02], 'aluminio', 0.004);
  K.par(() => { for (let i = 0; i < 6; i++) { K.torno([...Array(15)].map((_, k) => [k * 0.012, 0.075 + (k % 2) * 0.018]), [0.22, Y(1.3), 2.5 + i * 0.19], [0.72, 0.7, 0], 'aluminio', 18, 1.4); K.cil([0.3, Y(1.24), 2.5 + i * 0.19], [0.46, Y(1.2), 2.5 + i * 0.19], 0.028, 'ferrugem', 12); } K.cil([0.46, Y(1.2), 2.42], [0.46, Y(1.2), 3.5], 0.05, 'escape', 16); K.tubo([[0.46, Y(1.2), 2.42], [0.52, Y(1.12), 2.0], [0.57, Y(1.06), 1.3], [0.62, Y(1.0), 0.75]], 0.045, 'escape', 14); K.torno([[0, 0.05], [0.04, 0.095], [0.06, 0.1], [0.5, 0.1], [0.52, 0.095], [0.56, 0.05]], [0.62, Y(0.98), 0.78], tras, 'escape', 24); });
}
// eixo fino com cruzeta nas duas pontas
function junta(K, a, c, r) { const A = P3(...a), C = P3(...c), d = C.clone().sub(A), L = d.length(); d.normalize(); const at = t => A.clone().addScaledVector(d, t).toArray(); K.cil(at(r * 3), at(L - r * 3), r, TR, 16); for (const [t, u] of [[0, 1], [L, -1]]) { K.cil(at(t), at(t + u * r * 1.2), r * 2.1, 'acoE', 18); K.esf(at(t + u * r * 2.2), r * 1.35, 'aco', [1, 1, 1], 12); K.cil(at(t + u * r * 2.8), at(t + u * r * 5.2), r * 1.5, 'acoE', 16); } K.torno([...Array(9)].map((_, i) => [i * r * 0.42, r * (i % 2 ? 1.75 : 1.4)]), at(L * 0.5), d, BR, 16, 1.2); }

// ---- 805: V8 a ar em cima do eixo, sino e câmbio logo atrás, caixa com braço para o lado e o tubo até o eixo traseiro
function meio805(b, K, M, y) {
  const { e, Y, EZ } = b, zf = EZ[0] - M.m * 1.5, zt = EZ[1] + M.m * 1.5, zc = 0.36, ini = zf - 0.02;
  K.torno([[0, M.f], [0.02, M.f * 1.34], [0.05, M.f * 1.34], [0.06, M.f * 1.22], [0.3, M.f * 0.86], [0.32, M.f * 0.98], [0.35, M.f * 0.98], [0.355, 0]], [0, y, ini], tras, CX, 34); K.coroa([0, y, ini - 0.022], Z, M.f * 1.22, 12, 0.008); K.coroa([0, y, ini - 0.35], tras, M.f * 0.86, 10, 0.007); for (let i = 0; i < 10; i++) { const a = i / 10 * V; K.cx([Math.cos(a) * M.f * 1.02, y + Math.sin(a) * M.f * 1.02, ini - 0.19], [0.012, 0.034, 0.22], CX, 0.003, [0, 0, a - Math.PI / 2]); }
  const zg = ini - 0.35; K.cx([0, y, (zg + zc + 0.1) / 2], [0.18, 0.18, zg - zc - 0.08], CX, 0.03); for (let i = 0; i < 3; i++) K.cx([0, y, zg - 0.05 - i * 0.05], [0.192, 0.192, 0.012], CX, 0.003);
  // caixa de duas velocidades, com o braço que manda força para o lado
  K.cx([0.05, y, zc], [0.4, 0.2, 0.2], CX, 0.04); for (const d of [-0.05, 0.05]) K.cx([0.05, y, zc + d], [0.41, 0.21, 0.012], CX, 0.004); K.coroa([0, y - 0.1, zc], [0, -1, 0], 0.07, 8, 0.008); K.paraf([0.13, y - 0.1, zc], [0, -1, 0], 0.012, 'latao'); flange(K, zc - 0.115, y, M.f, 12, 0.018);
  const S = new Kit(); // sanfonas da caixa lateral, deitadas ao longo do caminhão
  for (const [z0, u] of [[zc + 0.1, 1], [zc - 0.1, -1]]) { sanfona(S, 0, 0.13, 0.06, 0.036, 7); for (const g of S.g.splice(0)) { g.rotateX(u * Math.PI / 2); g.translate(0.2, y, z0); K.g.push(g); } }
  K.cil([0.2, y, zc + 0.2], [0.17, y + 0.06, EZ[0] - 0.22], 0.019, TR, 16); K.cx([0.15, y + 0.06, EZ[0] - 0.19], [0.1, 0.07, 0.07], GM, 0.012); junta(K, [0.2, y, zc - 0.24], [0.19, y + 0.05, EZ[1] + 0.3], 0.019); K.cx([0.16, y + 0.05, EZ[1] + 0.26], [0.12, 0.08, 0.09], GM, 0.014);
  // travessa larga atrás da caixa, presa nas duas longarinas
  const zv = zc - 0.24; K.cx([0, y + 0.1, zv], [0.62, 0.05, 0.13], QD, 0.012); K.par(() => { K.cx([0.36, y + 0.17, zv], [0.17, 0.045, 0.2], QD, 0.012, [0, 0, 0.75]); for (const [x, d] of [[0.12, 0.04], [0.12, -0.04], [0.26, 0.04], [0.26, -0.04]]) K.paraf([x, y + 0.075, zv + d], [0, -1, 0], 0.011); });
  K.cil([0, y, zt], [0, y, zc - 0.1], M.r, TB, 34); for (const z of [zv - 0.07, -0.5]) flange(K, z, y, M.f, 12, 0.016);
  // cárter de alumínio com aletas e os dois lados do V
  const zm = 1.62; K.cx([0, Y(0.93), zm], [0.25, 0.2, 0.56], 'aluminio', 0.04); for (let i = 0; i < 8; i++) K.cx([0, Y(0.835), zm - 0.23 + i * 0.066], [0.22, 0.03, 0.009], 'aluminio', 0.002); K.torno([[0, 0.1], [0.05, 0.17], [0.09, 0.17], [0.09, 0]], [0, Y(0.95), zm - 0.27], tras, 'aluminio', 28);
  K.par(() => { for (let i = 0; i < 4; i++) K.torno([...Array(11)].map((_, k) => [k * 0.012, 0.046 + (k % 2) * 0.012]), [0.11, Y(0.99), zm - 0.2 + i * 0.13], [0.72, 0.7, 0], 'aluminio', 16, 1.4); });
  if (e.compressor) { const x = -0.29, h = y + 0.24, z = -0.25; K.cil([x, h, z + 0.35], [x, h, z + 0.47], 0.036, 'preto', 18); K.cil([x, h, z + 0.47], [x, h, z + 0.53], 0.03, 'aluminio', 16); K.cil([x, h - 0.01, z - 0.3], [x, h - 0.01, z + 0.26], 0.062, 'vermelho', 20); K.tubo([[x, h + 0.03, z + 0.5], [x + 0.03, h + 0.07, z + 0.42], [x + 0.03, h + 0.05, z + 0.24]], 0.006, 'azul', 6); }
  b.escape(K, Y(0.93));
}

// ---- molas e amortecedores. 805: barra de torção em cada roda. 813: barra de torção nos dois da frente e um feixe por lado ligando os dois de trás
function molas(b, M, y, no, oito) {
  const { e, EZ } = b, K = new Kit(), forte = e.m.mola > 1.1, am = e.m.amortecedor, cor = am === 'am0' ? 'preto' : am === 'am1' ? 'amarelo' : am === 'am2' ? 'vermelho' : 'aluminio', xt = oito ? 0.33 : 0.25, rt = oito ? 0.03 : 0.02, dy = oito ? 0.2 : 0.16, Lb = oito ? 0.78 : 0.62, xa = oito ? 0.5 : 0.41, ya = b.Y(oito ? 1.06 : 0.95), La = oito ? 0.42 : 0.36, g = oito ? 1 : 0.72;
  const Q = new Kit(), Lq = oito ? 0.36 : 0.26; Q.cil([0, 0, 0], [0, Lq, 0], 0.03 * g, 'fundido', 14); Q.cx([0, 0.02, 0], [0.06 * g, 0.13 * g, 0.1 * g], 'fundido', 0.015); const gQ = Q.fim();
  const C = new Kit(), H = new Kit(); C.cil([0, 0.03, 0], [0, La * 0.55, 0], 0.044 * g, cor, 20); C.torno([[-0.03, 0], [-0.03, 0.03 * g], [0.03, 0.03 * g], [0.03, 0]], [0, 0, 0], Z, 'acoE', 14); H.cil([0, 0.03, 0], [0, La * 0.62, 0], 0.016 * g, 'cromo', 12); H.torno([[0.02, 0.03 * g], [0.03, 0.052 * g], [La * 0.45, 0.052 * g], [La * 0.45, 0.045 * g]], [0, 0, 0], [0, 1, 0], 'preto', 18); H.torno([[-0.03, 0], [-0.03, 0.03 * g], [0.03, 0.03 * g], [0.03, 0]], [0, 0, 0], Z, 'acoE', 14); const gC = C.fim(), gH = H.fim();
  EZ.forEach((z, k) => { if (oito && k > 1) return; const u = oito || k ? 1 : -1, d = -u * 0.12 * (oito ? 1.4 : 1), sb = oito ? -1 : k ? 1 : -1; // a barra corre para o meio do caminhão
    K.par(() => { K.cil([xt, y + dy, z - sb * 0.05], [xt, y + dy, z + sb * Lb], rt, forte ? 'amarelo' : TR, 18); K.cx([xt * 0.72, y + dy * 0.8, z + sb * (Lb - 0.04)], [xt * 0.8, 0.12 * g, 0.09 * g], TB, 0.014); K.torno([[-0.07 * g, 0], [-0.07 * g, 0.052 * g], [-0.062 * g, 0.058 * g], [0.062 * g, 0.058 * g], [0.07 * g, 0.052 * g], [0.07 * g, 0]], [xt, y + dy, z], Z, TB, 18); K.cx([xt * 0.6, y + dy * 0.86, z + sb * 0.02], [xt * 0.7, 0.05 * g, 0.09 * g], TB, 0.01); K.cx([xa - 0.03, ya, z + d], [0.15 * g, 0.06 * g, 0.09 * g], QD, 0.01); });
    for (const s of [1, -1]) { b.elos.push({ m: b.malha(gQ), a: b.liso(s * xt, y + dy, z), b: no(k, s, 0.55, M.rs * 1.2), escala: Lq }); const a = no(k, s, 0.62, M.rs * 1.3, d), c = b.liso(s * xa, ya, z + d); b.elos.push({ m: b.malha(gC), a, b: c }); b.elos.push({ m: b.malha(gH), a: c, b: a }); } });
  if (oito) { const D = EZ[2] - EZ[3], zm = (EZ[2] + EZ[3]) / 2; K.par(() => { K.cil([0, y + 0.02, zm], [0.6, y + 0.02, zm], 0.065, TB, 24); K.cx([0.52, y + 0.05, zm], [0.16, 0.2, 0.22], TB, 0.02); K.coroa([0.61, y + 0.02, zm], X, 0.05, 6, 0.01); for (const z of [-0.07, 0.07]) K.tubo([[0.47, y - 0.02, zm + z], [0.47, y + 0.24, zm + z], [0.57, y + 0.24, zm + z], [0.57, y - 0.02, zm + z]], 0.011, 'zinco', 8); });
    const F = new Kit(), n = forte ? 11 : 9; for (let i = 0; i < n; i++) { const l = (D + 0.12) * (1 - i * 0.72 / n), q = new THREE.BoxGeometry(0.09, l, 0.014); q.translate(0, D / 2, 0.1 - i * 0.0158); F.p(q, forte ? 'amarelo' : 'aco'); } for (const u of [0, D]) F.cx([0, u, 0.05], [0.13, 0.13, 0.09], 'fundido', 0.02); for (const u of [D * 0.44, D * 0.56]) F.cx([0, u, 0.05], [0.11, 0.03, 0.17], 'acoE', 0.006); const gF = F.fim(); for (const s of [1, -1]) b.elos.push({ m: b.malha(gF), a: no(2, s, 0.45, 0.08), b: no(3, s, 0.45, 0.08), escala: D }); }
  b.malha(K.fim());
}
