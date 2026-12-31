// Chevrolet Blazer K5 e Jeep Cherokee Chief: os dois utilitários fechados de duas portas da coleção de importados.
// Medidas em metros a partir do chão, tiradas das pranchas de frente e de lado; +z é a frente, +x a esquerda.
import * as THREE from 'three';
import { jipao, cabine, meio, mole, molda, fachada, fundo, aro } from './picapes.js';
import { lado, antena } from './pesadas.js';
import { quad, travessa } from './lendas.js';

const PI = Math.PI;
export const cir = (u, y, r, n = 32) => [...Array(n)].map((_, i) => [u + Math.cos(i / n * 2 * PI) * r, y + Math.sin(i / n * 2 * PI) * r]);
export const parafuso = (k, C, u, y, d) => C.em3(u, y, d, () => k.domo('cromo', 0, 0, 0, 0.012, 0.007, 1));
// chapa fina que acompanha a lateral inclinada da cabine: L e os furos em [z, y]
export function manta(k, { hx, ombro, tomba, cint }, m, L, furos = [], d = 0.004) {
  const cam = (P, h) => { P.forEach((q, i) => i ? h.lineTo(...q) : h.moveTo(...q)); h.closePath(); return h; }, S = cam(L, new THREE.Shape()); for (const f of furos) S.holes.push(cam(f, new THREE.Path()));
  const g = new THREE.ShapeGeometry(S), P = g.attributes.position, I = g.index.array; for (let i = 0; i < P.count; i++) { const z = P.getX(i), y = P.getY(i); P.setXYZ(i, hx - ombro - tomba * (y - cint) + d, y, z); } for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]; g.computeVertexNormals(); k.bota(m, g);
}
// parede de dentro da caixa de roda de trás
export const funda = (k, e, R) => k.par(() => { const g = new THREE.CircleGeometry(R, 24, 0, PI); g.rotateY(PI / 2); g.translate(0.7, e.r0, -e.entre / 2); k.bota('preto', g); });
// friso cromado que corre pela lateral: L em [z, y], x é onde ele encosta
export const filete = (k, x, L, r = 0.007, m = 'cromo') => k.fio(m, L.map(([z, y]) => [x, y, z]), r, 6);

