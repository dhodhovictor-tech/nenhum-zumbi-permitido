// Utilitários clássicos: F-1000, D-20, Cherokee XJ, CBT Javali, JPX Montez e a gaiola tubular.
// Medidas em metros a partir do chão, tiradas dos desenhos de frente e de lado; +z é a frente, +x a esquerda.
import * as THREE from 'three';
import { picape, jipao, meio, mole, molda, fachada, topoDe, fundo, aro, barras, tampa, quina, lanterna } from './picapes.js';
import { caminho, secao, poli } from './carrocerias.js';
import { aco, lado, antena, lampadas, espelhao, leito } from './pesadas.js';
import { cir, parafuso } from './lendas2.js';

const PI = Math.PI;
// quebra-vento: a travessa em pé que separa o vidrinho da frente
const travessa = (k, D, z0, z1, y0, y1, r = 0.011) => k.par(() => { const X = y => D.hx - (D.ombro ?? 0.05) + 0.002 - (D.tomba ?? 0.2) * (y - D.cint); k.fio('plastico', [[X(y0), y0, z0], [X(y1), y1, z1]], r, 6); });
// friso de borracha em pedaços, com a linha clara no meio
const friso = (k, x, y, h, L, m = 'plastico', luz = 'cinza') => k.par(() => { for (const [a, b] of L) { k.caixa(m, 0.018, h, Math.abs(b - a), x, y, (a + b) / 2, 0.007); if (luz) k.caixa(luz, 0.006, h * 0.16, Math.abs(b - a) - 0.03, x + 0.0075, y, (a + b) / 2, 0.002); } });

// ---------------------------------------------------------------- Ford F-1000 Super Série 4x4 (1995): farol e pisca na mesma altura, grade preta e a faixa no costado
function f1000(k, e) {
  const hx = 0.955, sup = e.m.faixa === 'fx6', q4 = (a, b, y0, y1, r) => mole([[a, y1], [b, y1], [b, y0], [a, y0]], r);
  return picape(k, e, { hx, xo: 0.985, cs: 1, piso: 0.56, cint: 1.345, teto: 1.92, zt: -2.68, zc: -0.47, zs: 0.4, zp0: 1.06, porta: 0.8, meio: -0.35, maca: 1.225, puxa: 'preto', borda: 1.36, lb: 1.58, F: 2.36, yb: 0.72, yf: 0.8, yp: 0.68, rx: e.r0 + 0.09, ry: e.r0 + 0.1, rec: 0.02, junta: 0.93, estribo: 0, bojo: 0.035, escultura: { quina: 0.45, largo: 0.65 }, antena: 0, espelho: 0, barra: 'preto', barraY: 1.86,
    pk: -0.02, dh: 0.04, dr: 0.012, ombro: 0.045, tomba: 0.2, rr: 0.07, jr: 0.04, jt: 0.06, jan: [[-0.24, 0.8, 0.01, 'A']], vela: 0, colA2: 0.085, bA: 0.1, vig: [0.8, 0.14, 0.84],
    nariz: { z: 2.24, bow: 0.025, R: 0.1, Rz: 0.12, perfil: [[0.5, -0.06], [0.585, 0.03], [0.76, -0.002], [0.85, 0], [1.1, 0], [1.21, -0.015]] },
    capo: { base: [[0, 1.39], [0.5, 1.385], [0.8, 1.36], [0.955, 1.325]], topo: [[0, 1.235], [0.5, 1.23], [0.8, 1.215], [0.955, 1.185]], cai: 2.6, res: (t, v) => 0.014 * Math.exp(-(((t - 0.6) / 0.05) ** 2)) * (1 - v ** 6) }, vincos: [[1.235, 0.012, 0, 0.045], [0.72, 0.008, 0, 0.05]],
    frente(x) {
      const { C, pc0, simples } = x, a = 0.6, b = 0.805, c = C.uq + 0.075, y0 = 0.962, y1 = 1.196, L = molda(x, [[a, y1], [b, y1], [b, y0], [a, y0]], 0.012), Q = molda(x, [[b + 0.008, y1], [C.uq - 0.06, y1 - 0.006], [c, y1 - 0.034], [c, y0], [b + 0.008, y0]], 0.012), G = molda(x, meio([[a - 0.012, 1.2], [a - 0.012, 0.885]]), 0.012);
      k.par(() => {
        // farol: copo espelhado fundo, lâmpada no meio e a lente riscada
        C.pel('refletor', L, -0.07, -0.05, { ch: 0.001 }); C.forro('refletor', L, 0.02, -0.05, -0.004); C.em3((a + b) / 2, (y0 + y1) / 2, -0.03, () => k.farolQ(0, 0, 0, b - a - 0.03, y1 - y0 - 0.03, 'cromo', 0.014)); C.pel('vidro', L, -0.004, 0.006, { ch: 0.006 }); C.moldura(L, 'plastico', 0.005);
        // pisca que dobra a quina, com gomos deitados
        C.pel('ambar', Q, -0.03, 0.006, { ch: 0.007 }); for (let i = 1; i < 10; i++) C.pel('ambar', q4(b + 0.022, c - 0.014, y0 + i * 0.0185, y0 + i * 0.0185 + 0.0035, 0.001), 0, 0.0085, { ch: 0.001 }); C.pel('ambar', q4(C.uq - 0.05, C.uq - 0.046, y0 + 0.012, y1 - 0.045, 0.001), 0, 0.01, { ch: 0.001 }); C.moldura(Q, 'plastico', 0.005);
      });
      // grade preta: moldura grossa, quatro travessas deitadas, as colunas recuadas e o oval azul
      fundo(C, G, 0); aro(C, 'preto', G, 0.024, -0.05, 0.016, 0.007); for (const u of [-0.45, -0.3, -0.15, 0, 0.15, 0.3, 0.45]) C.pel('plastico', q4(u - 0.005, u + 0.005, 0.9, 1.19, 0.001), -0.07, -0.022, { ch: 0.002 });
      for (const y of [1.137, 1.074, 1.011, 0.948]) { C.pel('preto', mole(meio([[a - 0.03, y + 0.0125], [a - 0.03, y - 0.0125]]), 0.004), -0.055, 0.004, { ch: 0.006 }); C.pel('plastico', mole(meio([[a - 0.03, y - 0.012], [a - 0.03, y - 0.019]]), 0.001), -0.06, -0.012, { ch: 0.001 }); }
      C.pel('cromo', cir(0, 1.043, 0.1).map(([u, y]) => [u, 1.043 + (y - 1.043) * 0.43]), -0.02, 0.014, { ch: 0.004 }); C.adesivo('fordOval', 0, 1.043, 0.19, 0.076, 0.0165);
      fachada(x, { furos: [L, Q], doMeio: [G] });
      if (!pc0) return simples();
      // para-choque de aço preto: aba em cima, cara chanfrada, pontas que fecham para trás e os parafusos
      const u = C.uq + 0.2; C.pel('preto', mole(meio([[u, 0.83], [u + 0.004, 0.752], [u - 0.07, 0.6], [0.5, 0.572]]), 0.02), -0.05, 0.1, { ch: 0.02 }); C.pel('preto', mole(meio([[u + 0.002, 0.822], [u + 0.004, 0.728]]), 0.014), 0.06, 0.116, { ch: 0.014 }); C.fio('plastico', [[-u + 0.02, 0.722], [u - 0.02, 0.722]], 0.004, 0.103);
      k.par(() => { for (const [q, y] of [[0.36, 0.655], [0.47, 0.655], [0.85, 0.665], [0.7, 0.775]]) parafuso(k, C, q, y, y > 0.72 ? 0.116 : 0.1); k.caixa('preto', 0.05, 0.1, 0.26, 0.42, 0.68, C.zq + 0.05, 0.01); C.fio('plastico', [[C.uq + 0.06, 0.8], [C.uq + 0.06, 0.62]], 0.003, 0.108); }); C.adesivo('placa', e.m.guincho === 'gu0' ? 0 : -0.5, 0.655, 0.38, 0.12, 0.128);
    },
    tras(x) {
      const { B } = x, a = B.ux(0.855), f = B.uq + 0.07; tampa(x, { y0: 0.66, u: B.ux(0.82), alca: 'preto', degrau: 'preto' }); { const m = B.ux(0.915); lanterna(x, mole([[a, 1.225], [f, 1.225], [f, 0.885], [a, 0.885]], 0.016), [[m, 1.135, 0.1, 0.12, 0.044, 'V'], [m, 1.02, 0.1, 0.08, 0.034, 'V'], [m, 0.928, 0.1, 0.06, 0.026, 'B']], { y0: 0.66, u: B.ux(0.82) + 0.008 }); } B.pel('lata', mole(meio([[0.72, 1.14], [0.72, 0.86]]), 0.03), 0, 0.01, { ch: 0.008 }); k.decal('fordE', 0.62, 0.17, 0, 0.99, -2.695, PI);
      lado(k, 'f1000E', 0.235, 0.062, hx + 0.012, 1.262, 1.0); if (!sup) friso(k, hx + 0.012, 0.815, 0.05, [[1.0, 0.82], [0.78, -0.33], [-0.36, -0.44], [-0.5, -0.98], [-2.02, -2.55]]);
      travessa(k, { hx, cint: 1.345, ombro: 0.045, tomba: 0.2 }, 0.37, 0.33, 1.365, 1.79); antena(k, -0.84, 1.34, 0.98, 0.8); leito(k, hx - 0.05, -0.55, -2.62, 0.79);
      // tampinha comprida do tanque, na esquerda
      k.risco([[-2.29, 1.05], [-2.3, 1.08], [-2.325, 1.095], [-2.35, 1.08], [-2.36, 1.05], [-2.36, 0.93], [-2.35, 0.9], [-2.325, 0.885], [-2.3, 0.9], [-2.29, 0.93], [-2.29, 1.05]], hx + 0.006);
      k.par(() => {
        k.caixa('plastico', 0.09, 0.018, 2.12, hx - 0.05, 1.375, -1.57, 0.008);
        // ganchos da lona por fora da caçamba
        for (const z of [-0.66, -1.5, -2.46]) { k.placa('preto', 0.075, 0.03, 0.012, 0.005, hx + 0.006, 1.315, z, PI / 2); k.fio('preto', [[hx + 0.006, 1.315, z - 0.02], [hx + 0.03, 1.31, z - 0.03], [hx + 0.034, 1.33, z - 0.055]], 0.008, 6); }
        // estribo largo de tubo, com as pontas dobradas para dentro
        const X = hx + 0.075, S = [[X - 0.16, 0.5, 0.92], [X - 0.05, 0.476, 0.84], [X, 0.47, 0.7], [X, 0.47, -0.72], [X - 0.05, 0.476, -0.86], [X - 0.16, 0.5, -0.94]]; k.fio('preto', S, 0.042, 12); k.fio('preto', S.map(([a, y, z]) => [a - 0.085, y - 0.002, z * 0.96]), 0.032, 10); k.caixa('plastico', 0.12, 0.012, 1.42, X - 0.045, 0.507, -0.01, 0.005); for (let i = 0; i < 17; i++) k.caixa('radiador', 0.105, 0.005, 0.02, X - 0.045, 0.514, -0.01 + (i - 8) * 0.082, 0.002); for (const z of [0.66, 0, -0.7]) k.tubo('preto', [hx - 0.32, 0.56, z], [X - 0.06, 0.47, z], 0.016, 8);
        // para-barro de trás
        k.caixa('plastico', 0.24, 0.27, 0.012, 0.82, 0.56, -2.2, 0.004);
        // espelho preto alto, no pé triangular da porta
        if (e.m.retro === 're1') return k.espelhoR([hx, 1.27, 0.4], [hx + 0.15, 1.47, 0.42]);
        k.loft('plastico', [[0.375, 0.7], [0.4, 1], [0.44, 1], [0.462, 0.7]].map(([z, f]) => ({ z, p: [[hx - 0.012, 1.262 - 0.012 * f], [hx + 0.014, 1.262 - 0.02 * f], [hx + 0.1, 1.372], [hx + 0.215, 1.372 + 0.01 * f], [hx + 0.215, 1.372 + 0.026 * f], [hx - 0.012, 1.372 + 0.026 * f]] })), 0.6);
        k.caixa('plastico', 0.176, 0.244, 0.085, hx + 0.152, 1.505, 0.425, 0.034); k.caixa('plastico', 0.146, 0.21, 0.03, hx + 0.152, 1.505, 0.472, 0.013); k.placa('refletor', 0.148, 0.212, 0.022, 0.006, hx + 0.152, 1.505, 0.372);
      });
      k.tubo('ferro', [-0.62, 0.5, -2.1], [-0.78, 0.46, -2.42], 0.032, 16); k.caixa('preto', 0.1, 0.1, 0.18, 0, 0.56, -2.76, 0.01); k.domo('cromo', 0, 0.62, -2.84, 0.028, 0.03);
    },
    mais: { largo: 1, banco: 0.08, ...(e.frete || e.bagagem ? {} : { estBaixo: 0, estL: [0.3, 0.8 + e.raio, -0.78] }) }, corTeto: 'lata',
  });
}

