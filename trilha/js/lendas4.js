// Mercedes-Benz 280 GE curto, o W460: a caixa sobre rodas que fecha a coleção de importados.
// Medidas em metros a partir do chão, tiradas das pranchas de frente e de lado; +z é a frente, +x a esquerda.
import * as THREE from 'three';
import { jipao, meio, mole, fachada, fundo, aro } from './picapes.js';
import { lado } from './pesadas.js';
import { quad, travessa } from './lendas.js';
import { parafuso, manta, funda } from './lendas2.js';
import { estrela } from './caminhoes.js';

// peça de perfil lateral: L em [z, y], com a face de fora em x e grossura e
const perfil = (k, m, L, x, e) => { const S = new THREE.Shape(); L.forEach((q, i) => i ? S.lineTo(...q) : S.moveTo(...q)); S.closePath(); k.chapa(m, S, x, e); };
// ponteira de para-choque: contorno visto de cima, em [x, z], de y0 a y1
const ponta = (k, m, L, y0, y1) => { const S = new THREE.Shape(); L.forEach((q, i) => i ? S.lineTo(...q) : S.moveTo(...q)); S.closePath(); const g = new THREE.ExtrudeGeometry(S, { depth: y1 - y0 - 0.02, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 3 }); g.rotateX(Math.PI / 2); g.translate(0, y1 - 0.01, 0); k.bota(m, g); };
// nervuras do teto: faixas altas que correm de ponta a ponta
const nervura = (k, f, c, w, z0, z1, h = 0.009) => { const p = [], n = 26, U = [[-1, 0], [-0.78, 1], [0.78, 1], [1, 0]]; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const q = (u, z) => { const x = c + U[u][0] * w / 2, t = Math.min(1, (z0 - z) / 0.05, (z - z1) / 0.05); return [x, f(x, z) - 0.002 + h * U[u][1] * Math.max(0, t), z]; }, za = z0 + (z1 - z0) * i / n, zb = z0 + (z1 - z0) * (i + 1) / n, a = q(j, za), b = q(j + 1, za), d = q(j, zb), e = q(j + 1, zb); p.push(...a, ...b, ...d, ...b, ...e, ...d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); k.bota('lata', g); };

