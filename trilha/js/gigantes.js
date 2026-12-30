// Os que só vêm por resgate: Brucutu (Iveco-Magirus 110-17), Tatra 805 e LMTV M1078. Metros a partir do chão; +z é a frente, +x a esquerda.
// e.velho[etapa] = 0 enquanto a obra não chega lá: cada parte só aparece depois de paga.
import * as THREE from 'three';
import { espelha, faixa, suave, mexe, casco, tampa, quina, passos, arcoRoda, flanco, cabine, teto, vidraca, espelho, tanque, macaneta, porta, painel, berco, cauda, carroceria, volta, arred, paralama, paralamaLiso, farolC } from './caminhoes.js';

const { PI, max, min, sin, cos, abs } = Math;
const forma = P => { const S = new THREE.Shape(); P.forEach(([x, y], i) => i ? S.lineTo(x, y) : S.moveTo(x, y)); S.closePath(); return S; };
// costas da cabine abaixo da cintura
const costas = (k, hx, y0, y1, z) => k.frente('lata', forma([[-hx, y0], [hx, y0], [hx, y1], [-hx, y1]]), z, 0.016);
// tanque de mil litros na gaiola de tubo, com palete embaixo
const ibc = (k, x, y, z, a = 1.12, b = 0.96, h = 1.02) => {
  k.caixa('prata', a, 0.05, b, x, y + 0.115, z, 0.01); for (const q of [-0.46, 0, 0.46]) k.caixa('preto', a, 0.09, 0.09, x, y + 0.045, z + q * (b - 0.1), 0.01);
  k.caixa('creme', a - 0.07, h - 0.06, b - 0.07, x, y + 0.14 + h / 2 - 0.03, z, 0.07); k.tubo('creme', [x, y + 0.1 + h, z], [x, y + 0.15 + h, z], 0.12, 20); k.tubo('xadrez', [x, y + 0.14 + h, z], [x, y + 0.175 + h, z], 0.085, 18);
  const X = a / 2, Z = b / 2, y0 = y + 0.14, r = 0.009; for (const q of faixa(0, 1, 5)) { const v = y0 + 0.03 + q * (h - 0.09); k.fio('prata', [[x - X, v, z - Z], [x + X, v, z - Z], [x + X, v, z + Z], [x - X, v, z + Z], [x - X, v, z - Z], [x, v, z - Z]], r, 5); }
  for (const q of faixa(-1, 1, 7)) for (const s of [1, -1]) { k.tubo('prata', [x + q * X, y0, z + s * Z], [x + q * X, y0 + h - 0.04, z + s * Z], r, 5); if (abs(q) < 1) k.tubo('prata', [x + s * X, y0, z + q * Z], [x + s * X, y0 + h - 0.04, z + q * Z], r, 5); }
};
// rolo de lona amarrado
const rolo = (k, m, a, b, r) => { k.tubo(m, a, b, r, 14); for (const q of [0.2, 0.8]) { const p = a.map((v, i) => v + (b[i] - v) * q), d = a.map((v, i) => (b[i] - v) * 0.012); k.tubo('preto', p.map((v, i) => v - d[i]), p.map((v, i) => v + d[i]), r * 1.05, 14); } };

