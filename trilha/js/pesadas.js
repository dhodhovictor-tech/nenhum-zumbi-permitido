// Caminhonetes pesadas: F-4000, F-250, Marruá AM300 e Ram 2500. Medidas em metros a partir do chão; +z é a frente e +x a esquerda.
import * as THREE from 'three';
import { picape, meio, mole, molda, fachada, topoDe, fundo, aro, barras, tampa, quina, lanterna, placaF } from './picapes.js';
import { CARROCERIAS, poli } from './carrocerias.js';
import { carroceria, berco, cauda } from './caminhoes.js';

const PI = Math.PI; export const lado = (k, n, w, h, x, y, z) => { for (const s of [1, -1]) k.decal(n, w, h, s * x, y, z, s * PI / 2); };
// luzinhas de teto de caminhonete larga
export const lampadas = (k, y, z, w, m = 'cinza') => { for (const [a, d] of [[-1, 0.03], [-0.3, 0], [0, 0], [0.3, 0], [1, 0.03]]) k.caixa(m, 0.068, 0.045, 0.13, a * w, y - d, z - d, 0.02); };
// para-choque de chapa grossa, visto de cima, com a ponta recuada; arco e manilhas
export const aco = (k, { X, F, y0, y1, reto = 0.5, recuo = 0.26, fundo: f = 0.34, arco: h = 0.2, arcoX = 0.42, guincho = 1, luz = 'q' }) => {
  const P = (X, r, zf) => poli([[-X, F - f], [-X, F - recuo], [-r, zf], [r, zf], [X, F - recuo], [X, F - f]]), chapa = (S, a, b) => { const g = new THREE.ExtrudeGeometry(S, { depth: b - a - 0.016, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }); g.rotateX(PI / 2); g.translate(0, b - 0.008, 0); k.bota('preto', g); }, ym = y0 + (y1 - y0) * 0.42;
  chapa(P(X, reto, F), ym, y1); chapa(P(X * 0.93, reto - 0.05, F - 0.025), y0, ym + 0.01);
  if (guincho) { k.placa('radiador', 0.5, 0.1, 0.02, 0.008, 0, (ym + y1) / 2 + 0.01, F + 0.002); } for (const x of [-0.24, -0.12, 0, 0.12, 0.24]) k.placa('radiador', 0.085, 0.03, 0.012, 0.006, x, (y0 + ym) / 2 - 0.004, F - 0.023);
  k.par(() => { k.caixa('preto', 0.035, 0.11, 0.09, reto - 0.06, ym + 0.015, F + 0.03, 0.01); k.fio('ferro', [[reto - 0.06, ym + 0.02, F + 0.06], [reto - 0.095, ym - 0.03, F + 0.075], [reto - 0.06, ym - 0.075, F + 0.08], [reto - 0.025, ym - 0.03, F + 0.075], [reto - 0.06, ym + 0.02, F + 0.06]], 0.013, 8);
    k.placa('radiador', 0.1, 0.045, 0.02, 0.006, reto - 0.2, (ym + y1) / 2 + 0.02, F + 0.002);
    const xl = (reto + X) / 2 - 0.02, zl = F - recuo * (xl - reto) / (X - reto), a = Math.atan2(recuo, X - reto), n = {}; for (const m in k.P) n[m] = k.P[m].length; if (luz === 'q') { k.placa('radiador', 0.13, 0.1, 0.02, 0.006, 0, 0, 0.002); k.farolQ(0, 0, 0.012, 0.085, 0.066, 'preto', 0.01); } else if (luz === 'f') { k.placa('radiador', 0.2, 0.09, 0.02, 0.006, 0, 0, 0.002); k.farolQ(0, 0, 0.01, 0.16, 0.055, 'preto', 0.012); } for (const m in n) for (const g of k.P[m].slice(n[m])) { g.rotateY(a); g.translate(xl, (ym + y1) / 2, zl); }
    k.caixa('preto', 0.07, 0.12, 0.3, 0.37, (y0 + y1) / 2, F - f - 0.1, 0.01); });
  if (h) k.fio('preto', [[-arcoX - 0.12, y1 - 0.02, F - 0.05], [-arcoX, y1 + h * 0.6, F - 0.03], [-arcoX + 0.12, y1 + h, F - 0.02], [arcoX - 0.12, y1 + h, F - 0.02], [arcoX, y1 + h * 0.6, F - 0.03], [arcoX + 0.12, y1 - 0.02, F - 0.05]], 0.028, 12);
};
// espelho de reboque em braço
export const espelhao = (k, x, y, z, { w = 0.19, h = 0.27, pisca = 1, braco = 0.14 } = {}) => k.par(() => { k.caixa('plastico', braco + 0.08, 0.05, 0.06, x + braco / 2, y - 0.05, z, 0.02); k.caixa('plastico', braco + 0.06, 0.035, 0.045, x + braco / 2, y + 0.03, z, 0.014); const c = x + braco + w / 2; k.caixa('plastico', w, h, 0.11, c, y, z, 0.035); k.placa('cromo', w - 0.03, h * 0.62, 0.03, 0.006, c, y + h * 0.13, z - 0.058); k.placa('cromo', w - 0.03, h * 0.22, 0.02, 0.006, c, y - h * 0.33, z - 0.058); if (pisca) k.caixa('ambar', 0.05, 0.075, 0.03, c + w / 2 - 0.02, y - h * 0.12, z + 0.045, 0.012); });
// estribo de tubo com degrau rebaixado
const tubos = (k, x, y, z0, z1, d) => k.par(() => { k.tubo('preto', [x, y, z0], [x, y, z1], 0.034, 14); for (const z of d) k.fio('preto', [[x, y, z - 0.24], [x + 0.03, y - 0.085, z - 0.16], [x + 0.03, y - 0.085, z + 0.16], [x, y, z + 0.24]], 0.02, 8); for (const z of [z0 + 0.15, (z0 + z1) / 2, z1 - 0.15]) k.tubo('preto', [x - 0.34, y + 0.06, z], [x, y, z], 0.018, 8); });
export const antena = (k, x, y, z, h = 0.75) => { k.domo('plastico', x, y, z, 0.022, 0.03); k.tubo('preto', [x, y, z], [x, y + h, z - 0.02], 0.0035, 5); };

