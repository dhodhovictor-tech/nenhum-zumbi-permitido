// International Scout II e Dodge Power Wagon W200: o jipe do fazendeiro que não vende e a picape que os bombeiros aposentaram.
// Medidas em metros a partir do chão, tiradas das pranchas de frente e de lado; +z é a frente, +x a esquerda.
import { picape, jipao, meio, mole, molda, fachada, fundo, aro, tampa, lanterna } from './picapes.js';
import { lado, antena, lampadas, leito } from './pesadas.js';
import { quad, travessa, letras } from './lendas.js';
import { cir, parafuso, manta, funda, filete } from './lendas2.js';

const PI = Math.PI;

// ---------------------------------------------------------------- International Scout II 1977: caixote liso, janela de trás em ponta e a grade de duas molduras deitadas
function scout(k, e) {
  const hx = 0.889, cint = 1.206, om = 0.115, tb = 0.23, zR = -2.2, teto = 1.74;
  const D = { hx, xo: 0.905, aba: 0.03, antena: 0, piso: 0.455, cint, teto, zt: -2.27, zp0: 0.56, zs: 0.215, porta: 0.535, meio: -0.615, banco2: -1.25, maca: 1.128, puxa: 'cromo', lb: 1.36, F: 1.93, yb: 0.6, yf: 0.62, rx: e.r0 + 0.078, ry: e.r0 + 0.112, espelho: 0, estribo: 0, junta: 0.82, rec: 0.012, estX: 0, estY: 0.92, piscaR: 0, bojo: 0.022, caixaR: 0,
    pk: -0.85, dh: 0.03, dr: 0.026, ombro: om, tomba: tb, rr: 0.085, zT: -1.99, zR, bA: 0.075, bT: 0.05, drop: 0.055, potT: 6, jan: [[-0.545, 0.39, 0, 'A'], [-1.83, -0.63, 0.06, 0]], colA2: 0.06, vela: 0, jt: 0.12, jr: 0.03, jy: 0.045, colB: 0, colA: 0.05, vig: [0.86, 0.14, 0.86], corTeto: 'creme', corLado: 'creme', corFrente: 'lata', rack: 0,
    nariz: { z: 1.862, bow: 0.012, R: 0.08, Rz: 0.09, perfil: [[0.3, -0.04], [0.62, -0.02], [0.8, 0], [1.0, 0], [1.1, -0.02]] }, rabo: { bow: 0.012, R: 0.09, Rz: 0.09 },
    capo: { base: [[0, 1.262], [0.4, 1.256], [0.7, 1.236], [0.889, 1.19]], topo: [[0, 1.118], [0.4, 1.114], [0.7, 1.1], [0.889, 1.062]], cai: 2.7, res: (t, v) => 0.009 * (1 - v ** 6) * (Math.exp(-((t / 0.045) ** 2)) + Math.exp(-(((t - 0.56) / 0.05) ** 2))) }, vincos: [[1.062, 0.014, 0, 0.04], [0.72, 0.008, 0, 0.04]],
    frente(x) {
      const { C, pc0, simples } = x, W = C.uq - 0.006, G = molda(x, meio([[W, 1.078], [W, 0.788]]), 0.045), M = quad(-0.468, 0.468, 0.812, 1.056, 0.02), Q = quad(0.498, 0.74, 0.814, 1.054, 0.022);
      // painel prateado inteiriço com três janelas: a grade no meio e um quadro escuro em volta de cada farol
      fundo(C, M, 0); C.pel('prata', G, -0.045, 0.006, { ch: 0.006, furos: [M, Q, Q.map(([u, y]) => [-u, y]).reverse()] }); aro(C, 'cromo', G, 0.012, -0.03, 0.02, 0.006); aro(C, 'cromo', M, 0.008, -0.03, 0.012, 0.004);
      for (let i = 1; i < 14; i++) { const y = 0.815 + i * 0.0172; C.pel('grafite', quad(-0.46, 0.46, y - 0.0022, y + 0.0022, 0.0008), -0.06, -0.022, { ch: 0.001 }); } for (let i = -3; i <= 3; i++) C.pel('cinza', quad(i * 0.144 - 0.002, i * 0.144 + 0.002, 0.822, 1.046, 0.0006), -0.055, -0.014, { ch: 0.001 });
      // as duas molduras cromadas deitadas, com o nome no canto da de cima
      for (const [a, b] of [[0.958, 1.032], [0.842, 0.916]]) { aro(C, 'cromo', quad(-0.436, 0.436, a, b, 0.008), 0.0105, -0.03, 0.014, 0.004); } C.adesivo('internac', 0.3, 0.937, 0.235, 0.02, 0.008);
      k.par(() => {
        const c = 0.619, y = 0.936; C.pel('grafite', Q, -0.05, -0.02, { ch: 0.001 }); aro(C, 'cromo', Q, 0.007, -0.03, 0.013, 0.004); C.em3(c, y, -0.012, () => k.farolR(0, 0, 0, 0.09)); for (const [a, b] of [[-1, 1], [1, -1], [1, 1], [-1, -1]]) C.em3(c + a * 0.083, y + b * 0.095, -0.018, () => k.domo('cromo', 0, 0, 0, 0.0065, 0.004, 1));
        // pisca embaixo do farol e as quatro frestas de ar
        const T = quad(0.505, 0.705, 0.684, 0.76, 0.012); C.pel('ambar', T, -0.03, 0.007, { ch: 0.005 }); aro(C, 'cromo', T, 0.008, -0.02, 0.012, 0.004); for (let i = 1; i < 7; i++) C.pel('ambar', quad(0.505 + i * 0.0285, 0.508 + i * 0.0285, 0.69, 0.754, 0.0006), 0, 0.01, { ch: 0.0008 });
        for (let i = 0; i < 4; i++) { const y1 = 0.752 - i * 0.0245; C.pel('radiador', quad(0.022, 0.456, y1 - 0.0125, y1, 0.004), -0.02, 0.0035, { ch: 0.001 }); }
      });
      fachada(x, { doMeio: [molda(x, meio([[W - 0.004, 1.074], [W - 0.004, 0.792]]), 0.042)], ...(pc0 ? { baixo: [[0.72, 0.58]], fim: 0.58 } : {}) });
      if (!pc0) return simples();
      // para-choque cromado reto, com o calombo do porta-placa no meio
      const u = C.uq + 0.07; C.pel('cromo', mole(meio([[u, 0.668], [u + 0.006, 0.605], [u, 0.545]]), 0.012), -0.05, 0.07, { ch: 0.018 }); C.fio('cromo', [[-u + 0.02, 0.622], [u - 0.02, 0.622]], 0.005, 0.07); C.pel('cromo', mole(meio([[0.21, 0.662], [0.21, 0.55]]), 0.014), 0.05, 0.086, { ch: 0.012 });
      k.par(() => { k.caixa('ferro', 0.05, 0.09, 0.2, 0.42, 0.585, C.zq - 0.02, 0.008); parafuso(k, C, 0.46, 0.606, 0.07); }); C.adesivo('placa', e.m.guincho === 'gu0' ? 0 : -0.5, 0.606, 0.32, 0.1, e.m.guincho === 'gu0' ? 0.089 : 0.074);
    },
    tras({ k, B }) {
      const f = B.uq, g = B.ux(0.665), x0 = hx - om, xv = y => x0 - tb * (y - cint), X = hx + 0.004, ez = e.entre / 2;
      // tampa que deita: vinco, puxador, o nome na chapa e a dobradiça
      B.fio('radiador', [[-g, cint - 0.01], [-g, 0.64], [g, 0.64], [g, cint - 0.01]], 0.0045, 0.003); B.adesivo('internac', 0, 1.02, 0.74, 0.062, 0.006); B.pel('cromo', mole(meio([[0.08, 1.166], [0.08, 1.132]]), 0.01), 0, 0.02); B.adesivo('scoutII', 0.4, 0.9, 0.23, 0.05, 0.006); B.adesivo('placa', -0.36, 0.78, 0.34, 0.11, 0.016); k.par(() => k.tubo('lata', [0.42, 0.632, zR - 0.05], [0.56, 0.632, zR - 0.05], 0.013, 10));
      k.par(() => { const a = B.ux(0.705), b = f + 0.03, Q = quad(a, b, 0.8, 1.04, 0.014); B.pel('cromo', Q, -0.01, 0.012, { ch: 0.005 }); B.pel('freio', quad(a + 0.01, b - 0.01, 0.885, 1.03, 0.009), 0.004, 0.026, { ch: 0.005 }); B.pel('branco', quad(a + 0.01, b - 0.01, 0.81, 0.876, 0.008), 0.004, 0.024, { ch: 0.004 }); for (let i = 1; i < 4; i++) B.pel('freio', quad(a + 0.012, b - 0.012, 0.885 + i * 0.036 - 0.0015, 0.885 + i * 0.036 + 0.0015, 0.0006), 0.02, 0.0285, { ch: 0.0008 }); });
      B.pel('cromo', mole(meio([[f + 0.1, 0.65], [f + 0.106, 0.59], [f + 0.1, 0.53]]), 0.012), -0.04, 0.075, { ch: 0.018 }); B.fio('cromo', [[-f - 0.06, 0.6], [f + 0.06, 0.6]], 0.005, 0.075);
      k.par(() => {
        // friso duplo embaixo, entre as rodas e atrás
        for (const [a, b] of [[ez - e.r0 - 0.075, -ez + e.r0 + 0.075], [-ez - e.r0 - 0.075, -2.1]]) { k.caixa('preto', 0.01, 0.024, a - b, hx + 0.003, 0.648, (a + b) / 2, 0.003); for (const y of [0.675, 0.621]) filete(k, hx + 0.002, [[a, y], [b, y]], 0.005); }
        // lateral branca do teto: a janela que afina para trás é a assinatura dela
        const W0 = mole([[-0.655, cint + 0.066], [-1.42, cint + 0.066], [-1.7, cint + 0.142], [-1.8, cint + 0.205], [-1.795, cint + 0.25], [-1.69, cint + 0.366], [-0.655, cint + 0.374]].reverse(), [0.04, 0.06, 0.05, 0.05, 0.08, 0.08, 0.04], 5), P0 = mole([[-0.535, cint + 0.052], [0.385, cint + 0.052], [0.165, cint + 0.378], [-0.535, cint + 0.378]], 0.022, 3);
        manta(k, D, 'creme', [[-2.1, cint + 0.012], [-0.595, cint + 0.012], [-0.595, 1.62], [-1.2, 1.625], [-1.93, 1.61], [-1.975, 1.585]], [W0], 0.013); k.fio('plastico', [...W0, W0[0]].map(([z, y]) => [xv(y) + 0.013, y, z]), 0.009, 6); k.fio('cromo', [...W0, W0[0]].map(([z, y]) => [xv(y) + 0.02, y, z]), 0.004, 6);
        k.fio('plastico', [cint + 0.06, 1.42, cint + 0.37].map(y => [xv(y) + 0.003, y, -1.06]), 0.01, 6); // vidro de correr
        k.fio('cromo', [...P0, P0[0]].map(([z, y]) => [xv(y) + 0.007, y, z]), 0.005, 6); k.fio('plastico', [cint + 0.02, 1.4, 1.6].map(y => [xv(y) + 0.004, y, -0.582]), 0.0055, 5);
        k.fio('creme', [...Array(13)].map((_, i) => { const z = 0.21 - i * 0.183; return [xv(1.655) + 0.014, 1.652 - (z > -0.8 ? 0.026 * ((z + 0.8) / 1.01) ** 2 : 0.018 * ((-0.8 - z) / 1.2) ** 2), z]; }), 0.012, 6); // calha
        // luz de lado, marca IH no para-lama, fechadura e boca do tanque
        for (const [z, m] of [[1.69, 'ambar'], [-2.04, 'freio']]) { k.placa('cromo', 0.108, 0.066, 0.012, 0.008, X, 0.978, z, PI / 2); k.caixa(m, 0.012, 0.044, 0.084, hx + 0.012, 0.978, z, 0.006); } k.tubo('cromo', [hx, 0.99, -0.58], [hx + 0.012, 0.99, -0.58], 0.013, 12);
        for (let i = 0; i < 16; i++) k.caixa('radiador', 0.013, 0.004, 0.034, 0.05 + i * 0.038, 1.267 - (i / 15) ** 2 * 0.018, 0.615, 0.002);
        if (e.m.retro === 're1') return k.espelhoR([hx - 0.02, 1.2, 0.26], [hx + 0.13, 1.32, 0.28]); k.fio('cromo', [[hx - 0.02, 1.165, 0.16], [hx + 0.05, 1.19, 0.21], [hx + 0.08, 1.24, 0.24]], 0.0095, 8); k.caixa('cromo', 0.135, 0.105, 0.045, hx + 0.09, 1.282, 0.25, 0.022); k.placa('refletor', 0.115, 0.085, 0.014, 0.006, hx + 0.09, 1.282, 0.225);
      });
      lado(k, 'scoutII', 0.245, 0.053, X + 0.004, 0.99, -1.83); lado(k, 'ih', 0.062, 0.075, X + 0.003, 0.81, 0.67); k.risco([[-1.9, 0.86], [-1.9, 0.73], [-2.03, 0.73], [-2.03, 0.86], [-1.9, 0.86]], hx + 0.004);
      travessa(k, { hx, cint, ombro: om, tomba: tb }, 0.135, 0.12, cint + 0.052, cint + 0.376, 0.011, 'preto'); antena(k, -0.72, 1.215, 0.7, 0.7); funda(k, e, e.r0 + 0.12); k.tubo('ferro', [-0.55, 0.42, -1.85], [-0.66, 0.38, -2.16], 0.028, 14);
    },
    mais: { estL: [0.46, 0.62 + e.raio, -1.7], estLado: 1, pisoR: 0.6, corTeto: 'creme', corLado: 'creme', banco: 0 },
  };
  return jipao(k, e, D);
}