// ---------------------------------------------------------------- Iveco-Magirus 110-17 que vira o Brucutu
function brucutu(k, e) {
  const V = e.velho, feito = i => !V || !!V[i], nome = feito('pintura'), hx = 1.19, cint = 2.4, topo = 3.14, ez = e.entre / 2, yR = e.r0, zc = 1.22, zn = 2.96, zb = zn - 0.05, zs = zn - 0.27, base = 1.47, rz = 0.96, ry = 1.0; k.xb = 0.62;
  const ar = z => arcoRoda(z, ez, yR, rz, ry, z < ez ? 1.6 : base);
  flanco(k, hx, zc + 0.05, zn - 0.22, cint, ar); k.par(() => k.canto('lata', hx - 0.05, zc + 0.05, 1.62, cint, 0.05, PI / 2)); costas(k, hx - 0.05, 1.62, cint, zc);
  const f = z => ({ w: hx - quina(z, zn, 0.12), b: ar(z), t: cint, r: 0.012 }); casco(k, 'lata', passos(zn - 0.24, zn, 0.12, 4), f, 0.5); tampa(k, 'lata', zn, f(zn));
  k.par(() => { k.aba('preto', ez, yR, [[hx - 0.42, rz + 0.015, ry + 0.015], [hx - 0.01, rz + 0.012, ry + 0.012]], 0.32, 0.5); k.aba('lata', ez, yR, [[hx - 0.03, rz + 0.03, ry + 0.03], [hx + 0.012, rz + 0.03, ry + 0.03], [hx + 0.012, rz, ry], [hx - 0.03, rz, ry]], 0.42, 0.56); });
  k.caixa('preto', hx * 2 - 0.12, 0.06, zn - zc - 0.1, 0, 1.82, (zn + zc) / 2, 0.01);
  // grade de ripas de lado a lado e a marca no meio
  k.placa('radiador', 2.1, 0.4, 0.02, 0.012, 0, 1.7, zn + 0.004); for (let i = 0; i < 8; i++) mexe(k, () => k.caixa('plastico', 2.08, 0.034, 0.03, 0, 0, 0, 0.006), (x, y, z) => [x, y + 1.527 + i * 0.05, zn + 0.02 + z - y * 0.5]); k.decal('ivecoG', 0.5, 0.12, 0, 1.7, zn + 0.05);
  // painel com o nome, faroletes e limpador
  if (nome) k.decal('brucutu', 1.62, 0.29, 0, 2.13, zn + 0.004);
  k.par(() => { k.placa('preto', 0.13, 0.14, 0.02, 0.05, 0.97, 2.17, zn + 0.002); k.placa('farol', 0.095, 0.1, 0.012, 0.008, 0.97, 2.17, zn + 0.053); k.caixa('ambar', 0.05, 0.16, 0.12, hx + 0.004, 1.6, zn - 0.15, 0.012); });
  for (const x of [-0.2, 0.34]) { k.caixa('preto', 0.34, 0.035, 0.03, x, 2.355, zn + 0.012, 0.01); }
  // para-choque: de fábrica até a etapa da frente; depois a viga de ferro com a bandeja do guincho
  const F = 3.18, pc0 = e.m.parachoque === 'pc0', farois = (y, z) => k.par(() => { k.placa('radiador', 0.38, 0.17, 0.02, 0.012, 0.84, y, z); for (const x of [0.75, 0.93]) k.farolR(x, y, z + 0.016, 0.066, 'preto'); });
  if (!pc0) farois(1.3, zn + 0.0);
  else if (feito('frente')) {
    k.par(() => { k.caixa('grafite', 0.62, 0.36, 0.3, 0.87, 1.22, F - 0.15, 0.015); k.moldura('grafite', 0.46, 0.25, 0.02, 0.035, 0.03, 0.85, 1.24, F + 0.002); farois2(k, 0.85, 1.24, F + 0.004); k.caixa('ambar', 0.09, 0.15, 0.02, 1.12, 1.24, F + 0.006, 0.006);
      k.caixa('grafite', 0.05, 0.34, 0.36, 0.545, 1.21, F + 0.14, 0.008); k.caixa('ferro', 0.02, 0.24, 0.2, 0.515, 1.25, F + 0.14, 0.006); for (const [y, z] of [[1.33, 0.06], [1.33, 0.22], [1.17, 0.06], [1.17, 0.22]]) k.tubo('ferro', [0.57, y, F + z], [0.585, y, F + z], 0.014, 6); k.caixa('preto', 0.1, 0.16, 0.6, 0.38, 1.24, F - 0.4, 0.01); k.gancho(1.0, 1.02, F + 0.02); });
    k.caixa('grafite', 1.12, 0.03, 0.42, 0, 1.045, F + 0.11, 0.006); k.caixa('grafite', 1.12, 0.09, 0.03, 0, 1.07, F + 0.31, 0.006); k.caixa('grafite', 1.1, 0.14, 0.05, 0, 1.36, F - 0.17, 0.006); k.tubo('ferro', [-0.52, 1.13, F + 0.34], [0.52, 1.13, F + 0.34], 0.022, 12);
    k.tubo('xadrez', [0.585, 1.25, F + 0.13], [0.76, 1.25, F + 0.13], 0.115, 22); k.domo2 = 0; // motor do tambor, no vermelho dele
    k.decal('placa', 0.38, 0.12, -0.84, 1.08, F + 0.014);
  } else {
    k.caixa('lata', hx * 2 - 0.02, 0.27, 0.13, 0, 1.24, F - 0.08, 0.025); k.par(() => { farois2(k, 0.82, 1.26, F - 0.012); k.caixa('ambar', 0.1, 0.09, 0.02, 1.1, 1.26, F - 0.012, 0.008); k.gancho(0.42, 1.16, F + 0.04); k.caixa('preto', 0.1, 0.16, 0.5, 0.38, 1.24, F - 0.38, 0.01); k.caixa('preto', 0.3, 0.03, 0.12, 0.8, 1.05, F - 0.08, 0.006); k.tubo('preto', [0.68, 1.06, F - 0.08], [0.68, 1.14, F - 0.08], 0.012, 6); }); k.decal('placa', 0.38, 0.12, 0, 1.24, F - 0.012);
  }
  vidraca(k, { wb: hx - 0.05, wt: hx - 0.13, y0: cint + 0.005, y1: topo, z0: zb + 0.02, z1: zs + 0.02, b: 0.05, bc: 0.06, d: 0.06, r: 0.06, limpa: 'baixo' });
  // quebra-sol branco na testa
  mexe(k, () => k.caixa(nome ? 'lata' : 'preto', 2.16, 0.21, 0.022, 0, 0, 0, 0.01), (x, y, z) => [x * (1 - (y + 0.1) * 0.12), topo - 0.03 + y, zs + 0.2 - y * 0.55 + z - 0.05 * abs(x) ** 3]); k.par(() => k.tubo('preto', [0.95, topo - 0.02, zs + 0.02], [0.95, topo - 0.02, zs + 0.18], 0.012, 6));
  k.par(() => { porta(k, hx, [[1.4, cint], [1.4, 1.86], [1.72, 1.83], [2.5, 1.62], [2.62, 1.75]]); porta(k, hx, [[2.66, cint], [2.66, 1.75], [2.6, 1.6]]); macaneta(k, hx, 2.24, 1.56); k.fio('radiador', [[hx + 0.001, 2.0, zc + 0.12], [hx + 0.001, 2.0, zn - 0.15]], 0.005, 5); k.placa('preto', 0.1, 0.13, 0.015, 0.014, hx + 0.002, 1.9, 1.62, PI / 2);
    if (nome) k.decal('frete', 0.42, 0.105, hx + 0.004, 2.16, 2.12, PI / 2);
    k.fio('preto', [[hx - 0.06, 3.02, zn - 0.24], [hx + 0.2, 3.02, zn - 0.12], [hx + 0.2, 2.42, zn - 0.08], [hx - 0.01, 2.36, zn - 0.18]], 0.013, 8); k.placa('plastico', 0.2, 0.42, 0.03, 0.06, hx + 0.21, 2.74, zn - 0.13); k.placa('cromo', 0.17, 0.39, 0.02, 0.006, hx + 0.21, 2.74, zn - 0.164);
    k.caixa('preto', 0.26, 0.035, 0.34, hx - 0.06, 1.14, zn - 0.2, 0.01); k.tubo('preto', [hx - 0.1, 1.15, zn - 0.2], [hx - 0.1, 1.5, zn - 0.2], 0.014, 6); });
  painel(k, hx, cint - 0.12, zn - 0.2);
  // longarinas, motor visto por trás da roda e tanque
  k.par(() => { k.caixa('preto', 0.08, 0.24, 6.1, 0.4, 1.32, -0.12, 0.008); k.caixa('preto', 0.05, 0.3, 0.2, 0.52, 1.2, -ez, 0.01); }); k.caixa('ferro', 0.6, 0.5, 0.95, 0, 1.45, 1.75, 0.04); for (let i = 0; i < 6; i++) k.par(() => { k.tubo('prata', [0.3, 1.6, 1.36 + i * 0.15], [0.46, 1.72, 1.36 + i * 0.15], 0.062, 12); }); // seis panelas a ar, cada uma com suas aletas
  tanque(k, -0.62, 0.42, 1.0, 1.42, 0.52, 1.04); k.caixa('preto', 0.44, 0.4, 0.56, -0.8, 1.22, 0.1, 0.02); k.tubo('ferro', [-0.62, 1.12, -0.5], [-0.62, 1.12, -0.9], 0.14, 18);
  const z0 = -3.24, z1 = 0.96, y0 = 1.68, hw = 1.2;
  if (feito('prancha')) {
    // prancha reta de ferro com cavalete atrás da cabine e os tanques em cima
    k.caixa('madeira', hw * 2 - 0.06, 0.04, z1 - z0, 0, y0, (z0 + z1) / 2, 0.004); k.par(() => { k.caixa('grafite', 0.07, 0.13, z1 - z0 + 0.04, hw, y0 - 0.03, (z0 + z1) / 2, 0.008); for (const z of faixa(z0 + 0.2, z1 - 0.2, 7)) k.caixa('ferro', 0.02, 0.09, 0.05, hw + 0.04, y0 - 0.03, z, 0.004); }); for (const z of [z0, z1]) k.caixa('grafite', hw * 2, 0.13, 0.07, 0, y0 - 0.03, z, 0.008);
    for (const z of faixa(z0 + 0.3, z1 - 0.25, 7)) k.caixa('preto', hw * 2 - 0.1, 0.1, 0.07, 0, y0 - 0.1, z, 0.006);
    k.par(() => { k.caixa('grafite', 0.08, 1.15, 0.08, 1.02, y0 + 0.57, z1 - 0.05, 0.008); k.tubo('grafite', [1.02, y0 + 1.05, z1 - 0.08], [1.02, y0 + 0.05, z1 - 0.6], 0.03, 10); k.caixa('grafite', 0.06, 1.1, 0.06, 0.36, y0 + 0.57, z1 - 0.05, 0.006); }); for (const y of [0.35, 0.75, 1.14]) k.caixa('grafite', 2.1, 0.07, 0.06, 0, y0 + y, z1 - 0.05, 0.006);
    if (!e.frete) { for (const [x, z] of [[-0.6, 0.02], [0.6, 0.02], [-0.6, -1.1], [0.6, -1.1]]) ibc(k, x, y0 + 0.02, z); rolo(k, 'lonaV', [-0.9, y0 + 1.33, -0.2], [0.75, y0 + 1.33, 0.1], 0.14); rolo(k, 'lona', [-0.8, y0 + 1.3, -0.75], [0.9, y0 + 1.31, -0.95], 0.11); k.caixa('madeira', 0.42, 0.24, 0.32, 0.55, y0 + 1.34, -1.35, 0.03); for (let i = 0; i < 4; i++) k.fio('amarelo', faixa(0, 1, 18).map(q => [0.1 + cos(q * PI * 2) * (0.3 - i * 0.03), y0 + 0.05 + i * 0.035, -2.3 + sin(q * PI * 2) * (0.3 - i * 0.03)]), 0.022, 6); k.par(() => k.fio('preto', [[1.2, y0 + 0.0, 0.02], [1.18, y0 + 1.2, 0.02], [0.6, y0 + 1.26, 0.02], [0, y0 + 1.24, 0.02]], 0.012, 5)); for (const x of [-0.6, 0.6]) k.fio('preto', [[x, y0, -1.68], [x, y0 + 1.22, -1.62], [x, y0 + 1.22, 0.5], [x, y0, 0.56]], 0.012, 5); rolo(k, 'galao', [-0.7, y0 + 0.16, -2.2], [-0.7, y0 + 0.16, -2.85], 0.15); }
  } else { carroceria(k, { z0, z1, y0: y0 - 0.02, y1: V?.lataria ? 2.2 : 2.02, hw, tab: V?.lataria ? 3 : 2, col: [0.05, 0.27, 0.5, 0.73, 0.95], m: 'lata', ferro: 'lata' }); berco(k, z0 + 0.03, z1, y0 - 0.03, 1.36, hw, 6); }
  paralamaLiso(k, ez, 1.2, 0.86); cauda(k, 0.88, 1.42, z0);
  const L = { hx, cint, piso: 1.86, zp: 2.62, zc, zt: z0, zg: 2.8, F, yb: pc0 && feito('frente') ? 1.03 : 1.24, lp: 2.3, yt: 3.24, zs, lb: 2.0, zb: 1.4, xs: 1.1, ys: 2.0, arco: 0.9, est: [0, 0, 0], estCima: null, semEst: 1, estL: [0, 1.4, 0.2], banco: 0.72, cofre: 1.98, xb: k.xb, ...volta, alarga: 1.3, tambor: [1.75, 1.2, 1.15] };
  L.cabine = () => { cabine(k, { hx, cint, topo, zc, zs, zb, tomba: 0.09, jan: [[1.72, cint + 0.05], [2.66, cint + 0.05], [2.5, 3.04], [1.72, 3.04]], olho: [1.36, 1.6, cint + 0.12, 2.98], quebra: null, R: 0.06, vig: [0.6, 0.22] }); teto(k, { w0: 1.125, w1: 1.11, z0: zc - 0.02, z1: zs + 0.07, t: topo - 0.005, h: 0.1, r: 0.14 }); k.placa('lata', 0.7, 0.04, 0.03, 0.6, 0, 3.27, 1.7); };
  L.snork = () => { const x = -hx + 0.12, z = zc - 0.12; k.fio('preto', [[x + 0.2, 1.6, z], [x, 1.7, z], [x, 1.85, z], [x, 3.25, z]], 0.075, 16); k.tubo('preto', [x, 3.22, z], [x, 3.42, z], 0.13, 22); k.domo('preto', x, 3.42, z, 0.13, 0.05); for (const y of [2.1, 2.9]) k.caixa('ferro', 0.18, 0.03, 0.1, x, y, z + 0.05, 0.004); };
  return L;
}
const farois2 = (k, x, y, z) => { k.placa('radiador', 0.38, 0.17, 0.02, 0.01, x, y, z); for (const d of [-0.085, 0.085]) k.farolR(x + d, y, z + 0.016, 0.066, 'preto'); };

