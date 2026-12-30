// Iveco Daily 4x4 e Volvo C303, medidos nas pranchas. Metros a partir do chão; +z é a frente e +x a esquerda.
import * as THREE from 'three';
import { picape, meio, mole, molda, fachada, topoDe, fundo, aro, barras } from './picapes.js';
import { poli } from './carrocerias.js';
import { carroceria, berco, cauda, vidraca, mexe, arred, espelha, faixa, painel, volta } from './caminhoes.js';
import { aco, antena, lampadas, lado } from './pesadas.js';

const PI = Math.PI;

// ---------------------------------------------------------------- Iveco Daily 4x4 (2014 a 2019): cabine semiavançada, para-choque de aço e carroceria de alumínio
function daily(k, e) {
  const hx = 0.95, zt = -2.9, z1 = -0.04, y0 = 1.13, y1 = 1.63, hw = 1.02, ez = e.entre / 2;
  return picape(k, e, { hx, xo: 1.02, matAba: 'plastico', aba: 0.085, cs: 1, semCama: 1, piso: 0.68, cint: 1.66, teto: 2.55, zt, zc: 0.1, zs: 0.9, zp0: 1.74, porta: 1.36, meio: 0.3, maca: 1.38, puxa: 'plastico', borda: 1.66, lb: 1.62, F: 2.6, yb: 0.86, yf: 1.0, yp: 0.8, rx: 0.56, ry: 0.633, rec: 0.02, junta: 0.9, estribo: 0, bojo: 0.03, escultura: { quina: 0.4, largo: 0.6 }, antena: 0, espelho: 0, abaF: 0.86,
    pk: 0.5, dh: 0.05, dr: 0.012, ombro: 0.03, tomba: 0.115, rr: 0.07, jr: 0.05, jt: 0.09, jan: [[0.28, 1.26, 0.0, 'A']], vela: 0.02, colA2: 0.1, bA: 0.13, bT: 0.05, vig: [0.76, 0.2, 0.78], potT: 7,
    nariz: { z: 2.34, bow: 0.1, R: 0.24, Rz: 0.24, perfil: [[0.5, -0.02], [0.95, 0], [1.2, 0.0], [1.42, -0.05], [1.58, -0.14]] },
    capo: { base: [[0, 1.75], [0.5, 1.74], [0.8, 1.71], [0.95, 1.66]], topo: [[0, 1.4], [0.45, 1.41], [0.65, 1.46], [0.8, 1.52], [0.95, 1.52]], cai: 1.7, res: (t, v) => 0.014 * Math.exp(-(((t - 0.6) / 0.07) ** 2)) * (1 - v ** 6) }, vincos: [[1.36, 0.012, 0, 0.05], [1.08, 0.01, 0, 0.05]],
    frente(x) {
      const { C, pc0, simples } = x, fr = C.uq, T = topoDe(x), a = 0.6, L = molda(x, [[a, 1.41], [fr + 0.02, T(fr) - 0.03], [fr + 0.3, 1.53], [fr + 0.22, 1.4], [fr + 0.04, 1.31], [a + 0.05, 1.285]], 0.025), G = molda(x, meio([[0.57, 1.37], [0.66, 1.25], [0.56, 1.16]]), 0.03);
      k.par(() => { C.farol(L, { fundo: 'refletor', olhos: [[0.76, 1.37, 0.05, 'proj'], [0.88, 1.41, 0.042]], filete: mole([[a + 0.06, 1.3], [fr + 0.02, 1.325], [fr + 0.18, 1.4], [fr + 0.17, 1.415], [fr + 0.01, 1.345], [a + 0.05, 1.318]], 0.004), peças: () => C.pel('ambar', mole([[fr + 0.14, 1.5], [fr + 0.25, 1.52], [fr + 0.2, 1.44], [fr + 0.13, 1.42]], 0.008), -0.045, -0.03) }); });
      fundo(C, G, 1); aro(C, 'plastico', G, 0.02, -0.05, 0.012, 0.008); for (const [y, w] of [[1.335, 0.58], [1.29, 0.6], [1.245, 0.62], [1.2, 0.58]]) barras(C, 'grafite', [[y, w]], 0.02, -0.06, 0.006); C.adesivo('iveco', 0, 1.415, 0.26, 0.072, 0.012);
      fachada(x, { furos: [L], doMeio: [G] }); if (!pc0) return simples(); aco(k, { X: 1.02, F: 2.58, y0: 0.7, y1: 1.05, reto: 0.52, recuo: 0.3, fundo: 0.52, arco: 0.1, arcoX: 0.44 });
      k.placa('ferro', 0.86, 0.2, 0.02, 0.012, 0, 0.62, 2.36); for (let i = 0; i < 5; i++) k.placa('radiador', 0.06, 0.11, 0.02, 0.004, -0.28 + i * 0.14, 0.62, 2.37);
    },
    tras() {
      carroceria(k, { z0: zt, z1, y0, y1, hw, tab: 3, col: [0.05, 0.36, 0.67, 0.95], m: 'prata', ferro: 'prata', liso: 1 }); berco(k, zt + 0.03, z1 - 0.03, y0 - 0.04, 0.78, hw, 6); cauda(k, 0.8, 0.9, zt);
      // malhal de tubo que passa por cima da cabine
      k.par(() => { k.fio('prata', [[hw - 0.1, y0 + 0.1, z1 + 0.03], [hw - 0.1, 2.5, z1 + 0.03], [hw - 0.2, 2.64, z1 + 0.03], [0, 2.66, z1 + 0.03]], 0.032, 12); k.tubo('prata', [hw - 0.22, 2.62, z1 + 0.03], [hw - 0.22, 2.79, z1 + 0.03], 0.024, 10); k.tubo('prata', [0.36, 1.66, z1 + 0.03], [0.36, 2.65, z1 + 0.03], 0.018, 10); k.fio('prata', [[hw - 0.1, 2.3, z1 + 0.03], [hw - 0.1, 2.2, z1 - 0.12], [hw - 0.1, 1.62, z1 - 0.16]], 0.022, 8); }); for (const y of [1.72, 1.95, 2.18, 2.41]) k.tubo('prata', [-hw + 0.1, y, z1 + 0.03], [hw - 0.1, y, z1 + 0.03], 0.016, 10);
      // baús de alumínio, tanque e para-lama de trás
      const bau = (z0, z1, y0, y1, s = 1) => { k.caixa('prata', 0.42, y1 - y0, z1 - z0, s * 0.8, (y0 + y1) / 2, (z0 + z1) / 2, 0.012); k.placa('prata', z1 - z0 - 0.06, y1 - y0 - 0.06, 0.015, 0.01, s * 1.012, (y0 + y1) / 2, (z0 + z1) / 2, s * PI / 2); for (const q of z1 - z0 > 0.6 ? [0.25, 0.75] : [0.5]) { k.placa('grafite', 0.1, 0.085, 0.012, 0.008, s * 1.024, y1 - 0.11, z0 + (z1 - z0) * q, s * PI / 2); k.placa('ferro', 0.06, 0.05, 0.01, 0.008, s * 1.032, y1 - 0.11, z0 + (z1 - z0) * q, s * PI / 2); } };
      for (const s of [1, -1]) { bau(-0.92, -0.2, 0.72, 1.09, s); bau(-2.62, -2.2, 0.78, 1.09, s); } k.caixa('preto', 0.36, 0.32, 0.5, 0.52, 0.66, -0.36, 0.05);
      k.par(() => { k.varre('plastico', faixa(PI * 0.93, PI * 0.1, 16).map(t => [-ez + Math.cos(t) * 0.6, e.r0 + 0.01 + Math.sin(t) * 0.613]), 0.62, 1.03, { r: 0.02, aba: 0.03 }); k.caixa('plastico', 0.36, 0.34, 0.012, 0.84, 0.52, -ez - 0.62, 0.004); k.caixa('ambar', 0.012, 0.035, 0.09, hw + 0.01, y0 - 0.02, -0.12, 0.004); k.caixa('freio', 0.012, 0.035, 0.08, hw + 0.01, y0 - 0.02, zt + 0.12, 0.004); });
      k.par(() => k.tubo('plastico', [hx - 0.022, 1.68, 0.96], [hx - 0.085, 2.27, 0.9], 0.012, 8)); // quebra-vento
      k.par(() => k.caixa('preto', 0.02, 0.66, 1.1, 0.5, 1.05, ez, 0)); // parede do cofre
      k.caixa('plastico', hx * 2 - 0.08, 0.05, 0.5, 0, 1.69, 1.56, 0.02); // tampo do painel até o vidro
      // porta: forro de plástico embaixo, puxador em pé e moldura preta do vidro
      k.par(() => { k.placa('plastico', 0.9, 0.3, 0.02, 0.022, hx + 0.004, 0.86, 0.56, PI / 2); k.placa('plastico', 0.13, 0.25, 0.03, 0.012, hx + 0.006, 1.4, 0.24, PI / 2); k.caixa('radiador', 0.022, 0.19, 0.035, hx + 0.02, 1.4, 0.235, 0.012); k.tubo('preto', [hx - 0.02, 0.56, 0.3], [hx - 0.02, 0.56, 0.86], 0.024, 12); for (const z of [0.36, 0.8]) k.tubo('preto', [hx - 0.3, 0.68, z], [hx - 0.02, 0.56, z], 0.018, 8);
        // espelhão com pisca
        const m = hx + 0.2; k.fio('plastico', [[hx - 0.03, 1.76, 1.2], [hx + 0.08, 1.74, 1.24], [m, 1.76, 1.24]], 0.03, 10); k.caixa('plastico', 0.2, 0.36, 0.12, m + 0.02, 1.82, 1.24, 0.045); k.placa('cromo', 0.165, 0.21, 0.03, 0.006, m + 0.02, 1.88, 1.176); k.placa('cromo', 0.165, 0.08, 0.02, 0.006, m + 0.02, 1.71, 1.176); k.caixa('ambar', 0.05, 0.07, 0.03, m + 0.09, 1.72, 1.29, 0.012); });
      k.par(() => k.caixa('ambar', 0.12, 0.04, 0.1, 0.72, 2.545, 0.78, 0.015)); antena(k, 0.3, 2.53, 0.72, 0.36); lado(k, 'daily', 0.24, 0.07, hx + 0.012, 1.55, 0.52);
    },
    mais: { largo: 1, banco: 0.42, estL: [0, y0 + 0.05 + e.raio, -0.12 - e.pn.larg / 2], ys: 1.5, alarga: 1.03, snork: () => { const x = -hx - 0.05; k.fio('plastico', [[x + 0.1, 1.5, 1.86], [x, 1.56, 1.74], [x, 1.74, 1.6], [x + 0.03, 2.08, 1.32], [x + 0.06, 2.44, 1.02]], 0.05, 14); k.caixa('plastico', 0.13, 0.13, 0.2, x + 0.06, 2.5, 1.04, 0.04); k.caixa('radiador', 0.1, 0.09, 0.012, x + 0.06, 2.5, 1.146, 0.01); } },
  });
}