// ---------------------------------------------------------------- Chevrolet D-20 4x4 (1992 a 1996): cara reta com a barra no meio da grade
function d20(k, e) {
  const hx = 0.95;
  return picape(k, e, { hx, xo: 0.985, cs: 1, piso: 0.5, cint: 1.29, teto: 1.89, zt: -2.84, zc: -0.45, zs: 0.46, zp0: 1.16, porta: 0.83, meio: -0.3, maca: 1.185, puxa: 'preto', borda: 1.305, lb: 1.56, F: 2.47, yb: 0.6, yf: 0.68, yp: 0.6, rx: e.r0 + 0.1, ry: e.r0 + 0.105, rec: 0.02, junta: 0.92, estribo: 0, bojo: 0.04, escultura: { quina: 0.55, largo: 0.7 }, antena: 0, espelho: 0,
    pk: 0, dh: 0.05, dr: 0.012, ombro: 0.045, tomba: 0.22, rr: 0.08, jr: 0.05, jt: 0.06, jan: [[-0.22, 0.84, 0.03, 'A']], vela: 0, colA2: 0.09, bA: 0.13, vig: [0.8, 0.14, 0.84],
    nariz: { z: 2.37, bow: 0.05, R: 0.14, Rz: 0.16, perfil: [[0.4, 0], [0.7, 0], [1.05, 0], [1.17, -0.03]] },
    capo: { base: [[0, 1.325], [0.5, 1.315], [0.8, 1.29], [0.95, 1.265]], topo: [[0, 1.15], [0.5, 1.145], [0.8, 1.13], [0.95, 1.105]], cai: 2.4, res: (t, v) => 0.018 * Math.exp(-(((t - 0.55) / 0.08) ** 2)) * (1 - v ** 6) }, vincos: [[1.2, 0.012, 0, 0.05], [0.62, 0.008, 0, 0.05]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, W = fr + 0.075, P = molda(x, meio([[W, 1.092], [W, 0.752]]), 0.018), a = 0.545, b = 0.885;
      // moldura preta de ponta a ponta com quatro lentes de cada lado
      C.pel('radiador', P, -0.09, -0.07, { ch: 0.001 }); k.par(() => C.pel('radiador', mole([[b, 1.09], [W - 0.003, 1.09], [W - 0.003, 0.755], [b, 0.755]], 0.01), -0.03, 0.009, { ch: 0.002 })); aro(C, 'preto', P, 0.016, -0.06, 0.016, 0.006); C.folha('tela', -a, a, 0.765, 1.08, -0.066);
      for (let i = 1; i < 26; i++) { const u = -a + i * a / 13; C.pel('plastico', [[u - 0.003, 1.078], [u + 0.003, 1.078], [u + 0.003, 0.766], [u - 0.003, 0.766]], -0.065, -0.02, { ch: 0.001 }); } for (const y of [1.045, 1.005, 0.852, 0.812]) barras(C, 'plastico', [[y, a]], 0.007, -0.065, -0.012, 0.002);
      barras(C, 'preto', [[0.925, W - 0.004]], 0.05, -0.065, 0.014, 0.006); C.adesivo('gravata', 0, 0.925, 0.2, 0.071, 0.018);
      k.par(() => { const cx = (y0, y1, olhos) => { const L = mole([[a + 0.01, y1], [b, y1], [b, y0], [a + 0.01, y0]], 0.008); C.pel('refletor', L, -0.06, -0.03, { ch: 0.001 }); for (const [u, r] of olhos) C.em3(u, (y0 + y1) / 2, -0.03, () => k.farolQ(0, 0, 0, r * 2, y1 - y0 - 0.025, 'cromo', 0.01)); C.pel('vidro', L, -0.004, 0.006, { ch: 0.004 }); C.moldura(L, 'plastico', 0.004); };
        cx(0.957, 1.072, [[0.635, 0.07], [0.795, 0.075]]); cx(0.776, 0.893, [[0.715, 0.15]]);
        for (const [y0, y1] of [[0.957, 1.072], [0.776, 0.893]]) { C.pel('ambar', mole([[b + 0.01, y1], [W - 0.014, y1], [W - 0.014, y0], [b + 0.01, y0]], 0.008), -0.05, 0.014, { ch: 0.006 }); } });
      fachada(x, { doMeio: [molda(x, meio([[fr - 0.002, 1.09], [fr - 0.002, 0.754]]), 0.002)] }); if (!pc0) return simples();
      const u = C.uq + 0.24; C.pel('grafite', mole(meio([[u, 0.7], [u, 0.52], [C.uq, 0.455], [0.5, 0.45]]), 0.02), -0.05, 0.1, { ch: 0.02 }); C.pel('plastico', mole(meio([[u + 0.003, 0.705], [u + 0.003, 0.64]]), 0.012), 0.05, 0.118, { ch: 0.012 }); C.adesivo('placa', 0, 0.565, 0.36, 0.112, 0.104);
    },
    tras(x) {
      const { B } = x, a = B.ux(0.845), f = B.uq + 0.1; tampa(x, { y0: 0.6, u: B.ux(0.81), degrau: 'grafite' }); quina(x, mole([[a, 1.145], [f, 1.145], [f, 0.8], [a, 0.8]], 0.016), { y0: 0.6, u: B.ux(0.81) + 0.008, pisca: mole([[a + 0.012, 1.128], [f - 0.012, 1.128], [f - 0.012, 1.055], [a + 0.012, 1.055]], 0.006), re: mole([[a + 0.012, 0.88], [f - 0.012, 0.88], [f - 0.012, 0.815], [a + 0.012, 0.815]], 0.006) }); B.adesivo('chevrolet', 0, 0.98, 0.95, 0.125, 0.008);
      lado(k, 'd20', 0.24, 0.067, hx + 0.014, 1.105, 0.99); lado(k, 'x4', 0.16, 0.086, hx + 0.014, 1.035, 0.99); friso(k, hx + 0.012, 0.712, 0.055, [[1.07, 0.85], [0.82, -0.28], [-0.31, -0.43], [-0.47, -1.08], [-2.15, -2.7]]);
      travessa(k, { hx, cint: 1.29, ombro: 0.045, tomba: 0.22 }, 0.46, 0.4, 1.31, 1.76); leito(k, hx - 0.05, -0.53, -2.78, 0.74); if (e.m.retro === 're1') k.par(() => k.espelhoR([hx, 1.24, 0.5], [hx + 0.14, 1.43, 0.52])); else espelhao(k, hx - 0.02, 1.43, 0.56, { w: 0.13, h: 0.2, braco: 0.1, pisca: 0 }); antena(k, -0.84, 1.28, 1.0, 0.75);
      k.par(() => { k.caixa('plastico', 0.09, 0.018, 2.3, hx - 0.05, 1.32, -1.66, 0.008); for (const z of [-0.62, -2.72]) k.caixa('lata', 0.012, 0.6, 0.02, hx + 0.003, 0.98, z, 0.004); });
      k.tubo('ferro', [-0.64, 0.45, -2.3], [-0.8, 0.41, -2.62], 0.032, 16); k.caixa('preto', 0.1, 0.1, 0.18, 0, 0.5, -2.92, 0.01); k.domo('cromo', 0, 0.56, -3.0, 0.028, 0.03);
    },
    mais: { largo: 1, banco: 0.06 }, corTeto: 'lata',
  });
}