// ---------------------------------------------------------------- Tatra 805, o "sapo", com a carroceria aberta
function tatra805(k, e) {
  const V = e.velho, feito = i => !V || !!V[i], hx = 0.94, cint = 1.72, topo = 2.24, ez = e.entre / 2, yR = e.r0, zc = 0.74, zn = 2.3, zb = 1.87, zs = 1.66, base = 0.86, rz = 0.58, ry = 0.62, xo = 1.0, ar = z => arcoRoda(z, ez, yR, rz, ry, base); k.xb = 0.45;
  flanco(k, hx, zc + 0.08, 1.72, cint, ar); k.par(() => k.canto('lata', hx - 0.08, zc + 0.08, base, cint, 0.08, PI / 2)); costas(k, hx - 0.08, base, cint, zc);
  // o focinho: redondo de lado, de cima e de frente
  const tz = [[1.66, 1.735], [1.95, 1.735], [2.06, 1.7], [2.14, 1.6], [2.21, 1.42], [2.26, 1.2], [2.29, 1.02], [zn, 0.94]], f = z => ({ w: hx - quina(z, zn + 0.03, 0.5) * 0.62, b: ar(z), t: suave(z, tz), r: suave(z, [[1.66, 0.03], [2.0, 0.12], [2.14, 0.3], [2.22, 0.34], [2.28, 0.14], [zn, 0.06]]), c: suave(z, [[1.66, 0], [2.0, 0.02], [zn, 0.01]]) });
  casco(k, 'lata', [...faixa(1.7, 2.0, 4), 2.03, 2.06, 2.09, 2.12, 2.15, 2.18, 2.205, 2.23, 2.25, 2.265, 2.28, 2.29, zn], f, 0.9); tampa(k, 'lata', zn, f(zn));
  const zf = y => { for (let i = 1; i < tz.length; i++) if (y >= tz[i][1]) { const [a, p] = tz[i - 1], [b, q] = tz[i]; return p === q ? b : a + (b - a) * (p - y) / (p - q); } return zn; }, fr = (x, y) => zf(y) - 0.24 * abs(x) ** 2.6 * 0.55; // onde fica a chapa da frente naquele ponto
  paralama(k, ez, yR, rz, ry, hx - 0.05, xo + 0.02, 0.06, 0.1, 0.07);
  // grade de boca arqueada com ripas cromadas
  const G = [...faixa(0, 1, 14)].map(q => { const a = PI * q, x = cos(a) * 0.44; return [x, 1.12 + sin(a) ** 0.7 * 0.32]; }), P = [[0.5, 0.97], ...G.map(([x, y]) => [x * 1.02, y]), [-0.5, 0.97]];
  mexe(k, () => k.frente('radiador', forma(P), 0, 0.012), (x, y, z) => [x, y, fr(x, y) + 0.008 + z]); k.fio('lata', [...P, P[0]].map(([x, y]) => [x, y, fr(x, y) + 0.02]), 0.02, 8);
  for (let i = 0; i < 6; i++) { const y = 1.03 + i * 0.066, w = i < 2 ? 0.47 - i * 0.02 : 0.44 * Math.sqrt(max(0, 1 - ((y - 1.12) / 0.34) ** 2)) ; if (w > 0.1) k.fio('cromo', faixa(-w, w, 8).map(x => [x, y, fr(x, y) + 0.028]), 0.012, 6); }
  k.tubo('cromo', [0, 1.55, zf(1.55) - 0.02], [0, 1.555, zf(1.55) + 0.03], 0.055, 24); k.decal('tatra', 0.09, 0.09, 0, 1.555, zf(1.55) + 0.033);
  k.par(() => { const x = 0.66, y = 1.12, z = fr(x, y); k.tubo('lata', [x, y, z - 0.12], [x, y, z + 0.03], 0.122, 30); farolC(k, x, y, z + 0.035, 0.1); const zl = fr(0.8, 1.45) - 0.05; k.lanterna(0.8, 1.45, zl, 0.036, 'ambar', 1); });
  // para-choque de viga, engate e degrau
  if (e.m.parachoque === 'pc0') { k.caixa('lata', 1.94, 0.15, 0.08, 0, 0.83, zn + 0.1, 0.012); k.par(() => { mexe(k, () => k.caixa('lata', 0.05, 0.15, 0.34, 0, 0, 0, 0.012), (x, y, z) => [0.95 + x + z * 0.05, 0.83 + y, zn - 0.06 + z]); k.caixa('preto', 0.07, 0.1, 0.4, 0.34, 0.8, zn - 0.08, 0.008); k.gancho(0.55, 0.76, zn + 0.16); }); k.caixa('preto', 0.2, 0.06, 0.02, 0, 0.83, zn + 0.145, 0.01); k.tubo('ferro', [0, 0.83, zn + 0.13], [0, 0.83, zn + 0.21], 0.02, 10); k.decal('placa', 0.34, 0.11, -0.66, 0.83, zn + 0.143); }
  // para-brisa em duas folhas, com borracha grossa
  vidraca(k, { wb: 0.9, wt: 0.78, y0: 1.72, y1: 2.23, z0: 2.03, z1: 1.77, b: 0.05, bc: 0.06, meio: 0.05, d: 0.16, r: 0.12, limpa: 'cima' });
  k.par(() => { porta(k, hx, [[0.98, cint], [0.98, 1.12], [1.04, 1.06]]); porta(k, hx, [[1.78, cint], [1.8, 1.02]]); macaneta(k, hx, 1.56, 1.66); for (const y of [1.64, 1.24]) k.tubo('lata', [hx + 0.012, y - 0.04, 0.96], [hx + 0.012, y + 0.04, 0.96], 0.014, 8); espelho(k, [hx - 0.1, 1.84, 1.86], [hx + 0.13, 1.92, 1.92], 0.13, 0.19); });
  painel(k, hx - 0.06, 1.66, 1.8);
  // o tubo que faz as vezes de chassi, com as travessas da carroceria em cima
  k.tubo('preto', [0, 0.74, -1.5], [0, 0.74, 1.5], 0.085, 22); for (const z of [-1.95, -0.75, 0.3]) { k.caixa('preto', 1.2, 0.08, 0.07, 0, 0.98, z, 0.008); k.par(() => k.tubo('preto', [0, 0.78, z], [0.5, 0.96, z], 0.025, 8)); } k.par(() => k.caixa('preto', 0.06, 0.11, 4.2, 0.38, 0.97, -0.3, 0.006));
  const z0 = -2.42, z1 = 0.4, y0 = 1.1, y1 = 1.63, hw = 0.98, novo = feito('interior');
  carroceria(k, { z0, z1, y0, y1: novo ? y1 : 1.5, hw, tab: novo ? 4 : 3, col: [0.04, 0.27, 0.5, 0.73, 0.96], m: 'madeira', ferro: 'lata' }); berco(k, z0 + 0.03, z1, y0 - 0.03, 0.96, hw, 5);
  if (novo && !e.frete) k.par(() => { k.caixa('madeira', 0.3, 0.03, z1 - z0 - 0.3, 0.74, 1.42, (z0 + z1) / 2, 0.006); for (const z of [-2.1, -1.0, 0.05]) k.tubo('preto', [0.62, 1.15, z], [0.62, 1.41, z], 0.014, 6); });
  k.caixa('lata', 0.36, 0.34, 0.24, 0.72, 0.98, 0.58, 0.015); tanque(k, -0.12, 0.52, 0.66, 0.94, 0.5, 0.92, -1); k.caixa('lata', 0.34, 0.26, 0.36, 0.72, 0.87, -0.42, 0.015); k.tubo('ferro', [0.5, 0.78, -0.75], [0.5, 0.78, -0.2], 0.075, 16);
  k.caixa('preto', 0.05, 0.5, 0.05, -0.3, 1.2, 0.56, 0.006); paralamaLiso(k, ez, 0.66, 0.46); cauda(k, 0.72, 0.9, z0);
  const L = { hx, cint, piso: 0.98, zp: 1.66, zc, zt: z0, zg: 1.9, F: zn + 0.14, yb: 0.83, lp: 2, yt: 2.34, zs, lb: 1.56, zb: 0.98, xs: 0.9, ys: 1.5, arco: 0.58, est: [0, 0, 0], estL: [0.12, 1.14 + e.raio, 0.57], banco: 0.24, cofre: 1.12, xb: k.xb, ...volta };
  L.estLado = 0; L.cabine = () => { cabine(k, { hx, cint, topo, zc, zs, zb, tomba: 0.17, jan: [[1.06, 1.77], [1.75, 1.77], [1.6, 2.17], [1.06, 2.17]], R: 0.12, vig: [0.42, 0.16] }); teto(k, { w0: 0.85, w1: 0.8, z0: zc - 0.01, z1: 1.81, t: topo - 0.01, h: 0.13, r: 0.3 }); k.tubo('lata', [-0.3, 2.37, 1.2], [-0.3, 2.42, 1.2], 0.25, 28); k.domo('lata', -0.3, 2.42, 1.2, 0.25, 0.03); };
  L.snork = () => { const x = -hx + 0.04, z = zc - 0.08; k.fio('preto', [[x + 0.1, 1.2, z], [x, 1.3, z], [x, 2.42, z]], 0.045, 14); k.tubo('preto', [x, 2.4, z], [x, 2.53, z], 0.085, 20); k.domo('preto', x, 2.53, z, 0.085, 0.03); };
  return L;
}

