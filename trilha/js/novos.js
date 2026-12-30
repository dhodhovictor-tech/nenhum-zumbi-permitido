// Rural Willys, Bandeirante picape, Lada Niva, Wrangler Rubicon e Fusca Baja.
// Medidas em metros a partir do chão, tiradas de fotos de frente, lado e traseira; +z é a frente, +x a esquerda.
import * as THREE from 'three';
import { toCreasedNormals } from '../lib/BufferGeometryUtils.js';
import { cabine, jipao, meio, mole, molda, fachada, topoDe, fundo, aro, barras, placaF } from './picapes.js';
import { caminho, secao, frenteWillys, frenteBand, choque, desloca } from './carrocerias.js';
import { lado, antena } from './pesadas.js';

const PI = Math.PI, mix = (a, b, t) => a + (b - a) * t;
const retangulo = (z1, z0, y0, y1, r) => [[z0 + r, y0], [z1 - r, y0], [z1, y0 + r], [z1, y1 - r], [z1 - r, y1], [z0 + r, y1], [z0, y1 - r], [z0, y0 + r], [z0 + r, y0]];

// ---------------------------------------------------------------- Ford Rural Willys (1972): frente da F-75, três janelas e duas cores
function rural(k, e) {
  const hx = 0.8, piso = 0.58, cint = 1.18, ez = e.entre / 2, dz = ez - 1.375, zt = -2.3, zg = 2.02 + dz, F = 2.2 + dz, yR = e.r0, rx = 0.47, ry = 0.45, a0 = Math.asin((piso - yR) / ry), R = 0.09, X = hx + 0.002, zf = -0.26 + dz, corta = 0.98;
  frenteWillys(k, e, { dz, cromo: 'cromo', vidro: 0, redondo: 0.05, espelho: 0 });
  const L = caminho(s => { s.moveTo(1.0 + dz, piso); s.lineTo(1.0 + dz, 0.95); s.lineTo(0.8 + dz, 1.1); s.lineTo(0.78 + dz, cint); s.lineTo(zt + R, cint); s.lineTo(zt + R, piso + 0.02); s.lineTo(-ez - Math.cos(a0) * rx, piso + 0.02); s.absellipse(-ez, yR, rx, ry, PI - a0, a0, true); s.lineTo(1.0 + dz, piso); });
  k.par(() => {
    k.chapa('lata', L, hx, 0.03); k.canto('lata', hx - R, zt + R, piso + 0.02, cint, R, PI / 2); k.arco('lata', -ez, yR, rx + 0.005, ry + 0.005, a0, hx, 0.022, 0.012);
    // três frisos estampados embaixo das janelas e três no pé da lateral, com almofada no meio
    const fr = (a, b, ys, r = 0.007) => { for (const y of ys) k.fio('lata', [[X, y, a], [X, y, b]], r, 5); }, B = [1.145, 1.122, 1.1], P = [0.65, 0.675, 0.7]; fr(0.52, zf + 0.05, B); fr(zf - 0.06, zt + 0.12, B); fr(0.46, zf + 0.09, P); fr(zf - 0.06, -ez + 0.6, P);
    const alm = (z1, z0, y0, y1, r) => k.fio('lata', retangulo(z1, z0, y0, y1, r).map(([z, y]) => [X - 0.002, y, z]), 0.007, 5); alm(0.53, zf + 0.05, 1.0, 1.07, 0.02); alm(zf - 0.06, zt + 0.13, 1.0, 1.07, 0.02); alm(0.5, zf + 0.06, 0.63, 0.95, 0.03);
    // friso escuro onde as duas cores se encontram
    k.caixa('plastico', 0.012, 0.014, 0.6 - zf, hx + 0.004, corta, (0.6 + zf) / 2, 0.004); k.caixa('plastico', 0.012, 0.014, zf - zt - R - 0.02, hx + 0.004, corta, (zf + zt + R) / 2 - 0.01, 0.004);
    // lanterna deitada que abraça a quina, em cima do friso
    k.caixa('cromo', 0.17, 0.085, 0.16, hx - 0.055, 0.985, zt + 0.055, 0.02); k.caixa('freio', 0.176, 0.055, 0.166, hx - 0.055, 0.985, zt + 0.052, 0.018); k.caixa('branco', 0.05, 0.045, 0.17, hx - 0.1, 0.985, zt + 0.05, 0.006);
    k.caixa('ferro', 0.07, 0.09, 0.2, 0.42, 0.55, zt + 0.02, 0.01); for (const x of [0.3, 0.66]) k.tubo('ferro', [x, 0.62, zt - 0.15], [x, 0.62, zt - 0.165], 0.013, 8);
    k.fio('radiador', [[0.66, cint - 0.01, zt - 0.004], [0.66, 0.64, zt - 0.004], [0.62, 0.625, zt - 0.004], [0, 0.625, zt - 0.004]], 0.005, 4);
    if (e.m.retro === 're1') k.espelhoR([hx, 1.15, 0.36], [hx + 0.14, 1.26, 0.4]); else { k.tubo('cromo', [hx, 1.12, 0.42], [hx + 0.07, 1.17, 0.42], 0.009, 8); k.caixa('cromo', 0.13, 0.085, 0.05, hx + 0.11, 1.2, 0.42, 0.024); k.placa('refletor', 0.11, 0.065, 0.015, 0.005, hx + 0.11, 1.2, 0.393); }
    k.caixa('couro', 0.6, 0.13, 0.42, 0.32, piso + 0.27, -0.86, 0.05); { const g = new THREE.BoxGeometry(0.6, 0.44, 0.1); g.rotateX(-0.14); g.translate(0.32, piso + 0.5, -1.08); k.bota('couro', g); }
  });
  // bocal do tanque no rebaixo do lado direito
  { const z = -1.94, y = 0.83; k.placa('radiador', 0.11, 0.2, 0.05, 0.01, -hx - 0.001, y, z, PI / 2); k.fio('lata', retangulo(z + 0.06, z - 0.06, y - 0.105, y + 0.105, 0.05).map(([a, b]) => [-X, b, a]), 0.008, 5); k.tubo('cromo', [-hx + 0.01, y + 0.03, z], [-hx - 0.02, y + 0.03, z], 0.033, 20); }
  // traseira: vidro que abre para cima, tampa com o nome e para-choque cromado
  k.placa('lata', (hx - R) * 2 + 0.03, cint - piso, 0.01, 0.02, 0, (cint + piso) / 2, zt + 0.012); k.caixa('plastico', 1.3, 0.014, 0.012, 0, corta, zt - 0.002, 0.004);
  k.fio('lata', [[-0.6, 0.93, zt], [0.6, 0.93, zt], [0.6, 0.7, zt], [-0.6, 0.7, zt], [-0.6, 0.93, zt]], 0.007, 5); k.decal('fordR', 0.78, 0.062, 0, 0.8, zt - 0.006, PI);
  k.placa('cromo', 0.3, 0.045, 0.012, 0.045, 0, 1.075, zt - 0.02); k.caixa('cromo', 0.1, 0.018, 0.04, 0, 1.14, zt - 0.02, 0.006); k.placa('preto', 0.42, 0.14, 0.012, 0.012, 0, 0.99, zt - 0.02); k.decal('placa', 0.4, 0.13, 0, 0.99, zt - 0.028, PI);
  { const n = k.P.cromo.length; choque(k, 'cromo', 0.9, 0, 0.16, 0.555, 0.685, 0.62, 0.05); for (const g of k.P.cromo.slice(n)) { g.rotateY(PI); g.translate(0, 0, zt); } }
  k.placa('preto', 0.17, 0.042, 0.006, 0.01, 0.42, 0.765, 2.075 + dz); k.decal('ruralE', 0.16, 0.036, 0.42, 0.765, 2.082 + dz);
  // teto branco com calha; a janela de trás tem o canto redondo
  const D = { hx, cint, teto: 1.83, ombro: 0.02, tomba: 0.13, zp0: 0.72 + dz, zA: 0.66, zs: 0.43, zR: zt + 0.02, zT: zt + 0.13, rr: 0.07, bA: 0.03, bT: 0.025, pk: -0.5, dh: 0.035, dr: 0.05, drop: 0.085, potT: 5, corTeto: 'creme', colA: 0.1, colA2: 0.07, vF: 0.9, vB: 0.1, testa: 0.925, jan: [[-0.255, 0.545, 0, 'A'], [-1.21, -0.37, 0, 0], [-2.08, -1.29, 0.0, 0, 0.26]], vela: 0, jt: 0.055, jy: 0.03, jr: 0.03, colB: 0, vig: [0.88, 0.1, 0.92], friso: 'grafite', antena: 0 };
  const teto = cabine(k, D), topo = z => D.teto - (z > D.pk ? D.dh * ((z - D.pk) / (D.zs - D.pk)) ** 2 : D.dr * ((D.pk - z) / (D.pk - D.zT)) ** 2) - D.drop, xis = y => hx - 0.02 - 0.13 * (y - cint);
  return { hx, cint, piso, zp: 0.68 + dz, zt, zg, F, yb: 0.6, lp: 1.6, yt: 1.83, zs: D.zs, lb: 1.42, tomba: 0.13, zb: zf, xs: 0.62, ys: 1.12, arco: 0.47, est: [0, 1, zt], estL: [-0.5, piso + 0.05 + e.raio, -1.66], estLado: 1, paraC: 'nenhum', banco: 0, teto: 'rigido', porta: 1, corTeto: 'creme', alarga: 0.885, cofre: 1.0, redondo: 1, liso: 1, canto: R, cantoLiso: 1, janelaUma: 1, saia: [cint - corta, 1.98 + dz],
    cabine: () => {
      teto(); k.par(() => {
        k.fio('creme', [...Array(13)].map((_, i) => { const z = mix(D.zs + 0.04, D.zT + 0.05, i / 12), y = topo(z); return [xis(y) + 0.008, y, z]; }), 0.013, 6); // calha
        const v = (z0, z1, r = 0.009, y0 = cint + 0.03, y1 = topo(z0) - 0.05) => k.fio('prata', [[xis(y0) + 0.002, y0, z0], [xis(y1) + 0.002, y1, z1]], r, 6); v(0.27, 0.25); v(-0.66, -0.66); v(-0.92, -0.92); // quebra-vento e vidro de correr
      });
    } };
}