// ---------------------------------------------------------------- Jeep Cherokee Sport 4.0 (1997 a 2001)
function cherokee(k, e) {
  const hx = 0.835;
  return jipao(k, e, { hx, xo: 0.895, aba: 0, antena: 0, piso: 0.43, cint: 1.115, teto: 1.625, zt: -2.12, zp0: 0.8, zs: 0.24, porta: 0.67, meio: -0.32, fundo: -1.1, banco2: -0.78, maca: 0.99, puxa: 'preto', lb: 1.4, F: 1.99, yb: 0.55, yf: 0.64, rx: e.r0 + 0.095, ry: e.r0 + 0.09, espelho: 'plastico', esp: [0.105, 0.08, 0.085], estribo: 0, junta: 0.9, rec: 0.02, estX: 0, estY: 0.9, piscaR: 0,
    pk: -0.8, dh: 0.05, dr: 0.02, tomba: 0.2, rr: 0.05, zT: -1.84, ombro: 0.035, jan: [[-0.27, 0.6, 0, 'A'], [-1.05, -0.38, 0, 0], [-1.87, -1.13, 0.1, 0]], colA2: 0.08, vela: 0, jt: 0.045, jr: 0.022, colB: 0, vig: [0.84, 0.12, 0.86], rack: 0,
    nariz: { z: 1.86, bow: 0.025, R: 0.07, Rz: 0.09, perfil: [[0.3, 0], [0.7, 0], [0.97, 0], [1.02, -0.02]] }, rabo: { R: 0.08, Rz: 0.08 },
    capo: { base: [[0, 1.16], [0.5, 1.15], [0.7, 1.13], [0.835, 1.095]], topo: [[0, 1.02], [0.45, 1.015], [0.7, 1.0], [0.835, 0.975]], cai: 2.4, res: (t, v) => 0.016 * Math.exp(-(((t - 0.62) / 0.05) ** 2)) * (1 - v ** 6) }, vincos: [[1.045, 0.009, 0, 0.035], [0.5, 0.008, 0, 0.04]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, L = mole([[0.515, 0.945], [0.735, 0.945], [0.735, 0.775], [0.515, 0.775]], 0.016), Q = mole([[0.515, 0.762], [0.735, 0.762], [0.735, 0.7], [0.515, 0.7]], 0.012), M = mole([[fr + 0.03, 0.89], [fr + 0.075, 0.89], [fr + 0.075, 0.7], [fr + 0.03, 0.7]], 0.01), F = [...Array(4)].map((_, i) => mole([[0.018 + i * 0.121, 0.95], [0.102 + i * 0.121, 0.95], [0.102 + i * 0.121, 0.7], [0.018 + i * 0.121, 0.7]], 0.014));
      fundo(C, meio([[0.49, 0.97], [0.49, 0.68]]), 0);
      k.par(() => { C.pel('refletor', L, -0.055, -0.035, { ch: 0.001 }); C.em3(0.625, 0.86, -0.012, () => k.farolQ(0, 0, 0, 0.185, 0.135, 'cromo', 0.016)); C.moldura(L, 'plastico', 0.006); C.pel('ambar', Q, -0.03, 0.006, { ch: 0.006 }); C.moldura(Q, 'plastico', 0.004); C.pel('ambar', M, -0.02, 0.008, { ch: 0.006 }); for (const f of F) { C.moldura(f, 'lata', 0.006); const c = (f[0][0] + f[Math.floor(f.length / 2)][0]) / 2; C.pel('plastico', [[c - 0.003, 0.945], [c + 0.003, 0.945], [c + 0.003, 0.705], [c - 0.003, 0.705]], -0.07, -0.02, { ch: 0.001 }); } for (let i = 0; i < 6; i++) barras(C, 'plastico', [[0.925 - i * 0.04, 0.47]], 0.005, -0.072, -0.04, 0.001); });
      fachada(x, { furos: [L, Q, M, ...F], ...(pc0 ? { baixo: [[0.6, 0.55]], fim: 0.55 } : {}) }); { const n = k.P.decal.length; k.decal('jeepP', 0.17, 0.068, 0, 0, 0); for (const g of k.P.decal.slice(n)) { g.rotateX(-0.75); g.translate(0, 1.017, 1.835); } }
      if (!pc0) return simples();
      // para-choque de três partes: pontas cinza, meio na cor do carro
      const u = fr + 0.27; C.pel('grafite', mole(meio([[u, 0.655], [u, 0.49], [fr + 0.03, 0.385], [0.45, 0.375]]), 0.025), -0.04, 0.1, { ch: 0.022 }); C.pel('lata', mole(meio([[0.43, 0.612], [0.43, 0.43]]), 0.012), 0.08, 0.118, { ch: 0.012 }); C.pel('grafite', mole(meio([[0.44, 0.664], [0.44, 0.626]]), 0.012), 0.08, 0.128, { ch: 0.012 });
      k.par(() => { C.pel('grafite', mole([[0.44, 0.664], [0.545, 0.664], [0.545, 0.4], [0.44, 0.4]], 0.02), 0.08, 0.128, { ch: 0.014 }); C.pel('radiador', mole([[0.58, 0.5], [0.74, 0.5], [0.74, 0.43], [0.58, 0.43]], 0.012), 0.09, 0.104, { ch: 0.002 }); C.em3(0.66, 0.465, 0.104, () => k.farolQ(0, 0, 0, 0.12, 0.05, 'cromo', 0.012)); });
    },
    tras({ k, B, pb }) {
      const f = B.uq, a = B.ux(0.73), g = B.ux(0.66), T = 0.995;
      B.fio('radiador', [[-g, 1.1], [-g, 0.67], [g, 0.67], [g, 1.1]], 0.004, 0.003); k.par(() => { const L = mole([[a, T], [f + 0.08, T], [f + 0.08, 0.695], [a, 0.695]], 0.012); B.pel('preto', L, -0.01, 0.01, { ch: 0.002 }); B.pel('freio', mole([[a + 0.008, T - 0.008], [f + 0.072, T - 0.008], [f + 0.072, 0.85], [a + 0.008, 0.85]], 0.008), 0.004, 0.022); B.pel('ambar', mole([[a + 0.008, 0.785], [f + 0.072, 0.785], [f + 0.072, 0.703], [a + 0.008, 0.703]], 0.008), 0.004, 0.022); B.pel('branco', mole([[a + 0.008, 0.844], [f + 0.072, 0.844], [f + 0.072, 0.791], [a + 0.008, 0.791]], 0.006), 0.004, 0.022); });
      B.pel('plastico', mole(meio([[0.3, 0.87], [0.3, 0.7]]), 0.02), -0.03, 0.008); B.adesivo('placa', 0, 0.785, 0.36, 0.112, 0.012); B.pel('preto', mole(meio([[0.09, 0.95], [0.09, 0.905]]), 0.01), 0, 0.022); B.adesivo('jeepP', -0.45, 0.93, 0.17, 0.068, 0.008);
      B.pel('grafite', mole(meio([[f + 0.36, 0.66], [f + 0.36, 0.53], [f + 0.05, 0.42], [0.6, 0.4]]), 0.03), -0.03, 0.1, { ch: 0.024 }); k.par(() => B.pel('freio', mole([[0.6, 0.54], [0.7, 0.54], [0.7, 0.5], [0.6, 0.5]], 0.006), 0.09, 0.105));
      friso(k, hx + 0.012, 0.645, 0.06, [[0.78, 0.69], [0.66, -0.31], [-0.33, -0.82]], 'grafite', 0); lado(k, 'cherokee', 0.42, 0.04, hx + 0.012, 0.76, 0.38); lado(k, 'x4', 0.15, 0.081, hx + 0.01, 1.05, -1.86);
      travessa(k, { hx, cint: 1.115, ombro: 0.035, tomba: 0.2 }, -0.84, -0.84, 1.135, 1.5, 0.008); antena(k, -0.72, 1.11, 0.95, 0.75);
      const alto = (q, z) => 1.625 - (z > -0.8 ? 0.05 * ((z + 0.8) / 1.04) ** 2 : 0.02 * ((-0.8 - z) / 1.04) ** 2) - 0.075 * (1 - Math.sqrt(1 - (q / 0.71) ** 4)); for (const q of [-0.57, -0.38, -0.19, 0, 0.19, 0.38, 0.57]) k.fio('lata', [...Array(9)].map((_, i) => { const z = 0.08 - i * 0.215; return [q, alto(q, z) + 0.001, z]; }), 0.008, 6);
      // alargadores de topo reto, com a perna comprida virada para o meio do carro
      const ez = k.e.entre / 2, TO = [[-0.535, 0.42], [-0.43, 0.615], [-0.375, 0.79], [-0.31, 0.86], [-0.2, 0.875], [0.16, 0.875], [0.26, 0.855], [0.335, 0.79], [0.405, 0.665]], AR = [[-0.455, 0.42], [-0.365, 0.6], [-0.315, 0.735], [-0.26, 0.79], [-0.17, 0.805], [0.14, 0.805], [0.22, 0.785], [0.28, 0.73], [0.335, 0.655]]; k.par(() => { k.paralama(TO.map(([z, y]) => [z + ez, y]), AR.map(([z, y]) => [z + ez, y]), hx - 0.06, 0.895, 0.022); const inv = L => L.map(([z, y]) => [-ez - z, y]).reverse(); k.paralama(inv(TO), inv(AR), hx - 0.06, 0.895, 0.022); });
      k.tubo('ferro', [-0.55, 0.36, -1.9], [-0.68, 0.33, -2.16], 0.026, 14);
    },
    mais: { estL: [0.5, 0.66 + e.raio, -1.52], estLado: 1 },
  });
}