function classeG(k, e) {
  const hx = 0.8, cint = 1.235, om = 0.012, tb = 0.135, zR = -1.905, zT = -1.765, zs = 0.275, zp0 = 0.665, teto = 2.03, bei = 1.917, pk = -0.75, dh = 0.05, dr = 0.022;
  const D = { hx, xo: 0.885, aba: 0, antena: 0, piso: 0.54, pb: 0.6, cint, teto, zt: -1.92, zp0, zA: 0.62, zs, porta: 0.537, meio: -0.445, banco2: -1.12, maca: 1.045, puxa: 'preto', lb: 1.3, F: 1.93, yb: 0.61, yf: 0.7, rx: e.r0 + 0.11, ry: e.r0 + 0.19, espelho: 0, estribo: 0, junta: [0.935, 0.565], rec: 0.004, estX: 0, estY: 1.16, piscaR: 0, bojo: 0.004, escultura: { barriga: 0.35, aro1: 1.1, aro2: 1.2 }, caixaR: 0,
    pk, dh, dr, ombro: om, tomba: tb, rr: 0.03, zT, zR, bA: 0.03, bT: 0.02, beiral: bei, potT: 5, jan: [[-0.38, 0.4, 0, 'A'], [-1.7, -0.526, 0.05, 0]], colA2: 0.075, vela: 0, jt: 0.078, jr: 0.05, jy: 0.11, colB: 0, colA: 0.05, vB: 0.225, vF: 0.93, vig: [0.72, 0.2, 0.85], rack: 0, friso: 'plastico',
    nariz: { z: 1.8, bow: 0.006, R: 0.045, Rz: 0.05, perfil: [[0.3, -0.03], [0.68, -0.012], [0.8, 0], [1.0, 0], [1.12, -0.012]] }, rabo: { bow: 0.004, R: 0.04, Rz: 0.045 },
    capo: { base: [[0, 1.332], [0.5, 1.328], [0.56, 1.32], [0.75, 1.243], [0.8, 1.232]], topo: [[0, 1.15], [0.4, 1.149], [0.46, 1.143], [0.72, 1.135], [0.8, 1.128]], cai: 1.35, res: (t, v) => 0.012 * (1 - v ** 3) * (t < 0.3 ? 1 : Math.exp(-(((t - 0.3) / 0.03) ** 2))) }, vincos: [[1.222, 0.006, 0, 0.018], [0.84, 0.007, 0, 0.022]],
    frente(x) {
      const { C, pc0, simples } = x, W = C.uq - 0.018, Lc = [[0.462, 1.112], [W, 1.108], [W, 0.905], [0.664, 0.735], [0.462, 0.735]], G = quad(-0.448, 0.448, 0.735, 1.122, 0.012);
      // grade preta saltada: quatro rasgos em cima, quatro embaixo, travessa no meio e a estrela grande
      const rasgos = []; for (const y0 of [0.957, 0.796]) for (let i = 0; i < 4; i++) for (const [a, b] of [[-0.425, -0.012], [0.012, 0.425]]) rasgos.push(quad(a, b, y0 + i * 0.03, y0 + 0.017 + i * 0.03, 0.006));
      C.pel('radiador', quad(-0.44, 0.44, 0.745, 1.112, 0.006), -0.03, 0.012, { ch: 0.001 }); C.pel('preto', G, -0.03, 0.046, { ch: 0.008, furos: rasgos }); C.fio('preto', [[-0.44, 1.098], [0.44, 1.098]], 0.007, 0.046); C.em3(0, 0.935, 0.05, () => estrela(k, 0, 0, 0, 0.096));
      // boca do trinco e a régua furada embaixo da grade
      C.pel('preto', quad(-0.448, 0.448, 0.68, 0.73, 0.004), -0.03, 0.02, { ch: 0.004 }); for (let i = 0; i < 12; i++) C.pel('radiador', quad(-0.306 + i * 0.0525, -0.272 + i * 0.0525, 0.688, 0.721, 0.003), 0.012, 0.0215, { ch: 0.0008 }); C.pel('preto', mole([[-0.042, 0.768], [0.042, 0.768], [0.036, 0.732], [0.01, 0.706], [-0.01, 0.706], [-0.036, 0.732]], 0.012), 0.02, 0.056, { ch: 0.006, furos: [mole([[-0.026, 0.757], [0.026, 0.757], [0.02, 0.736], [0, 0.72], [-0.02, 0.736]], 0.007)] });
      k.par(() => {
        // caixa preta do farol, com o canto de fora cortado, e a grade de arame na frente da lente
        const J = quad(0.49, 0.72, 0.823, 1.06, 0.014); C.pel('preto', mole(Lc, [0.01, 0.014, 0.02, 0.02, 0.01]), -0.03, 0.036, { ch: 0.009, furos: [J] }); C.pel('radiador', J, -0.04, -0.026, { ch: 0.001 }); C.em3(0.605, 0.944, -0.022, () => k.farolR(0, 0, 0, 0.092, 'cromo'));
        for (let i = 0; i < 10; i++) { const u = 0.505 + i * 0.0223; C.fio('preto', [[u, 0.826], [u, 1.057]], 0.0026, 0.046); } for (const y of [0.832, 0.944, 1.052]) C.fio('preto', [[0.494, y], [0.717, y]], 0.003, 0.048); C.pel('preto', quad(0.594, 0.616, 0.795, 0.835, 0.004), 0.03, 0.044, { ch: 0.003 });
        for (const u of [0.33, 0.42]) parafuso(k, C, u, u > 0.4 ? 0.705 : 0.752, u > 0.4 ? 0.021 : 0.047);
        // pisca em cima do para-lama
        perfil(k, 'plastico', [[1.565, 1.15], [1.735, 1.135], [1.735, 1.122], [1.565, 1.13]], 0.762, 0.126); perfil(k, 'ambar', [[1.574, 1.147], [1.606, 1.205], [1.678, 1.2], [1.727, 1.134]], 0.754, 0.108);
      });
      fachada(x, { doMeio: [mole(meio([[W - 0.01, 1.095], [W - 0.01, 0.92], [0.652, 0.748]]), 0.014)], ...(pc0 ? { baixo: [[0.72, 0.62]], fim: 0.62 } : {}) });
      if (!pc0) return simples();
      // para-choque de chapa: ponta chanfrada, rasgo no meio e a barriga que desce para os lados
      const Z = quad(-0.145, 0.145, 0.562, 0.636, 0.014); C.pel('plastico', mole([[-0.69, 0.672], [0.69, 0.672], [0.69, 0.532], [0.36, 0.532], [0.24, 0.55], [-0.24, 0.55], [-0.36, 0.532], [-0.69, 0.532]], 0.008), -0.05, 0.115, { ch: 0.012, furos: [Z] }); C.pel('radiador', Z, 0.02, 0.07, { ch: 0.001 }); C.pel('plastico', quad(-0.008, 0.008, 0.562, 0.636, 0.002), 0.06, 0.105, { ch: 0.002 });
      k.par(() => { ponta(k, 'plastico', [[0.68, 1.76], [0.68, C.zq + 0.118], [0.8, C.zq + 0.118], [0.874, C.zq + 0.06], [0.886, 1.7], [0.8, 1.7]], 0.528, 0.678); k.caixa('ferro', 0.05, 0.08, 0.2, 0.4, 0.58, C.zq, 0.008); perfil(k, 'preto', [[1.86, 0.672], [1.9, 0.672], [1.9, 0.765], [1.878, 0.765]], 0.41, 0.03); });
      C.adesivo('placa', e.m.guincho === 'gu0' ? 0 : -0.45, 0.598, 0.3, 0.098, 0.118);
      // peito de aço com as nervuras em pé
      { const g = new THREE.BoxGeometry(0.84, 0.17, 0.012); g.rotateX(0.32); g.translate(0, 0.455, 1.79); k.bota('ferro', g); for (const u of [-0.17, -0.06, 0.06, 0.17]) { const h = new THREE.BoxGeometry(0.052, 0.165, 0.014); h.rotateX(0.32); h.translate(u, 0.455, 1.8); k.bota('ferro', h); } k.par(() => { const h = new THREE.BoxGeometry(0.016, 0.06, 0.012); h.rotateX(0.32); h.translate(0.32, 0.46, 1.796); k.bota('radiador', h); }); }
    },
    tras({ k, B }) {
      const f = B.uq, X = hx + 0.004, x0 = hx - om, xv = y => x0 - tb * Math.max(0, y - cint), ez = e.entre / 2;
      // porta de trás inteira, dobradiças do lado direito, maçaneta e a lanterna baixa e deitada
      B.fio('radiador', [[-0.6, cint - 0.004], [-0.6, 0.735], [0.56, 0.735], [0.56, cint - 0.004]], 0.0045, 0.003); for (const y of [1.14, 0.82]) B.pel('lata', quad(-0.66, -0.56, y - 0.03, y + 0.03, 0.006), 0, 0.022, { ch: 0.004 }); B.pel('preto', quad(0.4, 0.53, 1.02, 1.062, 0.012), 0, 0.026, { ch: 0.006 });
      k.par(() => { const T = quad(0.575, f - 0.004, 0.7, 0.79, 0.01); B.pel('preto', T, -0.01, 0.014, { ch: 0.004 }); B.pel('freio', quad(0.66, f - 0.012, 0.709, 0.781, 0.006), 0.004, 0.026, { ch: 0.004 }); B.pel('ambar', quad(0.622, 0.658, 0.709, 0.781, 0.004), 0.004, 0.025, { ch: 0.004 }); B.pel('branco', quad(0.583, 0.62, 0.709, 0.781, 0.004), 0.004, 0.025, { ch: 0.004 }); });
      B.adesivo('placa', 0.38, 0.82, 0.3, 0.098, 0.012); B.adesivo('ge280', 0.45, 1.185, 0.17, 0.042, 0.006); B.adesivo('estrelaP', -0.45, 1.185, 0.05, 0.05, 0.006);
      // para-choque de trás com a volta comprida até a roda, engate de bola e barros
      B.pel('plastico', mole(meio([[f + 0.08, 0.665], [f + 0.08, 0.53], [f + 0.02, 0.5]]), 0.012), -0.04, 0.07, { ch: 0.012 }); k.par(() => { perfil(k, 'plastico', [[-1.66, 0.665], [-1.97, 0.665], [-1.985, 0.64], [-1.985, 0.545], [-1.95, 0.515], [-1.72, 0.5]], 0.868, 0.09); const g = new THREE.BoxGeometry(0.24, 0.2, 0.012); g.rotateX(0.08); g.translate(0.66, 0.38, -1.76); k.bota('radiador', g); });
      k.fio('ferro', [[0, 0.47, -1.86], [0, 0.4, -1.98], [0, 0.4, -2.06], [0, 0.46, -2.08]], 0.017, 10); k.domo('ferro', 0, 0.465, -2.08, 0.026, 0.03);
      // para-lamas largos: topo reto, quinas quebradas e pernas abertas
      const A = [[-0.585, 0.5], [-0.56, 0.56], [-0.316, 0.931], [-0.234, 0.992], [-0.126, 1.006], [0.17, 1.006], [0.254, 0.992], [0.344, 0.945], [0.498, 0.678], [0.54, 0.53]], Q = [[-0.488, 0.5], [-0.465, 0.545], [-0.262, 0.872], [-0.205, 0.925], [-0.115, 0.936], [0.15, 0.936], [0.215, 0.925], [0.275, 0.885], [0.425, 0.64], [0.462, 0.53]];
      k.par(() => { const inv = L => L.map(([z, y]) => [-ez - z, y]).reverse(), vai = L => L.map(([z, y]) => [z + ez, y]); k.paralama(vai(A), vai(Q), hx - 0.05, 0.885, 0.022, 'plastico'); k.paralama(inv(A), inv(Q), hx - 0.05, 0.885, 0.022, 'plastico');
        // soleira preta entre as rodas
        const a = ez - 0.55; k.caixa('plastico', 0.09, 0.1, a * 2, 0.8, 0.505, 0, 0.014); k.caixa('preto', 0.11, 0.02, a * 2 + 0.04, 0.802, 0.456, 0, 0.006); k.caixa('preto', 0.012, 0.012, a * 2, 0.846, 0.53, 0, 0.003);
        // friso de borracha, cortado nas folgas da porta e na maçaneta
        for (const [z0, z1] of [[-1.84, -0.468], [-0.185, 0.522], [0.555, 1.715]]) { k.caixa('plastico', 0.018, 0.046, z1 - z0, hx + 0.008, 1.048, (z0 + z1) / 2, 0.005); k.caixa('preto', 0.006, 0.014, z1 - z0 - 0.02, hx + 0.0185, 1.048, (z0 + z1) / 2, 0.002); }
        // dobradiças de fora, luz de lado, saída de ar do para-lama e tampa do tanque
        for (const y of [1.15, 0.765]) { k.tubo('lata', [hx + 0.012, y - 0.045, 0.545], [hx + 0.012, y + 0.045, 0.545], 0.011, 12); k.caixa('lata', 0.01, 0.07, 0.05, hx + 0.004, y, 0.555, 0.004); }
        k.caixa('plastico', 0.012, 0.034, 0.08, hx + 0.006, 1.108, 0.62, 0.012); k.caixa('ambar', 0.012, 0.022, 0.062, hx + 0.01, 1.108, 0.62, 0.009);
        perfil(k, 'plastico', [[1.185, 1.148], [1.405, 1.13], [1.44, 1.083], [1.215, 1.088]], hx + 0.012, 0.02); for (let i = 0; i < 4; i++) { const y = 1.098 + i * 0.0105; k.fio('radiador', [[hx + 0.0135, y + 0.0015, 1.222 - i * 0.006], [hx + 0.0135, y - 0.001, 1.418 - i * 0.008]], 0.0032, 4); }
        k.risco([[-1.62, 0.995], [-1.62, 0.862], [-1.8, 0.862], [-1.8, 0.995], [-1.62, 0.995]], X);
        // calha preta: corre rente ao teto, sobe um dedo atrás e desce pela coluna da frente até o capô
        const c = (y, z) => [xv(y) + 0.009, y, z]; k.fio('preto', [c(bei + 0.026, -1.755), c(bei + 0.022, -1.72), c(bei + 0.002, -1.6), c(bei, -1.2), c(bei, 0), c(bei, zs - 0.01), c(bei - 0.02, zs + 0.012), ...[0.75, 0.5, 0.25, 0].map(t => c(cint + (bei - cint) * t, 0.62 - (0.62 - zs) * t + 0.006))], 0.0125, 8); k.fio('preto', [c(cint, 0.625), [hx + 0.002, 1.225, 0.655]], 0.01, 6);
        // respiro preto em pé atrás do vidro lateral
        const R = mole([[-1.795, 1.4], [-1.745, 1.4], [-1.675, 1.842], [-1.722, 1.842]], 0.02, 3); manta(k, D, 'preto', R, [], 0.012); k.fio('preto', [...R, R[0]].map(([z, y]) => [xv(y) + 0.01, y, z]), 0.007, 6);
        // borrachas grossas dos vidros
        const V = L => k.fio('plastico', [...L, L[0]].map(([z, y]) => [xv(y) + 0.004, y, z]), 0.0125, 6), y0 = cint + 0.11, y1 = bei - 0.078; V(mole([[-1.7, y0], [-0.526, y0], [-0.526, y1], [-1.65, y1]], 0.05, 4));
        if (e.m.retro === 're1') return k.espelhoR([hx - 0.02, 1.27, 0.4], [hx + 0.14, 1.42, 0.3]); k.caixa('preto', 0.03, 0.045, 0.16, hx + 0.008, 1.268, 0.4, 0.008); k.fio('preto', [[hx + 0.02, 1.275, 0.36], [hx + 0.05, 1.33, 0.33], [hx + 0.09, 1.42, 0.3]], 0.0085, 8); k.caixa('preto', 0.125, 0.205, 0.055, hx + 0.09, 1.425, 0.285, 0.026); k.placa('refletor', 0.105, 0.18, 0.016, 0.006, hx + 0.09, 1.425, 0.255);
      });
      // grelha de ar, estrelinha no capô, dobradiças do capô e as nervuras do teto
      for (let i = -14; i <= 14; i++) k.caixa('radiador', 0.01, 0.004, 0.03, i * 0.021, 1.349, zp0 + 0.05, 0.002); k.par(() => k.caixa('lata', 0.09, 0.014, 0.04, 0.505, 1.338, zp0 + 0.025, 0.005)); k.domo('cromo', 0, 1.196, 1.68, 0.03, 0.005);
      const top = z => z > pk ? teto - dh * ((z - pk) / (zs - pk)) ** 2 : teto - dr * ((pk - z) / (pk - zT)) ** 2, T = (x, z) => { const q = Math.min(1, Math.abs(x) / (x0 - tb * (bei - cint))); return bei + (top(z) - bei) * Math.sqrt(Math.max(0, 1 - q ** 5)); }; if (['te0', 'te3'].includes(e.m.teto)) for (const c of [-0.44, -0.22, 0, 0.22, 0.44]) nervura(k, T, c, 0.17, zs - 0.12, zT + 0.12);
      travessa(k, { hx, cint, ombro: om, tomba: tb }, 0.24, 0.2, cint + 0.1, 1.83, 0.01, 'preto'); funda(k, e, e.r0 + 0.16); k.tubo('ferro', [0.5, 0.42, -1.55], [0.62, 0.4, -1.72], 0.026, 14);
    },
    mais: { pisoR: 0.68, banco: 0, corTeto: 'lata' },
  };
  return jipao(k, e, D);
}

export const LENDAS4 = { classeG };
