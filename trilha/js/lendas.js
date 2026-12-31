// Os clássicos importados que nenhuma loja vende: cada um tem a sua história para ser conseguido (regras em achados.js e turma.js).
// Medidas em metros a partir do chão, tiradas das pranchas de frente e de lado; +z é a frente, +x a esquerda.
import * as THREE from 'three';
import { picape, jipao, meio, mole, molda, fachada, fundo, aro, barras, tampa, lanterna } from './picapes.js';
import { lado, antena, lampadas, leito } from './pesadas.js';

const PI = Math.PI;
// letra cromada solta, uma por uma, como as de metal fundido. h = altura; L = [[letra, u]]
const LETRA = {
  F: [[[-0.5, -0.5], [-0.5, 0.5], [0.5, 0.5], [0.5, 0.24], [-0.16, 0.24], [-0.16, 0.12], [0.34, 0.12], [0.34, -0.13], [-0.16, -0.13], [-0.16, -0.5]]],
  O: [mole([[-0.5, -0.5], [-0.5, 0.5], [0.5, 0.5], [0.5, -0.5]], 0.22, 4), mole([[-0.18, -0.25], [-0.18, 0.25], [0.18, 0.25], [0.18, -0.25]], 0.08, 3)],
  R: [[[-0.5, -0.5], [-0.5, 0.5], [0.34, 0.5], [0.5, 0.38], [0.5, 0.05], [0.36, -0.08], [0.5, -0.5], [0.14, -0.5], [0.03, -0.13], [-0.16, -0.13], [-0.16, -0.5]], [[-0.16, 0.08], [-0.16, 0.28], [0.18, 0.28], [0.18, 0.08]]],
  G: [mole([[-0.5, -0.5], [-0.5, 0.5], [0.5, 0.5], [0.5, 0.22], [-0.17, 0.22], [-0.17, -0.22], [0.18, -0.22], [0.18, -0.08], [0, -0.08], [0, 0.1], [0.5, 0.1], [0.5, -0.5]], [0.2, 0.2, 0.1, 0.01, 0.06, 0.06, 0.01, 0.01, 0.01, 0.01, 0.01, 0.1], 3)],
  E: [[[-0.5, -0.5], [-0.5, 0.5], [0.48, 0.5], [0.48, 0.24], [-0.16, 0.24], [-0.16, 0.12], [0.36, 0.12], [0.36, -0.12], [-0.16, -0.12], [-0.16, -0.24], [0.48, -0.24], [0.48, -0.5]]],
  D: [[[-0.5, -0.5], [-0.5, 0.5], [0.26, 0.5], [0.5, 0.28], [0.5, -0.28], [0.26, -0.5]], [[-0.16, -0.25], [-0.16, 0.25], [0.12, 0.25], [0.17, 0.18], [0.17, -0.18], [0.12, -0.25]]],
};
export const letras = (C, L, y, w, h, d, m = 'cromo', s = 1) => { for (const [q, u] of L) { const [f, ...b] = LETRA[q].map(P => { const l = P.map(([a, c]) => [s * (u + a * w), y + c * h]); return s < 0 ? l.reverse() : l; }); C.pel(m, f, d - 0.012, d, { ch: 0.002, furos: b }); } };
const FORD = p => [['F', -p * 1.5], ['O', -p * 0.5], ['R', p * 0.5], ['D', p * 1.5]]; // atrás s = -1: o casco de lá corre ao contrário
export const quad = (a, b, y0, y1, r) => mole([[a, y1], [b, y1], [b, y0], [a, y0]], r);
export const travessa = (k, D, z0, z1, y0, y1, r = 0.011, m = 'cromo') => k.par(() => { const X = y => D.hx - D.ombro + 0.002 - D.tomba * (y - D.cint); k.fio(m, [[X(y0), y0, z0], [X(y1), y1, z1]], r, 6); });