// ---------------------------------------------------------------- CBT Javali 3.0 (1988 a 1995)
// lateral do cofre entre o capô e o para-lama, afinando para a frente junto com ele
function saia(k, L, x, z0, afina) { k.chapa('lata', caminho(s => { L.forEach(([z, y], i) => s[i ? 'lineTo' : 'moveTo'](z, y)); s.closePath(); }), x, 0.012); const p = k.P.lata.at(-1).attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) - Math.max(0, p.getZ(i) - z0) * afina); }
function javali(k, e) {
  const hx = 0.755, piso = 0.54, cint = 1.235, ez = e.entre / 2, zt = -1.82, zg = 1.47, yR = 0.42, rx = 0.475, ry = 0.475, a0 = Math.asin((piso - yR) / ry), F = 1.755, R = 0.1, c = Math.cos(a0) * rx, xo = 0.88;
  const T = caminho(s => { s.moveTo(0.54, piso); s.lineTo(0.54, cint - 0.02); s.lineTo(0.3, cint); s.lineTo(zt + R, cint); s.lineTo(zt + R, piso + 0.06); s.lineTo(-ez - c - 0.04, piso + 0.06); s.lineTo(-ez - 0.33, 0.86); s.quadraticCurveTo(-ez - 0.28, 0.9, -ez - 0.2, 0.9); s.lineTo(-ez + 0.2, 0.9); s.quadraticCurveTo(-ez + 0.28, 0.9, -ez + 0.33, 0.85); s.lineTo(-ez + c + 0.06, piso); s.closePath(); });
  const beira = [[-ez - c - 0.04, piso + 0.06], [-ez - 0.33, 0.86], [-ez - 0.2, 0.9], [-ez + 0.2, 0.9], [-ez + 0.33, 0.85], [-ez + c + 0.06, piso]], X = hx + 0.004;
  k.par(() => {
    k.chapa('lata', T, hx, 0.03); k.canto('lata', hx - R, zt + R, piso + 0.06, cint, R, PI / 2); k.fio('lata', beira.map(([z, y]) => [hx + 0.002, y, z]), 0.012, 6);
    // degrau onde o teto de aço assenta na caçamba
    k.fio('lata', [[hx + 0.002, 1.112, -0.63], [hx + 0.002, 1.112, zt + R]], 0.01, 6); k.risco([[-0.63, 1.1], [zt + R, 1.1]], X); k.risco([[-0.62, cint], [-0.62, 1.13], [-0.65, 1.1]], X);
    // porta: fresta de cantos redondos, almofada comprida, dobradiças de fora e maçaneta
    k.risco([[0.245, cint - 0.01], [0.245, 0.78], [0.22, 0.7], [0.14, 0.665], [-0.46, 0.665], [-0.56, 0.7], [-0.59, 0.78], [-0.59, cint - 0.01]], X);
    k.fio('lata', [[0.19, 1.045], [0.19, 1.085], [-0.55, 1.085], [-0.55, 1.045], [0.19, 1.045]].map(([z, y]) => [hx + 0.001, y, z]), 0.006, 6);
    for (const y of [0.84, 1.17]) { k.placa('lata', 0.15, 0.075, 0.01, 0.018, hx + 0.008, y, 0.24, PI / 2); k.tubo('lata', [hx + 0.022, y - 0.045, 0.245], [hx + 0.022, y + 0.045, 0.245], 0.013, 8); for (const z of [0.19, 0.29]) for (const q of [-0.02, 0.02]) k.tubo('ferro', [hx + 0.014, y + q, z], [hx + 0.022, y + q, z], 0.008, 6); }
    k.caixa('cromo', 0.018, 0.026, 0.13, hx + 0.03, 1.175, -0.48, 0.008); k.tubo('cromo', [hx, 1.175, -0.53], [hx + 0.032, 1.175, -0.53], 0.018, 12); k.tubo('cromo', [hx, 1.115, -0.53], [hx + 0.01, 1.115, -0.53], 0.013, 12);
    // bocal do tanque no nicho em pé
    k.placa('radiador', 0.095, 0.16, 0.045, 0.012, hx + 0.001, 0.955, -1.62, PI / 2); k.moldura('lata', 0.11, 0.175, 0.05, 0.012, 0.012, 0, 0, 0); { const g = k.P.lata.pop(); g.rotateY(PI / 2); g.translate(hx + 0.004, 0.955, -1.62); k.P.lata.push(g); } k.tubo('ferro', [hx - 0.01, 0.93, -1.62], [hx + 0.016, 0.93, -1.62], 0.034, 18);
    // para-lama solto, com a ponta caída
    k.paralama([[0.5, 0.54], [0.61, 0.69], [0.73, 0.87], [0.83, 0.965], [0.97, 1.0], [1.24, 1.0], [1.42, 0.965], [1.53, 0.89], [1.59, 0.8]], [[0.64, 0.54], [0.73, 0.68], [0.83, 0.82], [0.92, 0.875], [1.08, 0.895], [1.28, 0.885], [1.42, 0.85], [1.5, 0.805], [1.56, 0.765]], 0.59, xo, 0.035);
    saia(k, [[0.53, 0.55], [0.63, 0.55], [0.73, 0.69], [0.83, 0.83], [0.92, 0.89], [1.4, 0.89], [1.4, 1.04], [0.53, 1.1]], 0.7, 0.5, 0.115);
    k.fio('lata', [[0.79, 0.985, 0.95], [0.79, 0.993, 1.2], [0.79, 0.955, 1.42]], 0.008); k.caixa('lata', 0.4, 0.05, 0.1, 0.62, 0.55, 0.5, 0.01); // degrau
    // lateral do cofre: respiros em pé e presilha de borracha
    for (let i = 0; i < 8; i++) { const z = 0.67 + i * 0.026; k.caixa('lata', 0.016, 0.075, 0.012, 0.722 - (z - 0.5) * 0.105, 1.165, z, 0.005); k.caixa('radiador', 0.01, 0.07, 0.006, 0.724 - (z - 0.5) * 0.105, 1.165, z + 0.009, 0.002); }
    k.fio('preto', [[0.625, 0.99, 1.36], [0.645, 1.05, 1.36], [0.63, 1.12, 1.35]], 0.008); k.caixa('preto', 0.03, 0.03, 0.075, 0.635, 1.115, 1.355, 0.01); k.caixa('ferro', 0.02, 0.03, 0.03, 0.62, 0.985, 1.36, 0.006);
    for (const x of [0.4]) { k.caixa('preto', 0.075, 0.018, 0.04, x, 1.282, 0.56, 0.006); k.tubo('preto', [x - 0.03, 1.288, 0.535], [x + 0.03, 1.288, 0.535], 0.009, 8); }
    // faróis redondos dentro do painel e lanternas pequenas embaixo
    k.farolR(0.405, 1.015, zg + 0.022, 0.092); k.lanterna(0.385, 0.83, zg + 0.026, 0.036, 'ambar', 1);
    // espelho quadrado no braço comprido
    if (e.m.retro === 're1') k.espelhoR([hx, 1.2, 0.08], [hx + 0.15, 1.42, 0.09]); else { k.placa('preto', 0.06, 0.05, 0.008, 0.02, hx + 0.006, 1.2, 0.08, PI / 2); k.fio('preto', [[hx + 0.01, 1.2, 0.08], [hx + 0.1, 1.23, 0.09], [hx + 0.15, 1.3, 0.09], [hx + 0.15, 1.4, 0.09]], 0.0085, 8); k.caixa('preto', 0.12, 0.185, 0.045, hx + 0.15, 1.44, 0.09, 0.022); k.placa('refletor', 0.1, 0.16, 0.018, 0.005, hx + 0.15, 1.44, 0.066); }
    // ferragem do para-brisa que deita
    k.placa('lata', 0.09, 0.13, 0.012, 0.012, 0.69, 1.3, 0.32); for (const q of [-0.04, 0, 0.04]) k.tubo('ferro', [0.69, 1.3 + q, 0.326], [0.69, 1.3 + q, 0.338], 0.008, 6);
    // traseira: portas, lanternas e para-choque de canto
    k.placa('lata', 0.56, 0.6, 0.03, 0.02, 0.3, 0.93, zt - 0.004); for (const y of [0.76, 1.1]) k.tubo('lata', [0.59, y - 0.04, zt - 0.02], [0.59, y + 0.04, zt - 0.02], 0.013, 8);
    k.caixa('preto', 0.085, 0.2, 0.05, hx - 0.085, 0.94, zt - 0.02, 0.012); k.caixa('freio', 0.07, 0.085, 0.03, hx - 0.085, 0.985, zt - 0.045, 0.01); k.caixa('ambar', 0.07, 0.045, 0.03, hx - 0.085, 0.915, zt - 0.045, 0.008); k.caixa('branco', 0.07, 0.03, 0.03, hx - 0.085, 0.868, zt - 0.045, 0.006); k.caixa('freio', 0.05, 0.06, 0.03, hx - 0.05, 0.74, zt - 0.02, 0.008);
    k.caixa('preto', 0.34, 0.12, 0.13, 0.62, 0.595, zt - 0.09, 0.012); k.caixa('ferro', 0.07, 0.1, 0.34, 0.36, 0.59, F - 0.18, 0.01); k.tubo('preto', [hx - 0.08, 0.475, -0.42], [hx - 0.08, 0.475, 0.28], 0.016, 10); for (const z of [-0.4, 0.26]) k.tubo('preto', [hx - 0.08, 0.475, z], [hx - 0.08, 0.56, z], 0.014, 8);
  });
  k.placa('lata', 1.4, cint - 0.6, 0.01, 0.02, 0, (cint + 0.6) / 2, zt + 0.014); k.fio('preto', [[0, 0.66, zt - 0.016], [0, 1.22, zt - 0.016]], 0.005); k.caixa('cromo', 0.12, 0.022, 0.03, 0.12, 1.02, zt - 0.03, 0.008); k.decal('javali', 0.3, 0.058, 0.33, 1.13, zt - 0.018, PI); k.decal('placa', 0.4, 0.13, 0.32, 0.8, zt - 0.03, PI); k.tubo('ferro', [0.4, 0.47, zt + 0.16], [0.42, 0.45, zt - 0.1], 0.022, 12);
  // capô arredondado que afina para a frente, com vinco largo no meio
  { const S = (z, w, t, r) => ({ z, p: (() => { const h = w / 2, P = [[h, 1.0], [h, t - r]]; for (let i = 1; i <= 7; i++) { const a = i / 7 * PI / 2; P.push([h - r + Math.cos(a) * r, t - r + Math.sin(a) * r * 0.92]); } P.push([h * 0.5, t + 0.012], [h * 0.42, t + 0.022], [0, t + 0.026]); return [...P, ...P.slice(0, -1).reverse().map(([x, y]) => [-x, y])]; })() }); k.loft('lata', [S(0.53, 1.46, 1.262, 0.11), S(0.8, 1.41, 1.25, 0.12), S(1.1, 1.33, 1.23, 0.14), S(1.32, 1.25, 1.208, 0.16), S(1.42, 1.2, 1.192, 0.17), S(1.462, 1.16, 1.172, 0.17), S(1.476, 1.12, 1.15, 0.16)], 0.55); }
  for (const s of [1, -1]) k.fio('radiador', [[s * 0.733, 1.02, 0.54], [s * 0.668, 1.02, 1.1], [s * 0.6, 1.02, 1.45]], 0.005, 4); k.fio('radiador', [[-0.7, 1.268, 0.545], [0, 1.29, 0.545], [0.7, 1.268, 0.545]], 0.005, 4);
  k.loft('lata', [[0.28, 1.5], [0.535, 1.47]].map(([z, w]) => ({ z, p: secao(w, 0.8, 1.255, 0.05, 0.01) })), 0.6);
  // painel da grade: ombros redondos, seis fendas largas
  { const f = caminho(s => { s.moveTo(-0.44, 0.64); s.lineTo(0.44, 0.64); s.quadraticCurveTo(0.5, 0.64, 0.515, 0.7); s.lineTo(0.575, 0.98); s.quadraticCurveTo(0.59, 1.15, 0.4, 1.175); s.lineTo(-0.4, 1.175); s.quadraticCurveTo(-0.59, 1.15, -0.575, 0.98); s.lineTo(-0.515, 0.7); s.quadraticCurveTo(-0.5, 0.64, -0.44, 0.64); }); for (let i = 0; i < 6; i++) f.holes.push(k.furo(0, 1.105 - i * 0.073, 0.5 + i * 0.016, 0.05, 0.022)); k.frente('lata', f, zg, 0.03); k.placa('radiador', 0.66, 0.5, 0.02, 0.01, 0, 0.92, zg - 0.03); for (let i = 0; i < 24; i++) k.caixa('grafite', 0.004, 0.46, 0.006, (i - 11.5) * 0.024, 0.92, zg - 0.02, 0); for (let i = 0; i < 6; i++) k.moldura('lata', 0.51 + i * 0.016, 0.06, 0.026, 0.005, 0.008, 0, 1.105 - i * 0.073, zg + 0.032); k.placa('cromo', 0.13, 0.05, 0.02, 0.01, 0, 0.672, zg + 0.034); k.decal('cbt', 0.11, 0.04, 0, 0.672, zg + 0.041); }
  if (e.m.parachoque === 'pc0') { k.caixa('prata', 1.6, 0.135, 0.02, 0, 0.59, F, 0.006); for (const y of [0.062, -0.062]) k.caixa('prata', 1.6, 0.012, 0.09, 0, 0.59 + y, F - 0.045, 0.004); k.par(() => { k.tubo('ferro', [0.42, 0.59, F + 0.008], [0.42, 0.59, F + 0.02], 0.016, 8); }); k.placa('cromo', 0.34, 0.15, 0.01, 0.006, 0, 0.56, F + 0.014); k.decal('placa', 0.32, 0.104, 0, 0.56, F + 0.021); }
  k.vidraca({ w: 1.42, y0: 1.26, y1: 1.82, z0: 0.3, z1: 0.17, mat: 'lata', borda: 0.055, limpa: 'baixo', raio: 0.06 });
  k.painel({ x: 0, y: 1.16, z: 0.2, w: 1.4, h: 0.16, mat: 'lata', rel: 'relogioT', rw: 0.42, rh: 0.12, rx: 0.34 });
  return { hx, cint, piso, zp: 0.33, zt, zg, F, yb: 0.59, lp: 1.6, yt: 1.89, zs: 0.17, lb: 1.42, tomba: 0.075, zb: -0.6, xs: 0.68, ys: 1.12, arco: 0.485, est: [-0.34, 0.98, zt], paraC: 'nenhum', banco: 0.06, teto: 'rigido', porta: 1, corTeto: 'creme', alarga: xo, cofre: 1.0, canto: R, redondo: 1, quadroJan: 'preto', nervura: 1 };
}