// ---------------------------------------------------------------- Chevrolet Blazer K5 1977: grade quadriculada, teto branco que sai no parafuso e dois frisos que dão a volta
function blazer(k, e) {
  const hx = 0.985, cint = 1.28, om = 0.1, tb = 0.25, zR = -2.3, aberta = e.m.teto === 'te1';
  const D = { hx, xo: 1.004, antena: 0, piso: 0.455, cint, teto: 1.86, zt: -2.335, zp0: 0.8, zs: 0.33, porta: 0.63, meio: -0.455, banco2: -1.2, maca: 1.2, puxa: 'cromo', lb: 1.5, F: 2.16, yb: 0.61, yf: 0.66, rx: e.r0 + 0.095, ry: e.r0 + 0.105, espelho: 0, estribo: 0, junta: 0.9, rec: 0.012, estX: 0, estY: 0.95, piscaR: 0, bojo: 0.03, caixaR: 0, aba: 0.03,
    pk: -0.9, dh: 0.035, dr: 0.02, ombro: om, tomba: tb, rr: 0.09, zT: -2.04, zR, bA: 0.09, bT: 0.05, drop: 0.055, potT: 6, jan: [[-0.375, 0.6, 0, 'A'], [-2.0, -0.6, 0.12, 0.03]], colA2: 0.07, vela: 0, jt: 0.055, jr: 0.06, jy: 0.045, colB: 0, colA: 0.05, vig: [0.84, 0.14, 0.86], corTeto: 'creme', corLado: 'creme', corFrente: 'lata', rack: 0,
    nariz: { z: 2.115, bow: 0.02, R: 0.06, Rz: 0.07, perfil: [[0.3, -0.03], [0.7, -0.012], [0.95, 0], [1.13, -0.012], [1.2, -0.03]] }, rabo: { bow: 0.012, R: 0.07, Rz: 0.07 },
    capo: { base: [[0, 1.348], [0.45, 1.342], [0.75, 1.32], [0.985, 1.262]], topo: [[0, 1.205], [0.45, 1.2], [0.75, 1.188], [0.985, 1.15]], cai: 2.5, res: (t, v) => 0.014 * (1 - v ** 6) * Math.exp(-((t / 0.05) ** 2)) + 0.01 * (1 - v ** 6) * Math.exp(-(((t - 0.7) / 0.07) ** 2)) }, vincos: [[1.045, 0.016, 0, 0.045], [0.7, 0.01, 0, 0.05]],
    frente(x) {
      const { C, pc0, simples } = x, W = C.uq + 0.012, G = molda(x, meio([[W, 1.14], [W, 0.752]]), [0.05, 0.03, 0.03, 0.05]), M = quad(-0.625, 0.625, 0.815, 1.088, 0.012);
      // moldura cromada de fora a fora, com o quadriculado no meio e um farol de cada lado
      fundo(C, meio([[0.62, 1.082], [0.62, 0.82]]), 0); C.pel('prata', G, -0.045, 0.004, { ch: 0.006, furos: [M, quad(0.665, W - 0.022, 0.846, 1.1, 0.02), quad(-W + 0.022, -0.665, 0.846, 1.1, 0.02), quad(0.685, W - 0.03, 0.768, 0.832, 0.01), quad(-W + 0.03, -0.685, 0.768, 0.832, 0.01)] }); aro(C, 'cromo', G, 0.014, -0.03, 0.02, 0.007); aro(C, 'cromo', M, 0.012, -0.03, 0.013, 0.005);
      for (const y of [0.904, 0.999]) C.pel('cromo', quad(-0.62, 0.62, y - 0.008, y + 0.008, 0.003), -0.06, 0.004, { ch: 0.003 }); for (let i = -3; i <= 3; i++) C.pel('cromo', quad(i * 0.156 - 0.006, i * 0.156 + 0.006, 0.818, 1.086, 0.002), -0.06, 0.002, { ch: 0.003 });
      for (let r = 0; r < 3; r++) for (let i = 1; i < 5; i++) { const y = 0.815 + r * 0.095 + i * 0.0182; C.pel('grafite', quad(-0.615, 0.615, y - 0.0022, y + 0.0022, 0.0008), -0.062, -0.022, { ch: 0.001 }); }
      { const y = 0.952, p = [[-0.105, -0.03], [-0.045, -0.03], [-0.04, -0.047], [0.04, -0.047], [0.045, -0.03], [0.09, -0.03], [0.105, 0.03], [0.045, 0.03], [0.04, 0.047], [-0.04, 0.047], [-0.045, 0.03], [-0.09, 0.03]].map(([u, v]) => [u, y + v]); C.pel('cromo', p, -0.02, 0.022, { ch: 0.006 }); C.adesivo('gravata', 0, y, 0.196, 0.069, 0.0235); }
      k.par(() => { const Q = quad(0.665, W - 0.022, 0.846, 1.1, 0.02), c = (0.665 + W - 0.022) / 2; C.pel('grafite', Q, -0.05, -0.03, { ch: 0.001 }); aro(C, 'cromo', Q, 0.007, -0.03, 0.012, 0.004); C.em3(c, 0.973, -0.018, () => k.farolR(0, 0, 0, 0.097)); for (const [a, b] of [[-1, 1], [1, -1]]) C.em3(c + a * 0.092, 0.973 + b * 0.092, -0.024, () => k.domo('cromo', 0, 0, 0, 0.007, 0.004, 1));
        const T = quad(0.685, W - 0.03, 0.768, 0.832, 0.01); C.pel('branco', T, -0.03, 0.004, { ch: 0.004 }); for (let i = 1; i < 9; i++) C.pel('cinza', quad(0.685 + i * 0.025, 0.6868 + i * 0.025, 0.772, 0.828, 0.0004), 0, 0.0055, { ch: 0.0005 }); });
      fachada(x, { doMeio: [molda(x, meio([[W - 0.004, 1.136], [W - 0.004, 0.756]]), [0.046, 0.028, 0.028, 0.046])], ...(pc0 ? { baixo: [[0.7, 0.56]], fim: 0.56 } : {}) });
      if (!pc0) return simples();
      // para-choque cromado largo, com a dobra no meio, a cova da placa e os quatro parafusos
      const u = C.uq + 0.13, P = quad(-0.18, 0.18, 0.525, 0.665, 0.012); C.pel('cromo', mole(meio([[u, 0.7], [u + 0.01, 0.6], [u, 0.505]]), 0.016), -0.05, 0.07, { ch: 0.02, furos: [P] }); C.pel('grafite', P, 0.0, 0.05, { ch: 0.001 }); for (const [a, b] of [[-u + 0.02, -0.2], [0.2, u - 0.02]]) C.fio('cromo', [[a, 0.603], [b, 0.603]], 0.006, 0.069);
      k.par(() => { k.caixa('ferro', 0.05, 0.09, 0.2, 0.45, 0.59, C.zq - 0.02, 0.008); for (const a of [0.34, 0.8]) for (const y of [0.655, 0.55]) parafuso(k, C, a, y, 0.07); }); C.adesivo('placa', e.m.guincho === 'gu0' ? 0 : -0.52, 0.595, 0.34, 0.11, e.m.guincho === 'gu0' ? 0.052 : 0.074);
    },
    tras({ k, B }) {
      const f = B.uq, g = B.ux(0.72), X = hx + 0.006, x0 = hx - om, xv = y => x0 - tb * (y - cint), top = cint + 0.545;
      // tampa que deita, com o friso duplo e o nome no meio
      B.fio('radiador', [[-g, cint - 0.01], [-g, 0.66], [g, 0.66], [g, cint - 0.01]], 0.0045, 0.003); for (const y of [1.055, 0.8]) B.fio('cromo', [[-g + 0.01, y], [g - 0.01, y]], 0.007, 0.006); B.adesivo('chevrolet', 0, 0.93, 0.72, 0.096, 0.007); B.pel('cromo', mole(meio([[0.075, 1.2], [0.075, 1.165]]), 0.01), 0, 0.02); B.adesivo('placa', -0.42, 0.728, 0.34, 0.11, 0.016);
      k.par(() => { const a = B.ux(0.775), b = f + 0.045; B.pel('cromo', quad(a, b, 0.835, 1.045, 0.016), -0.01, 0.01, { ch: 0.005 }); B.pel('freio', quad(a + 0.011, b - 0.011, 0.915, 1.034, 0.01), 0.004, 0.024, { ch: 0.005 }); B.pel('branco', quad(a + 0.011, b - 0.011, 0.846, 0.905, 0.008), 0.004, 0.022, { ch: 0.004 }); for (const s of [0.6, 0.3]) k.tubo('lata', [s - 0.05, 0.655, zR - 0.02], [s + 0.05, 0.655, zR - 0.02], 0.014, 10); });
      B.pel('cromo', mole(meio([[f + 0.14, 0.64], [f + 0.15, 0.555], [f + 0.14, 0.475]]), 0.014), -0.04, 0.085, { ch: 0.02 }); B.fio('cromo', [[-f - 0.1, 0.556], [f + 0.1, 0.556]], 0.006, 0.084);
      const ez = e.entre / 2, yR = e.r0 + 0.01, arc = (z, r, a0, a1) => [...Array(17)].map((_, i) => { const a = (a0 + (a1 - a0) * i / 16) * PI / 180; return [z + Math.cos(a) * (e.r0 + 0.112 + r), yR + Math.sin(a) * (e.r0 + 0.122 + r)]; });
      k.par(() => {
        // friso de cima: sai da lanterna, passa rente à porta, faz a quina na frente e desce atrás do farol
        const y1 = 1.052, y2 = 0.73, F = 1.905; filete(k, X, [[-2.24, y1], [F - 0.05, y1], [F, y1 - 0.012], [F + 0.012, y1 - 0.05], [F + 0.012, y2 + 0.04], [F, y2 + 0.012], [F - 0.04, y2]], 0.0065);
        const t = arc(-ez, 0, 0, 180), d = arc(ez, 0, 8, 172), H = L => L.filter(q => q[1] > y2); filete(k, X, [[-2.24, y2], ...H(t).reverse(), [ez - 0.5, y2], ...H(d).reverse(), [F - 0.04, y2]], 0.0065); k.placa('cromo', 0.05, 0.155, 0.012, 0.012, hx + 0.004, 0.9, F - 0.045, PI / 2); k.caixa('ambar', 0.012, 0.13, 0.03, hx + 0.01, 0.9, F - 0.045, 0.005); k.placa('cromo', 0.13, 0.05, 0.012, 0.006, hx + 0.004, 0.84, -2.13, PI / 2); k.caixa('freio', 0.012, 0.032, 0.11, hx + 0.01, 0.84, -2.13, 0.004);
        // teto que sai: borracha na emenda com a lataria e com a meia cabine de aço, e a porta na cor do carro
        if (!aberta) { k.fio('plastico', [[xv(cint + 0.02) + 0.006, cint + 0.022, -0.53], [xv(cint + 0.02) + 0.006, cint + 0.022, zR + 0.08]], 0.008, 5); k.fio('plastico', [cint + 0.02, 1.45, 1.6, 1.71, 1.765].map((y, i) => [xv(y) + [0.004, 0.004, 0.002, -0.006, -0.03][i], y, -0.512]), 0.0055, 5); k.fio('creme', [...Array(13)].map((_, i) => { const z = 0.32 - i * 0.19; return [xv(1.79) + 0.01, 1.785 - (z > -0.9 ? 0.034 * ((z + 0.9) / 1.23) ** 2 : 0.02 * ((-0.9 - z) / 1.14) ** 2), z]; }), 0.01, 6); }
        manta(k, D, 'lata', [[-0.492, cint + 0.012], [0.735, cint + 0.012], [0.62, 1.4], [0.47, 1.57], [0.335, 1.735], [0.28, 1.748], [-0.4, 1.77], [-0.46, 1.762], [-0.492, 1.72]], [mole([[-0.4, cint + 0.045], [0.555, cint + 0.045], [0.485, 1.42], [0.36, 1.57], [0.262, 1.69], [-0.36, 1.712], [-0.4, 1.68]], 0.03, 3)], 0.0045);
        k.fio('cromo', [[-0.4, cint + 0.045], [0.552, cint + 0.045]].map(([z, y]) => [xv(y) + 0.01, y, z]), 0.007, 6);
        // boca do tanque, dobradiça e fechadura
        k.risco([[-1.86, 0.985], [-1.86, 0.8], [-2.02, 0.8], [-2.02, 0.985], [-1.86, 0.985]], hx + 0.004); k.tubo('cromo', [hx, 1.0, -0.36], [hx + 0.012, 1.0, -0.36], 0.013, 12);
        for (let i = 0; i < 16; i++) k.caixa('radiador', 0.014, 0.004, 0.04, 0.05 + i * 0.045, 1.352 - (i / 15) ** 2 * 0.022, 0.855, 0.002);
        if (e.m.retro === 're1') return k.espelhoR([hx - 0.02, 1.3, 0.42], [hx + 0.14, 1.42, 0.44]); k.fio('cromo', [[hx - 0.01, 1.215, 0.36], [hx + 0.06, 1.24, 0.38], [hx + 0.115, 1.33, 0.39]], 0.0095, 8); k.fio('cromo', [[hx - 0.01, 1.215, 0.5], [hx + 0.06, 1.24, 0.44], [hx + 0.115, 1.33, 0.4]], 0.0095, 8); k.caixa('cromo', 0.18, 0.15, 0.05, hx + 0.13, 1.4, 0.4, 0.028); k.placa('refletor', 0.155, 0.125, 0.016, 0.006, hx + 0.13, 1.4, 0.372);
      });
      lado(k, 'k5', 0.27, 0.056, hx + 0.012, 1.145, 0.86); travessa(k, { hx, cint, ombro: om, tomba: tb }, 0.33, 0.235, cint + 0.045, 1.695, 0.011, 'preto');
      funda(k, e, e.r0 + 0.13); k.tubo('ferro', [-0.6, 0.4, -1.95], [-0.74, 0.37, -2.24], 0.03, 14); if (aberta) k.par(() => k.fio('lata', [[hx - 0.045, cint + 0.004, -0.5], [hx - 0.045, cint + 0.004, zR + 0.06]], 0.018, 8));
    },
    mais: { estL: [0.5, 0.66 + e.raio, -1.7], estLado: 1, pisoR: 0.68, corTeto: 'creme', corLado: 'creme', banco: 0.02, meia: aberta },
  };
  const L = jipao(k, e, D);
  // sem o teto branco sobra a meia cabine de aço, aberta atrás
  if (aberta) L.cabine = cabine(k, { ...D, zR: -0.62, zT: -0.6, rr: 0.05, pk: -0.25, dh: 0.05, dr: 0.006, corTeto: 'lata', corLado: 'lata', jan: [D.jan[0]], semFundo: 1, ombroT: 0.09 });
  return L;
}