// ---------------------------------------------------------------- Toyota Bandeirante picape de chassi curto (1985)
function bandpic(k, e) {
  const hx = 0.79, piso = 0.64, cint = 1.36, ez = e.entre / 2, dz = ez - 1.1425, zc = -0.42, zt = -2.68, zg = 1.59 + dz, F = 1.8 + dz, R = 0.15, yR = 0.42, z0 = zc - 0.05, hb = 0.83, y0 = 0.6, yc = 1.27, a0 = Math.asin((y0 - yR) / 0.47), porta = -0.55;
  frenteBand(k, e, { dz, porta, espelho: 0 });
  const L = caminho(s => { s.moveTo(0.52 + dz, piso); s.lineTo(0.52 + dz, cint - 0.03); s.lineTo(0.47 + dz, cint); s.lineTo(zc + R, cint); s.lineTo(zc + R, piso); s.lineTo(0.52 + dz, piso); });
  const C = caminho(s => { s.moveTo(z0, y0); s.lineTo(z0, yc); s.lineTo(zt, yc); s.lineTo(zt, y0); s.lineTo(-ez - Math.cos(a0) * 0.5, y0); s.absellipse(-ez, yR, 0.5, 0.47, PI - a0, a0, true); s.lineTo(z0, y0); });
  k.par(() => {
    k.chapa('lata', L, hx, 0.03); k.canto('lata', hx - R, zc + R, piso, cint, R, PI / 2); k.fio('lata', [[hx + 0.001, 0.67, 0.42 + dz], [hx + 0.001, 0.67, porta + dz + 0.1]], 0.009);
    // caçamba da largura do carro: borda dobrada, faixa clara, almofadas atrás e na frente da roda
    k.chapa('lata', C, hb, 0.028); k.arco('lata', -ez, yR, 0.505, 0.475, a0, hb, 0.012, 0.012); k.caixa('lata', 0.05, 0.035, z0 - zt + 0.02, hb - 0.004, yc + 0.004, (z0 + zt) / 2, 0.012);
    k.caixa('creme', 0.008, 0.032, z0 - zt - 0.06, hb + 0.002, 1.12, (z0 + zt) / 2, 0.003); k.fio('lata', [[hb + 0.001, 1.09, z0 - 0.02], [hb + 0.001, 1.09, zt + 0.02]], 0.008, 5);
    const al = P => k.fio('lata', [...P, P[0]].map(([z, y]) => [hb + 0.001, y, z]), 0.008, 5); al([[zt + 0.1, 0.66], [zt + 0.42, 0.66], [zt + 0.56, 0.9], [zt + 0.52, 0.98], [zt + 0.1, 0.98]]); al([[z0 - 0.08, 0.66], [z0 - 0.42, 0.66], [z0 - 0.5, 0.86], [z0 - 0.42, 0.98], [z0 - 0.08, 0.98]]);
    k.caixa('lata', 0.24, 0.3, 1.0, hb - 0.15, 0.82, -ez, 0.03); k.caixa('lata', 0.03, 0.5, 0.05, hb - 0.03, 0.98, z0 - 0.02, 0.006);
    for (const z of [z0 - 0.35, z0 - 1.1, zt + 0.35]) k.fio('ferro', [[hb - 0.045, yc - 0.05, z - 0.04], [hb - 0.07, yc - 0.09, z], [hb - 0.045, yc - 0.05, z + 0.04]], 0.007, 6);
    // lanterna em pé na quina, para-choque curto de viga e trinco da tampa
    k.caixa('preto', 0.085, 0.24, 0.03, hb - 0.055, 1.0, zt - 0.012, 0.03); k.caixa('freio', 0.066, 0.12, 0.04, hb - 0.055, 1.04, zt - 0.03, 0.025); k.caixa('ambar', 0.066, 0.05, 0.04, hb - 0.055, 0.945, zt - 0.03, 0.012); k.caixa('branco', 0.066, 0.035, 0.036, hb - 0.055, 0.902, zt - 0.03, 0.01);
    for (const y of [0, 1]) k.caixa('ferro', 0.05, 0.04, 0.04, y ? 0.5 : 0.18, 0.72, zt - 0.02, 0.008); k.caixa('ferro', 0.05, 0.05, 0.03, 0.66, 1.2, zt - 0.02, 0.008); k.fio('ferro', [[0.66, 1.2, zt - 0.03], [0.69, 1.1, zt - 0.03], [0.68, 1.04, zt - 0.02]], 0.006, 5);
    k.caixa('ferro', 0.07, 0.09, 0.2, 0.42, 0.56, zt + 0.02, 0.01); for (const x of [0.3, 0.52]) k.tubo('ferro', [x, 0.61, zt - 0.115], [x, 0.61, zt - 0.13], 0.014, 6);
  });
  k.caixa('prata', 1.24, 0.13, 0.02, 0, 0.61, zt - 0.105, 0.006); for (const y of [0.06, -0.06]) k.caixa('prata', 1.24, 0.012, 0.08, 0, 0.61 + y, zt - 0.07, 0.004); k.decal('placa', 0.36, 0.117, -0.32, 0.56, zt - 0.125, PI);
  if (e.m.retro !== 're1') k.par(() => { k.caixa('preto', 0.03, 0.06, 0.04, hx + 0.012, 1.31, 0.28 + dz, 0.008); k.fio('preto', [[hx + 0.02, 1.3, 0.28 + dz], [hx + 0.05, 1.37, 0.29 + dz], [hx + 0.16, 1.39, 0.31 + dz], [hx + 0.17, 1.47, 0.31 + dz]], 0.007); k.caixa('preto', 0.13, 0.2, 0.045, hx + 0.17, 1.53, 0.31 + dz, 0.02); k.placa('refletor', 0.11, 0.175, 0.015, 0.006, hx + 0.17, 1.53, 0.285 + dz); });
  // fundo da cabine, assoalho de aço em ondas e tampa com o nome
  k.placa('lata', (hx - R) * 2 + 0.02, cint - piso, 0.01, 0.02, 0, (cint + piso) / 2, zc + 0.012); k.caixa('lata', hb * 2 - 0.04, yc - y0 - 0.06, 0.028, 0, (yc + y0) / 2, z0 - 0.012, 0.006); k.caixa('ferro', hb * 2 - 0.05, 0.025, z0 - zt - 0.03, 0, 0.72, (z0 + zt) / 2, 0.004); for (let i = 0; i < 13; i++) k.caixa('ferro', 0.045, 0.016, z0 - zt - 0.06, -0.6 + i * 0.1, 0.738, (z0 + zt) / 2, 0.005);
  k.caixa('lata', 1.42, 0.56, 0.03, 0, 0.98, zt + 0.004, 0.01); k.fio('lata', [[-0.7, yc - 0.005, zt], [0.7, yc - 0.005, zt]], 0.018, 8); k.fio('creme', [[-0.63, 1.2, zt - 0.014], [0.63, 1.2, zt - 0.014], [0.63, 0.83, zt - 0.014], [-0.63, 0.83, zt - 0.014], [-0.63, 1.2, zt - 0.014]], 0.006, 5); k.decal('toyotaG', 1.16, 0.29, 0, 1.015, zt - 0.014, PI);
  for (const s of [1, -1]) { k.caixa('lata', 0.05, 0.6, 0.05, s * (hb - 0.02), 0.96, zt + 0.01, 0.012); k.caixa('lata', 0.09, 0.56, 0.02, s * (hb - 0.055), 0.95, zt + 0.004, 0.008); }
  return { hx, cint, piso, zp: 0.45 + dz, zt, zc, zg, F, yb: 0.63, lp: 1.62, yt: 1.9, zs: 0.4 + dz, lb: 1.46, tomba: 0.085, zb: porta + dz - 0.01, xs: 0.68, ys: 1.24, arco: 0.49, est: [0, 1.2, zt], estBaixo: -2.25, paraC: 'preto', matP: 'prata', banco: 0.09, teto: 'rigido', porta: 1, corTeto: 'creme', alarga: hb, cofre: 1.1, canto: R, redondo: 1, quadroJan: 'plastico', janelaT: 0.98, umaT: 1, cantoV: 0.24 };
}