// assoalho de caçamba alto, com nervuras: cobre as torres dos amortecedores
export const leito = (k, w, z0, z1, y = 0.84) => { k.caixa('ferro', w * 2, 0.03, z0 - z1, 0, y, (z0 + z1) / 2, 0.006); for (let i = 0; i < 11; i++) k.caixa('ferro', 0.05, 0.014, z0 - z1 - 0.04, (i - 5) * w * 0.17, y + 0.02, (z0 + z1) / 2, 0.004); };

const aroVao = (w, y, h) => mole(meio([[w, y + h], [w, y - h]]), 0.018); // vão comprido da grade
// ---------------------------------------------------------------- Ford F-250 Super Duty (2006 a 2011), cabine simples e caçamba comprida
function f250(k, e) {
  const hx = 0.965;
  return picape(k, e, { hx, xo: 1.0, cs: 1, piso: 0.57, cint: 1.34, teto: 1.965, zt: -3.02, zc: -0.34, zs: 0.6, zp0: 1.32, porta: 1.08, meio: -0.14, maca: 1.16, puxa: 'preto', borda: 1.36, lb: 1.62, F: 2.74, yb: 0.7, yf: 0.72, yp: 0.68, rx: e.r0 + 0.11, ry: e.r0 + 0.1, rec: 0.03, junta: 0.9, estribo: 0, bojo: 0.066, escultura: { quina: 0.62, largo: 0.5, aro1: 1.17, aro2: 1.31, barriga: 1.2 }, antena: 0, espelho: 0,
    pk: 0.0, dh: 0.05, dr: 0.015, ombro: 0.055, tomba: 0.2, rr: 0.09, jr: 0.045, jt: 0.06, jan: [[-0.15, 1.05, 0.01, 'A']], vela: 0.09, colA2: 0.09, vig: [0.82, 0.14, 0.82], janelaT: 1.3,
    nariz: { z: 2.62, bow: 0.05, R: 0.16, Rz: 0.18, perfil: [[0.5, -0.03], [0.78, 0], [1.1, 0.01], [1.2, 0], [1.28, -0.03]] },
    capo: { base: [[0, 1.375], [0.5, 1.365], [0.8, 1.335], [0.965, 1.3]], topo: [[0, 1.285], [0.5, 1.28], [0.64, 1.262], [0.74, 1.205], [0.965, 1.165]], cai: 1.9, res: (t, v) => 0.034 * Math.exp(-(((t - 0.6) / 0.075) ** 2)) * (1 - v ** 5) * (0.35 + 0.65 * Math.min(1, v * 3)) - (t > 0.72 ? 0.02 * (1 - v ** 6) * Math.min(1, v * 3) : 0) }, vincos: [[1.235, 0.014, 0.0, 0.05], [0.8, 0.014, 0, 0.06]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), a = 0.712, f1 = fr + 0.075, L = molda(x, [[a, 1.165], [fr, 1.16], [f1, 1.13], [f1, 0.9], [fr, 0.872], [a + 0.006, 0.868]], 0.018), G = molda(x, meio([[0.625, 1.25], [0.682, 1.205], [0.675, 0.87], [0.628, 0.81]]), 0.03);
      // farol em dois andares: refletor largo em cima, pisca e luz de posição embaixo, tudo atrás de uma lente lisa
      k.par(() => { C.farol(L, { fundo: 'refletor', borda: 'cromo', peças: () => { const m = (a + fr) / 2 - 0.004, div = 0.99, y2 = 1.077, y3 = 0.93;
        C.pel('cromo', mole([[a + 0.006, div + 0.012], [f1 - 0.006, div + 0.012], [f1 - 0.006, div - 0.01], [a + 0.006, div - 0.01]], 0.003), -0.046, -0.01, { ch: 0.006 });
        for (const [u, y, w, h, r] of [[m, y2, 0.2, 0.135, 0.062], [m + 0.05, y3, 0.12, 0.082, 0.036]]) { C.em3(u, y, -0.043, () => { for (let i = 0; i < 5; i++) { const p = r * (0.3 + i * 0.16), q = p + r * 0.16; k.torno3('refletor', [[p, i * 0.003], [q - 0.002, 0.003 + i * 0.0042], [q, i * 0.003 + 0.002]], 30, 0.3); } k.domo('led', 0, 0, 0.004, r * 0.2, 0.014, 1); k.torno3('cromo', [[r * 0.2, 0.004], [r * 0.29, 0.007], [r * 0.3, 0.0]], 22, 0.8); }); for (let i = 0; i < 9; i++) { const v = u - w / 2 + (i + 0.5) * w / 9; if (Math.abs(v - u) > r * 0.75) C.pel('refletor', [[v - 0.004, y + h / 2 - 0.006], [v + 0.004, y + h / 2 - 0.006], [v + 0.004, y - h / 2 + 0.006], [v - 0.004, y - h / 2 + 0.006]], -0.044, -0.034, { ch: 0.0035 }); } }
        C.pel('vidroA', mole([[a + 0.014, 0.972], [a + 0.092, 0.972], [a + 0.092, 0.888], [a + 0.02, 0.888]], 0.01), -0.04, -0.024, { ch: 0.006 }); C.pel('vidroA', mole([[fr + 0.012, 1.11], [f1 - 0.012, 1.1], [f1 - 0.012, 1.015], [fr + 0.012, 1.015]], 0.01), -0.04, -0.024, { ch: 0.006 }); } }); });
      // moldura cromada larga, dois travessões e três vãos de colmeia; os vãos de pé ficam nas pontas
      fundo(C, G, 1); aro(C, 'cromo', G, 0.05, -0.05, 0.036, 0.016); C.pel('lata', mole(meio([[0.66, 0.806], [0.62, 0.785]]), 0.006), -0.05, 0.012, { ch: 0.004 });
      k.par(() => C.pel('cromo', mole([[0.505, 1.205], [0.56, 1.205], [0.555, 0.855], [0.5, 0.855]], 0.012), -0.06, 0.026, { ch: 0.014 }));
      for (const y of [1.098, 0.968]) C.pel('cromo', mole(meio([[0.52, y + 0.03], [0.52, y - 0.03]]), 0.012), -0.06, 0.024, { ch: 0.014 }); for (const y of [1.165, 1.033, 0.903]) C.pel('radiador', aroVao(0.5, y, 0.036), -0.06, 0.004, { ch: 0.004, furos: [aroVao(0.488, y, 0.026)] });
      k.par(() => { for (let i = 0; i < 9; i++) C.pel('plastico', [[0.562, 1.185 - i * 0.038], [0.628, 1.185 - i * 0.038], [0.628, 1.174 - i * 0.038], [0.562, 1.174 - i * 0.038]], -0.065, -0.02, { ch: 0.002 }); });
      C.pel('cromo', [...Array(40)].map((_, i) => [Math.cos(i / 40 * 6.2832) * 0.158, 1.033 + Math.sin(i / 40 * 6.2832) * 0.066]), -0.05, 0.03, { ch: 0.008 }); C.adesivo('fordOval', 0, 1.033, 0.29, 0.116, 0.0315);
      fachada(x, { furos: [L], doMeio: [G] }); if (!pc0) return simples(); aco(k, { X: 1.0, F: 2.76, y0: 0.55, y1: 0.8, fundo: 0.5, reto: 0.52, arco: 0.13, arcoX: 0.5 });
    },
    tras(x) { const { B } = x, a = B.ux(0.83), f = B.uq + 0.06; tampa(x, { y0: 0.66, u: B.ux(0.8), degrau: 'cromo' }); { const m = B.ux(0.905), g = B.uq + 0.11; lanterna(x, mole([[a, 1.275], [B.uq, 1.285], [g - 0.02, 1.25], [g, 1.12], [g - 0.012, 0.93], [a + 0.006, 0.895]], [0.02, 0.05, 0.06, 0.08, 0.05, 0.02]), [[m, 1.165, 0.125, 0.15, 0.056, 'V'], [m, 1.03, 0.12, 0.09, 0.034, 'V'], [m + 0.002, 0.94, 0.118, 0.06, 0.022, 'B']], { y0: 0.66, u: B.ux(0.8) + 0.008 }); } B.adesivo('fordOval', 0, 1.1, 0.24, 0.096, 0.01); B.adesivo('f250', -0.52, 0.8, 0.22, 0.073, 0.008);
      lado(k, 'f250', 0.24, 0.08, hx + 0.014, 1.2, 1.27); for (const s of [1, -1]) k.placa('preto', 0.11, 0.16, 0.02, 0.006, s * (hx + 0.012), 1.15, 0, s * PI / 2);
      espelhao(k, hx - 0.02, 1.52, 0.98); tubos(k, hx - 0.02, 0.5, -0.62, 1.02, [0.46]); k.par(() => k.caixa('plastico', 0.09, 0.02, 2.62, hx - 0.05, 1.382, -1.69, 0.008)); antena(k, -0.86, 1.33, 1.38); lampadas(k, 1.945, 0.55, 0.55); leito(k, hx - 0.05, -0.4, -2.96);
      k.caixa('preto', 0.1, 0.1, 0.2, 0, 0.56, -3.08, 0.01); k.tubo('ferro', [0, 0.6, -3.2], [0, 0.66, -3.2], 0.02, 10); k.domo('cromo', 0, 0.66, -3.2, 0.028, 0.03); k.tubo('prata', [-0.7, 0.5, -2.35], [-0.74, 0.47, -2.62], 0.045, 18); },
    mais: { largo: 1, banco: 0.11 }, corTeto: 'lata',
  });
}