// ---------------------------------------------------------------- Ford F-350 4x4 1975 "Highboy": alta de fábrica, grade dividida em duas, letras no capô e o lado cavado
function f350(k, e) {
  const hx = 0.985, cint = 1.385, om = 0.05, tb = 0.19;
  return picape(k, e, { hx, xo: 1.012, cs: 1, piso: 0.6, cint, teto: 1.985, zt: -2.84, zc: -0.385, zs: 0.66, zp0: 1.16, porta: 0.9, meio: -0.24, maca: 1.27, puxa: 'cromo', borda: 1.366, lb: 1.62, F: 2.5, yb: 0.7, yf: 0.8, yp: 0.66, rx: e.r0 + 0.085, ry: e.r0 + 0.125, rec: 0.02, junta: 0.93, estribo: 0, bojo: 0.03, escultura: { quina: 0.5, largo: 0.6 }, antena: 0, espelho: 0,
    pk: 0.1, dh: 0.034, dr: 0.016, ombro: om, tomba: tb, rr: 0.075, jr: 0.035, jt: 0.06, jan: [[-0.17, 0.86, 0.02, 'A']], vela: 0, colA2: 0.085, bA: 0.12, bT: 0.05, vig: [0.84, 0.13, 0.86], friso: 'cromo',
    nariz: { z: 2.42, bow: 0.012, R: 0.07, Rz: 0.09, perfil: [[0.55, -0.05], [0.8, -0.028], [1.0, -0.014], [1.18, 0], [1.28, 0]] },
    capo: { base: [[0, 1.43], [0.5, 1.42], [0.8, 1.4], [0.985, 1.365]], topo: [[0, 1.302], [0.5, 1.298], [0.8, 1.285], [0.985, 1.25]], cai: 2.8, res: (t, v) => 0.016 * Math.exp(-(((t - 0.62) / 0.06) ** 2)) * (1 - v ** 6) }, vincos: [[1.262, 0.013, 0, 0.03], [1.16, 0.012, 0, 0.035], [0.71, 0.009, 0, 0.05]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, W = fr + 0.03;
      // faixa preta com o pisca de cada lado, e embaixo dela as duas grades: cada uma tem o farol dentro do mesmo quadro
      const T = molda(x, meio([[fr - 0.002, 1.186], [fr - 0.002, 1.128]]), 0.01), G = molda(x, [[0.032, 1.112], [W, 1.112], [W, 0.848], [0.032, 0.848]], 0.016);
      C.pel('radiador', T, -0.03, -0.012, { ch: 0.001 }); aro(C, 'cromo', T, 0.007, -0.02, 0.012, 0.004);
      k.par(() => {
        C.pel('ambar', quad(0.735, W - 0.006, 1.134, 1.18, 0.008), -0.02, 0.008, { ch: 0.006 }); for (let i = 1; i < 7; i++) C.pel('ambar', [[0.735 + i * 0.03, 1.176], [0.738 + i * 0.03, 1.176], [0.738 + i * 0.03, 1.138], [0.735 + i * 0.03, 1.138]], 0, 0.0105, { ch: 0.001 });
        C.pel('radiador', G, -0.1, -0.075, { ch: 0.001 }); aro(C, 'cromo', G, 0.014, -0.04, 0.018, 0.007); C.folha('tela', 0.06, 0.66, 0.87, 1.09, -0.068);
        // miolo prateado: moldura, três travessas e cinco em pé
        const M = quad(0.075, 0.655, 0.876, 1.084, 0.01); aro(C, 'prata', M, 0.016, -0.06, 0.004, 0.005); for (const y of [0.928, 0.98, 1.032]) C.pel('plastico', quad(0.08, 0.65, y - 0.009, y + 0.009, 0.003), -0.066, -0.006, { ch: 0.004 }); for (let i = 1; i < 6; i++) { const u = 0.075 + i * 0.0967; C.pel('prata', quad(u - 0.0045, u + 0.0045, 0.878, 1.082, 0.001), -0.066, -0.002, { ch: 0.002 }); } for (let i = 0; i < 9; i++) C.pel('plastico', quad(0.08, 0.65, 0.89 + i * 0.022, 0.893 + i * 0.022, 0.0005), -0.066, -0.03, { ch: 0.0006 });
        // farol redondo num quadro de borda clara
        const Q = quad(0.7, W - 0.006, 0.858, 1.102, 0.012); C.pel('prata', Q, -0.05, -0.02, { ch: 0.002, furos: [[...Array(30)].map((_, i) => [0.81 + Math.cos(i / 30 * 2 * PI) * 0.1, 0.98 + Math.sin(i / 30 * 2 * PI) * 0.1])] }); aro(C, 'grafite', Q, 0.008, -0.03, -0.006, 0.003); C.em3(0.81, 0.98, -0.022, () => k.farolR(0, 0, 0, 0.09)); for (const [a, b] of [[-1, 1], [1, -1]]) C.em3(0.81 + a * 0.078, 0.98 + b * 0.078, -0.02, () => k.tubo('cromo', [0, 0, 0], [0, 0, 0.004], 0.007, 8));
      });
      C.pel('prata', quad(-0.027, 0.027, 0.85, 1.11, 0.008), -0.02, 0.013, { ch: 0.006 });
      fachada(x, { furos: [G], doMeio: [T] }); letras(C, FORD(0.265), 1.236, 0.062, 0.036, 0.009);
      if (!pc0) return simples();
      // para-choque cromado de ponta caída, com o rebaixo da placa no meio
      const u = fr + 0.24; C.pel('cromo', mole(meio([[u, 0.805], [u, 0.655], [u - 0.05, 0.62], [0.42, 0.6], [0.2, 0.635]]), [0.022, 0.03, 0.03, 0.02, 0.02, 0.02, 0.02, 0.03, 0.03, 0.022]), -0.05, 0.088, { ch: 0.02 }); C.fio('cromo', [[-u + 0.02, 0.742], [u - 0.02, 0.742]], 0.006, 0.088); C.pel('cromo', mole(meio([[0.21, 0.79], [0.185, 0.655]]), 0.012), 0.07, 0.096, { ch: 0.006 }); C.adesivo('placa', e.m.guincho === 'gu0' ? 0 : -0.55, 0.722, 0.34, 0.11, 0.0985); k.par(() => { C.em3(0.5, 0.705, 0.088, () => k.domo('cromo', 0, 0, 0, 0.013, 0.008, 1)); k.caixa('preto', 0.06, 0.1, 0.3, 0.42, 0.68, C.zq + 0.02, 0.01); });
    },
    tras(x) {
      const { B } = x, a = B.ux(0.862), f = B.uq + 0.035; tampa(x, { y0: 0.7, u: B.ux(0.83), alca: 'preto', degrau: 'cromo' });
      { const m = (a + f) / 2 - 0.004; lanterna(x, quad(a, f, 0.9, 1.2, 0.014), [[m, 1.115, 0.085, 0.13, 0.04, 'V'], [m, 1.0, 0.085, 0.07, 0.03, 'B'], [m, 0.935, 0.085, 0.045, 0.02, 'V']], { y0: 0.7, u: B.ux(0.83) + 0.008 }); k.par(() => aro(B, 'cromo', quad(a, f, 0.9, 1.2, 0.014), 0.007, 0, 0.02, 0.004)); }
      B.pel('lata', mole(meio([[0.72, 1.18], [0.72, 0.84]]), 0.02), 0, 0.008, { ch: 0.006 }); letras(B, FORD(0.33), 1.01, 0.15, 0.125, 0.016, 'creme', -1);
      // frisos cromados que fecham o cavado do lado
      k.par(() => {
        const Y = 0.012; for (const [y, L] of [[1.262, [[2.28, 0.915], [0.89, -0.225], [-0.255, -0.37], [-0.4, -2.74]]], [1.158, [[2.28, 0.915], [0.89, -0.225], [-0.255, -0.37], [-0.4, -2.74]]]]) for (const [p, q] of L) k.fio('cromo', [[hx + Y, y, p], [hx + Y, y, q]], 0.0065, 6);
        for (const [z, m] of [[2.17, 'ambar'], [-2.6, 'freio']]) { k.placa('cromo', 0.215, 0.05, 0.014, 0.006, hx + 0.012, 1.21, z, PI / 2); k.caixa(m, 0.012, 0.034, 0.19, hx + 0.02, 1.21, z, 0.005); }
        // encaixe de estaca na borda da caçamba
        for (const z of [-0.62, -1.62, -2.6]) k.caixa('radiador', 0.05, 0.012, 0.085, hx - 0.045, 1.386, z, 0.003);
        k.fio('ferro', [[hx - 0.05, 1.3, -0.52], [hx - 0.09, 1.28, -0.52], [hx - 0.05, 1.25, -0.52]], 0.006, 5);
        k.caixa('preto', 0.3, 0.1, 0.5, 0.6, 0.62, 0.1, 0.02); // tanque de baixo da cabine
        // espelho de reboque: haste em V e cabeça alta cromada
        if (e.m.retro === 're1') return k.espelhoR([hx, 1.32, 0.62], [hx + 0.17, 1.52, 0.64]); const X = hx + 0.2; k.fio('cromo', [[hx - 0.01, 1.12, 0.62], [hx + 0.1, 1.17, 0.63], [X, 1.3, 0.64], [X, 1.62, 0.64]], 0.0095, 8); k.fio('cromo', [[hx - 0.06, 1.42, 0.62], [hx + 0.06, 1.45, 0.63], [X, 1.48, 0.64]], 0.008, 8); k.placa('cromo', 0.05, 0.07, 0.01, 0.012, hx + 0.004, 1.12, 0.62, PI / 2); k.caixa('cromo', 0.165, 0.235, 0.055, X + 0.02, 1.58, 0.64, 0.028); k.placa('refletor', 0.14, 0.205, 0.022, 0.006, X + 0.02, 1.58, 0.61);
      });
      lado(k, 'f350E', 0.2, 0.069, hx + 0.014, 1.06, 1.08); lampadas(k, 1.963, 0.5, 0.6, 'ambar'); travessa(k, { hx, cint, ombro: om, tomba: tb }, 0.47, 0.41, 1.405, 1.85); antena(k, -0.86, 1.4, 1.12, 0.95); leito(k, hx - 0.05, -0.55, -2.78, 0.86);
      // bocal do tanque: tampa redonda num rebaixo quadrado, do lado do motorista
      k.placa('lata', 0.15, 0.15, 0.02, 0.012, hx + 0.004, 0.93, -0.72, PI / 2); k.tubo('cromo', [hx, 0.93, -0.72], [hx + 0.024, 0.93, -0.72], 0.042, 24);
      k.tubo('ferro', [-0.62, 0.55, -2.2], [-0.8, 0.52, -2.62], 0.034, 16); k.caixa('preto', 0.1, 0.1, 0.2, 0, 0.58, -2.92, 0.01); k.domo('cromo', 0, 0.63, -3.0, 0.028, 0.03);
      // caixa de transferência separada do câmbio, com o cardã curto entre os dois
      k.caixa('ferro', 0.34, 0.3, 0.2, 0.1, 0.62, -0.32, 0.04); k.tubo('ferro', [0, 0.66, 0.05], [0.04, 0.64, -0.24], 0.03, 12); k.caixa('preto', 1.0, 0.07, 0.09, 0, 0.8, -0.32, 0.01);
    },
    mais: { largo: 1, banco: 0.11, estBaixo: -2.5 }, corTeto: 'lata',
  });
}