// ---------------------------------------------------------------- Jeep Cherokee Chief 1978: duas portas, para-lamas largos em trapézio, faixa preta com o nome e o quadro preto da janela de trás
function chief(k, e) {
  const hx = 0.93, cint = 1.2, om = 0.09, tb = 0.3, zR = -2.27, teto = 1.71;
  const D = { hx, xo: 1.0, aba: 0, antena: 0, piso: 0.43, cint, teto, zt: -2.36, zp0: 0.74, zs: 0.29, porta: 0.69, meio: -0.375, banco2: -1.15, maca: 1.13, puxa: 'cromo', lb: 1.4, F: 2.1, yb: 0.58, yf: 0.66, rx: e.r0 + 0.115, ry: e.r0 + 0.115, espelho: 0, estribo: 0, junta: 0.9, rec: 0.02, estX: 0, estY: 0.92, piscaR: 0, bojo: 0.03, caixaR: 0,
    pk: -0.8, dh: 0.03, dr: 0.02, ombro: om, tomba: tb, rr: 0.06, zT: -2.07, zR, bA: 0.1, bT: 0.05, drop: 0.055, potT: 6, jan: [[-0.31, 0.5, 0, 'A'], [-1.78, -0.46, 0.09, 0]], colA2: 0.07, vela: 0, jt: 0.062, jr: 0.03, jy: 0.04, colB: 0, colA: 0.045, vig: [0.84, 0.14, 0.86], rack: 0,
    nariz: { z: 2.045, bow: 0.03, R: 0.07, Rz: 0.08, perfil: [[0.3, -0.03], [0.7, -0.01], [0.95, 0], [1.1, -0.015], [1.18, -0.04]] }, rabo: { bow: 0.012, R: 0.08, Rz: 0.08 },
    capo: { base: [[0, 1.262], [0.5, 1.256], [0.75, 1.232], [0.93, 1.182]], topo: [[0, 1.165], [0.44, 1.16], [0.56, 1.12], [0.93, 1.085]], cai: 2.6, res: (t, v) => 0.016 * (1 - v ** 7) * (t < 0.52 ? 1 : Math.exp(-(((t - 0.52) / 0.05) ** 2))) }, vincos: [[1.055, 0.013, 0, 0.035], [0.93, 0.007, 0, 0.03]],
    frente(x) {
      const { C, pc0, simples } = x, W = C.uq - 0.012, G = molda(x, meio([[W, 1.085], [W, 0.755]]), 0.03);
      // painel preto de barra fina com o farol dentro, e a grade cromada de barra em pé saltando no meio
      C.pel('preto', G, -0.06, -0.03, { ch: 0.001 }); aro(C, 'cromo', G, 0.012, -0.04, 0.012, 0.005); k.par(() => { for (let i = 0; i < 9; i++) { const y = 0.785 + i * 0.033; C.pel('grafite', quad(0.44, 0.585 + (Math.abs(y - 0.92) > 0.1 ? 0.2 : 0), y - 0.004, y + 0.004, 0.0015), -0.03, -0.012, { ch: 0.002 }); }
        C.pel('preto', cir(0.7, 0.918, 0.118), -0.04, -0.008, { ch: 0.004 }); C.em3(0.7, 0.918, -0.004, () => k.farolR(0, 0, 0, 0.098)); C.pel('ambar', quad(0.625, 0.82, 0.688, 0.742, 0.01), -0.02, 0.016, { ch: 0.008 }); C.fio('cromo', [[0.62, 0.683], [0.825, 0.683], [0.825, 0.747], [0.62, 0.747], [0.62, 0.683]], 0.004, 0.006); });
      const V = molda(x, meio([[0.43, 1.118], [0.43, 0.735]]), 0.02); C.pel('radiador', V, -0.03, 0.012, { ch: 0.002 }); aro(C, 'cromo', V, 0.016, -0.02, 0.05, 0.008); for (let i = -11; i <= 11; i++) C.pel('cromo', quad(i * 0.036 - 0.0045, i * 0.036 + 0.0045, 0.752, 1.092, 0.002), 0.005, 0.04, { ch: 0.004 }); for (const y of [0.845, 1.005]) C.pel('cromo', quad(-0.41, 0.41, y - 0.006, y + 0.006, 0.002), 0.005, 0.034, { ch: 0.003 });
      // escudo de três cores da AMC, do lado do motorista
      C.pel('cromo', quad(0.24, 0.32, 0.888, 0.962, 0.004), 0.03, 0.05, { ch: 0.003 }); C.adesivo('amc', 0.28, 0.925, 0.07, 0.064, 0.0525);
      fachada(x, { doMeio: [V, molda(x, meio([[W - 0.004, 1.081], [W - 0.004, 0.759]]), 0.028)].slice(1), ...(pc0 ? { baixo: [[0.66, 0.53]], fim: 0.53 } : {}) });
      if (!pc0) return simples();
      const u = C.uq + 0.1; C.pel('cromo', mole(meio([[u, 0.665], [u + 0.008, 0.585], [u, 0.515]]), 0.016), -0.05, 0.075, { ch: 0.02 }); C.pel('plastico', quad(-u + 0.02, u - 0.02, 0.572, 0.602, 0.006), 0.05, 0.084, { ch: 0.006 });
      k.par(() => { k.caixa('ferro', 0.05, 0.09, 0.2, 0.43, 0.57, C.zq - 0.02, 0.008); C.pel('plastico', quad(0.465, 0.545, 0.475, 0.715, 0.026), 0.02, 0.135, { ch: 0.024 }); C.pel('plastico', quad(C.uq + 0.005, C.uq + 0.12, 0.548, 0.63, 0.02), 0.04, 0.095, { ch: 0.012 }); }); C.adesivo('placa', e.m.guincho === 'gu0' ? 0 : -0.24, 0.595, 0.34, 0.11, 0.088);
    },
    tras({ k, B }) {
      const f = B.uq, g = B.ux(0.68), x0 = hx - om, xv = y => x0 - tb * (y - cint), ez = e.entre / 2, X = hx + 0.012;
      B.fio('radiador', [[-g, cint - 0.01], [-g, 0.64], [g, 0.64], [g, cint - 0.01]], 0.0045, 0.003); B.pel('preto', quad(-g + 0.03, g - 0.03, 0.89, 1.09, 0.02), -0.01, 0.007, { ch: 0.004 }); B.fio('cromo', [[-g + 0.03, 0.89], [g - 0.03, 0.89], [g - 0.03, 1.09], [-g + 0.03, 1.09], [-g + 0.03, 0.89]], 0.005, 0.008); B.adesivo('chiefF', 0, 0.99, 0.62, 0.08, 0.009); B.pel('cromo', mole(meio([[0.08, 1.155], [0.08, 1.12]]), 0.01), 0, 0.02); B.adesivo('placa', -0.3, 0.76, 0.34, 0.11, 0.014);
      k.par(() => { const a = B.ux(0.74), b = f + 0.02; B.pel('cromo', quad(a, b, 0.755, 1.03, 0.014), -0.01, 0.012, { ch: 0.005 }); B.pel('freio', quad(a + 0.01, b - 0.01, 0.86, 1.02, 0.008), 0.004, 0.026, { ch: 0.005 }); B.pel('branco', quad(a + 0.01, b - 0.01, 0.765, 0.85, 0.008), 0.004, 0.024, { ch: 0.004 }); });
      B.pel('cromo', mole(meio([[f + 0.13, 0.64], [f + 0.14, 0.56], [f + 0.13, 0.49]]), 0.014), -0.04, 0.095, { ch: 0.02 }); B.pel('plastico', quad(-f - 0.1, f + 0.1, 0.55, 0.58, 0.006), 0.07, 0.104, { ch: 0.006 }); k.par(() => B.pel('plastico', quad(0.44, 0.52, 0.455, 0.69, 0.026), 0.04, 0.15, { ch: 0.024 }));
      // para-lamas largos: topo reto e pernas inclinadas, a de trás da roda mais aberta
      const A = [[-0.6, 0.45], [-0.5, 0.64], [-0.385, 0.875], [-0.32, 0.935], [-0.22, 0.95], [0.22, 0.95], [0.32, 0.93], [0.4, 0.86], [0.475, 0.7]], Q = [[-0.505, 0.45], [-0.42, 0.61], [-0.325, 0.795], [-0.275, 0.835], [-0.19, 0.848], [0.19, 0.848], [0.27, 0.832], [0.335, 0.775], [0.4, 0.655]];
      k.par(() => { const inv = L => L.map(([z, y]) => [-ez - z, y]).reverse(), vai = L => L.map(([z, y]) => [z + ez, y]); k.paralama(vai(A), vai(Q), hx - 0.06, 1.0, 0.026); k.paralama(inv(A), inv(Q), hx - 0.06, 1.0, 0.026); });
      // faixa preta de baixo com o nome
      k.par(() => { for (const [a, b] of [[ez - 0.525, -ez + 0.525], [-ez - 0.46, zR + 0.06]]) { k.caixa('preto', 0.007, 0.105, a - b, hx + 0.0125, 0.6, (a + b) / 2, 0.002); for (const y of [0.662, 0.54]) k.caixa('preto', 0.007, 0.007, a - b, hx + 0.0115, y, (a + b) / 2, 0.001); } });
      lado(k, 'chiefF', 0.84, 0.108, hx + 0.0175, 0.6, 0.31);
      k.par(() => {
        const W0 = mole([[-1.79, cint + 0.036], [-0.445, cint + 0.036], [-0.445, 1.592], [-1.64, 1.575], [-1.7, 1.55]], 0.05, 4), P0 = mole([[-0.325, cint + 0.036], [0.49, cint + 0.036], [0.4, 1.4], [0.236, 1.585], [-0.325, 1.592]], 0.024, 3);
        manta(k, D, 'preto', [[-2.13, cint + 0.012], [-0.35, cint + 0.012], [-0.35, 1.628], [-1.2, 1.63], [-1.985, 1.612], [-2.03, 1.585]], [W0], 0.005); k.fio('cromo', [[-2.13, cint + 0.012], [-0.35, cint + 0.012], [-0.35, 1.628], [-1.2, 1.63], [-1.985, 1.612], [-2.03, 1.585], [-2.13, cint + 0.012]].map(([z, y]) => [xv(y) + 0.007, y, z]), 0.005, 6); k.fio('cromo', [...W0, W0[0]].map(([z, y]) => [xv(y) + 0.008, y, z]), 0.006, 6); k.fio('cromo', [...P0, P0[0]].map(([z, y]) => [xv(y) + 0.008, y, z]), 0.006, 6);
        k.fio('plastico', [cint + 0.04, 1.4, 1.585].map(y => [xv(y) + 0.003, y, -0.79]), 0.011, 6); for (const y of [1.33, 1.5]) k.caixa('cromo', 0.012, 0.03, 0.018, xv(y) + 0.008, y, -0.5, 0.003); // vidro de correr
        k.fio('lata', [...Array(13)].map((_, i) => { const z = 0.27 - i * 0.19; return [xv(1.645) + 0.008, 1.644 - (z > -0.8 ? 0.03 * ((z + 0.8) / 1.09) ** 2 : 0.018 * ((-0.8 - z) / 1.27) ** 2), z]; }), 0.011, 6);
        // luz de lado, frisos finos na chapa, fechadura e boca do tanque
        for (const [z, y, m] of [[1.86, 0.955, 'ambar'], [-2.17, 0.95, 'freio']]) { k.placa('cromo', 0.165, 0.05, 0.012, 0.006, hx + 0.006, y, z, PI / 2); k.caixa(m, 0.012, 0.034, 0.145, hx + 0.013, y, z, 0.005); } k.tubo('cromo', [hx, 1.06, -0.32], [hx + 0.012, 1.06, -0.32], 0.013, 12);
        for (let i = 0; i < 14; i++) k.caixa('radiador', 0.014, 0.004, 0.036, 0.05 + i * 0.045, 1.267 - (i / 13) ** 2 * 0.02, 0.8, 0.002);
        if (e.m.retro === 're1') return k.espelhoR([hx - 0.03, 1.2, 0.42], [hx + 0.13, 1.32, 0.44]); k.fio('cromo', [[hx - 0.05, 1.205, 0.44], [hx + 0.02, 1.215, 0.45], [hx + 0.07, 1.25, 0.46]], 0.012, 8); k.caixa('cromo', 0.15, 0.1, 0.05, hx + 0.08, 1.285, 0.46, 0.024); k.placa('refletor', 0.13, 0.08, 0.016, 0.006, hx + 0.08, 1.285, 0.432);
      });
      k.risco([[-1.88, 1.05], [-1.88, 0.9], [-2.0, 0.9], [-2.0, 1.05], [-1.88, 1.05]], hx + 0.004); travessa(k, { hx, cint, ombro: om, tomba: tb }, 0.24, 0.2, cint + 0.04, 1.58, 0.01, 'preto'); antena(k, -0.78, 1.2, 0.86, 0.72);
      // bagageiro cromado de fábrica
      if (['te0', 'te3'].includes(e.m.teto) && e.m.bagageiro === 'ba0') { const y = teto + 0.05, a = -0.42, b = -1.98; k.par(() => { k.fio('cromo', [[0.53, teto - 0.03, a + 0.1], [0.53, y, a - 0.02], [0.53, y + 0.012, (a + b) / 2], [0.53, y, b + 0.02], [0.53, teto - 0.05, b - 0.08]], 0.016, 10); for (const z of [-0.8, -1.2, -1.6]) k.caixa('cromo', 0.03, 0.05, 0.05, 0.53, y - 0.026, z, 0.008); }); for (const z of [a - 0.03, b + 0.03]) k.tubo('cromo', [-0.53, y + 0.004, z], [0.53, y + 0.004, z], 0.013, 10); for (const x of [-0.36, -0.18, 0, 0.18, 0.36]) k.fio('cromo', [[x, teto + 0.006, a - 0.06], [x, teto + 0.014, -1.2], [x, teto + 0.004, b + 0.06]], 0.006, 6); }
      funda(k, e, e.r0 + 0.14); k.tubo('ferro', [-0.6, 0.38, -2.0], [-0.72, 0.35, -2.3], 0.028, 14);
    },
    mais: { estL: [0.46, 0.62 + e.raio, -1.7], estLado: 1, pisoR: 0.68, banco: 0 },
  };
  return jipao(k, e, D);
}

export const LENDAS2 = { blazer, chief };