// ---------------------------------------------------------------- Lada Niva 1.6 (1991)
function niva(k, e) {
  const hx = 0.8;
  return jipao(k, e, { hx, xo: 0.842, piso: 0.43, cint: 1.05, teto: 1.64, zt: -1.82, zp0: 0.72, zs: 0.2, meiaF: 0.7, porta: 0.55, meio: -0.47, banco2: -0.82, maca: 0.955, puxa: 'cromo', lb: 1.24, F: 1.8, yb: 0.54, yf: 0.6, aba: 0.07, caixaR: 0, espelho: 0, estribo: 0, junta: 0.955, rec: 0.0, bojo: 0.03,
    pk: -0.5, dh: 0.05, dr: 0.035, tomba: 0.23, rr: 0.07, zT: -1.6, zR: -1.785, ombro: 0.03, drop: 0.06, potT: 5, bA: 0.09, bT: 0.05, colA: 0.05, colA2: 0.07, vela: 0, jt: 0.05, jr: 0.04, colB: 0, jan: [[-0.43, 0.46, 0.0, 'A'], [-1.33, -0.54, 0.09, 0]], vig: [0.84, 0.05, 0.84], antena: 0, vF: 0.95,
    nariz: { z: 1.7, bow: 0.03, R: 0.07, Rz: 0.08, perfil: [[0.4, -0.02], [0.6, 0], [0.86, 0], [0.96, -0.015]] }, rabo: { R: 0.12, Rz: 0.12, bow: 0.03 },
    capo: { base: [[0, 1.085], [0.5, 1.078], [0.7, 1.06], [0.8, 1.035]], topo: [[0, 0.975], [0.5, 0.972], [0.7, 0.96], [0.8, 0.94]], cai: 2.6, res: (t, v) => -0.008 * Math.exp(-(((t - 0.55) / 0.03) ** 2)) * (1 - v ** 6) }, vincos: [[0.965, 0.012, 0, 0.05], [0.5, 0.007, 0, 0.05]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, G = mole(meio([[0.7, 0.862], [0.7, 0.632]]), 0.03), S = molda(x, [[0.44, 0.955], [0.69, 0.955], [0.69, 0.872], [0.44, 0.872]], 0.012), M = mole([[fr + 0.2, 0.905], [fr + 0.31, 0.905], [fr + 0.31, 0.862], [fr + 0.2, 0.862]], 0.008);
      fundo(C, G); C.pel('preto', G, -0.05, -0.04, { ch: 0.001 }); aro(C, 'plastico', G, 0.014, -0.05, 0.012);
      // sete barras claras deitadas entre os faróis, cortadas por travessas pretas, e o barquinho no meio
      for (let i = 0; i < 7; i++) barras(C, 'prata', [[0.65 + i * 0.0315, 0.408]], 0.011, -0.035, -0.008, 0.003); k.par(() => { for (const u of [0.13, 0.27, 0.4]) C.pel('plastico', [[u, 0.86], [u + 0.008, 0.86], [u + 0.008, 0.636], [u, 0.636]], -0.04, -0.012, { ch: 0.001 }); C.pel('preto', mole([[0.412, 0.855], [0.694, 0.855], [0.694, 0.64], [0.412, 0.64]], 0.02), -0.04, -0.012); C.em3(0.553, 0.747, -0.012, () => k.farolR(0, 0, 0, 0.083)); });
      C.pel('preto', mole(meio([[0.042, 0.79], [0.042, 0.68]]), 0.008), -0.03, 0.0); C.adesivo('ladaB', 0, 0.735, 0.066, 0.094, 0.004);
      // piscas em cima dos faróis, em caixas pretas mordendo o capô
      k.par(() => { C.pel('preto', S, -0.03, 0.014, { ch: 0.004 }); C.pel('ambar', mole([[0.505, 0.94], [0.68, 0.94], [0.68, 0.886], [0.505, 0.886]], 0.008), 0.008, 0.022); C.pel('radiador', mole([[0.452, 0.94], [0.495, 0.94], [0.495, 0.886], [0.452, 0.886]], 0.006), 0.01, 0.016, { ch: 0.001 }); C.pel('ambar', M, 0, 0.012, { ch: 0.004 }); });
      fachada(x, { furos: [], doMeio: [G], ...(pc0 ? { baixo: [[0.66, 0.44], [0.5, 0.4]], fim: 0.44 } : {}) });
      if (!pc0) return simples();
      viga(k, C, 0.545, 0.05, fr + 0.17); k.placa('preto', 0.37, 0.125, 0.01, 0.012, 0.36, 0.45, 1.79); k.decal('placa', 0.35, 0.114, 0.36, 0.45, 1.798);
    },
    tras({ k, B, pb }) {
      const f = B.uq, g = B.ux(0.7);
      B.fio('radiador', [[-g, 1.045], [-g, 0.88], [-g + 0.04, 0.845], [g - 0.04, 0.845], [g, 0.88], [g, 1.045]], 0.004, 0.003);
      k.par(() => { const L = mole([[0.3, 0.79], [f - 0.02, 0.79], [f - 0.02, 0.655], [0.3, 0.655]], 0.014); B.pel('plastico', L, -0.01, 0.014, { ch: 0.004 }); const q = (a, b, y0, y1, m) => B.pel(m, mole([[a, y1], [b, y1], [b, y0], [a, y0]], 0.006), 0.01, 0.026, { ch: 0.005 }), w = f - 0.03; q(w - 0.09, w, 0.665, 0.78, 'ambar'); q(w - 0.235, w - 0.095, 0.725, 0.78, 'freio'); q(w - 0.235, w - 0.095, 0.665, 0.72, 'branco'); q(0.312, w - 0.24, 0.665, 0.78, 'freio');
        k.caixa('plastico', 0.05, 0.05, 0.07, 0.42, 1.625, -1.6, 0.012); for (const z of [-1.45, 0.7]) { k.caixa('plastico', 0.2, 0.26, 0.012, 0.7, 0.32, z, 0.004); } // dobradiças da tampa e lameiros
        const X = y => hx - 0.03 - 0.23 * (y - 1.05); for (let i = 0; i < 3; i++) { const y = 1.24 + i * 0.075; k.fio('radiador', [[X(y - 0.022) + 0.002, y - 0.022, -1.505 + i * 0.013], [X(y + 0.022) + 0.002, y + 0.022, -1.497 + i * 0.013]], 0.011, 6); }
        if (k.e.m.retro === 're1') k.espelhoR([hx, 1.02, 0.44], [hx + 0.14, 1.15, 0.46]); else { k.fio('preto', [[hx - 0.02, 1.07, 0.42], [hx + 0.05, 1.09, 0.42], [hx + 0.09, 1.13, 0.42]], 0.012, 8); k.caixa('plastico', 0.17, 0.1, 0.05, hx + 0.1, 1.165, 0.42, 0.02); k.placa('refletor', 0.15, 0.08, 0.012, 0.005, hx + 0.1, 1.165, 0.394); } k.placa('preto', 0.1, 0.034, 0.004, 0.012, hx + 0.004, 0.99, -1.52, PI / 2); k.caixa('preto', 0.03, 0.09, 1.02, hx - 0.012, 0.44, 0.02, 0.008); });
      k.placa('lata', 0.13, 0.13, 0.012, 0.008, -hx - 0.003, 0.83, -0.62, PI / 2); k.fio('radiador', retangulo(-0.555, -0.685, 0.765, 0.895, 0.014).map(([z, y]) => [-hx - 0.006, y, z]), 0.003, 4);
      B.adesivo('placa', 0, 0.72, 0.36, 0.115, 0.014); B.adesivo('niva16', -0.42, 1.0, 0.26, 0.05, 0.006); B.pel('cromo', mole(meio([[0.05, 0.935], [0.05, 0.915]]), 0.006), 0, 0.016); B.pel('cromo', mole(meio([[0.022, 0.955], [0.022, 0.895]]), 0.01), 0, 0.02);
      k.tubo('preto', [0.02, 1.075, -1.83], [0.02, 1.1, -1.845], 0.018, 10); k.tubo('preto', [0.02, 1.1, -1.835], [0.34, 1.24, -1.81], 0.007, 6); k.tubo('preto', [0.16, 1.1, -1.826], [0.5, 1.36, -1.768], 0.008, 6);
      viga(k, B, 0.545, 0.05, f + 0.2); travessa(k, { hx, cint: 1.05, ombro: 0.03, tomba: 0.23 }, 0.22, 0.17, 1.07, 1.52);
      k.tubo('ferro', [0.5, 0.32, -1.55], [0.56, 0.3, -1.9], 0.022, 14);
    },
    mais: { estCima: [1.02, 0.6], arco: 0.43, zc: -0.74, banco: -0.13 },
  });
}
// para-choque reto de alumínio com miolo e pontas de borracha
const viga = (k, C, y, h, u) => { C.pel('plastico', mole(meio([[u, y + h], [u, y - h]]), 0.012), -0.02, 0.085, { ch: 0.012 }); C.pel('prata', mole(meio([[u - 0.16, y + h + 0.006], [u - 0.16, y + h - 0.03]]), 0.005), 0.02, 0.092, { ch: 0.004 }); C.pel('prata', mole(meio([[u - 0.16, y - h + 0.022], [u - 0.16, y - h - 0.006]]), 0.005), 0.02, 0.09, { ch: 0.004 }); };
// quebra-vento: a travessa em pé que separa o vidrinho da frente
const travessa = (k, D, z0, z1, y0, y1, r = 0.011) => k.par(() => { const X = y => D.hx - D.ombro + 0.002 - D.tomba * (y - D.cint); k.fio('plastico', [[X(y0), y0, z0], [X(y1), y1, z1]], r, 6); });