// ---------------------------------------------------------------- JPX Montez 1.9 TD (1992 a 2002): capota de lona e porta de aço
function montez(k, e) {
  const hx = 0.745, piso = 0.5, cint = 1.1, ez = e.entre / 2, zt = -1.8, zg = 1.46, yR = 0.39, F = 1.72, xo = 0.862, X = hx + 0.004, soleira = 1.2;
  const T = caminho(s => { s.moveTo(0.56, piso); s.lineTo(0.56, 1.1); s.lineTo(0.36, 1.18); s.lineTo(0.36, cint); s.lineTo(zt + 0.03, cint); s.lineTo(zt + 0.03, 0.62); s.lineTo(-ez - 0.42, 0.62); s.lineTo(-ez - 0.27, 0.86); s.lineTo(-ez + 0.26, 0.87); s.lineTo(-ez + 0.45, piso); s.closePath(); });
  const nicho = (y0, y1) => { k.placa('radiador', 0.11, 0.15, 0.03, 0.01, hx + 0.002, (y0 + y1) / 2, -1.59, PI / 2); k.moldura('lata', 0.125, 0.165, 0.036, 0.012, 0.012, 0, 0, 0); const g = k.P.lata.pop(); g.rotateY(PI / 2); g.translate(hx + 0.004, (y0 + y1) / 2, -1.59); k.P.lata.push(g); k.tubo('preto', [hx - 0.01, y0 + 0.06, -1.59], [hx + 0.02, y0 + 0.06, -1.59], 0.036, 18); k.caixa('preto', 0.012, 0.014, 0.06, hx + 0.024, y0 + 0.06, -1.59, 0.004); };
  k.par(() => {
    k.chapa('lata', T, hx, 0.03); k.canto('lata', hx - 0.03, zt + 0.03, 0.62, cint, 0.03, PI / 2);
    // porta de aço com cantos redondos e dobradiças de duas folhas
    k.chapa('lata', caminho(s => { s.moveTo(0.36, 1.18); s.lineTo(0.36, 0.76); s.quadraticCurveTo(0.34, 0.64, 0.2, 0.63); s.lineTo(-0.36, 0.63); s.quadraticCurveTo(-0.53, 0.66, -0.55, 0.8); s.lineTo(-0.575, soleira); s.lineTo(0.36, soleira); s.closePath(); }), hx + 0.008, 0.02); k.risco([[0.367, 1.18], [0.367, 0.76], [0.34, 0.65], [0.2, 0.622], [-0.36, 0.622], [-0.52, 0.655], [-0.558, 0.8], [-0.583, soleira]], hx + 0.001);
    k.fio('lata', [[hx + 0.006, 1.055, 0.3], [hx + 0.006, 1.055, -0.52]], 0.005, 6);
    for (const y of [0.755, 1.03]) { k.placa('lata', 0.17, 0.062, 0.01, 0.018, hx + 0.014, y, 0.37, PI / 2); k.tubo('lata', [hx + 0.028, y - 0.04, 0.37], [hx + 0.028, y + 0.04, 0.37], 0.013, 8); for (const z of [0.315, 0.425]) for (const q of [-0.015, 0.015]) k.tubo('ferro', [hx + 0.02, y + q, z], [hx + 0.028, y + q, z], 0.007, 6); }
    k.placa('preto', 0.15, 0.045, 0.012, 0.014, hx + 0.012, 1.02, -0.45, PI / 2); k.caixa('preto', 0.014, 0.018, 0.11, hx + 0.03, 1.026, -0.45, 0.005); k.tubo('cromo', [hx, 0.955, -0.48], [hx + 0.016, 0.955, -0.48], 0.012, 12); nicho(0.865, 1.03);
    // soleira com borracha e tubo de proteção
    k.caixa('plastico', 0.03, 0.022, 0.92, hx + 0.012, 0.545, 0.02, 0.008); k.tubo('preto', [hx - 0.03, 0.455, -0.45], [hx - 0.03, 0.455, 0.36], 0.028, 12); for (const z of [-0.36, 0.28]) k.tubo('preto', [hx - 0.32, 0.5, z], [hx - 0.03, 0.455, z], 0.018, 8);
    // alargadores quadrados, na cor do carro
    const FL = [[0.5, 0.5], [0.62, 0.655], [0.75, 0.855], [0.84, 0.94], [0.98, 0.965], [1.22, 0.965], [1.4, 0.95], [1.51, 0.905], [1.56, 0.81]], AF = [[0.63, 0.5], [0.73, 0.65], [0.83, 0.81], [0.915, 0.865], [1.06, 0.885], [1.22, 0.885], [1.36, 0.87], [1.45, 0.825], [1.5, 0.775]], TR = [[-1.66, 0.6], [-1.58, 0.72], [-1.48, 0.86], [-1.38, 0.925], [-1.24, 0.94], [-0.99, 0.94], [-0.86, 0.92], [-0.77, 0.85], [-0.66, 0.67], [-0.56, 0.5]], AT = [[-1.55, 0.6], [-1.49, 0.7], [-1.41, 0.8], [-1.33, 0.85], [-1.22, 0.865], [-1.01, 0.865], [-0.91, 0.845], [-0.84, 0.785], [-0.75, 0.64], [-0.68, 0.5]];
    k.paralama(FL, AF, 0.63, xo, 0.03); saia(k, [[0.55, 0.51], [0.63, 0.51], [0.73, 0.66], [0.83, 0.82], [0.915, 0.88], [1.4, 0.88], [1.4, 0.985], [0.55, 1.04]], 0.71, 0.5, 0.07); k.paralama(TR, AT, hx - 0.04, xo, 0.03);
    // pisca na quina do para-lama
    k.placa('preto', 0.145, 0.075, 0.016, 0.02, 0.742, 0.875, 1.545); k.placa('ambar', 0.128, 0.058, 0.012, 0.02, 0.742, 0.875, 1.556); k.caixa('ambar', 0.012, 0.05, 0.05, xo + 0.002, 0.875, 1.47, 0.008);
    // farol retangular, borracha do capô e retrovisor
    k.farolQ(0.497, 0.895, zg + 0.034, 0.19, 0.125); k.fio('preto', [[0.615, 0.985, 1.38], [0.64, 1.03, 1.38], [0.625, 1.075, 1.37]], 0.0085); k.caixa('preto', 0.03, 0.028, 0.06, 0.63, 1.075, 1.375, 0.01);
    k.caixa('preto', 0.07, 0.02, 0.05, 0.42, 1.198, 0.5, 0.006); k.tubo('preto', [0.27, 1.16, 1.0], [0.27, 1.19, 1.0], 0.013, 10); k.tubo('preto', [0.27, 1.19, 1.0], [0.25, 1.195, 0.98], 0.008, 8);
    k.caixa('plastico', 0.14, 0.04, 0.05, hx + 0.05, 1.215, 0.21, 0.014); k.caixa('plastico', 0.04, 0.1, 0.04, hx + 0.1, 1.25, 0.21, 0.014); k.caixa('plastico', 0.125, 0.18, 0.075, hx + 0.12, 1.36, 0.21, 0.03); k.placa('refletor', 0.1, 0.15, 0.018, 0.005, hx + 0.12, 1.36, 0.169);
    k.placa('lata', 0.08, 0.14, 0.012, 0.014, 0.69, 1.23, 0.36); for (const q of [-0.045, 0.045]) k.tubo('ferro', [0.69, 1.23 + q, 0.366], [0.69, 1.23 + q, 0.378], 0.008, 6);
    // para-choque com manilha
    if (e.m.parachoque === 'pc0') { k.caixa('preto', 0.05, 0.15, 0.08, 0.39, 0.57, F + 0.025, 0.008); const g = new THREE.TorusGeometry(0.032, 0.011, 8, 20); g.translate(0.39, 0.5, F + 0.07); k.bota('preto', g); k.tubo('preto', [0.345, 0.535, F + 0.07], [0.435, 0.535, F + 0.07], 0.011, 8); k.placa('preto', 0.1, 0.04, 0.008, 0.02, 0.72, 0.555, F + 0.012); } k.caixa('ferro', 0.06, 0.09, 0.3, 0.39, 0.56, F - 0.18, 0.01);
    // traseira
    k.caixa('preto', 0.1, 0.17, 0.03, hx - 0.085, 0.9, zt - 0.016, 0.01); k.caixa('freio', 0.085, 0.065, 0.03, hx - 0.085, 0.945, zt - 0.026, 0.008); k.caixa('ambar', 0.085, 0.04, 0.03, hx - 0.085, 0.89, zt - 0.026, 0.006); k.caixa('branco', 0.085, 0.035, 0.03, hx - 0.085, 0.85, zt - 0.026, 0.006); k.caixa('preto', 0.26, 0.13, 0.12, 0.66, 0.565, zt - 0.09, 0.012);
    k.caixa('ferro', 0.06, 0.1, 0.02, 0.6, 0.72, zt - 0.02, 0.004);
  });
  k.caixa('preto', 0.9, 0.1, 0.1, 0, 0.565, zt - 0.08, 0.012); k.placa('lata', hx * 2 - 0.04, cint - 0.62, 0.01, 0.02, 0, (cint + 0.62) / 2, zt + 0.014); k.placa('lata', 1.16, 0.42, 0.03, 0.016, 0, 0.87, zt - 0.004); k.decal('montez', 0.34, 0.05, -0.36, 0.72, zt - 0.016, PI); k.decal('placa', 0.38, 0.12, 0.42, 0.75, zt - 0.03, PI); k.tubo('ferro', [-0.42, 0.45, zt + 0.2], [-0.5, 0.43, zt - 0.08], 0.024, 12);
  // capô com o ressalto largo e a boca de ar na ponta
  k.loft('lata', [[0.36, 1.46], [0.56, 1.44]].map(([z, w]) => ({ z, p: secao(w, 0.8, 1.185, 0.04, 0.01) })), 0.6);
  { const S = (z, w, t, h, m) => { const a = w / 2, P = [[a, 0.96], [a, t - 0.05], [a - 0.012, t - 0.02], [a - 0.045, t], [m + 0.045, t + 0.012], [m, t + 0.016 + h], [m * 0.8, t + 0.022 + h], [0, t + 0.028 + h]]; return { z, p: [...P, ...P.slice(0, -1).reverse().map(([x, y]) => [-x, y])] }; }; k.loft('lata', [S(0.55, 1.43, 1.165, 0.002, 0.4), S(0.85, 1.39, 1.15, 0.014, 0.4), S(1.15, 1.34, 1.118, 0.022, 0.38), S(1.36, 1.3, 1.075, 0.03, 0.37), S(1.44, 1.285, 1.045, 0.034, 0.365), S(1.468, 1.27, 1.02, 0.03, 0.36)], 0.5); }
  for (const s of [1, -1]) k.fio('radiador', [[s * 0.718, 1.0, 0.56], [s * 0.69, 1.0, 1.0], [s * 0.65, 1.0, 1.46]], 0.005, 4); k.fio('radiador', [[-0.7, 1.172, 0.557], [-0.4, 1.186, 0.557], [0.4, 1.186, 0.557], [0.7, 1.172, 0.557]], 0.005, 4);
  for (let i = 0; i < 16; i++) k.caixa('radiador', 0.016, 0.008, 0.03, (i - 7.5) * 0.026, 1.197, 0.49, 0.002); // respiro na base do para-brisa
  // cara: painel recuado, grade de barras e as duas fendas de baixo
  { const f = caminho(s => { s.moveTo(-0.36, 0.665); s.lineTo(0.36, 0.665); s.lineTo(0.46, 0.72); s.lineTo(0.62, 0.8); s.lineTo(0.635, 1.02); s.lineTo(-0.635, 1.02); s.lineTo(-0.62, 0.8); s.lineTo(-0.46, 0.72); s.closePath(); }); f.holes.push(k.furo(0, 0.9, 0.7, 0.19, 0.02)); for (const x of [-0.155, 0.155]) f.holes.push(k.furo(x, 0.732, 0.27, 0.042, 0.012)); k.frente('lata', f, zg, 0.03); k.placa('radiador', 0.8, 0.34, 0.02, 0.01, 0, 0.84, zg - 0.04);
    k.placa('radiador', 0.62, 0.024, 0.01, 0.012, 0, 1.038, zg + 0.006); k.fio('preto', [[-0.36, 1.022, zg + 0.012], [-0.3, 1.05, zg + 0.012], [0.3, 1.05, zg + 0.012], [0.36, 1.022, zg + 0.012]], 0.006, 6);
    k.moldura('lata', 0.7, 0.19, 0.02, 0.012, 0.03, 0, 0.9, zg + 0.022); for (let i = 0; i < 4; i++) k.caixa('lata', 0.68, 0.016, 0.03, 0, 0.838 + i * 0.041, zg + 0.018, 0.004); for (const x of [-0.22, -0.11, 0, 0.11, 0.22]) k.caixa('lata', 0.012, 0.17, 0.02, x, 0.9, zg + 0.01, 0.003); k.placa('preto', 0.15, 0.062, 0.012, 0.014, 0, 0.9, zg + 0.044); k.moldura('cromo', 0.15, 0.062, 0.012, 0.004, 0.006, 0, 0.9, zg + 0.051); k.decal('jpx', 0.13, 0.05, 0, 0.9, zg + 0.053); }
  if (e.m.parachoque === 'pc0') { k.caixa('preto', 1.66, 0.125, 0.09, 0, 0.565, F - 0.03, 0.01); k.placa('cromo', 0.36, 0.15, 0.01, 0.006, 0, 0.545, F + 0.02); k.decal('placa', 0.34, 0.11, 0, 0.545, F + 0.026); }
  k.vidraca({ w: 1.4, y0: 1.2, y1: 1.74, z0: 0.35, z1: 0.18, mat: 'lata', borda: 0.05, limpa: 'baixo', raio: 0.04 });
  k.painel({ x: 0, y: 1.1, z: 0.24, w: 1.4, h: 0.16, mat: 'plastico', rel: 'relogioS', rw: 0.4, rh: 0.12, rx: 0.34 });
  // capota: lona inclinada atrás, janelas em V, botões e quadro de aço na porta
  const lona = () => {
    const y1 = 1.70, yb = cint - 0.01, inc = y => hx - 0.004 - Math.max(0, y - 1.12) * 0.075, zr = y => zt - 0.01 + (y - cint) * 0.2, L3 = (m, L, d = 0, r) => { const S = poli(L), g = new THREE.ShapeGeometry(S), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, inc(p.getY(i)) + d, p.getY(i), p.getX(i)); g.computeVertexNormals(); k.bota(m, g); if (r) k.fio(r, [...L, L[0]].map(([z, y]) => [inc(y) + d + 0.002, y, z]), 0.007, 5); };
    k.par(() => {
      const S = poli([[-0.6, yb], [-0.6, y1 + 0.03], [zr(y1 + 0.03), y1 + 0.03], [zr(yb), yb]]), A = [[-1.5, 1.24], [-1.5, 1.46], [-1.46, 1.565], [-1.2, 1.24]], B = [[-1.36, 1.64], [-0.89, 1.64], [-1.1, 1.29]], C = [[-0.98, 1.24], [-0.755, 1.6], [-0.73, 1.56], [-0.73, 1.24]]; for (const J of [A, B, C]) { const h = new THREE.Path(); J.forEach(([z, y], i) => i ? h.lineTo(z, y) : h.moveTo(z, y)); h.closePath(); S.holes.push(h); }
      const g = new THREE.ShapeGeometry(S), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, inc(p.getY(i)), p.getY(i), p.getX(i)); g.computeVertexNormals(); k.bota('lona', g); for (const J of [A, B, C]) L3('vidro', J, -0.004, 'plastico');
      k.fio('plastico', [[inc(1.2) + 0.002, 1.2, -1.56], [inc(1.68) + 0.002, 1.68, -1.52], [inc(1.68) + 0.002, 1.68, -0.68], [inc(1.2) + 0.002, 1.2, -0.68], [inc(1.2) + 0.002, 1.2, -1.56]], 0.006, 6); k.fio('lona', [[hx + 0.004, 1.125, -0.6], [hx + 0.004, 1.125, zt + 0.02]], 0.014, 8); for (let i = 0; i < 6; i++) k.caixa('ferro', 0.012, 0.045, 0.026, hx + 0.008, 1.1, -0.68 - i * 0.205, 0.004);
      // quadro da janela da porta e quebra-vento
      const P = [[0.31, soleira - 0.01], [0.155, 1.69], [-0.58, 1.69], [-0.58, soleira - 0.01]], I = [[0.265, 1.24], [0.13, 1.64], [-0.52, 1.64], [-0.52, 1.24]], D = poli(P), h = new THREE.Path(); mole(I, 0.03).forEach(([z, y], i) => i ? h.lineTo(z, y) : h.moveTo(z, y)); h.closePath(); D.holes.push(h); const n = k.P.lata.length; k.chapa('lata', D, 0, 0.024); for (const q of k.P.lata.slice(n)) { const v = q.attributes.position; for (let i = 0; i < v.count; i++) v.setX(i, v.getX(i) + inc(v.getY(i))); } L3('vidro', I, -0.014); k.fio('plastico', [...mole(I, 0.03), mole(I, 0.03)[0]].map(([z, y]) => [inc(y) - 0.002, y, z]), 0.009, 5); k.fio('plastico', [[inc(1.24) - 0.004, 1.24, 0.09], [inc(1.64) - 0.004, 1.64, 0.02]], 0.01, 6);
      k.tubo('preto', [0.62, 1.1, -0.68], [0.58, 1.7, -0.68], 0.024, 12); k.fio('preto', [[0.58, 1.68, -0.7], [0.62, 1.1, -1.6]], 0.02, 10);
    });
    k.tubo('preto', [-0.58, 1.7, -0.68], [0.58, 1.7, -0.68], 0.024, 12);
    // teto: três arcos com a lona caindo entre eles
    const w = inc(y1), S = (z, t, q) => { const P = [[w + 0.008, 1.68], [w + 0.006, t - 0.07], [w - 0.02, t - 0.03], [w - 0.08, t - 0.008], [w * 0.5, t + q], [0, t + q + 0.006]]; return { z, p: [...P, ...P.slice(0, -1).reverse().map(([x, y]) => [-x, y])] }; }; k.loft('lona', [S(zr(1.7) - 0.005, 1.76, 0), S(zr(1.7) + 0.05, 1.83, 0.01), S(-1.4, 1.85, 0.016), S(-1.2, 1.832, 0.004), S(-0.95, 1.852, 0.016), S(-0.78, 1.842, 0.008), S(-0.6, 1.856, 0.016), S(-0.3, 1.83, 0.008), S(0.0, 1.795, 0.006), S(0.2, 1.765, 0), S(0.225, 1.735, -0.01)], 0.7);
    // traseira com janela e zíper
    const R = (m, L, d = 0) => { const g = new THREE.ShapeGeometry(poli(L)), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, zr(p.getY(i)) - d); g.computeVertexNormals(); k.bota(m, g); }, W = [[-0.45, 1.24], [0.45, 1.24], [0.42, 1.6], [-0.42, 1.6]], bo = [[-hx + 0.004, yb], [hx - 0.004, yb], [w, 1.72], [w - 0.08, 1.835], [-w + 0.08, 1.835], [-w, 1.72]], Sg = poli(bo), hh = new THREE.Path(); W.forEach(([x, y], i) => i ? hh.lineTo(x, y) : hh.moveTo(x, y)); hh.closePath(); Sg.holes.push(hh); { const g = new THREE.ShapeGeometry(Sg), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, zr(p.getY(i))); g.computeVertexNormals(); k.bota('lona', g); } R('vidro', W, -0.003); k.fio('plastico', [...W, W[0]].map(([x, y]) => [x, y, zr(y) - 0.003]), 0.008, 5);
    k.fio('lona', [[-0.68, 1.735, 0.225], [-0.6, 1.758, 0.23], [0.6, 1.758, 0.23], [0.68, 1.735, 0.225]], 0.02, 10);
  };
  return { hx, cint, piso, zp: 0.36, zt, zg, F, yb: 0.565, lp: 1.6, yt: 1.82, zs: 0.18, lb: 1.36, tomba: 0.075, zb: -0.58, xs: 0.68, ys: 1.05, arco: 0.44, est: [0, 1.06, zt], ze: zt - 0.04, paraC: 'nenhum', banco: 0.0, teto: 'lona', porta: 1, corTeto: 'preto', alarga: xo, cofre: 0.96, redondo: 1, capotaP: lona };
}