// ---------------------------------------------------------------- Dodge Power Wagon W200 1976: grade de quatro quadros, para-lamas estufados e as cinco luzes no teto
function w200(k, e) {
  const hx = 1.0, cint = 1.4, om = 0.085, tb = 0.32, DODGE = p => [['D', -2 * p], ['O', -p], ['D', 0], ['G', p], ['E', 2 * p]];
  const L = picape(k, e, { hx, xo: 1.022, cs: 1, piso: 0.6, cint, teto: 2.0, zt: -2.8, zc: -0.41, zs: 0.6, zp0: 1.06, porta: 0.84, meio: -0.255, maca: 1.312, puxa: 'cromo', borda: 1.398, lb: 1.6, F: 2.52, yb: 0.7, yf: 0.78, yp: 0.66, rx: e.r0 + 0.075, ry: e.r0 + 0.14, rec: 0.02, junta: 0.9, estribo: 0, bojo: 0.05, antena: 0, espelho: 0,
    pk: 0.08, dh: 0.036, dr: 0.016, ombro: om, tomba: tb, rr: 0.085, jr: 0.05, jt: 0.085, jan: [[-0.19, 0.8, 0.02, 'A']], vela: 0, colA2: 0.085, bA: 0.12, bT: 0.05, vig: [0.84, 0.13, 0.86], friso: 'cromo',
    nariz: { z: 2.44, bow: 0.02, R: 0.09, Rz: 0.11, perfil: [[0.55, -0.05], [0.8, -0.03], [0.92, -0.004], [1.1, 0], [1.26, -0.006], [1.34, -0.04]] },
    capo: { base: [[0, 1.452], [0.5, 1.446], [0.8, 1.424], [1.0, 1.38]], topo: [[0, 1.318], [0.5, 1.314], [0.8, 1.302], [1.0, 1.262]], cai: 2.4, res: (t, v) => 0.012 * (1 - v ** 6) * (Math.exp(-((t / 0.06) ** 2)) + Math.exp(-(((t - 0.4) / 0.05) ** 2))) }, vincos: [[1.215, 0.012, 0, 0.05], [0.9, 0.016, 0, 0.045]],
    frente(x) {
      const { C, pc0, simples } = x, W = 0.945, G = molda(x, meio([[W, 1.282], [W, 0.896]]), 0.06), N = molda(x, meio([[W - 0.03, 1.258], [W - 0.03, 0.922]]), 0.045);
      // cova preta com moldura prateada; dentro dela, a barra cromada que abraça os quatro quadros da grade
      C.pel('radiador', G, -0.1, -0.06, { ch: 0.001 }); C.pel('prata', G, -0.04, 0.012, { ch: 0.008, furos: [N] }); aro(C, 'cromo', N, 0.007, -0.05, 0.016, 0.004);
      for (let i = 0; i < 6; i++) for (const y of [1.238, 0.944]) C.pel('grafite', quad(-0.62, 0.62, y - 0.003 + (i - 2.5) * 0.0045, y - 0.002 + (i - 2.5) * 0.0045, 0.0004), -0.06, -0.03, { ch: 0.0006 });
      const V = [[-0.6, -0.034], [0.034, 0.6]].flatMap(([a, b]) => [[1.112, 1.206], [0.976, 1.07]].map(([p, q]) => quad(a, b, p, q, 0.014))); C.pel('prata', quad(-0.634, 0.634, 0.952, 1.23, 0.024), -0.05, 0.004, { ch: 0.008, furos: V }); for (const q of V) aro(C, 'cromo', q, 0.005, -0.03, 0.009, 0.003);
      k.par(() => { for (const y of [1.159, 1.023]) { C.pel('cromo', quad(0.036, 0.598, y - 0.0045, y + 0.0045, 0.002), -0.045, -0.004, { ch: 0.002 }); for (const u of [0.222, 0.41]) C.pel('cromo', quad(u - 0.0035, u + 0.0035, y - 0.045, y + 0.045, 0.001), -0.045, -0.008, { ch: 0.002 }); for (let i = -4; i <= 4; i++) C.pel('grafite', quad(0.038, 0.596, y + i * 0.0098 - 0.0012, y + i * 0.0098 + 0.0012, 0.0004), -0.055, -0.026, { ch: 0.0006 }); }
        // farol redondo no seu quadro prateado
        const c = 0.768, y = 1.09, Q = quad(0.65, 0.888, 0.962, 1.218, 0.024); C.pel('prata', Q, -0.05, -0.006, { ch: 0.006, furos: [cir(c, y, 0.104)] }); aro(C, 'cromo', cir(c, y, 0.107), 0.006, -0.03, 0.002, 0.003); C.em3(c, y, -0.02, () => k.farolR(0, 0, 0, 0.096)); for (const [a, b] of [[-1, 1], [1, -1]]) C.em3(c + a * 0.085, y + b * 0.108, -0.006, () => k.domo('cromo', 0, 0, 0, 0.0065, 0.004, 1));
        // pisca âmbar e a boca de ar de baixo
        const T = quad(0.672, 0.874, 0.818, 0.874, 0.018); C.pel('ambar', T, -0.03, 0.012, { ch: 0.008 }); aro(C, 'cromo', T, 0.006, -0.02, 0.01, 0.003); C.pel('radiador', quad(0.022, 0.59, 0.826, 0.872, 0.02), -0.02, 0.004, { ch: 0.001 }); });
      C.pel('cromo', quad(-0.014, 0.014, 0.975, 1.207, 0.004), 0, 0.014, { ch: 0.004 });
      fachada(x, { furos: [N], doMeio: [] }); letras(C, DODGE(0.133), 1.302 - 0.004, 0.052, 0.032, 0.02);
      if (!pc0) return simples();
      // para-choque cromado que afina para as pontas, com a cova da placa e os quatro parafusos
      const u = C.uq + 0.115; C.pel('cromo', mole(meio([[u, 0.806], [u - 0.012, 0.73], [u - 0.075, 0.59], [0.5, 0.578]]), [0.02, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.02]), -0.05, 0.088, { ch: 0.02 }); C.fio('cromo', [[-u + 0.03, 0.722], [-0.2, 0.722]], 0.006, 0.088); C.fio('cromo', [[0.2, 0.722], [u - 0.03, 0.722]], 0.006, 0.088); C.pel('cromo', mole(meio([[0.2, 0.755], [0.178, 0.6]]), 0.014), 0.07, 0.098, { ch: 0.006 });
      k.par(() => { for (const y of [0.752, 0.64]) parafuso(k, C, 0.44, y, 0.088); k.caixa('ferro', 0.06, 0.1, 0.24, 0.42, 0.66, C.zq - 0.02, 0.01); }); C.adesivo('placa', e.m.guincho === 'gu0' ? 0 : -0.55, 0.68, 0.34, 0.11, 0.1);
    },
    tras(x) {
      const { B } = x, a = B.ux(0.872), f = B.uq + 0.04; tampa(x, { y0: 0.72, u: B.ux(0.845), alca: 'preto', degrau: 'cromo' });
      { const m = (a + f) / 2 - 0.004; lanterna(x, quad(a, f, 0.935, 1.265, 0.018), [[m, 1.2, 0.08, 0.09, 0.035, 'B'], [m, 1.105, 0.08, 0.08, 0.03, 'V'], [m, 1.01, 0.08, 0.1, 0.03, 'V']], { y0: 0.7, u: B.ux(0.845) + 0.008 }); k.par(() => aro(B, 'cromo', quad(a, f, 0.935, 1.265, 0.018), 0.007, 0, 0.02, 0.004)); }
      letras(B, DODGE(0.27), 1.04, 0.12, 0.115, 0.014, 'creme', -1);
      k.par(() => {
        k.placa('cromo', 0.165, 0.05, 0.014, 0.01, hx + 0.012, 0.795, 2.24, PI / 2); k.caixa('ambar', 0.012, 0.034, 0.142, hx + 0.02, 0.795, 2.24, 0.006); k.placa('cromo', 0.12, 0.046, 0.014, 0.008, hx + 0.012, 0.795, -2.64, PI / 2); k.caixa('freio', 0.012, 0.03, 0.1, hx + 0.02, 0.795, -2.64, 0.005);
        for (const z of [-0.62, -1.62, -2.6]) k.caixa('radiador', 0.05, 0.012, 0.085, hx - 0.045, 1.418, z, 0.003); k.tubo('cromo', [hx, 1.235, -0.17], [hx + 0.012, 1.235, -0.17], 0.013, 12);
        for (let i = 0; i < 22; i++) k.caixa('radiador', 0.013, 0.004, 0.04, 0.02 + i * 0.026, 1.456 - (i / 21) ** 2 * 0.012, 1.12, 0.002);
        k.caixa('preto', 0.3, 0.1, 0.5, 0.6, 0.62, 0.05, 0.02);
        // espelho de reboque: tripé cromado e cabeça alta
        if (e.m.retro === 're1') return k.espelhoR([hx, 1.34, 0.56], [hx + 0.17, 1.54, 0.58]); const X = hx + 0.2; k.fio('cromo', [[hx - 0.004, 1.19, 0.73], [hx + 0.07, 1.3, 0.62], [hx + 0.1, 1.38, 0.54]], 0.0095, 8); k.fio('cromo', [[hx - 0.004, 1.19, 0.34], [hx + 0.07, 1.3, 0.47], [hx + 0.1, 1.38, 0.54]], 0.0095, 8); k.fio('cromo', [[hx + 0.1, 1.37, 0.54], [hx + 0.13, 1.46, 0.53], [X, 1.49, 0.52]], 0.0105, 8); for (const z of [0.73, 0.34]) k.placa('cromo', 0.04, 0.05, 0.01, 0.01, hx + 0.004, 1.185, z, PI / 2); k.caixa('cromo', 0.165, 0.235, 0.055, X + 0.02, 1.5, 0.52, 0.03); k.placa('refletor', 0.14, 0.205, 0.022, 0.006, X + 0.02, 1.5, 0.49);
      });
      lado(k, 'power', 0.31, 0.147, hx + 0.014, 1.17, 1.05); lampadas(k, 1.985, 0.46, 0.57, 'ambar'); travessa(k, { hx, cint, ombro: om, tomba: tb }, 0.5, 0.42, 1.42, 1.86, 0.012, 'preto'); antena(k, -0.86, 1.42, 1.1, 0.95); leito(k, hx - 0.05, -0.56, -2.74, 0.985);
      // boca do tanque redonda na caçamba, com a fenda da tampa
      k.tubo('cromo', [hx, 1.115, -1.03], [hx + 0.02, 1.115, -1.03], 0.052, 26); k.caixa('grafite', 0.006, 0.01, 0.085, hx + 0.021, 1.115, -1.03, 0.002);
      k.tubo('ferro', [-0.62, 0.56, -2.2], [-0.8, 0.52, -2.62], 0.034, 16); k.caixa('preto', 0.1, 0.1, 0.2, 0, 0.58, -2.9, 0.01); k.domo('cromo', 0, 0.63, -2.98, 0.028, 0.03);
      k.caixa('ferro', 0.34, 0.3, 0.2, 0.1, 0.62, -0.32, 0.04); k.tubo('ferro', [0, 0.66, 0.05], [0.04, 0.64, -0.24], 0.03, 12); k.caixa('preto', 1.0, 0.07, 0.09, 0, 0.8, -0.32, 0.01);
      // antes da pintura ela ainda veste a farda: o nome na porta e o giroflex no teto
      if (e.velho && !e.velho.pintura) { lado(k, 'bombeiros', 0.74, 0.2, hx + 0.013, 1.08, 0.3); k.caixa('preto', 0.3, 0.05, 0.22, 0, 2.02, 0.2, 0.02); k.tubo('freio', [0, 2.03, 0.2], [0, 2.17, 0.2], 0.085, 24); k.domo('freio', 0, 2.165, 0.2, 0.083, 0.04); }
    },
    mais: { largo: 1, banco: 0.11, estBaixo: -2.45 }, corTeto: 'creme',
  });
  return L;
}

export const LENDAS3 = { scout, w200 };