// ---------------------------------------------------------------- Ram 2500 (2014 a 2018): cruz na grade, faróis de projetor e aba preta
function ram2500(k, e) {
  const hx = 0.955;
  return picape(k, e, { hx, xo: 1.005, matAba: 'plastico', aba: 0.075, piso: 0.57, cint: 1.35, teto: 1.965, zt: -3.12, zc: -0.98, zs: 0.76, zp0: 1.5, porta: 1.22, meio: 0.13, maca: 1.17, puxa: 'lata', borda: 1.4, lb: 1.6, F: 2.87, yb: 0.7, yf: 0.74, yp: 0.68, rx: e.r0 + 0.1, ry: e.r0 + 0.095, rec: 0.1, junta: 0.9, bojo: 0.045, escultura: { quina: 0.45, largo: 0.7 }, antena: 0, espelho: 0, estribo: 0,
    pk: -0.1, dh: 0.06, dr: 0.03, ombro: 0.05, tomba: 0.2, rr: 0.1, jr: 0.05, jt: 0.06, jan: [[0.15, 1.16, 0, 'A'], [-0.74, 0.1, 0.05, 0]], vela: 0.09, colA2: 0.09, vig: [0.8, 0.14, 0.82],
    nariz: { z: 2.77, bow: 0.07, R: 0.2, Rz: 0.24, perfil: [[0.5, -0.05], [0.78, 0.0], [0.95, 0.03], [1.12, 0.015], [1.22, -0.02], [1.32, -0.07]] },
    capo: { base: [[0, 1.4], [0.5, 1.385], [0.8, 1.35], [0.955, 1.32]], topo: [[0, 1.27], [0.45, 1.262], [0.62, 1.235], [0.78, 1.175], [0.955, 1.13]], cai: 3.6, res: (t, v) => 0.035 * Math.exp(-(((t - 0.52) / 0.1) ** 2)) * (1 - v ** 5) + 0.02 * Math.max(0, 1 - (t / 0.45) ** 4) * (1 - v ** 6) }, vincos: [[1.285, 0.012, 0.0, 0.05], [0.8, 0.012, 0, 0.05]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), a = 0.67, L = molda(x, [[a, 1.105], [fr + 0.05, T(fr + 0.04) - 0.022], [fr + 0.12, 1.04], [fr + 0.1, 0.94], [fr + 0.02, 0.895], [a + 0.015, 0.885], [a - 0.005, 0.93]], 0.03), G = molda(x, meio([[0.5, 1.225], [0.625, 1.16], [0.62, 0.92], [0.535, 0.845]]), 0.05);
      k.par(() => C.farol(L, { olhos: [[0.765, 1.01, 0.062, 'proj'], [0.9, 1.0, 0.045, 'parab']], filete: mole([[a + 0.015, 0.915], [fr + 0.03, 0.918], [fr + 0.08, 0.95], [fr + 0.075, 0.965], [fr + 0.02, 0.935], [a + 0.015, 0.932]], 0.003), peças: () => C.pel('ambar', mole([[fr + 0.06, 1.03], [fr + 0.1, 1.02], [fr + 0.09, 0.96], [fr + 0.055, 0.955]], 0.008), -0.045, -0.03) }));
      fundo(C, G, 1); aro(C, 'cromo', G, 0.036, -0.05, 0.03, 0.014);
      // cruz grossa com a cabeça de carneiro
      C.pel('cromo', mole(meio([[0.075, 1.215], [0.088, 0.862]]), 0.012), -0.05, 0.034, { ch: 0.014 }); k.par(() => C.pel('cromo', mole([[0.07, 1.062], [0.605, 1.05], [0.605, 0.998], [0.07, 1.002]], 0.01), -0.05, 0.022, { ch: 0.013 })); for (const y of [1.16, 1.105, 0.95, 0.9]) barras(C, 'plastico', [[y, 0.54]], 0.007, -0.068, -0.03);
      C.pel('preto', mole(meio([[0.07, 1.1], [0.052, 0.965]]), 0.03), 0.03, 0.04, { ch: 0.004 }); C.adesivo('carneiro', 0, 1.035, 0.125, 0.125, 0.043);
      fachada(x, { furos: [L], doMeio: [G] }); if (!pc0) return simples(); aco(k, { X: 1.0, F: 2.9, y0: 0.55, y1: 0.83, fundo: 0.5, reto: 0.56, arco: 0.1, arcoX: 0.52, recuo: 0.24, luz: 'f' });
    },
    tras(x) { const { B } = x, a = B.ux(0.815), f = B.uq + 0.07; tampa(x, { y0: 0.68, u: B.ux(0.785), degrau: 0 }); quina(x, mole([[a, 1.3], [f, 1.29], [f + 0.02, 1.0], [f - 0.02, 0.93], [a + 0.01, 0.93]], 0.03), { y0: 0.68, u: B.ux(0.785) + 0.008, re: mole([[a + 0.03, 1.1], [f - 0.02, 1.1], [f - 0.012, 1.03], [a + 0.032, 1.03]], 0.008) }); B.adesivo('ramN', 0, 1.06, 0.42, 0.158, 0.01); B.adesivo('heavy', -0.5, 0.79, 0.3, 0.04, 0.008);
      aro(B, 'cromo', mole(meio([[0.36, 1.17], [0.36, 0.95]]), 0.03), 0.01, 0, 0.008);
      // para-choque de aço atrás
      { const P = poli([[-1.0, 2.86], [-1.0, 3.1], [-0.82, 3.25], [0.82, 3.25], [1.0, 3.1], [1.0, 2.86]]), g = new THREE.ExtrudeGeometry(P, { depth: 0.22, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }); g.rotateX(-PI / 2); g.translate(0, 0.6, 0); k.bota('preto', g); k.caixa('radiador', 0.5, 0.15, 0.012, 0, 0.7, -3.262, 0.01); k.decal('placa', 0.4, 0.125, 0, 0.7, -3.272, PI); }
      lampadas(k, 1.935, 0.7, 0.55); leito(k, hx - 0.05, -1.04, -3.06); k.par(() => { k.caixa('lata', 0.022, 0.032, 0.17, hx + 0.028, 1.18, 0.3, 0.01); k.caixa('lata', 0.022, 0.032, 0.17, hx + 0.028, 1.18, -0.72, 0.01); k.caixa('plastico', 0.09, 0.02, 2.06, hx - 0.05, 1.422, -2.04, 0.008);
        k.caixa('preto', 0.15, 0.05, 2.7, hx - 0.0, 0.49, 0.1, 0.018); k.caixa('plastico', 0.11, 0.008, 2.5, hx + 0.005, 0.518, 0.1, 0.003); for (const z of [1.1, 0.1, -0.9]) k.tubo('preto', [hx - 0.34, 0.56, z], [hx, 0.49, z], 0.018, 8);
        // santantônio de tubo com réguas inclinadas
        const w = 0.79; k.fio('preto', [[w, 1.41, -1.1], [w - 0.02, 1.86, -1.12], [w - 0.1, 1.93, -1.12], [0, 1.93, -1.12]], 0.036, 12); k.fio('preto', [[w - 0.02, 1.88, -1.16], [w, 1.41, -1.75]], 0.032, 10); for (let i = 0; i < 4; i++) { const y = 1.5 + i * 0.1; k.caixa('preto', 0.02, 0.045, 0.6 - i * 0.12, w - 0.005, y, -1.12 - (0.6 - i * 0.12) / 2, 0.006); } });
      for (let i = 0; i < 3; i++) k.tubo('preto', [-0.76, 1.52 + i * 0.13, -1.115], [0.76, 1.52 + i * 0.13, -1.115], 0.014, 8);
      lado(k, 'ram2500', 0.32, 0.064, hx + 0.03, 1.2, 1.3); lado(k, 'heavy', 0.24, 0.032, hx + 0.03, 1.145, 1.3); lado(k, 'cummins', 0.2, 0.036, hx + 0.022, 1.2, 1.75); lado(k, 'x4', 0.34, 0.182, hx + 0.02, 1.22, -2.72);
      espelhao(k, hx - 0.02, 1.53, 1.16, { h: 0.26, w: 0.17, braco: 0.17 }); for (const s of [0, 0.11]) k.tubo('prata', [-0.7 - s * 0, 0.53 - s * 0.0, -2.45], [-0.76, 0.5, -2.75], 0.05, 18); },
    mais: { largo: 1, banco: 0.12, estL: [0, 0.86 + e.raio, -1.32 - e.pn.larg / 2] },
  });
}