// ---------------------------------------------------------------- Jeep Wrangler Unlimited Rubicon (2022)
function rubicon(k, e) {
  const hx = 0.785, piso = 0.6, cint = 1.27, ez = e.entre / 2, zt = -2.2, zg = 2.0, F = 2.24, R = 0.05, xo = 0.94, X = hx + 0.004, pc0 = e.m.parachoque === 'pc0', RY = -ez;
  // caixa de roda quadrada, com o canto comido na diagonal
  const TO = [[-0.62, 0.62], [-0.52, 0.84], [-0.42, 1.0], [-0.3, 1.055], [0.24, 1.055], [0.36, 1.03], [0.46, 0.94], [0.5, 0.86]], AR = [[-0.54, 0.62], [-0.45, 0.8], [-0.36, 0.93], [-0.27, 0.965], [0.22, 0.965], [0.31, 0.945], [0.4, 0.87], [0.44, 0.8]];
  const inv = L => L.map(([z, y]) => [RY - z, y]).reverse(), ida = L => L.map(([z, y]) => [z + ez, y]);
  const T = caminho(s => { s.moveTo(0.86, piso); s.lineTo(0.86, cint - 0.02); s.lineTo(0.8, cint); s.lineTo(zt + R, cint); s.lineTo(zt + R, 0.68); s.lineTo(RY - 0.42, 0.68); s.lineTo(RY - 0.38, 0.88); s.lineTo(RY - 0.27, 0.97); s.lineTo(RY + 0.27, 0.97); s.lineTo(RY + 0.36, 0.93); s.lineTo(RY + 0.45, 0.8); s.lineTo(RY + 0.53, piso); s.closePath(); });
  k.par(() => {
    k.chapa('lata', T, hx, 0.03); k.canto('lata', hx - R, zt + R, 0.68, cint, R, PI / 2); k.caixa('preto', 0.06, 0.07, 1.72, hx - 0.02, piso - 0.03, 0.06, 0.02);
    // para-lamas soltos e chatos, com a borda preta embaixo
    for (const m of [ida, inv]) { k.paralama(m(TO), m(AR), hx - 0.2, xo, 0.03); k.fio('plastico', m(AR).map(([z, y]) => [xo - 0.012, y - 0.012, z]), 0.024, 8); k.varre('plastico', m(AR).map(([z, y]) => [z, y - 0.02]), hx - 0.25, xo - 0.01, { r: 0.01, aba: 0.012 }); }
    // pisca e luz de dia na ponta do para-lama
    k.caixa('preto', 0.24, 0.075, 0.03, 0.79, 0.875, ez + 0.497, 0.012); k.caixa('led', 0.225, 0.024, 0.03, 0.79, 0.895, ez + 0.503, 0.008); k.caixa('ambar', 0.225, 0.028, 0.03, 0.79, 0.862, ez + 0.503, 0.008); k.caixa('ambar', 0.012, 0.035, 0.09, xo + 0.002, 0.95, ez + 0.36, 0.005);
    // portas: frestas, dobradiças de fora, maçanetas pretas
    const porta = (a, b, d) => { k.risco([[a, cint - 0.01], [a, 0.72], [a - 0.05, 0.66], [b + (d ? 0.22 : 0.05), 0.66], ...(d ? [[b + 0.1, 0.86]] : []), [b, d ? 0.99 : 0.72], [b, cint - 0.01]], X); for (const y of [0.8, 1.14]) { k.placa('lata', 0.12, 0.06, 0.014, 0.022, hx + 0.012, y, a + 0.045, PI / 2); k.tubo('lata', [hx + 0.026, y - 0.045, a + 0.006], [hx + 0.026, y + 0.045, a + 0.006], 0.014, 10); for (const z of [0.03, 0.075]) k.tubo('ferro', [hx + 0.02, y, a + z], [hx + 0.028, y, a + z], 0.008, 6); }
      k.placa('radiador', 0.15, 0.062, 0.028, 0.008, hx + 0.001, 1.15, b + 0.13, PI / 2); k.caixa('preto', 0.03, 0.026, 0.15, hx + 0.028, 1.155, b + 0.13, 0.012); k.tubo('cromo', [hx + 0.01, 1.153, b + 0.045], [hx + 0.034, 1.153, b + 0.045], 0.013, 12); };
    porta(0.72, -0.16, 0); porta(-0.185, -0.99, 1); k.fio('lata', [[hx + 0.002, 0.735, 0.68], [hx + 0.002, 0.735, -0.9]], 0.008, 5); k.fio('lata', [[hx - 0.004, cint - 0.008, 0.8], [hx - 0.004, cint - 0.008, zt + 0.08]], 0.012, 6);
    // respiro preto atrás do para-lama e ferragem do para-brisa que deita
    k.placa('plastico', 0.1, 0.15, 0.02, 0.012, hx + 0.004, 1.09, 0.8, PI / 2); for (let i = 0; i < 4; i++) k.caixa('radiador', 0.01, 0.018, 0.075, hx + 0.01, 1.04 + i * 0.032, 0.8, 0.003); k.placa('lata', 0.09, 0.12, 0.014, 0.014, 0.69, 1.31, 0.83); for (const q of [-0.03, 0.03]) k.tubo('ferro', [0.69, 1.31 + q, 0.836], [0.69, 1.31 + q, 0.846], 0.009, 6);
    // presilhas do capô
    k.caixa('preto', 0.035, 0.1, 0.05, 0.588, 1.08, 1.76, 0.012); k.caixa('preto', 0.05, 0.04, 0.045, 0.572, 1.135, 1.76, 0.012);
    // farol redondo de LED mordendo a última fenda da grade
    k.tubo('preto', [0.462, 1.0, zg - 0.03], [0.462, 1.0, zg + 0.018], 0.112, 40); { const n = {}; for (const m in k.P) n[m] = k.P[m].length; k.torno3('led', [[0.086, 0.004], [0.09, 0.012], [0.098, 0.012], [0.101, 0.004]], 44, 1); k.olho(0.058, 'proj', null); k.torno3('grafite', [[0.058, 0.002], [0.086, 0.008]], 30, 0.3); k.torno3('vidro', [[1e-4, 0.03], [0.05, 0.026], [0.1, 0.012]], 36, 1.4); for (const m in n) for (const g of k.P[m].slice(n[m])) g.translate(0.462, 1.0, zg + 0.016); }
    // espelho preto quadrado
    if (e.m.retro === 're1') k.espelhoR([hx, 1.24, 0.6], [hx + 0.15, 1.4, 0.62]); else { k.caixa('plastico', 0.12, 0.06, 0.07, hx + 0.05, 1.3, 0.62, 0.02); k.caixa('plastico', 0.2, 0.2, 0.09, hx + 0.16, 1.4, 0.62, 0.035); k.placa('refletor', 0.17, 0.17, 0.025, 0.006, hx + 0.16, 1.4, 0.573); }
    // lanterna quadrada saltada na quina de trás: moldura preta, lente vermelha e o miolo escuro
    k.caixa('plastico', 0.16, 0.24, 0.13, hx - 0.055, 1.03, zt + 0.02, 0.018); k.placa('freio', 0.125, 0.205, 0.02, 0.012, hx - 0.055, 1.03, zt - 0.05); k.placa('radiador', 0.075, 0.13, 0.012, 0.012, hx - 0.055, 1.035, zt - 0.053); k.placa('branco', 0.07, 0.03, 0.006, 0.01, hx - 0.055, 0.985, zt - 0.056); k.caixa('freio', 0.01, 0.19, 0.03, hx + 0.024, 1.03, zt - 0.02, 0.004); for (const q of [1, -1]) { const g = new THREE.BoxGeometry(0.085, 0.014, 0.01); g.rotateZ(q * 0.62); g.translate(hx - 0.055, 1.05, zt - 0.06); k.bota('freio', g); }
    // para-choque de trás de chapa, com refletor e gancho
    k.caixa('grafite', 0.52, 0.2, 0.17, 0.64, 0.68, zt - 0.07, 0.03); k.caixa('freio', 0.1, 0.06, 0.02, 0.7, 0.7, zt - 0.152, 0.01); k.caixa('xadrez', 0.03, 0.03, 0.1, 0.38, 0.55, zt - 0.14, 0.01); k.tubo('radiador', [0.56, 0.7, zt - 0.15], [0.56, 0.7, zt - 0.158], 0.016, 14);
    k.caixa('couro', 0.62, 0.13, 0.44, 0.33, piso + 0.29, -0.9, 0.05); { const g = new THREE.BoxGeometry(0.62, 0.48, 0.1); g.rotateX(-0.16); g.translate(0.33, piso + 0.55, -1.14); k.bota('couro', g); } k.fio('preto', [[0.6, piso + 0.1, -0.2], [0.6, 1.6, -0.24], [0.55, 1.7, -0.5], [0.55, 1.7, -1.7], [0.6, 1.2, -2.05]], 0.028, 8); // arco de proteção
  });
  lado(k, 'jeepP', 0.17, 0.068, hx + 0.008, 0.95, 0.77); lado(k, 'wrangler', 0.16, 0.02, hx + 0.008, 0.9, 0.77);
  k.tubo('preto', [hx - 0.01, 1.1, -1.98], [hx + 0.012, 1.1, -1.98], 0.075, 28); k.tubo('plastico', [hx + 0.01, 1.1, -1.98], [hx + 0.02, 1.1, -1.98], 0.055, 24); k.caixa('preto', 0.03, 0.025, 0.09, hx + 0.02, 1.1, -1.98, 0.008);
  // capô: paredes retas, topo com ressalto e duas saídas de ar
  k.loft('lata', [[0.78, 1.5, 1.265], [1.1, 1.36, 1.25], [1.5, 1.22, 1.215], [1.8, 1.14, 1.18], [1.93, 1.115, 1.155], [1.985, 1.09, 1.125], [2.0, 1.06, 1.1]].map(([z, w, t]) => ({ z, p: secao(w, 0.93, t, 0.05, 0.022, 0.0) })), 0.6);
  k.loft('lata', [[0.95, 0.52, 1.262], [1.1, 0.5, 1.277], [1.5, 0.45, 1.243], [1.8, 0.41, 1.205], [1.93, 0.39, 1.165]].map(([z, w, t]) => ({ z, p: [[w, t - 0.03], [w - 0.03, t - 0.004], [w * 0.5, t + 0.004], [0, t + 0.007], [-w * 0.5, t + 0.004], [-w + 0.03, t - 0.004], [-w, t - 0.03]] })), 0.5);
  k.par(() => { for (let i = 0; i < 4; i++) { const g = new THREE.BoxGeometry(0.14, 0.008, 0.026); g.rotateX(0.09); g.rotateY(0.12); g.translate(0.3, 1.2745 - i * 0.0038, 1.18 + i * 0.045); k.bota('radiador', g); } k.tubo('preto', [0.22, 1.285, 0.97], [0.22, 1.29, 0.97], 0.012, 8); });
  k.caixa('plastico', 1.4, 0.02, 0.1, 0, 1.262, 0.88, 0.006); for (const s of [1, -1]) k.decal('rubicon', 0.72, 0.104, s * 0.662, 1.14, 1.33, s * (PI / 2 - 0.172));
  // grade de sete fendas
  { const w = 0.595, S = caminho(s => { s.moveTo(-0.5, 0.72); s.lineTo(0.5, 0.72); s.quadraticCurveTo(w, 0.74, w, 0.86); s.lineTo(w, 1.02); s.quadraticCurveTo(w - 0.02, 1.125, 0.46, 1.13); s.lineTo(-0.46, 1.13); s.quadraticCurveTo(-w + 0.02, 1.125, -w, 1.02); s.lineTo(-w, 0.86); s.quadraticCurveTo(-w, 0.74, -0.5, 0.72); }); for (let i = 0; i < 7; i++) S.holes.push(k.furo((i - 3) * 0.098, 0.925, 0.062, 0.3 - (Math.abs(i - 3) > 2 ? 0.012 : 0), 0.018)); k.frente('lata', S, zg - 0.012, 0.035); for (let i = 0; i < 7; i++) k.moldura('lata', 0.078, 0.316, 0.022, 0.009, 0.012, (i - 3) * 0.098, 0.925, zg + 0.024); k.caixa('radiador', 1.0, 0.42, 0.02, 0, 0.92, zg - 0.05, 0); for (let i = 0; i < 9; i++) k.caixa('preto', 0.68, 0.006, 0.01, 0, 0.8 + i * 0.032, zg - 0.03, 0); k.decal('jeepP', 0.09, 0.036, 0, 1.105, zg + 0.026); }
  // para-choque de aço do Rubicon: meio reto, pontas chanfradas com farol de neblina e ganchos vermelhos
  if (pc0) { k.loft('grafite', [[F - 0.2, 0.92, 0.6, 0.76], [F - 0.09, 0.9, 0.59, 0.775], [F - 0.01, 0.6, 0.585, 0.785], [F, 0.58, 0.6, 0.77]].map(([z, w, a, b]) => ({ z, p: [[0, a], [w * 0.7, a], [w, a + 0.06], [w, b - 0.03], [w * 0.9, b], [0, b], [-w * 0.9, b], [-w, b - 0.03], [-w, a + 0.06], [-w * 0.7, a], [0, a]] })), 0.5); k.placa('grafite', 1.12, 0.13, 0.02, 0.01, 0, 0.685, F + 0.002); k.caixa('plastico', 0.66, 0.05, 0.14, 0, 0.79, F - 0.08, 0.02); k.decal('placa', 0.36, 0.117, 0, 0.685, F + 0.012);
    k.par(() => { const n = {}; for (const m in k.P) n[m] = k.P[m].length; k.placa('radiador', 0.25, 0.085, 0.03, 0.012, 0, 0, 0); k.neblina(0.03, 0, 0.004, 0.034, 'proj', 'preto'); for (const m in n) for (const g of k.P[m].slice(n[m])) { g.rotateY(0.27); g.translate(0.735, 0.685, F - 0.04); } for (const x of [0.4]) { k.caixa('xadrez', 0.036, 0.05, 0.08, x, 0.79, F + 0.0, 0.012); k.fio('xadrez', [[x, 0.8, F - 0.02], [x, 0.815, F + 0.05], [x, 0.77, F + 0.06], [x, 0.76, F + 0.02]], 0.014, 8); } for (const x of [0.24, 0.52]) k.tubo('ferro', [x, 0.735, F + 0.004], [x, 0.735, F + 0.013], 0.01, 6); });
    k.placa('grafite', 0.8, 0.12, 0.01, 0.02, 0, 0.55, F - 0.13); }
  // traseira: porta que abre de lado, dobradiças, estepe e luz de freio alta
  k.placa('lata', (hx - R) * 2 + 0.02, cint - 0.68, 0.01, 0.02, 0, (cint + 0.68) / 2, zt + 0.012); k.fio('radiador', [[-0.55, cint - 0.01, zt], [-0.55, 0.78, zt], [-0.52, 0.75, zt], [0.52, 0.75, zt], [0.55, 0.78, zt], [0.55, cint - 0.01, zt]], 0.005, 4); for (const y of [0.86, 1.12]) { k.caixa('lata', 0.16, 0.055, 0.03, -0.56, y, zt - 0.012, 0.01); k.tubo('lata', [-0.6, y - 0.045, zt - 0.026], [-0.6, y + 0.045, zt - 0.026], 0.014, 10); } k.placa('preto', 0.05, 0.17, 0.02, 0.026, 0.49, 1.1, zt - 0.01);
  k.caixa('grafite', 0.8, 0.13, 0.15, 0, 0.69, zt - 0.075, 0.02); k.placa('preto', 0.42, 0.16, 0.02, 0.02, 0.3, 0.56, zt - 0.1); k.decal('placa', 0.38, 0.12, 0.3, 0.56, zt - 0.113, PI); k.caixa('preto', 0.05, 0.36, 0.05, 0, 1.5, zt - 0.1, 0.012); k.caixa('freio', 0.18, 0.035, 0.05, 0, 1.68, zt - 0.1, 0.012); k.tubo('ferro', [-0.6, 0.45, zt + 0.35], [-0.66, 0.44, zt - 0.08], 0.03, 14);
  const D = { hx, cint, teto: 1.85, ombro: 0.02, tomba: 0.12, zp0: 0.86, zA: 0.82, zs: 0.56, zR: zt + 0.015, zT: zt + 0.1, rr: 0.05, bA: 0.03, bT: 0.03, pk: -0.6, dh: 0.02, dr: 0.02, drop: 0.045, potT: 9, colA: 0.075, colA2: 0.075, vela: 0, jt: 0.07, jy: 0.05, jr: 0.03, colB: 0, jan: [[-0.115, 0.64, 0, 'A'], [-0.935, -0.235, 0, 0], [-1.94, -1.09, 0.02, 0]], vig: [0.86, 0.06, 0.9], vF: 0.94, vB: 0.08, antena: 0 }, teto = cabine(k, D), xis = y => hx - 0.02 - 0.12 * (y - cint);
  return { hx, cint, piso, zp: 0.74, zt, zg, F, yb: 0.69, lp: 1.6, yt: 1.85, zs: D.zs, lb: 1.4, tomba: 0.12, zb: -0.16, xs: 0.68, ys: 1.12, arco: 0.5, est: [-0.06, 1.13, zt], ze: zt - 0.09, paraC: 'nenhum', banco: 0.03, teto: 'rigido', porta: 1, corTeto: 'lata', alarga: xo, cofre: 1.1, redondo: 1, liso: 1, canto: R, cantoLiso: 1, janelaUma: 1,
    cabine: () => {
      teto(); const y = 1.795; k.par(() => { // emendas do teto de painéis, calha e dobradiças do vidro de trás
        k.fio('radiador', [[xis(y) + 0.003, y, D.zs - 0.02], [xis(y) + 0.003, y, zt + 0.1]], 0.004, 4); for (const [z, h] of [[-0.175, 1.8], [-1.01, 1.8]]) k.fio('radiador', [[xis(cint) + 0.002, cint + 0.02, z], [xis(h) + 0.003, h, z]], 0.0045, 4);
        k.fio('radiador', [[0, 1.8515, 0.42], [0, 1.8545, -0.16]], 0.004, 4); k.fio('radiador', [[0, 1.8545, -0.16], [0.4, 1.8535, -0.16], [0.64, 1.843, -0.16], [xis(y) + 0.002, 1.8, -0.16]], 0.004, 4); k.caixa('plastico', 0.05, 0.16, 0.035, 0.42, 1.74, zt + 0.06, 0.012); });
      antena(k, -0.66, 1.2, 0.98, 0.8);
    } };
}