// ---------------------------------------------------------------- LMTV M1078
function lmtv(k, e) {
  const hx = 1.15, cint = 2.0, topo = 2.7, ez = e.entre / 2, yR = e.r0, zc = 1.24, zn = 3.06, zb = zn - 0.04, zs = zn - 0.24, base = 1.3, rz = 0.84, ry = 0.86, xo = 1.21, ar = z => arcoRoda(z, ez, yR, rz, ry, base); k.xb = 0.6;
  flanco(k, hx, zc + 0.05, zn - 0.2, cint, ar); k.par(() => k.canto('lata', hx - 0.05, zc + 0.05, base, cint, 0.05, PI / 2)); costas(k, hx - 0.05, base, cint, zc);
  const f = z => ({ w: hx - quina(z, zn, 0.09), b: ar(z), t: cint, r: 0.012 }); casco(k, 'lata', passos(zn - 0.22, zn, 0.09, 4), f, 0.5); tampa(k, 'lata', zn, f(zn)); k.caixa('preto', hx * 2 - 0.12, 0.05, zn - zc - 0.1, 0, 1.5, (zn + zc) / 2, 0.01);
  // para-lama preto de plástico, em trapézio
  k.par(() => { k.aba('plastico', ez, yR, [[hx - 0.03, rz + 0.08, ry + 0.07], [xo, rz + 0.07, ry + 0.06], [xo, rz, ry], [xo - 0.03, rz - 0.004, ry - 0.004]], 0.1, 0.3); k.aba('preto', ez, yR, [[hx - 0.4, rz + 0.01, ry + 0.01], [xo - 0.03, rz + 0.004, ry + 0.004]], 0.1, 0.3); });
  // frente: boca em trapézio com quatro ripas, respiros pequenos e a estrela
  { const T = [[-0.86, 1.6], [0.62, 1.6], [0.46, 1.4], [-0.86, 1.4]]; k.frente('radiador', forma(T), zn + 0.002, 0.01); for (let i = 0; i < 4; i++) { const y = 1.425 + i * 0.05, b = 0.46 + (y - 1.4) * 0.8; mexe(k, () => k.caixa('preto', b + 0.86, 0.024, 0.02, (b - 0.86) / 2, 0, 0, 0.005), (x, q, z) => [x, y + q, zn + 0.018 + z - q * 0.6]); } k.fio('lata', [...T, T[0]].map(([x, y]) => [x, y, zn + 0.01]), 0.012, 6); }
  k.par(() => { k.caixa('radiador', 0.16, 0.045, 0.014, 0.88, 1.8, zn + 0.004, 0.006); for (const x of [0.4, 0.75]) k.tubo('lata', [x, 1.72, zn], [x, 1.72, zn + 0.012], 0.014, 6); k.caixa('ambar', 0.02, 0.06, 0.12, hx + 0.004, 1.72, zn - 0.2, 0.006); }); k.farolR(0.86, 1.49, zn + 0.01, 0.075, 'preto'); k.fio('radiador', [[-1.05, 1.9, zn + 0.002], [1.05, 1.9, zn + 0.002]], 0.005, 5);
  // para-choque de aço chanfrado com faróis redondos e ganchos
  const F = zn + 0.2, pc0 = e.m.parachoque === 'pc0';
  if (pc0) { k.loft('lata', [zn - 0.02, F].map((z, i) => ({ z, p: espelha([[0, 0.82], [0.62, 0.82], [1.17 - i * 0.05, 1.0], [1.17 - i * 0.05, 1.28], [0.5, 1.28], [0.4, 1.2], [0, 1.2]]) .reverse() })), 0.2); k.frente('lata', forma([[0.62, 0.82], [1.12, 1.0], [1.12, 1.28], [0.5, 1.28], [0.4, 1.2], [-0.4, 1.2], [-0.5, 1.28], [-1.12, 1.28], [-1.12, 1.0], [-0.62, 0.82]]), F - 0.012, 0.014);
    k.placa('radiador', 0.86, 0.2, 0.02, 0.01, 0, 1.0, F + 0.002); for (let i = 0; i < 4; i++) k.caixa('lata', 0.84, 0.014, 0.018, 0, 0.935 + i * 0.045, F + 0.012, 0.004);
    k.par(() => { k.placa('radiador', 0.44, 0.19, 0.03, 0.01, 0.87, 1.15, F + 0.002); farolC(k, 0.77, 1.15, F + 0.016, 0.08); farolC(k, 0.97, 1.15, F + 0.016, 0.07); k.caixa('ambar', 0.02, 0.09, 0.09, 1.135, 1.15, F - 0.1, 0.006); k.fio('ferro', [[0.42, 1.18, F], [0.42, 1.18, F + 0.09], [0.52, 1.18, F + 0.09], [0.52, 1.18, F]], 0.022, 8); k.caixa('preto', 0.09, 0.16, 0.5, 0.42, 1.05, F - 0.42, 0.008); k.caixa('preto', 0.4, 0.03, 0.16, 0.86, 0.76, F - 0.12, 0.006); for (const x of [0.7, 1.02]) k.tubo('preto', [x, 0.77, F - 0.12], [x, 0.96, F - 0.12], 0.012, 6); }); k.decal('placa', 0.34, 0.11, 0, 1.24, F - 0.05); }
  else k.par(() => farolC(k, 0.62, 1.75, zn + 0.03, 0.08));
  vidraca(k, { wb: hx - 0.05, wt: hx - 0.1, y0: cint + 0.005, y1: topo, z0: zb + 0.015, z1: zs + 0.015, b: 0.05, bc: 0.055, meio: 0.05, d: 0.03, r: 0.05, limpa: 'baixo' });
  k.par(() => { porta(k, hx, [[1.9, cint], [1.9, 1.52], [2.66, 1.52], [2.76, 1.6]]); porta(k, hx, [[2.82, cint], [2.8, 1.6]]); macaneta(k, hx, 1.74, 2.06); k.placa('preto', 0.14, 0.1, 0.015, 0.014, hx + 0.002, 1.6, 1.6, PI / 2); for (const y of [1.9, 1.66]) k.tubo('lata', [hx + 0.014, y - 0.05, 2.82], [hx + 0.014, y + 0.05, 2.82], 0.016, 8); for (const [y, z] of [[1.96, 1.3], [1.36, 1.3], [1.96, 1.82]]) k.tubo('lata', [hx, y, z], [hx + 0.008, y, z], 0.012, 6);
    k.fio('preto', [[hx - 0.06, 2.62, zn - 0.24], [hx + 0.2, 2.62, zn - 0.08], [hx + 0.2, 1.98, zn - 0.04], [hx - 0.01, 1.94, zn - 0.14]], 0.014, 8); k.placa('plastico', 0.19, 0.4, 0.03, 0.06, hx + 0.2, 2.34, zn - 0.08); k.placa('cromo', 0.16, 0.37, 0.02, 0.006, hx + 0.2, 2.34, zn - 0.114); });
  painel(k, hx, cint - 0.1, zn - 0.2);
  // chassi, tanque, ar e caixa de bateria
  k.par(() => k.caixa('preto', 0.08, 0.24, 6.0, 0.4, 1.12, -0.1, 0.008)); tanque(k, -0.38, 0.72, 0.72, 1.12, 0.52, 1.06); k.caixa('lata', 0.5, 0.42, 0.5, -0.8, 0.98, 0.5, 0.015); for (const [y, r] of [[0.92, 0.1], [1.1, 0.07]]) k.tubo('preto', [-0.8, y, 0.14], [-0.8, y, -0.52], r, 18); k.caixa('lata', 0.24, 0.34, 0.22, 0.86, 1.3, 0.96, 0.012);
  // caçamba de aço com laterais de dobrar e grade por cima
  const z0 = -3.14, z1 = 0.52, y0 = 1.42, y1 = 1.94, hw = 1.2; carroceria(k, { z0, z1, y0, y1, hw, tab: 3, col: [0.02, 0.26, 0.5, 0.74, 0.98], m: 'lata', ferro: 'lata' }); berco(k, z0 + 0.03, z1, y0 - 0.03, 1.14, hw, 6);
  k.par(() => { for (const z of faixa(z0 + 0.05, z1 - 0.05, 4)) k.caixa('lata', 0.035, 0.52, 0.05, hw - 0.02, y1 + 0.25, z, 0.005); for (const y of [0.2, 0.36, 0.5]) k.caixa('lata', 0.024, 0.07, z1 - z0 - 0.06, hw - 0.03, y1 + y, (z0 + z1) / 2, 0.005); k.caixa('ambar', 0.02, 0.05, 0.1, hw + 0.035, y0, z1 - 0.2, 0.006); k.caixa('freio', 0.02, 0.05, 0.1, hw + 0.035, y0, z0 + 0.2, 0.006); });
  k.fio('lata', [[-hw + 0.03, y1, z1 - 0.02], [-hw + 0.03, y1 + 0.52, z1 - 0.02], [hw - 0.03, y1 + 0.52, z1 - 0.02], [hw - 0.03, y1, z1 - 0.02]], 0.024, 8);
  // descarga alta atrás da cabine
  { const x = -hx + 0.18, z = zc - 0.12; k.tubo('preto', [x, 1.3, z], [x, 2.55, z], 0.075, 20); k.tubo('ferro', [x, 1.7, z], [x, 2.4, z], 0.095, 20); k.fio('preto', [[x, 2.5, z], [x, 2.8, z], [x, 2.88, z - 0.05], [x, 2.92, z - 0.2]], 0.07, 14); }
  paralamaLiso(k, ez, 0.94, 0.66); cauda(k, 0.88, 1.2, z0);
  const L = { hx, cint, piso: 1.5, zp: 2.68, zc, zt: z0, zg: 2.9, F, yb: 1.06, lp: 2.3, yt: 2.79, zs, lb: 1.95, zb: 1.9, xs: 1.08, ys: 1.7, arco: 0.86, est: [0, 0, 0], estL: [0.22, 1.42 + e.raio, 0.86], banco: 0.5, cofre: 1.62, xb: k.xb, ...volta };
  L.cabine = () => { cabine(k, { hx, cint, topo, zc, zs, zb, tomba: 0.06, jan: [[1.98, cint + 0.05], [2.76, cint + 0.05], [2.64, 2.6], [1.98, 2.6]], olho: [1.4, 1.8, cint + 0.06, 2.6], R: 0.05, vig: [0.6, 0.2] }); teto(k, { w0: 1.11, w1: 1.1, z0: zc - 0.02, z1: zs + 0.06, t: topo - 0.005, h: 0.08, r: 0.1 }); for (const x of [-0.12, 0, 0.12]) k.caixa('ambar', 0.07, 0.03, 0.03, x, topo + 0.07, zs + 0.02, 0.008); k.tubo('lata', [0, 2.77, 1.95], [0, 2.82, 1.95], 0.3, 28); k.domo('lata', 0, 2.82, 1.95, 0.3, 0.02); };
  L.snork = () => { const x = hx - 0.16, z = zc - 0.12; k.fio('preto', [[x - 0.1, 1.5, z], [x, 1.6, z], [x, 2.8, z]], 0.07, 16); k.tubo('preto', [x, 2.78, z], [x, 2.96, z], 0.12, 22); k.domo('preto', x, 2.96, z, 0.12, 0.05); };
  return L;
}

export const GIGANTES = { brucutu, tatra805, lmtv };