// ---------------------------------------------------------------- Gaiola tubular 4x4
function gaiola(k, e) {
  const J = 'lata', r = 0.024, nivel = 1.27, f = (L, q = r, m = J) => k.fio(m, L, q, 12), t = (a, b, q = r) => k.tubo(J, a, b, q, 12), hb = 0.57, hr = 0.47;
  k.par(() => {
    // arco do teto: do pé da coluna da frente até a barra de trás, uma peça só
    f([[hb, nivel, 0.6], [hr + 0.02, 1.74, 0.2], [hr, 1.8, 0.1], [hr, 1.82, -0.58], [hr + 0.03, 1.77, -0.68], [hb - 0.02, nivel, -1.45]]); t([hr, 1.815, -0.6], [hb, 1.27, -0.545]); t([hb, 1.27, -0.545], [hb - 0.06, 0.8, -0.545]);
    // cintura: sobe, desce para entrar no carro e segue até a frente
    f([[hb - 0.02, 1.28, -1.74], [hb, 1.27, -0.545], [hb, 1.13, -0.22], [hb, 1.13, 0.24], [hb, nivel, 0.6], [0.44, 1.23, 1.15], [0.36, 1.14, 1.62]]);
    f([[hb - 0.02, 1.28, -1.74], [hb - 0.06, 0.97, -1.68], [hb - 0.07, 0.97, -1.42], [hb - 0.06, 0.8, -0.545], [hb - 0.06, 0.8, 0.6], [0.44, 0.94, 1.0], [0.38, 0.93, 1.54]]);
    // travamento em V das laterais
    t([hb - 0.06, 0.8, 0.6], [hb, nivel, 0.6]); t([hb, 1.13, -0.22], [hb - 0.06, 0.8, -0.5], 0.019); t([hb, 1.13, -0.22], [hb - 0.06, 0.8, 0.55], 0.019); t([hb, 1.13, 0.24], [hb - 0.06, 0.8, 0.56], 0.019); t([hb, 1.27, -1.3], [hb - 0.06, 0.82, -0.62], 0.019); t([hb, 1.27, -1.3], [hb - 0.07, 0.97, -1.42], 0.019); t([hb - 0.01, 1.275, -1.62], [hb - 0.07, 0.97, -1.44], 0.019); t([hr + 0.015, 1.8, -0.62], [hb, 1.28, -1.25], 0.019);
    t([hb, nivel, 0.6], [0.44, 0.94, 1.0], 0.019); t([0.44, 0.94, 1.0], [0.45, 1.23, 1.12], 0.019); t([0.45, 1.23, 1.15], [0.38, 0.93, 1.5], 0.019); t([hr + 0.01, 1.77, 0.16], [hr + 0.01, 1.7, 0.02], 0.016); t([hr, 1.815, -0.42], [hr + 0.03, 1.68, -0.585], 0.016);
    // capô de tubo e bico: o arco da frente levanta e serve de para-choque
    f([[hb - 0.01, 1.3, 0.56], [0.43, 1.35, 0.9], [0.41, 1.34, 1.12], [0.37, 1.2, 1.55], [0.36, 1.14, 1.62]], 0.021); f([[0.38, 0.93, 1.52], [0.37, 1.14, 1.62], [0.33, 1.3, 1.69], [0.2, 1.33, 1.7], [0, 1.33, 1.7]], 0.024); t([0.38, 0.93, 1.54], [0.0, 0.93, 1.56]); t([0.38, 0.94, 1.54], [0.13, 1.32, 1.7], 0.019);
    // barriga: tubo que protege embaixo e a chapa
    f([[hb - 0.06, 0.8, -0.56], [0.4, 0.66, -0.34], [0.4, 0.65, 0.36], [hb - 0.06, 0.8, 0.6]], 0.024);
    // torres dos amortecedores
    for (const z of [e.entre / 2 - 0.13, -e.entre / 2 + 0.13]) { k.tubo(J, [0.45, 1.27, z], [z > 0 ? 0.45 : hb, 1.27, z], 0.022, 12); k.caixa('ferro', 0.05, 0.09, 0.008, 0.45, 1.22, z + 0.035, 0.002); k.caixa('ferro', 0.05, 0.09, 0.008, 0.45, 1.22, z - 0.035, 0.002); }
    // solda nos nós
    for (const p of [[hb, 1.27, -0.545], [hb - 0.06, 0.8, -0.545], [hb, nivel, 0.6], [hb - 0.06, 0.8, 0.6], [hb, 1.13, -0.22], [hb, 1.13, 0.24], [hr, 1.815, -0.6], [0.44, 0.94, 1.0], [0.45, 1.23, 1.15], [hb - 0.07, 0.97, -1.42]]) { const g = new THREE.SphereGeometry(0.029, 14, 10); g.translate(...p); k.bota(J, g); }
    // concha dos bancos, com abas, furos e cinto de quatro pontos
    const x = 0.27, z = -0.12, y = 0.9; k.caixa('plastico', 0.44, 0.1, 0.48, x, y + 0.02, z + 0.02, 0.045); for (const q of [-1, 1]) k.caixa('plastico', 0.05, 0.17, 0.46, x + q * 0.205, y + 0.08, z + 0.02, 0.022); const inc = (m, w, h, d, X, Y, Z, R) => { const n = k.P[m].length; k.caixa(m, w, h, d, X, 0, 0, R); const g = k.P[m][n]; g.rotateX(-0.2); g.translate(0, Y, Z); };
    inc('plastico', 0.43, 0.6, 0.075, x, y + 0.35, z - 0.27, 0.035); inc('plastico', 0.27, 0.24, 0.08, x, y + 0.71, z - 0.345, 0.05); for (const q of [-1, 1]) { inc('plastico', 0.045, 0.52, 0.17, x + q * 0.205, y + 0.33, z - 0.215, 0.022); inc('radiador', 0.06, 0.03, 0.084, x + q * 0.065, y + 0.64, z - 0.33, 0.012); inc('vermelho', 0.045, 0.44, 0.012, x + q * 0.075, y + 0.38, z - 0.225, 0.004); } inc('grafite', 0.3, 0.44, 0.02, x, y + 0.33, z - 0.232, 0.009);
    // luz de barra em cima e faroizinhos no bico
    k.tubo('preto', [0.24, 1.1, 1.62], [0.24, 1.1, 1.66], 0.05, 24); k.neblina(0.24, 1.1, 1.665, 0.045, 'proj', 'preto'); k.caixa('ferro', 0.012, 0.06, 0.03, 0.24, 1.04, 1.62, 0.002);
    k.lanterna(hb - 0.05, 1.18, -1.77, 0.032); k.lanterna(hb - 0.05, 1.09, -1.76, 0.026, 'ambar');
  });
  // travessas de um lado ao outro
  for (const [x, y, z, q] of [[hr, 1.8, 0.1, r], [hr, 1.82, -0.59, r], [hb, nivel, 0.6, r], [hb, 1.27, -0.545, r], [hb - 0.02, 1.28, -1.74, r], [hb - 0.06, 0.97, -1.68, r], [hb - 0.06, 0.8, -0.545, r], [hb - 0.06, 0.8, 0.6, r], [0.43, 1.35, 0.92, 0.021], [0.4, 0.66, -0.34, r], [0.4, 0.65, 0.36, r], [0.36, 1.14, 1.62, 0.021], [hb, 1.27, -1.3, 0.021]]) t([-x, y, z], [x, y, z], q);
  for (const s of [1, -1]) { t([s * hr, 1.8, 0.1], [0, 1.82, -0.59], 0.019); t([0, 1.805, 0.1], [s * 0.25, nivel, 0.6], 0.017); t([s * hr, 1.8, -0.6], [-s * hb, 1.27, -0.56], 0.019); if (!e.frete) t([s * hb, 1.27, -0.56], [s * 0.05, 1.27, -1.3], 0.019); }
  // assoalho, parede corta-fogo e protetor de cárter
  k.caixa('cinza', 0.98, 0.006, 1.12, 0, 0.815, 0.02, 0.001); for (let i = 0; i < 6; i++) for (const s of [1, -1]) k.caixa('prata', 0.3, 0.004, 0.012, s * 0.28, 0.821, -0.42 + i * 0.16, 0.001); k.placa('cinza', 1.02, 0.48, 0.02, 0.008, 0, 1.04, 0.59); k.caixa('cinza', 0.8, 0.008, 0.72, 0, 0.632, 0.01, 0.002); k.par(() => { for (const z of [-0.28, 0, 0.28]) for (const x of [0.12, 0.34]) k.tubo('ferro', [x, 0.622, z], [x, 0.63, z], 0.011, 8); });
  k.placa('plastico', 0.62, 0.16, 0.03, 0.03, 0.1, 1.24, 0.5); { const g = new THREE.CylinderGeometry(0.05, 0.05, 0.03, 24); g.rotateX(PI / 2 - 0.2); g.translate(0.27, 1.27, 0.475); k.bota('preto', g); } for (const x of [-0.12, -0.05, 0.02]) k.tubo('vermelho', [x, 1.25, 0.485], [x, 1.25, 0.47], 0.011, 10);
  // motor: AP deitado para o lado, cabeçote de alumínio, turbo, pressurização e filtro
  { const z = 0.94, y = 0.98; k.caixa('ferro', 0.24, 0.26, 0.42, 0, y, z, 0.02); k.caixa('prata', 0.2, 0.1, 0.44, 0, y + 0.18, z, 0.015); k.caixa('vermelho', 0.17, 0.06, 0.42, 0, y + 0.255, z, 0.02); for (let i = 0; i < 4; i++) { k.tubo('preto', [0, y + 0.285, z - 0.15 + i * 0.1], [0, y + 0.31, z - 0.15 + i * 0.1], 0.014, 10); k.fio('preto', [[0, y + 0.31, z - 0.15 + i * 0.1], [0.1, y + 0.33, z - 0.12 + i * 0.07], [0.16, y + 0.24, z + 0.02]], 0.006, 5); k.fio('ferro', [[-0.1, y + 0.17, z - 0.15 + i * 0.1], [-0.19, y + 0.15, z - 0.12 + i * 0.08], [-0.24, y + 0.08, z + 0.02]], 0.02, 10); k.fio('prata', [[0.1, y + 0.17, z - 0.15 + i * 0.1], [0.2, y + 0.18, z - 0.15 + i * 0.1], [0.25, y + 0.1, z - 0.15 + i * 0.1]], 0.02, 10); }
    k.caixa('prata', 0.09, 0.09, 0.42, 0.26, y + 0.09, z, 0.03); k.tubo('preto', [0.26, y + 0.06, z - 0.2], [0.26, y + 0.06, z - 0.1], 0.03, 14);
    k.tubo('ferro', [-0.27, y + 0.08, z - 0.03], [-0.27, y + 0.08, z + 0.04], 0.07, 24); k.tubo('prata', [-0.27, y + 0.08, z + 0.07], [-0.27, y + 0.08, z + 0.14], 0.075, 24); k.tubo('prata', [-0.27, y + 0.08, z + 0.14], [-0.27, y + 0.08, z + 0.19], 0.04, 18); k.fio('azul', [[-0.27, y + 0.08, z + 0.19], [-0.27, y + 0.14, z + 0.27], [-0.29, y + 0.26, z + 0.22]], 0.036, 14); k.tubo('xadrez', [-0.29, y + 0.24, z + 0.22], [-0.29, y + 0.38, z + 0.18], 0.06, 24); k.tubo('cromo', [-0.29, y + 0.38, z + 0.18], [-0.29, y + 0.395, z + 0.176], 0.062, 24); k.fio('azul', [[-0.27, y + 0.0, z + 0.11], [-0.24, y - 0.08, z + 0.3], [0.24, y - 0.08, z + 0.3], [0.27, y + 0.08, z + 0.22]], 0.03, 14);
    for (const [x, q, R] of [[0, -0.05, 0.06], [0.12, 0.06, 0.04], [0, 0.18, 0.045]]) k.tubo('preto', [x, y + q, z + 0.215], [x, y + q, z + 0.235], R, 24); k.fio('radiador', [[0.06, y - 0.05, z + 0.226], [0.045, y + 0.18, z + 0.226], [-0.045, y + 0.18, z + 0.226], [-0.06, y - 0.05, z + 0.226]], 0.008, 6); }
  // radiador com ventoinha na frente
  { const z = 1.42; k.placa('radiador', 0.52, 0.34, 0.01, 0.045, 0, 1.12, z); k.par(() => k.caixa('prata', 0.04, 0.37, 0.06, 0.28, 1.12, z, 0.008)); for (const y of [0.945, 1.295]) k.caixa('prata', 0.58, 0.022, 0.06, 0, y, z, 0.004); for (let i = 0; i < 24; i++) k.caixa('cinza', 0.5, 0.004, 0.006, 0, 0.962 + i * 0.0137, z + 0.025, 0); k.tubo('cromo', [0.2, 1.305, z], [0.2, 1.325, z], 0.024, 16); const g = new THREE.TorusGeometry(0.14, 0.012, 8, 36); g.translate(0, 1.12, z - 0.05); k.bota('preto', g); k.tubo('preto', [0, 1.12, z - 0.07], [0, 1.12, z - 0.03], 0.045, 18); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; k.tubo('preto', [0, 1.12, z - 0.05], [Math.cos(a) * 0.135, 1.12 + Math.sin(a) * 0.135, z - 0.05], 0.012, 5); } }
  // atrás: tanque de competição, bateria, extintor e cilindro de ar
  { const z = -1.53; k.caixa('prata', 0.62, 0.27, 0.27, 0.1, 1.12, z, 0.012); k.par(() => 0); for (const x of [-0.12, 0.1, 0.32]) k.caixa('ferro', 0.025, 0.28, 0.282, x, 1.12, z, 0.004); k.tubo('preto', [0.1, 1.255, z], [0.1, 1.285, z], 0.055, 24); k.tubo('vermelho', [0.26, 1.255, z], [0.26, 1.275, z], 0.015, 10); k.fio('preto', [[0.26, 1.275, z], [0.26, 1.31, z + 0.05], [0.2, 1.0, z + 0.2], [0.2, 0.85, z + 0.5]], 0.009, 8); k.caixa('preto', 0.19, 0.19, 0.24, -0.35, 1.08, z, 0.012); k.caixa('vermelho', 0.19, 0.03, 0.24, -0.35, 1.185, z, 0.008); for (const q of [-0.07, 0.07]) k.tubo('prata', [-0.35 + q, 1.2, z], [-0.35 + q, 1.22, z], 0.012, 10);
    k.tubo('vermelho', [-0.3, 0.88, -0.66], [0.02, 0.88, -0.66], 0.055, 22); k.tubo('prata', [0.02, 0.88, -0.66], [0.06, 0.88, -0.66], 0.02, 12); }
  k.caixa('cinza', 0.96, 0.006, 0.66, 0, 1.0, -1.02, 0.001); k.par(() => t([0.48, 0.99, -0.7], [0.5, 0.97, -1.42], 0.017));
  k.decal('placa', 0.36, 0.113, 0, 1.12, -1.79, PI);
  return { hx: hb, cint: nivel, piso: 0.8, zp: 0.55, zt: -1.38, zg: 1.4, F: 1.6, yb: 0.92, lp: 0.8, yt: 1.82, zs: 0.1, lb: 0.96, tomba: 0.15, zb: -0.5, xs: 0.5, ys: 1.1, arco: 0.5, est: [0, 1.2, -1.8], paraC: 'nenhum', banco: -0.02, xb: 0.27, teto: 'nada', porta: 0, corTeto: 'lata', alarga: 9, gaiola: 1, leva: { a: -0.575, b: -1.39, y: 1.005, hw: 0.46 } };
}
export const CLASSICOS = { f1000, d20, cherokee, javali, montez, gaiola };