// ---------------------------------------------------------------- Ford F-4000 4x4: cabine quadrada da F-1000 dos anos 90 e carroceria de alumínio
function f4000(k, e) {
  const hx = 0.95, zt = -3.0, z1 = -0.74, y0 = 1.1, y1 = 1.56, hw = 1.065;
  return picape(k, e, { hx, xo: 0.985, cs: 1, semCama: 1, piso: 0.66, cint: 1.42, teto: 2.06, zt, zc: -0.62, zs: 0.5, zp0: 1.14, porta: 0.93, meio: -0.4, maca: 1.2, puxa: 'cromo', borda: 1.42, lb: 1.6, F: 2.46, yb: 0.8, yf: 0.84, yp: 0.7, rx: 0.52, ry: 0.55, rec: 0.02, junta: 0.92, estribo: 0, bojo: 0.03, escultura: { quina: 0.4, largo: 0.6 }, antena: 0, espelho: 0, aba: 0.05, abaF: 0.86,
    pk: -0.05, dh: 0.035, dr: 0.012, ombro: 0.035, tomba: 0.17, rr: 0.06, jr: 0.035, jt: 0.07, jan: [[-0.36, 0.88, 0.0, 'A']], vela: 0.0, colA2: 0.085, bA: 0.08, vig: [0.78, 0.16, 0.82],
    nariz: { z: 2.32, bow: 0.02, R: 0.09, Rz: 0.1, perfil: [[0.5, 0], [0.95, 0], [1.2, 0], [1.32, -0.02]] },
    capo: { base: [[0, 1.45], [0.5, 1.445], [0.8, 1.42], [0.95, 1.395]], topo: [[0, 1.33], [0.5, 1.325], [0.8, 1.3], [0.95, 1.275]], cai: 3.6, res: (t, v) => 0.016 * Math.exp(-(((t - 0.62) / 0.05) ** 2)) * (1 - v ** 6) }, vincos: [[1.31, 0.012, 0.0, 0.04], [0.86, 0.008, 0, 0.05]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, a = 0.6, L = molda(x, [[a, 1.255], [fr + 0.02, 1.245], [fr + 0.05, 1.07], [a, 1.07]], 0.016), Q = molda(x, [[a, 1.058], [fr + 0.05, 1.058], [fr + 0.05, 0.985], [a, 0.985]], 0.014), G = molda(x, meio([[0.565, 1.262], [0.565, 0.978]]), 0.016);
      k.par(() => { C.pel('refletor', L, -0.05, -0.03, { ch: 0.001 }); C.moldura(L, 'grafite', 0.005); C.em3(0.755, 1.16, -0.004, () => k.farolQ(0, 0, 0, 0.255, 0.135, 'cromo', 0.016)); C.pel('ambar', Q, -0.03, 0.006, { ch: 0.006 }); for (let i = 1; i < 6; i++) C.pel('ambar', [[a + i * 0.06, 1.05], [a + i * 0.06 + 0.004, 1.05], [a + i * 0.06 + 0.004, 0.993], [a + i * 0.06, 0.993]], 0, 0.0085, { ch: 0.001 }); });
      fundo(C, G, 0); aro(C, 'prata', G, 0.02, -0.05, 0.01, 0.006); for (let i = 1; i < 9; i++) barras(C, 'grafite', [[0.985 + i * 0.03, 0.54]], 0.005, -0.075, -0.045); barras(C, 'grafite', [[1.162, 0.552], [1.082, 0.552]], 0.022, -0.06, 0.004); for (const u of [-0.36, -0.18, 0, 0.18, 0.36]) C.pel('grafite', [[u - 0.01, 1.25], [u + 0.01, 1.25], [u + 0.01, 0.99], [u - 0.01, 0.99]], -0.06, 0.002, { ch: 0.004 });
      C.pel('grafite', mole(meio([[0.13, 1.175], [0.13, 1.072]]), 0.04), -0.03, 0.008); C.adesivo('fordOval', 0, 1.122, 0.2, 0.08, 0.012);
      fachada(x, { furos: [L, Q], doMeio: [G] }); if (!pc0) return simples(); aco(k, { X: 0.99, F: 2.46, y0: 0.68, y1: 0.92, reto: 0.6, recuo: 0.2, fundo: 0.42, arco: 0.17, arcoX: 0.4, luz: 0 });
    },
    tras() { carroceria(k, { z0: zt, z1, y0, y1, hw, tab: 3, col: [0.06, 0.35, 0.65, 0.94], m: 'lata', ferro: 'lata', liso: 1 }); berco(k, zt + 0.03, z1 - 0.03, y0 - 0.04, 0.72, hw, 6); cauda(k, 0.78, 0.86, zt);
      // malhal alto atrás da cabine
      k.par(() => k.caixa('lata', 0.06, 0.66, 0.06, hw - 0.05, 1.86, z1 - 0.02, 0.008)); for (const y of [1.66, 2.15]) k.caixa('lata', hw * 2 - 0.1, 0.05, 0.05, 0, y, z1 - 0.02, 0.008); for (const x of [-0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72]) k.caixa('lata', 0.03, 0.5, 0.025, x, 1.9, z1 - 0.02, 0.005);
      k.placa('lata', hx * 2 - 0.08, 0.8, 0.03, 0.02, 0, 1.02, -0.63); lado(k, 'f4000', 0.26, 0.072, hx + 0.012, 1.34, 1.3); k.decal('fordOval', 0.2, 0.08, 0, 1.33, zt - 0.03, PI);
      k.par(() => { k.caixa('preto', 0.38, 0.3, 0.6, 0.82, 0.83, -1.05, 0.05); for (const z of [-0.88, -1.22]) k.caixa('grafite', 0.392, 0.312, 0.03, 0.82, 0.83, z, 0.05); k.caixa('plastico', 0.42, 0.42, 0.012, 0.8, 0.62, -2.28, 0.004); k.caixa('ambar', 0.012, 0.035, 0.08, hw + 0.01, y0 + 0.01, -1.6, 0.004); k.caixa('freio', 0.012, 0.035, 0.08, hw + 0.01, y0 + 0.01, zt + 0.12, 0.004);
        // espelho quadrado cromado no braço
        k.fio('cromo', [[hx, 1.3, 0.72], [hx + 0.1, 1.36, 0.78], [hx + 0.14, 1.53, 0.78]], 0.011, 8); k.fio('cromo', [[hx - 0.03, 1.5, 0.76], [hx + 0.13, 1.54, 0.78]], 0.011, 8); k.placa('cromo', 0.18, 0.15, 0.025, 0.07, hx + 0.15, 1.6, 0.76); });
      tubos(k, hx - 0.03, 0.58, -0.5, 0.95, [0.3]); antena(k, -0.84, 1.42, 1.2, 0.65); lampadas(k, 2.045, 0.44, 0.58); },
    mais: { largo: 1, banco: 0.2, alarga: 1.2, estBaixo: -2.55, ys: 1.24 },
  });
}