// ---------------------------------------------------------------- Volvo C303: furgão de cabine avançada, chapa lisa e eixo pórtico
function c303(k, e) {
  const hx = 0.96, cint = 1.44, calha = 2.08, tomba = 0.1, zp = 0.45, zt = -1.8, base = 0.76, ez = e.entre / 2, chao = 0.8, xt = y => hx - Math.max(0, y - cint) * tomba;
  const inc = (x, y, z) => [x * (1 - Math.max(0, y - cint) * tomba / hx), y, z], front = y => y < 1.42 ? 2.05 + (y - 0.86) * 0.0 : 2.0 - (y - 1.42) * 0.47, costas = y => zt + Math.max(0, y - 0.9) * 0.05;
  const arcoF = [[1.68, base + 0.04], [1.42, 1.07], [0.86, 1.07], [0.55, base]], arcoT = [[-0.62, base], [-0.88, 1.07], [-1.44, 1.07], [-1.66, base + 0.05]];
  // lateral inteira numa chapa, com os três vidros vazados
  const jan = [[[0.92, 1.61], [1.63, 1.61], [1.5, 2.02], [0.92, 2.02]], [[0.58, 1.61], [0.8, 1.61], [0.8, 2.02], [0.58, 2.02]], [[-0.47, 1.6], [0.25, 1.6], [0.25, 2.02], [-0.47, 2.02]]];
  const vinco = L => k.risco(L.flatMap((b, i) => { const a = L[i - 1]; return a && (a[1] - cint) * (b[1] - cint) < -1e-4 ? [[a[0] + (b[0] - a[0]) * (cint - a[1]) / (b[1] - a[1]), cint], b] : [b]; }), hx + 0.003);
  k.par(() => mexe(k, () => {
    const S = poli([[front(base + 0.06) - 0.12, base + 0.06], [front(0.9) - 0.03, 0.9], [front(1.41) - 0.05, 1.41], [front(1.5) - 0.02, 1.5], [front(calha) - 0.02, calha], [costas(calha) + 0.06, calha], [costas(cint) + 0.06, cint], [zt + 0.06, base + 0.05], ...arcoT.slice().reverse(), ...arcoF.slice().reverse()]), J = jan.map((p, i) => arred(p, i === 1 ? 0.07 : 0.045)); S.holes.push(...J); 
    k.chapa('lata', S, hx, 0.03); J.forEach((H, i) => { k.fio('plastico', [...H.pts, H.pts[0], H.pts[1]].map(([z, y]) => [hx, y, z]), 0.013, 6); const g = new THREE.ShapeGeometry(new THREE.Shape(H.pts.map(p => new THREE.Vector2(-p[0], p[1])))); g.rotateY(PI / 2); g.translate(hx - 0.02, 0, 0); k.bota(i ? 'vidroE' : 'vidro', g); });
    k.tubo('plastico', [hx, 1.62, 1.24], [hx, 2.01, 1.24], 0.011, 8); // divisa do vidro de correr
    // quina de trás, portas, nervuras e frisos
    k.canto('lata', hx - 0.06, zt + 0.06 + 0.03, base + 0.05, calha, 0.06, PI / 2);
    vinco([[1.86, calha - 0.02], [1.88, 1.46], [1.9, 0.98], [1.74, 0.9]]); vinco([[0.87, calha - 0.02], [0.87, 1.16], [0.93, 1.09]]); vinco([[0.3, calha - 0.02], [0.3, 0.98], [0.25, 0.93], [-0.45, 0.93], [-0.5, 0.98], [-0.5, calha - 0.02]]); vinco([[1.88, cint], [zt + 0.08, cint]]); vinco([[0.55, base + 0.02], [0.55, calha - 0.02]]);
    for (const y of [1.86, 1.65]) k.fio('lata', [[hx + 0.001, y, -0.58], [hx + 0.001, y, -1.52]], 0.012, 8); for (const [a, b] of [[1.76, 0.98], [0.2, -0.4], [-0.58, -1.7]]) { k.caixa('lata', 0.024, 0.045, a - b, hx + 0.008, 1.2, (a + b) / 2, 0.006); for (let i = 0; i < 5; i++) k.domo('ferro', hx + 0.019, 1.2, b + 0.06 + (a - b - 0.12) * i / 4, 0.008, 0.006); }
    k.placa('plastico', 0.2, 0.1, 0.03, 0.008, hx + 0.002, 1.51, 0.69, PI / 2); for (let i = 0; i < 4; i++) k.caixa('radiador', 0.012, 0.008, 0.16, hx + 0.008, 1.48 + i * 0.02, 0.69, 0);
    for (const [z, y] of [[1.86, 1.35], [1.86, 0.95], [0.31, 1.35], [0.31, 1.03]]) { k.tubo('lata', [hx + 0.016, y - 0.045, z], [hx + 0.016, y + 0.045, z], 0.016, 10); k.placa('lata', 0.16, 0.055, 0.02, 0.012, hx + 0.004, y, z - 0.09, PI / 2); for (const q of [0.06, 0.12]) k.domo('ferro', hx + 0.014, y, z - q, 0.009, 0.007); }
    for (const z of [1.0, -0.36]) { k.placa('preto', 0.13, 0.05, 0.012, 0.01, hx + 0.003, 1.355, z, PI / 2); k.caixa('preto', 0.02, 0.026, 0.19, hx + 0.028, 1.36, z, 0.008); }
  }, inc));
  // caixas de roda em trapézio, com a beirada dobrada
  k.par(() => { for (const a of [arcoF, arcoT]) { k.varre('preto', a.slice().reverse(), 0.44, hx - 0.012, { r: 0.008, aba: 0.004, reto: 1 }); k.fio('lata', a.map(([z, y]) => [hx - 0.002, y, z]), 0.012, 6); } k.placa('preto', 1.2, 0.34, 0.01, 0.01, 0.44, 0.92, ez, PI / 2); k.placa('preto', 1.1, 0.34, 0.01, 0.01, 0.44, 0.92, -ez, PI / 2); });
  // frente: testa reta, curva suave até o para-brisa partido
  k.loft('lata', [[2.0, 0.02, 0.035], [2.035, 0.006, 0.01], [2.05, 0, 0]].map(([z, d, x]) => ({ z, p: espelha([[hx - x, 0.86 + d], [hx - x, 1.4 - d], [hx - x - 0.02, 1.42 - d], [0, 1.425 - d]]) })), 0.6);
  { const Z = 2.045, S = poli([[-hx + 0.005, 0.86], [hx - 0.005, 0.86], [hx - 0.005, 1.42], [-hx + 0.005, 1.42]]); for (const s of [1, -1]) S.holes.push(k.furo(s * 0.785, 1.045, 0.3, 0.32, 0.05)); S.holes.push(k.furo(0, 1.175, 0.66, 0.37, 0.02)); k.frente('lata', S, Z - 0.016, 0.02);
    k.caixa('lata', hx * 2 - 0.02, 0.05, 0.08, 0, 1.425, 2.0, 0.024); k.placa('radiador', 0.64, 0.35, 0.01, 0.01, 0, 1.175, Z - 0.07); k.moldura('lata', 0.7, 0.41, 0.03, 0.022, 0.014, 0, 1.175, Z + 0.004); for (let i = 0; i < 5; i++) { k.caixa('lata', 0.66, 0.022, 0.05, 0, 1.0 + i * 0.0875, Z - 0.02, 0.006); } for (const x of faixa(-0.3, 0.3, 20)) k.caixa('grafite', 0.004, 0.34, 0.006, x, 1.175, Z - 0.055, 0);
    k.par(() => { k.placa('lata', 0.3, 0.32, 0.05, 0.01, 0.785, 1.045, Z - 0.05); k.farolR(0.785, 1.04, Z - 0.01, 0.112, 'cromo'); k.moldura('lata', 0.32, 0.34, 0.05, 0.018, 0.014, 0.785, 1.045, Z + 0.002); k.placa('plastico', 0.15, 0.07, 0.015, 0.012, 0.82, 1.27, Z + 0.004); k.placa('ambar', 0.055, 0.05, 0.01, 0.012, 0.855, 1.27, Z + 0.014); k.placa('branco', 0.06, 0.05, 0.01, 0.012, 0.79, 1.27, Z + 0.014);
      // tampas aparafusadas da frente
      k.placa('lata', 0.2, 0.17, 0.03, 0.012, 0.485, 1.05, Z + 0.004); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.domo('ferro', 0.485 + a * 0.08, 1.05 + b * 0.065, Z + 0.016, 0.008, 0.006, 1); k.caixa('plastico', 0.07, 0.03, 0.05, 0.86, 1.46, 1.99, 0.012); });
    k.placa('lata', 0.24, 0.17, 0.03, 0.012, -0.49, 1.31, Z + 0.004); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.domo('ferro', -0.49 + a * 0.1, 1.31 + b * 0.065, Z + 0.016, 0.008, 0.006, 1); k.placa('lata', 0.24, 0.17, 0.03, 0.004, 0.49, 1.31, Z + 0.004); k.decal('volvo', 0.2, 0.046, 0.49, 1.31, Z + 0.014); k.tubo('preto', [-0.68, 1.5, 1.96], [-0.68, 1.51, 2.02], 0.055, 20); }
  vidraca(k, { wb: hx - 0.012, wt: hx - 0.075, y0: 1.43, y1: calha + 0.03, z0: 2.0, z1: front(calha) - 0.0, b: 0.13, bc: 0.06, meio: 0.075, d: 0.012, r: 0.03 });
  // teto alto com nervuras de comprido e calha em volta
  { const w0 = xt(calha) + 0.004, sec = (z, h, r, ab = 0) => { const p = [[w0, calha - 0.012], [w0 - 0.004, calha + 0.01]]; for (let i = 0; i <= 5; i++) { const a = i / 5 * PI / 2; p.push([w0 - 0.02 - r * 0.75 + Math.cos(a) * r * 0.7 , calha + h - r + Math.sin(a) * r]); } p.push([w0 * 0.55, calha + h + 0.012], [0, calha + h + 0.016]); return { z, p: espelha(p) }; }, zf = front(calha) + 0.03, zr = costas(calha) - 0.012;
    k.loft('lata', [sec(zr, 0.04, 0.03), sec(zr + 0.02, 0.2, 0.05), sec(zr + 0.05, 0.31, 0.08), sec(zr + 0.11, 0.355, 0.1), sec(0.5, 0.36, 0.1), sec(1.0, 0.325, 0.1), sec(1.5, 0.265, 0.09), sec(zf - 0.05, 0.19, 0.07), sec(zf - 0.015, 0.1, 0.05), sec(zf, 0.03, 0.02)], 0.7); 
    for (const z of [zr + 0.004, zf - 0.006]) k.caixa('lata', w0 * 2 - 0.03, 0.075, 0.02, 0, calha + 0.022, z, 0.006);
    const yt = z => calha + 0.008 + (z < 0.5 ? 0.36 : z < 1 ? 0.36 - (z - 0.5) * 0.07 : 0.325 - (z - 1) * 0.12); for (const x of [-0.6, -0.43, -0.26, -0.09, 0.09, 0.26, 0.43, 0.6]) { k.fio('lata', [[x, yt(-1.6) - 0.04, zr + 0.13], [x, yt(-1.6) - Math.abs(x) * 0.012, zr + 0.16], [x, yt(0) - Math.abs(x) * 0.012, 0.42], [x, yt(0) - 0.04, 0.45]], 0.016, 8); k.fio('lata', [[x, yt(0.6) - 0.04, 0.57], [x, yt(0.6) - Math.abs(x) * 0.012, 0.6], [x, yt(1) - Math.abs(x) * 0.012, 1.0], [x, yt(1.42) - Math.abs(x) * 0.012, 1.42], [x, yt(1.45) - 0.04, 1.45]], 0.016, 8); }
    k.par(() => { for (const [h, i] of [[0.12, 0.012], [0.2, 0.02]]) { k.fio('lata', [[w0 - 0.022 , calha + h, zr + 0.1], [w0 - 0.022, calha + h, 0.42]], 0.012, 8); } k.fio('lata', [[w0 + 0.008, calha, zf - 0.03], [w0 + 0.008, calha, zr + 0.02]], 0.014, 8); }); k.fio('lata', [[-w0, calha, zf + 0.004], [w0, calha, zf + 0.004]], 0.014, 8); k.caixa('lata', w0 * 2, 0.03, 0.05, 0, calha + 0.17, 0.51, 0.01); k.caixa('plastico', w0 * 2 - 0.08, 0.012, zf - zp - 0.1, 0, calha - 0.02, (zf + zp) / 2, 0); }
  // costas: duas portas altas, estepe de fora não: vidros, dobradiças e degrau
  mexe(k, () => { const W = hx - 0.03; { const S = poli([[-W, base + 0.05], [W, base + 0.05], [W, calha], [-W, calha]]); k.frente('lata', S, zt + 0.0, 0.03); } for (const s of [1, -1]) { k.placa('vidroE', 0.5, 0.38, 0.05, 0.01, s * 0.42, 1.8, zt - 0.004, PI); k.moldura('plastico', 0.53, 0.41, 0.05, 0.02, 0.012, s * 0.42, 1.8, zt - 0.006); for (const y of [1.0, 1.4, 1.95]) { k.tubo('lata', [s * 0.8, y - 0.045, zt - 0.016], [s * 0.8, y + 0.045, zt - 0.016], 0.016, 10); k.placa('lata', 0.16, 0.05, 0.015, 0.012, s * 0.72, y, zt - 0.006, PI); } } k.fio('radiador', [[0, base + 0.1, zt - 0.002], [0, calha - 0.05, zt - 0.002]], 0.005, 5); k.caixa('preto', 0.17, 0.03, 0.03, -0.1, 1.33, zt - 0.03, 0.008); for (const y of [1.2, 1.5]) k.par(() => k.fio('lata', [[0.08, y, zt - 0.001], [0.7, y, zt - 0.001]], 0.01, 6));
    k.par(() => { k.caixa('freio', 0.07, 0.11, 0.05, 0.86, 1.03, zt - 0.02, 0.012); k.caixa('ambar', 0.07, 0.07, 0.05, 0.86, 1.13, zt - 0.02, 0.012); }); k.decal('placa', 0.34, 0.11, -0.7, 0.9, zt - 0.012, PI); k.decal('volvo', 0.2, 0.046, 0.64, 1.18, zt - 0.012, PI); }, (x, y, z) => { const p = inc(x, y, z); return [p[0], y, z + Math.max(0, y - 0.9) * 0.05]; });
  k.caixa('preto', 1.7, 0.09, 0.06, 0, base - 0.0, zt - 0.02, 0.01); k.tubo('ferro', [0, 0.74, zt], [0, 0.74, zt - 0.14], 0.035, 14); k.caixa('ferro', 0.1, 0.13, 0.05, 0, 0.74, zt - 0.17, 0.02); k.fio('ferro', [[-0.0, 0.79, zt - 0.17], [0, 0.84, zt - 0.2], [0, 0.79, zt - 0.24], [0, 0.72, zt - 0.22]], 0.014, 8); k.par(() => { k.caixa('preto', 0.05, 0.05, 0.34, 0.36, 0.7, zt + 0.1, 0.008); k.caixa('plastico', 0.3, 0.32, 0.012, 0.8, 0.6, zt + 0.03, 0.004); });
  // para-choque de viga na cor do carro, com mãos francesas
  if (e.m.parachoque === 'pc0') { const F = 2.17; k.caixa('lata', 1.98, 0.13, 0.07, 0, 0.83, F - 0.04, 0.012); k.caixa('preto', 0.24, 0.075, 0.05, 0, 0.83, F, 0.012); k.tubo('ferro', [0, 0.9, F - 0.02], [0, 0.9, F + 0.05], 0.03, 14); k.par(() => { k.placa('radiador', 0.13, 0.05, 0.015, 0.006, 0.85, 0.83, F - 0.004); for (const x of [0.36, 0.62]) for (const y of [0.8, 0.86]) k.domo('ferro', x, y, F - 0.004, 0.012, 0.008, 1); k.chapa('preto', poli([[F - 0.08, 0.77], [F - 0.42, 0.77], [F - 0.42, 0.62], [F - 0.32, 0.56], [F - 0.2, 0.56]]), 0.44, 0.09); k.gancho(0.4, 0.72, F + 0.0); k.tubo('preto', [0.94, 0.79, F - 0.08], [0.88, 0.66, F - 0.4], 0.014, 8); }); }
  // assoalho, parede e painel; motor fica entre os bancos
  k.caixa('plastico', hx * 2 - 0.12, 0.03, 1.15, 0, 1.09, ez + 0.02, 0); k.caixa('plastico', hx * 2 - 0.1, 0.04, 2.24, 0, base + 0.02, -0.66, 0); { const S = poli([[-hx + 0.03, base], [hx - 0.03, base], [hx - 0.03, cint], [xt(calha) - 0.03, calha], [-xt(calha) + 0.03, calha], [-hx + 0.03, cint]]); k.frente('lata', S, zp, 0.02); } k.caixa('grafite', 0.5, 0.36, 0.9, 0, 1.28, 1.1, 0.05);
  // retrovisor redondo-quadrado em braço de tubo e pisca no teto
  k.par(() => { if (e.m.retro === 're1') return k.espelhoR([hx, 1.5, 1.9], [hx + 0.17, 1.72, 1.92]); k.fio('preto', [[hx, 1.5, 1.9], [hx + 0.1, 1.54, 1.94], [hx + 0.17, 1.64, 1.94], [hx + 0.17, 1.72, 1.94]], 0.012, 8); k.placa('plastico', 0.17, 0.25, 0.04, 0.05, hx + 0.18, 1.72, 1.92); k.placa('cromo', 0.145, 0.22, 0.03, 0.006, hx + 0.18, 1.72, 1.894); });
  k.caixa('preto', 0.42, 0.22, 0.4, 0.7, 0.64, 0.0, 0.03); k.caixa('preto', 0.36, 0.24, 0.5, -0.7, 0.63, -0.1, 0.03); k.par(() => { k.caixa('preto', 0.07, 0.13, 3.7, 0.36, 0.7, 0.12, 0.008); k.tubo('preto', [hx - 0.1, base - 0.16, 0.7], [hx - 0.1, base - 0.16, 0.42], 0.018, 8); }); for (const z of [1.8, 0.4, -0.5, -1.7]) k.caixa('preto', 0.7, 0.09, 0.07, 0, 0.7, z, 0.006);
  painel(k, hx - 0.03, 1.5, 1.72);
  const L = { hx, cint, piso: 1.1, zp: 1.86, zc: zp, zt, zg: 2.05, F: 2.17, yb: 0.83, lp: 2, yt: 2.36, zs: 1.6, lb: 1.78, zb: 0.86, xs: 0.88, ys: 1.3, arco: 0.6, est: [0, 0, 0], estL: [0, 1.25, zt - 0.08 - e.pn.larg / 2], banco: 0.17, cofre: 1.3, xb: 0.5, ...volta, tomba, alarga: 1.0, cabine: () => {} };
  L.snork = () => { const x = -hx - 0.05; k.fio('preto', [[x + 0.05, 1.18, 0.7], [x, 1.24, 0.7], [x, 1.5, 0.7], [x + 0.06, 2.1, 0.7], [x + 0.08, 2.42, 0.7]], 0.045, 12); k.domo('preto', x + 0.08, 2.45, 0.7, 0.085, 0.05); k.tubo('preto', [x + 0.08, 2.41, 0.7], [x + 0.08, 2.45, 0.7], 0.085, 20); };
  return L;
}
export const FURGOES = { daily, c303 };