// ---------------------------------------------------------------- Fusca Baja (1976): casco curvo num pano só, frente e traseira cortadas, motor de fora
const curva = P => z => { let i = 0; while (i < P.length - 2 && z < P[i + 1][0]) i++; const [a, u] = P[i], [b, v] = P[i + 1], inc = (j) => { const p = P[Math.max(0, j - 1)], q = P[Math.min(P.length - 1, j + 1)]; return (q[1] - p[1]) / (q[0] - p[0]); }, h = b - a, t = Math.min(1, Math.max(0, (z - a) / h)), t2 = t * t, t3 = t2 * t; return u * (2 * t3 - 3 * t2 + 1) + v * (3 * t2 - 2 * t3) + h * ((t3 - 2 * t2 + t) * inc(i) + (t3 - t2) * inc(i + 1)); };
function baja(k, e) {
  const hx = 0.63, piso = 0.42, cint = 1.1, ez = e.entre / 2, zf = 1.71, zt = -1.5, yR = 0.43, rA = 0.47, F = 1.85, pc0 = e.m.parachoque === 'pc0', mt = e.m.motor;
  const topoA = curva([[1.71, 0.79], [1.67, 0.875], [1.56, 0.96], [1.36, 1.05], [1.1, 1.12], [0.86, 1.165], [0.76, 1.185]]), topoB = curva([[0.36, 1.545], [0.26, 1.583], [0.1, 1.612], [-0.08, 1.622], [-0.32, 1.608], [-0.58, 1.56], [-0.82, 1.475], [-1.04, 1.355], [-1.24, 1.2], [-1.4, 1.045], [-1.5, 0.93]]);
  const T = z => z >= 0.76 ? topoA(z) : z <= 0.36 ? topoB(z) : mix(1.185, 1.545, (0.76 - z) / 0.4);
  const Wz = curva([[1.71, 0.22], [1.66, 0.3], [1.55, 0.37], [1.35, 0.44], [1.1, 0.51], [0.85, 0.575], [0.55, 0.615], [0.1, 0.635], [-0.4, 0.633], [-0.75, 0.605], [-1.05, 0.54], [-1.3, 0.455], [-1.5, 0.37]]), yb = curva([[1.71, 0.75], [1.55, 0.82], [1.3, 0.9], [1.0, 0.99], [0.76, 1.06], [0.5, 1.1], [-0.55, 1.1], [-0.85, 1.05], [-1.1, 0.96], [-1.3, 0.85], [-1.5, 0.74]]), nz = curva([[1.71, 2.1], [1.0, 2.3], [0.7, 2.7], [0.36, 3.0], [-0.4, 2.8], [-0.9, 2.4], [-1.5, 2.2]]);
  const Bz = z => { let b = z > 1.2 ? 0.6 : piso; for (const s of [1, -1]) { const d = z - s * ez; if (Math.abs(d) < rA) b = Math.max(b, yR + Math.sqrt(rA * rA - d * d)); } return Math.min(b, yb(z) - 0.03); }, pB = 0.4;
  // ponto da pele: z ao longo do carro, p = 0 embaixo, 0,4 na cintura, 1 no meio do teto
  const S = (z, p) => { const w = Wz(z), y0 = yb(z), t = T(z), n = nz(z); if (p <= pB) { const b = Bz(z), y = mix(b, y0, p / pB), q = (y0 - y) / 0.68; return [w * (1 - 0.06 * q * q), y, z]; } const q = Math.min(1, (p - pB) / (1 - pB)) * PI / 2; return [w * Math.max(0, Math.cos(q)) ** (2 / n), y0 + (t - y0) * Math.sin(q) ** (2 / n), z]; };
  const pY = (z, y) => { const y0 = yb(z), b = Bz(z); if (y <= y0) return pB * Math.max(0, (y - b) / (y0 - b)); return pB + (1 - pB) * Math.asin(Math.min(1, (y - y0) / (T(z) - y0)) ** (nz(z) / 2)) / (PI / 2); }, pX = (z, x) => pB + (1 - pB) * Math.acos(Math.min(1, x / Wz(z)) ** (nz(z) / 2)) / (PI / 2);
  const N = (z, p) => { const d = 0.004, a = S(Math.min(zf - 1e-4, z + d), p), b = S(Math.max(zt + 1e-4, z - d), p), c = S(z, Math.min(0.9999, p + 0.004)), g = S(z, Math.max(0, p - 0.004)), u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [c[0] - g[0], c[1] - g[1], c[2] - g[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, s = n[0] * 1 + n[1] * 0.4 < 0 ? -1 : 1; return n.map(q => q * s / l); };
  const fora = (z, p, d) => { const a = S(z, p), n = N(z, p); return [a[0] + n[0] * d, a[1] + n[1] * d, a[2] + n[2] * d]; }, noY = (z, y, d = 0.003) => fora(z, pY(z, y), d);
  // janelas: cada uma é uma função z → [baixo, alto]; os cantos redondos saem dela
  const arred = (z, a, b, r) => { const d = Math.min(z - a, b - z); return d >= r ? 0 : r - Math.sqrt(Math.max(0, r * r - (r - d) ** 2)); };
  const porta = [-0.29, 0.53], vigia = [-0.9, -0.43], para = [0.395, 0.725], atras = [-1.03, -0.76];
  const jan = z => { if (z >= porta[0] && z <= porta[1]) { const c = arred(z, ...porta, 0.05), alto = Math.min(T(z) - 0.095, mix(1.135, 1.5, Math.min(1, (0.55 - z) / 0.25))); return [pY(z, 1.135 + c * (z < 0 ? 1 : 0)), pY(z, Math.max(1.137, alto - c * (z < 0 ? 1 : 0.4)))]; } if (z >= vigia[0] && z <= vigia[1]) { const c = arred(z, ...vigia, 0.09); return [pY(z, 1.14 + c), pY(z, Math.max(1.15 + c, T(z) - 0.115 - c - 0.18 * Math.max(0, -0.62 - z) ** 1.2))]; } return null; };
  const topo = z => { for (const [[a, b], x, r] of [[para, [0.485, 0.525], 0.06], [atras, [0.36, 0.4], 0.12]]) if (z >= a && z <= b) return pX(z, mix(x[a > 0 ? 0 : 1], x[a > 0 ? 1 : 0], (z - a) / (b - a)) - arred(z, a, b, r) * 1.2); return null; };
  // colunas ao longo do carro, dobradas nas beiras das janelas
  const Z = []; for (let i = 0; i <= 110; i++) Z.push(mix(zf, zt, i / 110)); for (const [a, b] of [porta, vigia, para, atras]) for (const q of [a, b]) for (const d of [-1e-4, 0.0, 1e-4]) Z.push(q + d); for (const [a, b, r] of [[...vigia, 0.09], [...atras, 0.12], [...para, 0.06], [...porta, 0.05]]) for (const f of [0.03, 0.12, 0.28, 0.5, 0.75]) Z.push(a + r * f, b - r * f); for (const s of [1, -1]) for (const q of [1, -1]) for (const f of [0.9999, 0.985, 0.95, 0.9]) Z.push(s * ez + q * rA * f); Z.sort((a, b) => b - a);
  const pano = (m, zs, faixa, n, d = 0) => { const p = [], N3 = [], cs = zs.map(z => { const [a, b] = faixa(z); return [...Array(n + 1)].map((_, i) => { const q = mix(a, b, i / n); return [d ? fora(z, q, d) : S(z, q), N(z, Math.min(0.996, q))]; }); }); for (let i = 0; i < zs.length - 1; i++) for (let j = 0; j < n; j++) { const a = cs[i][j], b = cs[i][j + 1], c = cs[i + 1][j], g = cs[i + 1][j + 1]; for (const q of [a, c, b, b, c, g]) { p.push(...q[0]); N3.push(...q[1]); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N3, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); // sentido dos triângulos segue a normal
    { const P = g.attributes.position.array; for (let i = 0; i < P.length; i += 9) { const u = [P[i + 3] - P[i], P[i + 4] - P[i + 1], P[i + 5] - P[i + 2]], v = [P[i + 6] - P[i], P[i + 7] - P[i + 1], P[i + 8] - P[i + 2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (n[0] * N3[i] + n[1] * N3[i + 1] + n[2] * N3[i + 2] < 0) for (let j = 0; j < 3; j++) { for (const A of [P, g.attributes.normal.array]) { const t = A[i + 3 + j]; A[i + 3 + j] = A[i + 6 + j]; A[i + 6 + j] = t; } } } } k.bota(m, g); };
  const meioP = 0.52, dentro = (z, [a, b]) => z >= a && z <= b, col = (a, b) => [...new Set([a, ...Z.filter(z => z > a && z < b), b])].sort((x, y) => y - x);
  k.par(() => {
    pano('lata', Z, z => [0, (jan(z) || [meioP])[0]], 16); pano('lata', Z, z => [(jan(z) || [0, meioP])[1], topo(z) ?? 1], 16);
    pano('vidroF', col(...porta), z => jan(z), 6, -0.012); pano('vidroF', col(...vigia), z => jan(z), 6, -0.012); pano('vidroP', col(...para), z => [topo(z), 1], 10, -0.01); pano('vidroF', col(...atras), z => [topo(z), 1], 8, -0.01);
    // borrachas dos vidros
    for (const v of [porta, vigia]) { const c = col(...v), L = [...c.map(z => fora(z, jan(z)[1], 0.001)), ...c.reverse().map(z => fora(z, jan(z)[0], 0.001))]; k.fio('plastico', [...L, L[0]], 0.0085, 6); } for (const v of [para, atras]) { const c = col(...v), fim = (z, i) => [...Array(7)].map((_, j) => fora(z, mix(topo(z), 0.9999, (i ? 6 - j : j) / 6), 0.002)); k.fio('plastico', [...fim(c[0], 1), ...c.map(z => fora(z, topo(z), 0.002)), ...fim(c.at(-1), 0)], 0.011, 6); }
    // quebra-vento, porta, dobradiças, maçaneta, friso da cintura
    k.fio('cromo', [noY(0.27, 1.14, 0.0), noY(0.24, Math.min(1.5, T(0.24) - 0.1), 0.0)], 0.007, 6); const risca = L => k.fio('radiador', L.map(([z, y]) => noY(z, y, 0.0005)), 0.0042, 5);
    risca([[0.6, 1.06], [0.6, 0.62], [0.57, 0.52], [0.5, 0.475], [-0.24, 0.475], [-0.31, 0.52], [-0.345, 0.64], [-0.35, 1.1], [-0.345, 1.45], [-0.31, 1.53], [0.2, 1.53], [0.33, 1.47], [0.585, 1.13], [0.6, 1.06]].flatMap((q, i, L) => i && Math.hypot(q[0] - L[i - 1][0], q[1] - L[i - 1][1]) > 0.12 ? [...Array(6)].map((_, j) => [mix(L[i - 1][0], q[0], (j + 1) / 6), mix(L[i - 1][1], q[1], (j + 1) / 6)]) : [q]));
    for (const y of [0.98, 0.64]) { const p = noY(0.615, y, 0.006); k.caixa('lata', 0.02, 0.055, 0.035, ...p, 0.008); } { const p = noY(-0.24, 1.0, 0.004); k.caixa('cromo', 0.028, 0.02, 0.13, p[0] + 0.022, p[1], p[2], 0.009); k.tubo('cromo', [p[0], p[1], p[2] - 0.045], [p[0] + 0.024, p[1], p[2] - 0.045], 0.014, 14); }
    k.fio('lata', [...Array(40)].map((_, i) => { const z = mix(0.9, -1.12, i / 39); return fora(z, pB - 0.005, 0.002); }), 0.008, 6);
    // faixas do arco-íris atrás da porta
    { const c = curva([[1.5, -1.0], [1.36, -1.03], [1.14, -0.985], [0.9, -0.85], [0.72, -0.7], [0.58, -0.57], [0.42, -0.45]]), Y = [...Array(60)].map((_, i) => mix(0.45, 1.36, i / 59)); ['azul', 'verdeF', 'amarelo', 'laranjaF'].forEach((m, j) => { const p = [], n = []; for (let i = 0; i < Y.length - 1; i++) { const q = (y, u) => { const z = c(y) - 0.02 + (j + u) * 0.05; return [fora(z, pY(z, Math.min(y, T(z) - 0.05)), 0.0035), N(z, pY(z, Math.min(y, T(z) - 0.05)))]; }, Q = [0, 0.25, 0.5, 0.75, 1]; for (let h = 0; h < 4; h++) { const a = q(Y[i], Q[h]), b = q(Y[i], Q[h + 1]), d = q(Y[i + 1], Q[h]), g = q(Y[i + 1], Q[h + 1]); for (const v of [a, b, d, b, g, d]) { p.push(...v[0]); n.push(...v[1]); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); k.bota({ verdeF: 'verdeF', laranjaF: 'laranja' }[m] || m, g); }); }
    // tampa do porta-malas: fresta e trinco de borracha
    k.fio('radiador', [...Array(26)].map((_, i) => { const z = mix(0.8, 1.66, i / 25); return fora(z, pX(z, Wz(z) * mix(0.8, 0.7, i / 25)), 0.0008); }), 0.004, 5); { const p = fora(1.585, pX(1.585, 0.17), 0.004); k.caixa('preto', 0.03, 0.02, 0.09, ...p, 0.008); k.tubo('preto', [p[0] - 0.026, p[1] + 0.008, p[2] + 0.02], [p[0] + 0.026, p[1] + 0.008, p[2] + 0.02], 0.007, 8); }
    // para-lamas de fibra: abraçam a roda e abrem para fora
    const lama = (zc, a0, a1, xf, dir, cauda) => { const A = 34, Q = [[0.44, 0.4], [0.53, 0.5], [0.575, 0.6], [0.582, 0.69], [0.56, 0.775], [0.52, xf - 0.012], [0.487, xf], [0.478, xf - 0.01], [0.49, xf - 0.05], [0.5, 0.6], [0.48, 0.42]], p = [], G = [...Array(A + 1)].map((_, i) => { const t = i / A, g = mix(a0, a1, t), ab = 1 - 0.35 * Math.max(0, 1 - t / 0.25) ** 2 - (cauda || 0) * Math.max(0, (t - 0.72) / 0.28) ** 2; return Q.map(([r, x]) => { const R = mix(0.478, r, ab), X = x > 0.62 ? mix(0.62, x, mix(0.72, 1, ab)) : x; return [X, yR + Math.sin(g) * R, zc - dir * Math.cos(g) * R]; }); }); for (let i = 0; i < A; i++) for (let j = 0; j < Q.length - 1; j++) { const a = G[i][j], b = G[i][j + 1], c = G[i + 1][j], d = G[i + 1][j + 1]; for (const v of dir > 0 ? [a, b, c, b, d, c] : [a, c, b, b, c, d]) p.push(...v); } for (const [L, s] of [[G[0], 1], [G[A], -1]]) for (let j = 1; j < Q.length - 1; j++) for (const v of (s * dir > 0) ? [L[0], L[j + 1], L[j]] : [L[0], L[j], L[j + 1]]) p.push(...v); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const h = toCreasedNormals(g, 0.8); h.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); k.bota('lata', h); };
    lama(ez, 0.5, 2.62, 0.835, 1, 0.3); lama(-ez, 0.42, 2.5, 0.85, -1, 0.15);
    // farol encostado no capô, com grade; pisca embaixo
    k.tubo('lata', [0.45, 0.86, 1.5], [0.455, 0.85, 1.665], 0.105, 36); k.farolR(0.455, 0.85, 1.672, 0.087); for (let i = -3; i <= 3; i++) { const q = i * 0.024, h = Math.sqrt(0.088 ** 2 - q * q); for (const r of [PI / 4, -PI / 4]) { const c = Math.cos(r), s = Math.sin(r); k.tubo('preto', [0.455 + q * c - h * s, 0.85 + q * s + h * c, 1.712], [0.455 + q * c + h * s, 0.85 + q * s - h * c, 1.712], 0.0022, 5); } } k.tubo('cromo', [0.33, 0.755, 1.65], [0.33, 0.755, 1.668], 0.036, 20); k.lanterna(0.33, 0.755, 1.67, 0.031, 'ambar', 1);
    // lanternas redondas em cima do para-lama de trás
    k.caixa('lata', 0.1, 0.17, 0.12, 0.64, 0.93, -1.545, 0.035); k.lanterna(0.64, 0.965, -1.605, 0.036); k.lanterna(0.64, 0.89, -1.605, 0.028, 'ambar');
    // respiros da tampa do motor e a fresta dela
    k.fio('radiador', [...Array(16)].map((_, i) => { const z = mix(-1.13, -1.49, i / 15); return fora(z, pX(z, mix(0.3, 0.27, i / 15)), 0.0008); }), 0.004, 5); for (let i = 0; i < 7; i++) { const x = 0.045 + i * 0.034, z = -1.075; k.fio('radiador', [fora(z + 0.028, pX(z + 0.028, x), 0.001), fora(z - 0.028, pX(z - 0.028, x), 0.001)], 0.0075, 5); }
    for (let i = 0; i < 6; i++) { const x = 0.06 + i * 0.036, a = -1.2, b = -1.32; k.fio('radiador', [fora(a, pX(a, x), 0.001), fora(b, pX(b, x), 0.001)], 0.008, 5); }
    // retrovisor, limpador e soleira
    if (e.m.retro === 're1') k.espelhoR(noY(0.5, 1.09, 0), [0.76, 1.2, 0.5]); else { k.fio('preto', [noY(0.5, 1.09, 0), [0.7, 1.13, 0.49], [0.74, 1.18, 0.48]], 0.007, 6); k.tubo('preto', [0.75, 1.21, 0.46], [0.75, 1.21, 0.5], 0.06, 28); k.tubo('refletor', [0.75, 1.21, 0.457], [0.75, 1.21, 0.462], 0.054, 28); }
    k.tubo('preto', [0.55, piso - 0.01, 0.76], [0.55, piso - 0.01, -0.74], 0.03, 16);
    // bancos de trás e gaiola por dentro
    k.fio('preto', [[0.52, piso, -0.42], [0.55, 1.05, -0.42], [0.47, 1.45, -0.42], [0.3, 1.53, -0.42], [0, 1.54, -0.42]], 0.02, 10); k.fio('preto', [[0.45, 1.46, -0.42], [0.44, 1.1, -0.9], [0.4, 0.8, -1.1]], 0.02, 10);
  });
  // limpadores e bico fechado
  for (const x of [0.06, -0.34]) { const z = 0.735, a = [x, T(z) + 0.012, z + 0.012], b = [x + 0.26, T(0.56) + 0.012 - 0.02, 0.57]; k.tubo('preto', [x, T(0.78) - 0.005, 0.78], [x, T(0.76) + 0.02, 0.765], 0.012, 10); k.tubo('preto', [x, T(0.76) + 0.016, 0.765], [x + 0.13, T(0.66) + 0.016, 0.665], 0.005, 6); k.tubo('preto', [x + 0.02, T(0.7) + 0.013, 0.7], [x + 0.25, T(0.63) + 0.008, 0.63], 0.006, 6); }
  const tampa = (z, m, d) => { const p = [], s = Math.sign(z), c = [0, yb(z) - 0.02, z + d], L = [...Array(25)].map((_, i) => S(z, i / 24)); const R = [...L, ...L.slice(0, -1).reverse().map(([x, y, q]) => [-x, y, q])]; for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length]; for (const v of s > 0 ? [c, a, b] : [c, b, a]) p.push(...v); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.computeVertexNormals(); k.bota(m, g); };
  tampa(zf, 'lata', 0.004); tampa(zt, 'radiador', 0.1); k.caixa('lata', 0.6, 0.2, 0.05, 0, 0.67, 1.6, 0.024); k.caixa('preto', 0.7, 0.02, 0.5, 0, 0.56, 1.36, 0.006); k.caixa('lata', 0.05, 0.02, 0.06, 0, T(1.6) + 0.006, 1.6, 0.008);
  // para-choque da frente: viga de madeira parafusada em dois braços
  if (pc0) { k.placa('madeira', 1.36, 0.075, 0.008, 0.045, 0, 0.625, F - 0.01); k.par(() => { for (const x of [0.28, 0.36]) k.tubo('ferro', [x, 0.625, F + 0.01], [x, 0.625, F + 0.02], 0.011, 6); k.tubo('preto', [0.32, 0.6, 1.5], [0.32, 0.62, F - 0.03], 0.022, 12); }); k.decal('placa', 0.36, 0.117, 0.38, 0.52, F - 0.03); k.placa('preto', 0.38, 0.13, 0.01, 0.01, 0.38, 0.52, F - 0.04); }
  else k.decal('placa', 0.36, 0.117, 0.2, 0.68, 1.632);
  // bagageiro com dois faróis quadrados
  if (e.m.bagageiro === 'ba0' && !e.frete) { const y = 1.7; k.par(() => { k.tubo('preto', [0.42, y, 0.32], [0.42, y, -0.72], 0.014, 10); for (const z of [0.22, -0.55]) k.tubo('preto', [0.42, y, z], [0.44, noY(z, T(z) - 0.09)[1], z], 0.01, 8); k.caixa('preto', 0.15, 0.1, 0.07, 0.34, y - 0.02, 0.37, 0.012); k.placa('refletor', 0.13, 0.08, 0.008, 0.01, 0.34, y - 0.02, 0.408); k.placa('vidro', 0.135, 0.085, 0.008, 0.006, 0.34, y - 0.02, 0.416); }); for (const z of [0.32, -0.2, -0.72]) k.tubo('preto', [-0.5, y + 0.012, z], [0.5, y + 0.012, z], 0.013, 10); }
  // motor de fora: ventoinha na caixa de lata, dínamo, correia, dois carburadores
  { const z = -1.62, y = 0.62; k.caixa('prata', 0.3, 0.2, 0.34, 0, y - 0.03, z, 0.03); k.par(() => { k.caixa('preto', 0.22, 0.07, 0.36, 0.27, y + 0.075, z, 0.02); k.caixa('prata', 0.09, 0.13, 0.35, 0.4, y - 0.005, z, 0.015); for (let i = 0; i < 6; i++) k.caixa('prata', 0.19, 0.006, 0.33, 0.255, y - 0.055 + i * 0.018, z, 0.001); k.fio('prata', [[0.36, y + 0.08, z], [0.35, y + 0.16, z], [0.3, y + 0.2, z]], 0.026, 12); k.caixa('ferro', 0.1, 0.08, 0.12, 0.3, y + 0.24, z, 0.012); k.tubo('xadrez', [0.3, y + 0.285, z], [0.3, y + 0.34, z], 0.065, 26); k.tubo('cromo', [0.3, y + 0.34, z], [0.3, y + 0.352, z], 0.067, 26); for (const q of [-0.09, 0.09]) k.fio('preto', [[0.05, y + 0.16, z - 0.04], [0.2, y + 0.17, z + q * 0.6], [0.35, y + 0.09, z + q]], 0.006, 6); });
    // caixa da ventoinha: arco em cima, chapa lisa na frente
    { const s = new THREE.Shape(); s.moveTo(-0.24, 0); s.lineTo(-0.24, 0.12); s.absarc(0, 0.12, 0.2, PI * 0.96, PI * 0.04, true); s.lineTo(0.24, 0.12); s.lineTo(0.24, 0); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 20 }); g.translate(0, y + 0.06, z - 0.02); k.bota('preto', g); }
    k.tubo('prata', [0, y + 0.2, z - 0.2], [0, y + 0.2, z - 0.03], 0.055, 26); k.tubo('cromo', [0, y + 0.2, z - 0.235], [0, y + 0.2, z - 0.205], 0.062, 28); k.tubo('cromo', [0, y - 0.03, z - 0.205], [0, y - 0.03, z - 0.18], 0.085, 32); k.fio('radiador', [[0.062, y + 0.2, z - 0.22], [0.085, y - 0.03, z - 0.192], [0, y - 0.115, z - 0.192], [-0.085, y - 0.03, z - 0.192], [-0.062, y + 0.2, z - 0.22], [0, y + 0.262, z - 0.22], [0.062, y + 0.2, z - 0.22]], 0.008, 6); k.tubo('preto', [0.13, y + 0.02, z - 0.12], [0.13, y + 0.15, z - 0.12], 0.026, 16); k.tubo('vermelho', [0.13, y + 0.15, z - 0.12], [0.13, y + 0.19, z - 0.12], 0.028, 16); k.tubo('preto', [-0.14, y + 0.0, z - 0.16], [-0.14, y + 0.07, z - 0.18], 0.022, 14);
    if (mt !== 'vw16') { k.caixa('ferro', 0.22, 0.22, 0.4, 0, y + 0.12, z - 0.02, 0.02); k.caixa('vermelho', 0.16, 0.06, 0.4, 0, y + 0.27, z - 0.02, 0.02); }
    // escapamento: quatro canos que se juntam e sobem num chifre
    k.par(() => { for (const q of [0.1, -0.1]) k.fio('ferro', [[0.41, y - 0.05, z + q], [0.43, y - 0.13, z + q - 0.05], [0.25, y - 0.16, z - 0.24], [0.04, y - 0.12, z - 0.3]], 0.019, 10); }); k.fio('ferro', [[0, y - 0.12, z - 0.27], [0, y - 0.08, z - 0.36], [0.1, y + 0.1, z - 0.36], [0.13, y + 0.3, z - 0.34]], 0.03, 14); k.tubo('ferro', [0.13, y + 0.28, z - 0.34], [0.145, y + 0.42, z - 0.33], 0.042, 22); k.tubo('radiador', [0.1455, y + 0.421, z - 0.33], [0.1457, y + 0.4225, z - 0.33], 0.035, 20); }
  // gaiolinha de tubo em volta do motor
  k.par(() => { const y = 0.56; k.fio('preto', [[0.36, 0.52, -1.3], [0.43, 0.54, -1.7], [0.4, y, -2.0], [0.3, y, -2.04], [0, y, -2.04]], 0.021, 12); k.fio('preto', [[0.33, 0.93, -1.47], [0.36, 0.95, -1.8], [0.33, 0.93, -1.96], [0.25, 0.92, -1.99], [0, 0.92, -1.99]], 0.021, 12); k.tubo('preto', [0.3, y, -2.04], [0.27, 0.92, -1.99], 0.018, 10); k.tubo('preto', [0.4, y, -1.98], [0.34, 0.94, -1.5], 0.016, 10); }); k.decal('placa', 0.36, 0.117, -0.12, 0.76, -2.045, PI); k.placa('preto', 0.38, 0.13, 0.01, 0.008, -0.12, 0.76, -2.035);
  for (const s of [1, -1]) { const p = noY(-0.18, 0.57, 0.004); k.decal('fly', 0.17, 0.064, s * p[0], p[1], p[2], s * PI / 2); const q = noY(0.44, 0.8, 0.004); k.decal('club', 0.17, 0.064, s * q[0], q[1], q[2], s * (PI / 2 - 0.1)); }
  return { hx, cint, piso, zp: 0.6, zt, zc: -0.95, zg: 1.4, F, yb: 0.625, lp: 1.3, yt: 1.62, zs: 0.38, lb: 1.02, tomba: 0.35, zb: -0.33, xs: 0.5, ys: 0.96, arco: rA, est: [0, 1, -1.9], ze: -1.98, estL: [0, 0.98, -0.8], paraC: 'nenhum', banco: -0.17, teto: 'rigido', porta: 0, corTeto: 'lata', alarga: 0.84, cofre: 0.86, redondo: 1, liso: 1, canto: 0.1, cantoLiso: 1, janelaUma: 1, moderna: { inclina: 0.03 }, atras: 1, leva: { a: -0.34, b: -1.2, y: 0.42, hw: 0.4 }, passa: [0.26, -0.5, -0.09], cabine: () => {} };
}

export const NOVOS = { rural, bandpic, niva, rubicon, baja };