// ---------------------------------------------------------------- Agrale Marruá AM300: a cara e o para-lama do AM200, mais largo, com quatro portas e baú
function marrua300(k, e) {
  const G = 0.225, W = 0.065, x0 = 0.08, lar = x => { const a = Math.abs(x); return Math.sign(x) * (a <= x0 ? a : a < 0.5 ? x0 + (a - x0) * (1 + W / (0.5 - x0)) : a + W); }, antes = {}; for (const m in k.P) antes[m] = k.P[m].length;
  const A = CARROCERIAS.marrua(k, { ...e, entre: 2.9, m: { ...e.m, parachoque: 'x' } }), hx = A.hx + W, xo = A.alarga + W, ez = e.entre / 2, cint = A.cint, zc = -1.0, zt = A.zt - G, F = A.F + G, B = new THREE.Box3();
  // estica entre os eixos: a frente anda para a frente e a caçamba para trás
  for (const m in antes) { const L = k.P[m].splice(antes[m]); for (const g of L) { g.computeBoundingBox(); B.copy(g.boundingBox); const a = B.min.z, b = B.max.z; if (m === 'vidroE' || (m === 'radiador' && a > -0.56 && b < -0.5) || (m === 'plastico' && a > -0.47 && b < -0.2 && B.min.x * B.max.x > 0) || (m === 'decal' && a > 2.2 && B.max.y < 0.8)) continue;
    const tras = b < -0.45, frente = a > -0.6, cama = tras && b > -0.58 && m !== 'plastico', p = g.attributes.position; for (let i = 0; i < p.count; i++) { let z = p.getZ(i); z += tras ? -G : frente ? G : z > -0.3 ? G : -G; if (cama) z = Math.min(z, zc - 0.03); p.setXYZ(i, lar(p.getX(i)), p.getY(i), z); } k.P[m].push(g); } }
  k.par(() => {
    // porta de trás
    k.chapa('lata', poli([[-0.28, 0.69], [-0.28, cint], [zc, cint], [zc, 0.69]]), hx, 0.03); k.risco([[-0.02, cint], [-0.02, 0.84], [-0.05, 0.78], [-0.68, 0.78], [-0.92, 1.12], [-0.92, cint]], hx + 0.004); k.risco([[-0.1, 1.13], [-0.1, 0.86], [-0.62, 0.86], [-0.8, 1.13]], hx + 0.003); k.fio('lata', [[hx + 0.001, 1.19, -0.02], [hx + 0.001, 1.19, zc]], 0.007);
    for (const y of [0.89, 1.235]) { k.placa('preto', 0.17, 0.06, 0.008, 0.026, hx + 0.012, y, -0.04, PI / 2); k.tubo('preto', [hx + 0.026, y - 0.034, 0.0], [hx + 0.026, y + 0.034, 0.0], 0.016, 8); } k.tubo('preto', [hx, 1.2, -0.79], [hx + 0.02, 1.2, -0.79], 0.034, 18); k.caixa('preto', 0.018, 0.03, 0.15, hx + 0.026, 1.2, -0.78, 0.008);
    tubinho(); // estribo
    // prancha de desatolar, galão e lanterna em pé
    k.placa('lata', 0.86, 0.2, 0.03, 0.035, hx + 0.006, 1.215, -1.6, PI / 2); for (let i = 0; i < 12; i++) for (const y of [1.165, 1.215, 1.265]) k.tubo('radiador', [hx + 0.034, y, -1.23 - i * 0.067], [hx + 0.043, y, -1.23 - i * 0.067], 0.017, 12); for (const z of [-1.32, -1.88]) k.caixa('preto', 0.02, 0.26, 0.04, hx + 0.048, 1.215, z, 0.005);
    k.caixa('lata', 0.1, 0.33, 0.24, hx + 0.045, 1.13, -2.35, 0.03); k.risco([[-2.25, 1.27], [-2.45, 1.0]], hx + 0.098); k.risco([[-2.45, 1.27], [-2.25, 1.0]], hx + 0.098); k.caixa('preto', 0.11, 0.03, 0.26, hx + 0.045, 1.12, -2.35, 0.004); k.tubo('preto', [hx + 0.045, 1.29, -2.28], [hx + 0.045, 1.325, -2.28], 0.025, 12);
  });
  function tubinho() { k.tubo('preto', [hx - 0.01, 0.6, -0.9], [hx - 0.01, 0.6, 1.0], 0.036, 14); for (const z of [-0.7, 0.05, 0.8]) k.tubo('preto', [hx - 0.36, 0.66, z], [hx - 0.01, 0.6, z], 0.02, 8); }
  k.placa('lata', hx * 2 - 0.06, cint - 0.7, 0.01, 0.02, 0, (cint + 0.7) / 2, zc + 0.012); k.par(() => { k.caixa('couro', 0.6, 0.13, 0.42, 0.36, 1.0, -0.66, 0.05); k.caixa('couro', 0.62, 0.5, 0.11, 0.36, 1.3, -0.9, 0.04); });
  // baú preto da caçamba
  if (!e.frete) { const a = zc - 0.04, b = zt + 0.02, c = hx - 0.015, t = 1.97; k.loft('preto', [a, b].map(z => ({ z, p: [[c, 1.325], [c - 0.045, t - 0.03], [c - 0.075, t], [0, t + 0.012], [-c + 0.075, t], [-c + 0.045, t - 0.03], [-c, 1.325]] })), 0.3); for (const z of [a, b]) { const S = poli([[-c, 1.325], [c, 1.325], [c - 0.045, t - 0.03], [c - 0.075, t], [-c + 0.075, t], [-c + 0.045, t - 0.03]]); k.frente('preto', S, z - 0.006, 0.012); }
    k.par(() => { const n = k.P.radiador.length, q = k.P.preto.length, y = [1.4, 1.9], L = [[a - 0.08, y[0]], [a - 0.08, y[1]], [b + 0.1, y[1]], [b + 0.1, y[0]], [a - 0.08, y[0]]]; k.risco(L, c + 0.001); k.fio('plastico', [[c + 0.002, 1.925, a - 0.06], [c + 0.002, 1.925, b + 0.08]], 0.012, 8); for (const z of [a - 0.35, b + 0.35]) k.caixa('ferro', 0.02, 0.07, 0.045, c + 0.004, 1.45, z, 0.006); for (const z of [a - 0.2, b + 0.2]) k.caixa('preto', 0.02, 0.05, 0.07, c + 0.004, 1.9, z, 0.004); const inc = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) - Math.max(0, p.getY(i) - 1.325) * 0.0735); }; k.P.radiador.slice(n).forEach(inc); k.P.preto.slice(q).forEach(inc); k.P.plastico.slice(-1).forEach(inc); });
    k.placa('vidroE', 1.1, 0.34, 0.04, 0.008, 0, 1.68, b - 0.012, PI); k.moldura('plastico', 1.14, 0.38, 0.05, 0.02, 0.014, 0, 1.68, b - 0.018); k.caixa('ferro', 0.14, 0.035, 0.03, 0, 1.44, b - 0.02, 0.008); }
  // bagageiro de aço no teto e no baú
  const cesto = (z0, z1, w, y, pe) => { for (const [h, r] of [[0, 0.017], [0.12, 0.017]]) k.fio('preto', [[w, y + h, z0], [w, y + h, z1 - 0.06 * (h > 0)], [-w, y + h, z1 - 0.06 * (h > 0)], [-w, y + h, z0], [w, y + h, z0]], r, 8); const n = Math.round((z1 - z0) / 0.16); for (let i = 0; i <= n; i++) k.tubo('preto', [-w, y, z0 + i * (z1 - z0) / n], [w, y, z0 + i * (z1 - z0) / n], 0.009, 6); k.par(() => { for (const t of [0.04, 0.35, 0.66, 0.96]) k.tubo('preto', [w, y, z0 + t * (z1 - z0)], [w, y + 0.12, z0 + t * (z1 - z0)], 0.012, 6); for (const t of [0.12, 0.5, 0.88]) k.caixa('preto', 0.02, pe, 0.09, w + 0.012, y - pe / 2 + 0.01, z0 + t * (z1 - z0), 0.005); }); };
  if (!e.frete) cesto(zt + 0.06, zc - 0.1, 0.8, 2.06, 0.13); if (e.m.bagageiro === 'ba0') { cesto(zc + 0.05, 0.72, 0.77, 2.09, 0.16); k.caixa('preto', 1.1, 0.085, 0.06, 0, 2.16, 0.76, 0.012); for (let i = 0; i < 20; i++) k.placa('farol', 0.045, 0.045, 0.006, 0.006, (i - 9.5) * 0.053, 2.16, 0.793); }
  // quebra-mato que contorna a cara e para-choque de guincho
  if (e.m.parachoque === 'pc0') { aco(k, { X: xo - 0.02, F, y0: 0.58, y1: 0.83, reto: 0.52, recuo: 0.2, fundo: 0.36, arco: 0, luz: 0 }); const z = F - 0.02; k.fio('preto', [[-0.98, 0.84, z - 0.17], [-0.96, 1.15, z - 0.13], [-0.88, 1.215, z - 0.08], [-0.5, 1.23, z], [0.5, 1.23, z], [0.88, 1.215, z - 0.08], [0.96, 1.15, z - 0.13], [0.98, 0.84, z - 0.17]], 0.027, 10); k.fio('preto', [[-0.965, 0.9, z - 0.16], [-0.5, 0.9, z], [0.5, 0.9, z], [0.965, 0.9, z - 0.16]], 0.024, 8); k.par(() => { k.caixa('preto', 0.045, 0.62, 0.05, 0.4, 0.94, z + 0.005, 0.01); }); }
  return { ...A, hx, zp: A.zp + G, zt, zc, zg: A.zg + G, F, yb: 0.7, lp: 1.9, yt: 1.94, zs: A.zs + G, lb: A.lb + W * 2, zb: 0.06, xs: hx - 0.06, est: [0, 1.2, zt], ze: undefined, estBaixo: zt + 0.45, alarga: xo, largo: 1, janelaT: 1.2 };
}
export const PESADAS = { f4000, f250, marrua300, ram2500 };