// ---------------------------------------------------------------- Ford Bronco 1973: caixote curto de chapa lisa, grade branca com FORD e teto rígido que sai com parafuso
function bronco(k, e) {
  const hx = 0.85, cint = 1.205, om = 0.13, tb = 0.09, zR = -1.93;
  return jipao(k, e, { hx, xo: 0.872, antena: 0, piso: 0.475, cint, teto: 1.79, zt: -1.93, zp0: 0.58, zs: 0.27, porta: 0.5, meio: -0.52, banco2: -1.0, maca: 1.12, puxa: 'cromo', lb: 1.32, F: 1.84, yb: 0.6, yf: 0.6, rx: e.r0 + 0.085, ry: e.r0 + 0.095, espelho: 0, estribo: 0, junta: 0.86, rec: 0.012, estX: 0, estY: 0.9, piscaR: 0, bojo: 0.012, caixaR: 1, aba: 0.04,
    pk: -0.8, dh: 0.022, dr: 0.02, ombro: om, tomba: tb, rr: 0.05, zT: -1.75, zR, bA: 0.014, bT: 0.014, drop: 0.055, potT: 7, jan: [[-0.485, 0.47, 0, 'A'], [-1.7, -0.63, 0.05, 0]], colA2: 0.05, vela: 0, jt: 0.06, jr: 0.03, jy: 0.045, colB: 0, vB: 0.09, vF: 0.93, colA: 0.045, vig: [0.88, 0.14, 0.9], corTeto: 'creme', corLado: 'creme', corFrente: 'lata', rack: 0,
    nariz: { z: 1.79, bow: 0.012, R: 0.06, Rz: 0.07, perfil: [[0.3, -0.02], [0.6, -0.01], [0.75, 0], [1.06, 0], [1.1, -0.012]] }, rabo: { bow: 0.006, R: 0.05, Rz: 0.05 },
    capo: { base: [[0, 1.262], [0.45, 1.258], [0.7, 1.235], [0.85, 1.185]], topo: [[0, 1.13], [0.45, 1.127], [0.7, 1.112], [0.85, 1.068]], cai: 3.4, res: (t, v) => 0.012 * (1 - v ** 6) * Math.exp(-((Math.max(0, t - 0.5) / 0.12) ** 2)) }, vincos: [[1.09, 0.007, 0, 0.03], [0.545, 0.006, 0, 0.03]],
    frente(x) {
      const { C, pc0, simples } = x, W = C.uq - 0.006, G = molda(x, meio([[W, 1.05], [W, 0.728]]), [0.075, 0.045, 0.045, 0.075]), fr = 0.485, V = [], cir = (u, r) => [...Array(34)].map((_, i) => [u + Math.cos(i / 34 * 2 * PI) * r, 0.888 + Math.sin(i / 34 * 2 * PI) * r]);
      // grade branca estampada: sete colunas de fendas, a barra com o nome no meio e o pisca do lado de dentro do farol
      const ys = [1.013, 0.982, 0.951, 0.825, 0.794, 0.763], cols = [[0, 0.1], [0.112, 0.224], [0.236, 0.348], [0.36, 0.472]]; for (const y of ys) for (const [a, b] of cols) V.push(quad(a || -0.1, b, y - 0.0105, y + 0.0105, 0.003)); for (const y of [0.92, 0.856]) for (const [a, b] of cols.slice(0, 3)) V.push(quad(a || -0.1, b, y - 0.0105, y + 0.0105, 0.003));
      const furos = V.flatMap(f => Math.min(...f.map(q => q[0])) < 0 ? [f] : [f, f.map(([u, y]) => [-u, y])]);
      fundo(C, meio([[fr + 0.03, 1.035], [fr + 0.03, 0.742]]), 0); C.pel('creme', G, -0.045, 0.002, { ch: 0.005, furos: [...furos, cir(0.628, 0.098), cir(-0.628, 0.098)] }); aro(C, 'cromo', G, 0.008, -0.02, 0.009, 0.004); C.fio('creme', [[-0.5, 1.035], [0.5, 1.035]], 0.004, 0.002); C.fio('creme', [[-0.5, 0.741], [0.5, 0.741]], 0.004, 0.002);
      C.pel('creme', mole(meio([[0.345, 0.904], [0.345, 0.872]]), 0.006), 0, 0.012, { ch: 0.005 }); letras(C, FORD(0.112), 0.888, 0.042, 0.026, 0.0185, 'preto');
      k.par(() => { C.em3(0.628, 0.888, -0.006, () => k.farolR(0, 0, 0, 0.092)); C.pel('cromo', quad(0.36, 0.488, 0.851, 0.925, 0.01), -0.02, 0.006, { ch: 0.004 }); C.pel('ambar', quad(0.368, 0.48, 0.859, 0.917, 0.008), 0, 0.016, { ch: 0.006 }); for (let i = 1; i < 6; i++) C.pel('ambar', quad(0.368 + i * 0.018, 0.371 + i * 0.018, 0.863, 0.913, 0.0005), 0.01, 0.018, { ch: 0.0006 }); });
      fachada(x, { doMeio: [molda(x, meio([[W - 0.004, 1.046], [W - 0.004, 0.732]]), [0.07, 0.042, 0.042, 0.07])], ...(pc0 ? { baixo: [[0.6, 0.55]], fim: 0.55 } : {}) });
      if (!pc0) return simples();
      const u = C.uq + 0.055; C.pel('cromo', mole(meio([[u, 0.662], [u, 0.542]]), 0.012), -0.05, 0.062, { ch: 0.012 }); for (const y of [0.648, 0.556]) C.fio('cromo', [[-u + 0.01, y], [u - 0.01, y]], 0.009, 0.06); k.par(() => { k.caixa('ferro', 0.05, 0.09, 0.2, 0.42, 0.59, C.zq - 0.04, 0.008); for (const a of [0.33, 0.62]) C.em3(a, 0.602, 0.062, () => k.domo('cromo', 0, 0, 0, 0.012, 0.007, 1)); }); C.adesivo('placa', e.m.guincho === 'gu0' ? 0 : -0.48, 0.602, 0.32, 0.104, 0.066);
    },
    tras({ k, B, pb }) {
      const f = B.uq, g = B.ux(0.665); // tampa que deita, com a dobradiça embaixo, e o vidro que levanta
      B.fio('radiador', [[-g, cint - 0.01], [-g, 0.6], [g, 0.6], [g, cint - 0.01]], 0.0045, 0.003); B.pel('lata', mole(meio([[0.55, 1.1], [0.55, 0.7]]), 0.02), -0.01, 0.009, { ch: 0.007 }); letras(B, FORD(0.19), 0.985, 0.078, 0.07, 0.0165, 'creme', -1);
      B.pel('cromo', mole(meio([[0.07, 1.155], [0.07, 1.125]]), 0.01), 0, 0.02); B.adesivo('placa', -0.3, 0.8, 0.36, 0.117, 0.016);
      k.par(() => { const a = B.ux(0.715), b = f - 0.004; B.pel('cromo', quad(a, b, 0.795, 0.975, 0.014), -0.01, 0.012, { ch: 0.005 }); B.pel('freio', quad(a + 0.009, b - 0.009, 0.86, 0.966, 0.01), 0.004, 0.026); B.pel('branco', quad(a + 0.009, b - 0.009, 0.804, 0.852, 0.008), 0.004, 0.024); for (const s of [0.62, 0.38]) k.tubo('lata', [s - 0.04, 0.6, zR - 0.012], [s + 0.04, 0.6, zR - 0.012], 0.013, 10); });
      B.pel('cromo', mole(meio([[f + 0.05, 0.6], [f + 0.05, 0.49]]), 0.012), -0.04, 0.07, { ch: 0.012 }); for (const y of [0.588, 0.502]) B.fio('cromo', [[-f - 0.04, y], [f + 0.04, y]], 0.008, 0.068);
      const X = hx + 0.004, x0 = hx - om, xv = y => x0 - tb * (y - cint);
      k.par(() => {
        // friso da cintura, luz de lado e dobradiças da porta por fora
        for (const [z, m] of [[1.62, 'ambar'], [-1.72, 'freio']]) { k.placa('cromo', 0.12, 0.052, 0.012, 0.006, hx + 0.008, 0.905, z, PI / 2); k.caixa(m, 0.01, 0.034, 0.1, hx + 0.015, 0.905, z, 0.004); }
        for (const y of [1.02, 0.68]) { k.caixa('lata', 0.022, 0.07, 0.07, hx + 0.012, y, 0.51, 0.006); k.tubo('lata', [hx + 0.024, y - 0.036, 0.515], [hx + 0.024, y + 0.036, 0.515], 0.009, 8); }
        k.tubo('cromo', [hx, 1.05, -0.45], [hx + 0.01, 1.05, -0.45], 0.013, 12); k.risco([[0.47, 0.585], [-0.49, 0.585]], X);
        // teto rígido: calha, borracha onde assenta na lataria e coluna da porta na cor do carro
        k.fio('lata', [[0.44, cint + 0.035], [0.225, 1.685], [-0.505, 1.7], [-0.505, cint + 0.035], [0.44, cint + 0.035]].map(([z, y]) => [xv(y) - 0.008, y, z]), 0.024, 8); k.fio('plastico', [[x0 + 0.004, cint + 0.022, -0.55], [x0 + 0.004, cint + 0.022, zR + 0.06]], 0.008, 5); k.fio('creme', [...Array(13)].map((_, i) => { const z = 0.29 - i * 0.17; return [xv(1.735) + 0.01, 1.733 - (z > -0.8 ? 0.02 * ((z + 0.8) / 1.07) ** 2 : 0.018 * ((-0.8 - z) / 0.95) ** 2), z]; }), 0.011, 6);
        k.fio('lata', [[0.5, cint + 0.01], [0.375, 1.46], [0.248, 1.7]].map(([z, y]) => [xv(y) - 0.012, y, z]), 0.026, 8); // coluna da frente na cor do carro
        // base do para-brisa: dobradiça de quem deita o vidro e as grelhas de ar
        k.caixa('lata', 0.05, 0.05, 0.07, x0 - 0.03, 1.245, 0.6, 0.008); for (let i = 0; i < 7; i++) k.caixa('radiador', 0.016, 0.004, 0.06, 0.4 + i * 0.03, 1.263, 0.76, 0.002);
        if (e.m.retro === 're1') return k.espelhoR([hx, 1.15, 0.36], [hx + 0.14, 1.3, 0.38]); k.placa('cromo', 0.06, 0.05, 0.01, 0.012, hx - 0.004, 1.16, 0.38, PI / 2); k.fio('cromo', [[hx, 1.17, 0.38], [hx + 0.07, 1.2, 0.39], [hx + 0.12, 1.25, 0.39]], 0.0095, 8); k.caixa('cromo', 0.155, 0.11, 0.045, hx + 0.13, 1.3, 0.39, 0.022); k.placa('refletor', 0.135, 0.09, 0.016, 0.006, hx + 0.13, 1.3, 0.365);
      });
      lado(k, 'bronco', 0.3, 0.085, hx + 0.012, 1.02, 0.78); travessa(k, { hx, cint, ombro: om, tomba: tb }, 0.235, 0.155, 1.26, 1.66, 0.01, 'lata');
      { const z = -1.72, y = 0.735; k.placa('radiador', 0.1, 0.1, 0.05, 0.008, hx + 0.002, y, z, PI / 2); k.tubo('cromo', [hx - 0.01, y, z], [hx + 0.014, y, z], 0.036, 20); }
      k.tubo('ferro', [-0.55, 0.42, -1.7], [-0.68, 0.39, -2.02], 0.028, 14);
    },
    mais: { estL: [0.42, 0.62 + e.raio, -1.4], estLado: 1, corTeto: 'creme', corLado: 'creme', banco: 0.02 },
  });
}

export const LENDAS = { f350, bronco };
