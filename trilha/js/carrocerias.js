// Lataria de cada jipe, em metros a partir do chão com pneu original; +z é a frente, +x a esquerda.
// Cada função recebe k (as ferramentas de modelo.js) e devolve os pontos onde o resto se encaixa.
import * as THREE from 'three';

const caminho = f => { const s = new THREE.Shape(); f(s); return s; };
// capô: seção com lateral, quina redonda e topo abaulado. w = largura, b = base, t = topo
export const secao = (w, b, t, r = 0.06, c = 0.025, meio = 0) => {
  const h = w / 2, p = [[h, b], [h, (b + t) / 2]]; for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; p.push([h - r + Math.cos(a) * r, t - c - r + Math.sin(a) * r]); }
  p.push([h * 0.66, t - c * 0.45], [h * 0.42, t - c * 0.15], [h * 0.38, t + meio], [0, t + meio]); return [...p, ...p.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
};

// ---------------------------------------------------------------- Willys CJ-5
function willys(k, e) {
  const hx = 0.75, piso = 0.56, cint = 1.0, ez = e.entre / 2, zt = -1.7, zg = 1.47, yR = 0.39, a0 = Math.asin((piso - yR) / 0.45), F = 1.66;
  const lado = caminho(s => { s.moveTo(0.5, piso); s.lineTo(0.5, 1.09); s.quadraticCurveTo(0.48, 1.12, 0.42, 1.12); s.lineTo(0.34, 1.12); s.bezierCurveTo(0.22, 1.12, 0.26, 0.76, 0.1, 0.75); s.lineTo(-0.22, 0.75); s.bezierCurveTo(-0.38, 0.76, -0.34, cint, -0.46, cint); s.lineTo(zt + 0.05, cint); s.lineTo(zt + 0.05, piso + 0.02); s.lineTo(-ez - Math.cos(a0) * 0.47, piso + 0.02); s.absellipse(-ez, yR, 0.47, 0.45, Math.PI - a0, a0, true); s.lineTo(0.5, piso); });
  k.par(() => {
    k.chapa('lata', lado, hx, 0.028); k.canto('lata', hx - 0.05, zt + 0.05, piso + 0.02, cint, 0.05, Math.PI / 2);
    k.fio('lata', [[hx - 0.012, 1.125, 0.42], [hx - 0.012, 1.12, 0.33], [hx - 0.012, 1.02, 0.25], [hx - 0.012, 0.83, 0.18], [hx - 0.012, 0.755, 0.08], [hx - 0.012, 0.75, -0.2], [hx - 0.012, 0.82, -0.31], [hx - 0.012, 0.96, -0.38], [hx - 0.012, 1.003, -0.47], [hx - 0.012, 1.003, zt + 0.06]], 0.015);
    // para-lama redondo, a marca do CJ-5
    k.paralama([[0.46, 0.968], [0.62, 0.968], [0.95, 0.955], [1.2, 0.928], [1.36, 0.885], [1.44, 0.82], [1.478, 0.73], [1.49, 0.645]], [[0.5, 0.57], [0.56, 0.71], [0.66, 0.82], [0.84, 0.872], [1.08, 0.868], [1.25, 0.82], [1.36, 0.73], [1.42, 0.645]], 0.4, 0.765, 0.055);
    k.arco('lata', -ez, yR, 0.475, 0.455, a0, hx, 0.012, 0.012);
    k.placa('lata', 0.36, 0.34, 0.03, 0.012, 0.575, 0.76, 0.53); k.caixa('lata', 0.3, 0.02, 0.16, 0.6, 0.6, 0.6, 0.008);
    k.risco([[0.495, 0.58], [0.495, 1.08]], hx); k.caixa('ferro', 0.02, 0.05, 0.09, hx + 0.008, 1.06, 0.42, 0.008);
    for (const z of [-0.62, -0.95, -1.3]) k.caixa('ferro', 0.014, 0.05, 0.02, hx + 0.006, 0.965, z, 0.004); // ganchos da capota
    // caixa de roda traseira por dentro, vira banco
    k.caixa('lata', 0.24, 0.3, 0.98, hx - 0.15, 0.83, -ez - 0.02, 0.05); k.caixa('lona', 0.24, 0.05, 0.9, hx - 0.15, 1.0, -ez - 0.02, 0.02);
    k.lanterna(hx - 0.1, 0.8, zt - 0.02, 0.042); k.lanterna(hx - 0.1, 0.69, zt - 0.02, 0.028, 'ambar');
    k.farolR(0.335, 0.895, zg + 0.022, 0.093, 'preto'); k.lanterna(0.325, 0.715, zg + 0.02, 0.03, 'branco', 1);
    k.fio('preto', [[0.575, 0.93, 1.22], [0.565, 1.02, 1.21], [0.54, 1.05, 1.21]], 0.009, 6); k.caixa('preto', 0.075, 0.02, 0.03, 0.535, 1.055, 1.21, 0.008); // presilha em T
    // meia-porta preta e estribo oval
    k.chapa('plastico', caminho(s => { s.moveTo(0.35, 1.13); s.lineTo(0.27, 1.05); s.bezierCurveTo(0.2, 0.9, 0.2, 0.74, 0.08, 0.735); s.lineTo(-0.22, 0.735); s.bezierCurveTo(-0.38, 0.76, -0.34, 0.99, -0.47, 1.0); s.lineTo(-0.47, 1.13); s.lineTo(0.35, 1.13); }), hx - 0.016, 0.02);
    k.caixa('preto', 0.17, 0.045, 0.66, hx + 0.045, 0.5, 0.0, 0.022); k.caixa('plastico', 0.12, 0.012, 0.54, hx + 0.05, 0.523, 0, 0.005); for (const z of [0.2, -0.2]) k.tubo('preto', [hx - 0.2, 0.53, z], [hx + 0.02, 0.5, z], 0.014, 6);
    k.caixa('couro', 0.05, 0.03, 0.1, 0.36, 1.115, 1.2, 0.01); k.caixa('preto', 0.06, 0.09, 0.16, 0.36, 0.53, F - 0.12, 0.01);
    k.gancho(0.42, 0.585, F + 0.05); k.caixa('preto', 0.3, 0.09, 0.05, 0.5, 0.55, zt - 0.09, 0.012);
    k.espelho([hx - 0.06, 1.3, 0.38], [hx + 0.12, 1.42, 0.38], 1); 
  });
  // capô
  k.loft('lata', [[0.47, 1.14, 0.9, 1.15], [0.8, 1.09, 0.9, 1.145], [1.15, 1.02, 0.89, 1.12], [1.38, 0.97, 0.88, 1.09], [1.45, 0.955, 0.88, 1.075], [1.475, 0.93, 0.88, 1.05]].map(([z, w, b, t]) => ({ z, p: secao(w, b, t, 0.09, 0.032, 0.012) })), 0.75);
  k.fio('radiador', [[0.505, 0.6, zg + 0.012], [0.505, 0.95, zg + 0.012], [0.47, 1.045, zg + 0.012], [0.38, 1.068, zg + 0.012], [0, 1.08, zg + 0.012], [-0.38, 1.068, zg + 0.012], [-0.47, 1.045, zg + 0.012], [-0.505, 0.95, zg + 0.012], [-0.505, 0.6, zg + 0.012]], 0.005, 5);
  k.loft('lata', [[0.33, 1.44], [0.46, 1.4]].map(([z, w]) => ({ z, p: secao(w, 0.9, 1.135, 0.05, 0.012) })), 0.6); k.fio('preto', [[0.572, 0.9, 0.472], [0.572, 1.06, 0.472], [0.5, 1.13, 0.472], [0, 1.152, 0.472], [-0.5, 1.13, 0.472], [-0.572, 1.06, 0.472], [-0.572, 0.9, 0.472]], 0.004);
  k.caixa('preto', 0.44, 0.012, 0.07, 0, 1.142, 0.4, 0.004); for (const x of [-0.3, 0.3]) k.caixa('lata', 0.09, 0.016, 0.1, x, 1.15, 0.47, 0.005);
  // grade estampada: 7 fendas
  const gr = caminho(s => { s.moveTo(-0.44, 0.545); s.lineTo(-0.5, 0.8); s.lineTo(-0.5, 0.96); s.quadraticCurveTo(-0.49, 1.055, -0.39, 1.062); s.quadraticCurveTo(0, 1.085, 0.39, 1.062); s.quadraticCurveTo(0.49, 1.055, 0.5, 0.96); s.lineTo(0.5, 0.8); s.lineTo(0.44, 0.545); s.lineTo(-0.44, 0.545); });
  for (let i = 0; i < 7; i++) gr.holes.push(k.furo((i - 3) * 0.06, 0.8, 0.033, 0.42, 0.016));
  k.frente('lata', gr, zg, 0.02); k.caixa('radiador', 0.62, 0.46, 0.03, 0, 0.8, zg - 0.07, 0);
  // traseira com tampa
  k.placa('lata', 1.4, cint - piso - 0.02, 0.01, 0.02, 0, (cint + piso) / 2 + 0.01, zt + 0.01); k.placa('lata', 0.92, 0.37, 0.03, 0.022, 0, 0.8, zt - 0.012); k.fio('lata', [[-0.7, cint + 0.003, zt + 0.012], [0.7, cint + 0.003, zt + 0.012]], 0.015);
  k.decal('willys', 0.44, 0.1, 0.18, 0.86, zt - 0.026, Math.PI); k.decal('placa', 0.4, 0.13, 0.4, 0.69, zt - 0.05, Math.PI); k.par(() => { k.fio('ferro', [[0.47, 0.97, zt - 0.02], [0.52, 0.9, zt - 0.03], [0.5, 0.8, zt - 0.02]], 0.006); k.tubo('ferro', [0.3, 0.63, zt - 0.02], [0.4, 0.63, zt - 0.02], 0.014, 8); });
  for (const s of [1, -1]) k.decal('jeepP', 0.12, 0.05, s * (hx + 0.003), 0.93, 0.415, s * Math.PI / 2);
  k.decal('placa', 0.38, 0.12, -0.36, 0.57, F + 0.045);
  k.caixa('ferro', 0.12, 0.1, 0.12, 0, 0.53, zt - 0.1, 0.02); k.tubo('ferro', [hx, 0.86, -0.56], [hx + 0.02, 0.86, -0.56], 0.045, 16);
  k.vidraca({ w: 1.38, y0: 1.13, y1: 1.7, z0: 0.41, z1: 0.31, mat: 'plastico', borda: 0.045, limpa: 'cima', saia: 0.1 });
  k.par(() => k.tubo('ferro', [0.69, 1.16, 0.43], [0.69, 1.35, 0.4], 0.012, 6));
  k.painel({ x: 0, y: 1.05, z: 0.31, w: 1.36, h: 0.16, mat: 'lata', rel: 'relogioW', rw: 0.36, rh: 0.14 });
  return { hx, cint, piso, zp: 0.41, zt, zg, F, yb: 0.57, lp: 1.36, yt: 1.7, zs: 0.31, lb: 1.38, tomba: 0.05, zb: -0.46, capo: 1.12, xs: 0.58, ys: 1.02, arco: 0.47, est: [-0.36, 0.98, zt], paraC: 'preto', teto: 'lona', porta: 0 };
}

// ---------------------------------------------------------------- Toyota Bandeirante (jipe curto)
function bandeirante(k, e) {
  const hx = 0.79, piso = 0.64, cint = 1.36, ez = e.entre / 2, zt = -1.76, zg = 1.59, yR = 0.42, a0 = Math.asin((piso - yR) / 0.47), F = 1.8, quad = e.m.frente !== 'fr1', R = 0.1;
  const lado = caminho(s => { s.moveTo(0.52, piso); s.lineTo(0.52, cint - 0.03); s.lineTo(0.47, cint); s.lineTo(zt + R, cint); s.lineTo(zt + R, piso); s.lineTo(-ez - Math.cos(a0) * 0.49, piso); s.absellipse(-ez, yR, 0.49, 0.47, Math.PI - a0, a0, true); s.lineTo(0.52, piso); });
  const quadro = (z1, z0, y0, y1, r = 0.03) => k.fio('lata', [[z0 + r, y0], [z1 - r, y0], [z1, y0 + r], [z1, y1 - r], [z1 - r, y1], [z0 + r, y1], [z0, y1 - r], [z0, y0 + r], [z0 + r, y0]].map(([z, y]) => [hx, y, z]), 0.007);
  k.par(() => {
    k.chapa('lata', lado, hx, 0.03); k.canto('lata', hx - R, zt + R, piso, cint, R, Math.PI / 2);
    k.arco('lata', -ez, yR, 0.495, 0.475, a0, hx, 0.03, 0.014);
    // porta: frestas, vinco, dobradiças de fora e maçaneta
    k.risco([[0.35, cint - 0.01], [0.35, 0.78], [0.29, 0.71], [-0.5, 0.71], [-0.58, 0.79], [-0.58, cint - 0.01]], hx + 0.004);
    k.fio('lata', [[hx + 0.001, 1.105, 0.31], [hx + 0.001, 1.105, -0.53]], 0.008); quadro(-0.65, zt + 0.13, 1.13, 1.3); quadro(-0.65, zt + 0.13, 0.96, 1.09);
    k.fio('lata', [[hx + 0.001, 0.67, 0.42], [hx + 0.001, 0.67, -0.46]], 0.009);
    for (const y of [0.84, 1.24]) { k.placa('lata', 0.13, 0.085, 0.04, 0.018, hx + 0.006, y, 0.3, Math.PI / 2); k.tubo('lata', [hx + 0.016, y - 0.045, 0.357], [hx + 0.016, y + 0.045, 0.357], 0.014, 8); for (const q of [-0.02, 0.02]) k.tubo('lata', [hx + 0.012, y + q, 0.28], [hx + 0.021, y + q, 0.28], 0.009, 6); }
    k.caixa('cromo', 0.02, 0.045, 0.12, hx + 0.012, 1.15, -0.47, 0.01); k.caixa('preto', 0.01, 0.028, 0.09, hx + 0.02, 1.146, -0.47, 0.004);
    k.risco([[0.505, 0.7], [0.505, cint - 0.03]], hx + 0.004); { const c = [[0.4, 1.12], [0.47, 1.1], [0.47, 0.9], [0.4, 0.87], [0.375, 0.9], [0.375, 1.09], [0.4, 1.12]]; k.risco(c, hx + 0.003); } // tampa de ventilação
    // para-lama largo e chato que desce na diagonal até a soleira
    k.paralama([[0.38, 0.62], [0.52, 0.765], [0.66, 0.92], [0.78, 0.985], [1.05, 0.992], [1.38, 0.965], [1.55, 0.925], [1.625, 0.865], [1.645, 0.795]], [[0.52, 0.62], [0.63, 0.745], [0.75, 0.86], [0.88, 0.905], [1.15, 0.91], [1.4, 0.88], [1.54, 0.83], [1.6, 0.795]], 0.44, 0.832, 0.04);
    // pisca quadrado em cima do para-lama
    k.caixa('preto', 0.1, 0.035, 0.09, 0.71, 0.965, 1.5, 0.01); k.caixa('ambar', 0.095, 0.105, 0.075, 0.71, 1.035, 1.5, 0.012); k.moldura('preto', 0.1, 0.11, 0.012, 0.006, 0.012, 0.71, 1.035, 1.535);
    // lado do cofre, com o nome estampado, e presilha
    k.fio('preto', [[0.585, 1.0, 1.34], [0.6, 1.1, 1.34], [0.585, 1.17, 1.33]], 0.008); k.caixa('preto', 0.03, 0.05, 0.03, 0.585, 1.14, 1.34, 0.008);
    for (let i = 0; i < 7; i++) k.caixa('lata', 0.17, 0.014, 0.014, 0.42, 1.337 - i * 0.0025, 0.62 + i * 0.03, 0.006); // respiro do capô
    k.fio('lata', [[0.31, 1.225, 1.55], [0.3, 1.27, 1.25], [0.38, 1.32, 0.86], [0.44, 1.335, 0.56]], 0.008); // vinco do capô
    k.placa('lata', 0.09, 0.13, 0.015, 0.012, 0.68, 1.405, 0.485); for (const x of [0.66, 0.7]) for (const y of [1.36, 1.405, 1.45]) k.tubo('lata', [x, y, 0.487], [x, y, 0.499], 0.008, 6); // ferragem do para-brisa
    k.caixa('preto', 0.07, 0.11, 0.24, 0.38, 0.6, F - 0.13, 0.01);
    // traseira de duas portas
    k.placa('lata', 0.56, 0.62, 0.03, 0.02, 0.3, 1.02, zt - 0.006); for (const y of [0.85, 1.2]) k.tubo('lata', [0.59, y - 0.04, zt - 0.02], [0.59, y + 0.04, zt - 0.02], 0.013, 8);
    k.caixa('preto', 0.1, 0.18, 0.02, hx - 0.12, 0.8, zt - 0.012, 0.012); k.caixa('freio', 0.075, 0.075, 0.03, hx - 0.12, 0.845, zt - 0.02, 0.012); k.caixa('ambar', 0.075, 0.04, 0.03, hx - 0.12, 0.782, zt - 0.02, 0.01); k.caixa('branco', 0.075, 0.03, 0.03, hx - 0.12, 0.742, zt - 0.02, 0.008);
    k.caixa('preto', 0.42, 0.12, 0.06, 0.56, 0.6, zt - 0.13, 0.015); k.caixa('preto', 0.07, 0.08, 0.14, 0.42, 0.6, zt - 0.05, 0.01);
    k.caixa('cromo', 0.03, 0.06, 0.04, hx + 0.012, 1.31, 0.28, 0.008); k.fio('cromo', [[hx + 0.02, 1.3, 0.28], [hx + 0.05, 1.37, 0.29], [hx + 0.16, 1.39, 0.31], [hx + 0.17, 1.47, 0.31]], 0.007); k.placa('creme', 0.13, 0.19, 0.045, 0.03, hx + 0.17, 1.52, 0.31); k.placa('cromo', 0.11, 0.17, 0.04, 0.006, hx + 0.17, 1.52, 0.293);
    if (quad) k.farolQ(0.42, 1.0, zg + 0.055, 0.2, 0.14); else { k.farolR(0.405, 1.0, zg + 0.05, 0.09); for (const y of [0.9, 1.1]) k.tubo('cromo', [0.27, y, zg + 0.05], [0.27, y, zg + 0.058], 0.007, 6); }
  });
  // cofre fixo embaixo, tampa em cima
  k.loft('lata', [[0.48, 1.32], [0.8, 1.255], [1.2, 1.18], [1.5, 1.13], [1.585, 1.12]].map(([z, w]) => ({ z, p: secao(w, 0.86, 1.16, 0.02, 0.004) })), 0.6);
  k.loft('lata', [[0.5, 1.345, 1.335], [0.75, 1.28, 1.33], [1.05, 1.215, 1.305], [1.3, 1.17, 1.27], [1.48, 1.145, 1.232], [1.57, 1.135, 1.2], [1.612, 1.125, 1.165]].map(([z, w, t]) => ({ z, p: secao(w, 1.125, t, 0.045, 0.045, 0.004) })), 0.7);
  for (const s of [1, -1]) k.fio('radiador', [[s * 0.668, 1.128, 0.52], [s * 0.607, 1.128, 1.05], [s * 0.565, 1.128, 1.6]], 0.005, 4);
  // boca de ar no bico do capô
  { const S = (z, w, y, h) => ({ z, p: [[-w, y], [-w * 0.86, y + h * 0.75], [-w * 0.6, y + h], [0, y + h * 1.12], [w * 0.6, y + h], [w * 0.86, y + h * 0.75], [w, y]].reverse() }); k.loft('lata', [S(1.1, 0.28, 1.292, 0.003), S(1.35, 0.285, 1.245, 0.028), S(1.52, 0.29, 1.195, 0.05), S(1.628, 0.29, 1.152, 0.058)], 0.8); k.loft('radiador', [S(1.5, 0.27, 1.15, 0.05), S(1.618, 0.275, 1.152, 0.047)], 0.8); k.placa('radiador', 0.46, 0.036, 0.015, 0.01, 0, 1.174, 1.614); }
  k.loft('lata', [[0.36, 1.55], [0.49, 1.52]].map(([z, w]) => ({ z, p: secao(w, 0.96, 1.35, 0.1, 0.012) })), 0.6); k.par(() => { k.caixa('lata', 0.13, 0.014, 0.05, 0.34, 1.35, 0.5, 0.004); k.tubo('lata', [0.27, 1.355, 0.475], [0.41, 1.355, 0.475], 0.009, 6); });
  // bico: painel, moldura branca e fendas de baixo
  k.placa('lata', 1.12, 0.3, 0.02, 0.05, 0, 1.015, zg - 0.005);
  { const S = caminho(s => { s.moveTo(-0.55, 0.885); s.lineTo(0.55, 0.885); s.lineTo(0.42, 0.73); s.quadraticCurveTo(0.4, 0.71, 0.37, 0.71); s.lineTo(-0.37, 0.71); s.quadraticCurveTo(-0.4, 0.71, -0.42, 0.73); s.lineTo(-0.55, 0.885); }); for (const x of quad ? [-0.27, -0.09, 0.09, 0.27] : [-0.16, 0.16]) S.holes.push(k.furo(x, 0.815, quad ? 0.15 : 0.27, 0.06, 0.02)); k.frente('lata', S, zg, 0.025); k.caixa('radiador', 0.8, 0.1, 0.02, 0, 0.81, zg - 0.03, 0); }
  k.placa(quad ? 'grafite' : 'creme', 1.09, 0.265, quad ? 0.02 : 0.07, 0.02, 0, 1.0, zg + 0.03);
  if (quad) { k.moldura('grafite', 1.1, 0.27, 0.02, 0.02, 0.04, 0, 1.0, zg + 0.04); for (let i = 0; i < 6; i++) k.caixa('preto', 0.6, 0.026, 0.03, 0, 0.905 + i * 0.038, zg + 0.045, 0.004); k.caixa('grafite', 0.6, 0.05, 0.02, 0, 1.0, zg + 0.055, 0.006); k.decal('emblemaT', 0.12, 0.084, 0, 1.0, zg + 0.07); }
  else { k.moldura('creme', 1.1, 0.275, 0.075, 0.014, 0.035, 0, 1.0, zg + 0.035); k.moldura('creme', 0.5, 0.215, 0.035, 0.012, 0.03, 0, 1.0, zg + 0.045); k.placa('radiador', 0.476, 0.19, 0.025, 0.01, 0, 1.0, zg + 0.04); for (let i = 0; i < 21; i++) k.caixa('grafite', 0.004, 0.18, 0.006, (i - 10) * 0.022, 1.0, zg + 0.046, 0); for (let i = 0; i < 8; i++) k.caixa('grafite', 0.46, 0.004, 0.006, 0, 0.922 + i * 0.022, zg + 0.046, 0); k.decal('toyotaB', 0.31, 0.07, 0, 1.0, zg + 0.054); }
  k.decal('placa', 0.38, 0.12, 0, 0.63, F + 0.045);
  // traseira
  k.placa('lata', 1.38, cint - piso, 0.01, 0.02, 0, (cint + piso) / 2, zt + 0.012); k.fio('preto', [[0, 0.72, zt - 0.018], [0, 1.33, zt - 0.018]], 0.005); k.caixa('cromo', 0.12, 0.022, 0.03, 0.12, 1.16, zt - 0.03, 0.008);
  k.decal('bandeirante', 0.36, 0.05, 0.32, 1.06, zt - 0.02, Math.PI); k.decal('placa', 0.4, 0.13, 0.32, 0.88, zt - 0.03, Math.PI); for (const s of [1, -1]) k.decal('relevo', 0.4, 0.055, s * 0.6135, 1.065, 0.98, s * (Math.PI / 2 - 0.095));
  k.vidraca({ w: 1.46, y0: 1.36, y1: 1.875, z0: 0.46, z1: 0.4, mat: 'lata', borda: 0.05, limpa: 'baixo', raio: 0.07, saia: 0.065 });
  k.painel({ x: 0, y: 1.25, z: 0.36, w: 1.44, h: 0.17, mat: 'lata', rel: 'relogioT', rw: 0.44, rh: 0.13, rx: 0.36 });
  return { hx, cint, piso, zp: 0.45, zt, zg, F, yb: 0.63, lp: 1.62, yt: 1.9, zs: 0.4, lb: 1.46, tomba: 0.085, zb: -0.59, xs: 0.68, ys: 1.24, arco: 0.49, est: [-0.34, 1.08, zt], paraC: 'preto', matP: 'prata', banco: 0.09, teto: 'rigido', porta: 1, corTeto: 'creme', alarga: 0.832, cofre: 1.1, canto: R, redondo: 1, quadroJan: 'creme' };
}

// ---------------------------------------------------------------- Suzuki Samurai JX, capota de metal
function samurai(k, e) {
  const hx = 0.725, piso = 0.56, cint = 1.14, ez = e.entre / 2, zt = -1.62, zg = 1.5, yR = 0.36, F = 1.63, ry = 0.44, rx = 0.47, a0 = Math.asin((piso - yR) / ry), c = Math.cos(a0) * rx;
  const lado = caminho(s => { s.moveTo(1.45, piso + 0.08); s.lineTo(1.48, 0.92); s.lineTo(0.5, 1.0); s.lineTo(0.44, cint); s.lineTo(zt + 0.05, cint); s.lineTo(zt + 0.05, piso); s.lineTo(-ez - c, piso); s.absellipse(-ez, yR, rx, ry, Math.PI - a0, a0, true); s.lineTo(ez - c, piso); s.absellipse(ez, yR, rx, ry, Math.PI - a0, a0 + 0.12, true); s.lineTo(1.45, piso + 0.08); });
  k.par(() => {
    k.chapa('lata', lado, hx, 0.03); k.canto('lata', hx - 0.05, zt + 0.05, piso, cint, 0.05, Math.PI / 2);
    // arco largo prateado, bem redondo, e soleira da mesma cor
    for (const z of [ez, -ez]) k.aba('prata', z, yR, [[hx - 0.004, rx + 0.085, ry + 0.085], [hx + 0.022, rx + 0.072, ry + 0.074], [hx + 0.052, rx + 0.035, ry + 0.035], [hx + 0.062, rx + 0.004, ry + 0.004], [hx + 0.055, rx - 0.012, ry - 0.012], [hx - 0.02, rx - 0.012, ry - 0.012]], a0 - 0.06, a0 + (z > 0 ? 0.1 : -0.06));
    k.caixa('prata', 0.05, 0.1, 2 * (ez - c) - 0.05, hx - 0.008, 0.56, 0, 0.018); k.fio('preto', [[hx - 0.1, 0.5, 0.42], [hx + 0.05, 0.455, 0.36], [hx + 0.05, 0.455, -0.36], [hx - 0.1, 0.5, -0.42]], 0.02, 8);
    // vincos da lateral, porta, dobradiças pretas
    for (const y of [1.045, 1.105]) k.fio('lata', [[hx + 0.001, y, y > 1.08 ? 0.4 : 0.46], [hx + 0.001, y, zt + 0.06]], 0.007);
    k.risco([[0.4, cint - 0.01], [0.4, 0.74], [0.34, 0.65], [-0.46, 0.65], [-0.56, 0.76], [-0.56, cint - 0.01]], hx + 0.003); k.risco([[0.5, 0.64], [0.5, 1.0]], hx + 0.003);
    for (const y of [0.74, 1.055]) { k.placa('preto', 0.12, 0.05, 0.02, 0.014, hx + 0.006, y, 0.4, Math.PI / 2); k.tubo('ferro', [hx + 0.01, y, 0.43], [hx + 0.018, y, 0.43], 0.009, 6); }
    k.placa('plastico', 0.15, 0.07, 0.015, 0.016, hx + 0.004, 1.05, -0.44, Math.PI / 2); k.caixa('preto', 0.012, 0.024, 0.11, hx + 0.016, 1.058, -0.44, 0.005); k.tubo('cromo', [hx, 0.985, -0.42], [hx + 0.006, 0.985, -0.42], 0.011, 10);
    k.tubo('radiador', [hx, 0.965, zt + 0.17], [hx + 0.004, 0.965, zt + 0.17], 0.062, 22); k.tubo('preto', [hx, 0.965, zt + 0.17], [hx + 0.014, 0.965, zt + 0.17], 0.042, 18); // tanque
    for (let i = 0; i < 3; i++) k.caixa('preto', 0.006, 0.009, 0.085, hx - 0.006, 1.175 + i * 0.024, zt + 0.11, 0); // respiro da coluna
    k.caixa('preto', 0.01, 0.05, 0.13, hx + 0.002, 0.905, 1.33, 0.008); k.caixa('ambar', 0.022, 0.04, 0.115, hx + 0.004, 0.905, 1.33, 0.008);
    for (const y of [1.03, 1.052]) k.caixa('radiador', 0.012, 0.01, 0.13, 0.604 - (y - 1.03) * 0.7, y, 0.7, 0.002); // respiro na beira do capô
    // frente
    k.farolR(0.47, 0.8, zg + 0.028, 0.088, 'preto'); k.placa('ambar', 0.07, 0.085, 0.03, 0.03, 0.612, 0.8, zg + 0.034); k.canto('lata', hx - 0.045, zg - 0.045, piso + 0.08, 0.9, 0.045, 0);
    k.caixa('plastico', 0.05, 0.14, 0.2, hx + 0.0, 0.535, F - 0.11, 0.02); k.canto('plastico', hx - 0.035, F - 0.03, 0.465, 0.605, 0.06, 0); k.caixa('ambar', 0.11, 0.05, 0.02, 0.6, 0.54, F + 0.026, 0.006); k.caixa('ferro', 0.06, 0.07, 0.16, 0.36, 0.5, F - 0.14, 0.01); k.gancho(0.36, 0.43, F);
    // lanterna traseira de três cores
    k.caixa('preto', 0.1, 0.23, 0.02, hx - 0.08, 0.8, zt - 0.006, 0.01); k.caixa('freio', 0.082, 0.1, 0.03, hx - 0.08, 0.855, zt - 0.014, 0.008); k.caixa('ambar', 0.082, 0.055, 0.03, hx - 0.08, 0.772, zt - 0.014, 0.008); k.caixa('branco', 0.082, 0.04, 0.03, hx - 0.08, 0.72, zt - 0.014, 0.008);
    k.caixa('plastico', 0.42, 0.13, 0.09, 0.5, 0.56, zt - 0.08, 0.02); k.caixa('plastico', 0.04, 0.13, 0.17, hx - 0.005, 0.56, zt - 0.03, 0.015); k.espelho([hx, 1.16, 0.36], [hx + 0.14, 1.25, 0.37], 2);
    k.caixa('lata', 0.22, 0.26, 0.86, hx - 0.14, 0.86, -ez, 0.05);
  });
  // tampa do capô alta, com a beirada em pé, por cima do para-lama
  const S = (z, y, w, a) => { const m = [[hx - 0.014, y - 0.09], [hx - 0.01, y - 0.05], [hx - 0.035, y - 0.022], [w + 0.03, y - 0.012], [w + 0.022, y - 0.004], [w - 0.012, y + a - 0.018], [w - 0.045, y + a], [0.36, y + a + 0.008], [0.31, y + a + 0.022], [0, y + a + 0.028]]; return { z, p: [...m, ...m.slice(0, -1).reverse().map(([x, q]) => [-x, q])] }; };
  k.loft('lata', [S(0.5, 1.02, 0.6, 0.095), S(0.8, 1.012, 0.597, 0.09), S(1.15, 0.99, 0.59, 0.076), S(1.4, 0.968, 0.585, 0.058), S(1.475, 0.959, 0.583, 0.044), S(1.505, 0.945, 0.58, 0.026), S(1.518, 0.915, 0.578, 0.002)], 0.42);
  for (const s of [1, -1]) k.fio('radiador', [[s * 0.626, 1.013, 0.52], [s * 0.618, 0.983, 1.15], [s * 0.61, 0.95, 1.49]], 0.005, 4);
  k.loft('lata', [[0.36, 1.4], [0.512, 1.36]].map(([z, w]) => ({ z, p: secao(w, 0.9, 1.142, 0.05, 0.006) })), 0.5); k.caixa('plastico', 1.12, 0.012, 0.06, 0, 1.146, 0.48, 0.004);
  // painel preto de fora a fora com faróis, grade de colmeia e o S
  k.placa('lata', 1.36, 0.38, 0.03, 0.03, 0, 0.77, zg - 0.012); k.placa('grafite', 1.35, 0.235, 0.035, 0.022, 0, 0.8, zg + 0.012); k.moldura('lata', 0.66, 0.205, 0.03, 0.016, 0.02, 0, 0.8, zg + 0.034); k.placa('radiador', 0.62, 0.17, 0.02, 0.006, 0, 0.8, zg + 0.026); for (let i = 0; i < 5; i++) k.caixa('grafite', 0.62, 0.012, 0.016, 0, 0.735 + i * 0.0325, zg + 0.036, 0.004); for (let i = 0; i < 17; i++) k.caixa('grafite', 0.006, 0.16, 0.01, (i - 8) * 0.036, 0.8, zg + 0.034, 0); k.placa('grafite', 0.13, 0.12, 0.02, 0.01, 0, 0.8, zg + 0.046); k.decal('emblemaS', 0.105, 0.105, 0, 0.8, zg + 0.054);
  k.caixa('plastico', 1.36, 0.14, 0.12, 0, 0.535, F - 0.03, 0.025); for (const y of [0.51, 0.56]) k.caixa('preto', 1.0, 0.008, 0.01, 0, y, F + 0.032, 0); k.placa('lata', 1.2, 0.08, 0.01, 0.02, 0, 0.62, zg); k.decal('placa', 0.38, 0.12, 0, 0.535, F + 0.04);
  // traseira
  k.placa('lata', 1.35, cint - piso, 0.01, 0.02, 0, (cint + piso) / 2, zt + 0.01); k.placa('lata', 1.02, 0.46, 0.03, 0.02, 0, 0.87, zt - 0.008); k.decal('placa', 0.4, 0.13, 0.36, 0.73, zt - 0.03, Math.PI); k.decal('suzukiP', 0.26, 0.04, 0.38, 1.05, zt - 0.022, Math.PI); k.caixa('plastico', 0.09, 0.04, 0.02, 0.44, 0.94, zt - 0.02, 0.006);
  k.vidraca({ w: 1.3, y0: 1.15, y1: 1.62, z0: 0.47, z1: 0.24, mat: 'lata', borda: 0.045, limpa: 'baixo', raio: 0.07 });
  k.painel({ x: 0, y: 1.07, z: 0.35, w: 1.32, h: 0.18, mat: 'plastico', rel: 'relogioS', rw: 0.4, rh: 0.12, rx: 0.34 });
  return { hx, cint, piso, zp: 0.42, zt, zg, F, yb: 0.535, lp: 1.36, yt: 1.645, zs: 0.24, lb: 1.3, tomba: 0.12, zb: -0.56, xs: 0.68, ys: 0.96, arco: 0.44, est: [-0.28, 0.95, zt], paraC: 'nenhum', banco: -0.05, teto: 'rigido', porta: 1, corTeto: 'lata', alarga: 0.785, cofre: 0.92, janelaUma: 1 };
}
// ---------------------------------------------------------------- Troller T4, primeira geração
function troller(k, e) {
  const novo = e.carroceria === 'troller30', pcM = novo ? 'lata' : 'plastico', hx = 0.765, piso = 0.62, cint = 1.2, ez = e.entre / 2, zt = -1.74, zg = 1.64, F = 1.8, yR = 0.385, rx = 0.49, ry = 0.47, a0 = Math.asin((piso - yR) / ry), c = Math.cos(a0) * rx, xo = 0.915;
  const lado = caminho(s => { s.moveTo(0.52, piso); s.lineTo(0.52, cint - 0.02); s.lineTo(0.48, cint); s.lineTo(zt + 0.06, cint); s.lineTo(zt + 0.06, piso); s.lineTo(-ez - c, piso); s.absellipse(-ez, yR, rx, ry, Math.PI - a0, a0, true); s.lineTo(0.52, piso); });
  k.par(() => {
    k.chapa('lata', lado, hx, 0.03); k.canto('lata', hx - 0.06, zt + 0.06, piso, cint, 0.06, Math.PI / 2);
    // para-lama da frente na cor do carro e alargadores pretos de quina, na frente e atrás
    k.paralama([[0.5, 0.6], [0.56, 0.72], [0.66, 0.86], [0.8, 0.945], [1.05, 0.965], [1.4, 0.95], [1.6, 0.9], [1.68, 0.84], [1.7, 0.78]], [[0.64, 0.6], [0.72, 0.74], [0.84, 0.845], [1.0, 0.88], [1.35, 0.87], [1.5, 0.83], [1.6, 0.765]], 0.45, xo, 0.085);
    k.paralama([[-ez - 0.6, 0.66], [-ez - 0.5, 0.84], [-ez - 0.34, 0.95], [-ez, 0.985], [-ez + 0.34, 0.95], [-ez + 0.5, 0.82], [-ez + 0.62, 0.64], [-ez + 0.68, 0.58]], [[-ez - 0.48, 0.66], [-ez - 0.4, 0.78], [-ez - 0.26, 0.865], [-ez, 0.89], [-ez + 0.26, 0.865], [-ez + 0.4, 0.76], [-ez + 0.5, 0.64], [-ez + 0.54, 0.58]], hx - 0.04, xo, 0.06);
    k.fio('lata', [[hx + 0.02, 0.64, 0.5], [hx + 0.02, 0.64, -ez + 0.62]], 0.03, 8); k.caixa('lata', 0.4, 0.3, 0.04, 0.64, 0.72, 1.6, 0.05); // bico do para-lama onde mora a neblina
    k.caixa('ambar', 0.02, 0.03, 0.1, xo - 0.012, 0.88, 1.5, 0.008); k.farolR(0.7, 0.76, 1.635, 0.075, 'preto');
    // porta grande, dobradiça de fora, maçaneta de alavanca, vinco na linha do capô
    k.risco([[0.4, cint - 0.01], [0.4, 0.74], [0.35, 0.67], [-0.42, 0.67], [-0.54, 0.78], [-0.54, cint - 0.01]], hx + 0.004); k.risco([[0.505, 0.66], [0.505, cint - 0.03]], hx + 0.004);
    for (const y of [0.82, 1.09]) { k.placa('preto', 0.15, 0.05, 0.015, 0.018, hx + 0.008, y, 0.4, Math.PI / 2); k.tubo('preto', [hx + 0.016, y - 0.03, 0.445], [hx + 0.016, y + 0.03, 0.445], 0.013, 8); }
    k.placa('plastico', 0.15, 0.075, 0.02, 0.016, hx + 0.004, 1.08, -0.43, Math.PI / 2); k.caixa('preto', 0.012, 0.026, 0.11, hx + 0.017, 1.088, -0.43, 0.005);
    k.fio('lata', [[hx + 0.001, 0.99, 0.38], [hx + 0.001, 0.99, -0.52]], 0.007); k.fio('lata', [[hx + 0.001, 0.99, -0.57], [hx + 0.001, 0.99, zt + 0.08]], 0.007);
    // estribo de tubo
    k.fio(novo ? 'lata' : 'preto', [[hx - 0.12, 0.52, 0.5], [hx + 0.07, 0.475, 0.42], [hx + 0.07, 0.475, -0.48], [hx - 0.12, 0.52, -0.56]], 0.026, 10); k.caixa('plastico', 0.08, 0.012, 0.6, hx + 0.045, 0.5, -0.03, 0.004);
    // capô: presilha e saída de ar
    k.caixa('preto', 0.03, 0.055, 0.03, 0.557, 1.085, 1.42, 0.008); for (let i = 0; i < 5; i++) k.caixa('radiador', 0.12, 0.012, 0.014, 0.37, 1.214 - i * 0.0035, 0.74 + i * 0.032, 0.004);
    // farol redondo e pisca embaixo
    k.farolR(0.425, 0.925, zg + 0.03, 0.092, 'preto'); if (!novo) k.placa('ambar', 0.13, 0.045, 0.02, 0.02, 0.425, 0.79, zg + 0.03); k.gancho(0.34, 0.5, F + 0.06);
    // para-choque preto com ponta que envolve e farol de neblina
    if (e.m.parachoque === 'pc0') { k.caixa(pcM, 0.05, 0.17, 0.2, xo - 0.06, 0.6, F - 0.13, 0.02); k.canto(pcM, xo - 0.095, F - 0.02, 0.515, 0.685, 0.06, 0); }
    // traseira
    k.caixa('preto', 0.105, 0.24, 0.02, hx - 0.09, 0.92, zt - 0.006, 0.012); k.caixa('freio', 0.085, 0.1, 0.03, hx - 0.09, 0.975, zt - 0.014, 0.008); k.caixa('ambar', 0.085, 0.055, 0.03, hx - 0.09, 0.89, zt - 0.014, 0.008); k.caixa('branco', 0.085, 0.045, 0.03, hx - 0.09, 0.832, zt - 0.014, 0.008);
    if (novo) { k.caixa('lata', 0.86, 0.19, 0.12, 0.43, 0.61, zt - 0.09, 0.03); k.caixa('lata', 0.05, 0.19, 0.2, xo - 0.05, 0.61, zt - 0.04, 0.02); } else k.caixa('plastico', 0.42, 0.15, 0.1, 0.56, 0.6, zt - 0.09, 0.02); k.espelho([hx, 1.22, 0.36], [hx + 0.16, 1.32, 0.37], 1); k.caixa('lata', 0.2, 0.3, 0.96, hx - 0.14, 0.9, -ez, 0.05);
  });
  // cofre, capô com ressalto no meio e churrasqueira
  k.loft('lata', [[0.5, 1.28], [0.9, 1.2], [1.3, 1.14], [1.63, 1.1]].map(([z, w]) => ({ z, p: secao(w, 0.86, 1.06, 0.02, 0.004) })), 0.6);
  k.loft('lata', [[0.53, 1.3, 1.225], [0.8, 1.235, 1.215], [1.15, 1.175, 1.19], [1.42, 1.135, 1.16], [1.56, 1.115, 1.13], [1.625, 1.1, 1.09], [1.645, 1.085, 1.05]].map(([z, w, t]) => ({ z, p: secao(w, 1.03, t, 0.05, 0.022, 0.018) })), 0.65);
  for (const s of [1, -1]) k.fio('radiador', [[s * 0.652, 1.032, 0.54], [s * 0.587, 1.032, 1.15], [s * 0.553, 1.032, 1.63]], 0.005, 4);
  k.loft('lata', [[0.38, 1.5], [0.535, 1.46]].map(([z, w]) => ({ z, p: secao(w, 0.92, 1.232, 0.06, 0.008) })), 0.6); k.caixa('plastico', 1.2, 0.012, 0.07, 0, 1.237, 0.49, 0.004);
  // frente chapada com grade de barras deitadas
  const gr = caminho(s => { s.moveTo(-0.54, 0.7); s.lineTo(-0.555, 1.0); s.quadraticCurveTo(-0.55, 1.045, -0.5, 1.045); s.lineTo(0.5, 1.045); s.quadraticCurveTo(0.55, 1.045, 0.555, 1.0); s.lineTo(0.54, 0.7); s.lineTo(-0.54, 0.7); }); gr.holes.push(k.furo(0, 0.875, 0.6, 0.29, 0.02));
  k.frente('lata', gr, zg, 0.025); k.caixa('radiador', 0.66, 0.34, 0.02, 0, 0.875, zg - 0.04, 0); if (!novo) for (let i = 0; i < 3; i++) k.caixa('lata', 0.61, 0.024, 0.045, 0, 0.8 + i * 0.075, zg + 0.004, 0.008); if (!novo) for (const x of [-0.1, 0.1]) k.caixa('lata', 0.02, 0.29, 0.035, x, 0.875, zg - 0.004, 0.006); k.moldura('lata', 0.64, 0.33, 0.03, 0.016, 0.02, 0, 0.875, zg + 0.02);
  if (!novo) k.decal('troller', 0.2, 0.038, -0.24, 1.03, zg + 0.034); if (e.m.parachoque === 'pc0') { k.caixa(pcM, 1.62, 0.17, 0.13, 0, 0.6, F - 0.03, 0.03); k.caixa('preto', 0.62, 0.05, 0.02, 0, 0.6, F + 0.034, 0.008); } k.decal('placa', 0.38, 0.12, 0, 0.6, F + 0.048);
  if (e.carroceria === 'troller30') { // 2006 a 2012: tomada de ar no capô, grade escura e teto preto
    const Q = (z, w, y, h) => ({ z, p: [[-w, y - 0.02], [-w * 0.94, y + h * 0.75], [-w * 0.78, y + h], [0, y + h * 1.05], [w * 0.78, y + h], [w * 0.94, y + h * 0.75], [w, y - 0.02]].reverse() }); k.loft('lata', [Q(0.74, 0.22, 1.232, 0.004), Q(0.95, 0.235, 1.222, 0.04), Q(1.13, 0.245, 1.21, 0.062), Q(1.16, 0.24, 1.207, 0.06)], 0.8); k.placa('radiador', 0.42, 0.045, 0.012, 0.016, 0, 1.24, 1.158); for (const x of [-0.1, 0, 0.1]) k.caixa('plastico', 0.012, 0.045, 0.014, x, 1.24, 1.168, 0.003);
    // grade alta de quadradões na cor do carro, com o T vermelho no meio
    k.placa('radiador', 0.6, 0.31, 0.02, 0.02, 0, 0.875, zg - 0.012); for (let i = 0; i < 5; i++) k.caixa('lata', 0.63, 0.03, 0.05, 0, 0.735 + i * 0.071, zg + 0.03, 0.01); for (const x of [-0.3, -0.155, 0, 0.155, 0.3]) k.caixa('lata', 0.034, 0.31, 0.048, x, 0.877, zg + 0.028, 0.01); k.placa('xadrez', 0.12, 0.062, 0.014, 0.014, 0, 1.0, zg + 0.052); k.caixa('branco', 0.05, 0.01, 0.004, 0, 1.013, zg + 0.067, 0); k.caixa('branco', 0.011, 0.034, 0.004, 0, 0.996, zg + 0.067, 0);
    if (e.m.parachoque === 'pc0') k.caixa('radiador', 0.5, 0.05, 0.012, 0, 0.6, F + 0.036, 0.008);
    for (const s of [1, -1]) k.decal('b30', 0.12, 0.06, s * (hx + 0.012), 1.03, -1.42, s * Math.PI / 2); k.decal('b30', 0.12, 0.06, -0.52, 1.12, zt - 0.026, Math.PI);
  }
  // tampa traseira
  k.placa('lata', 1.42, cint - piso, 0.01, 0.02, 0, (cint + piso) / 2, zt + 0.01); k.placa('lata', 1.06, 0.5, 0.03, 0.02, 0, 0.93, zt - 0.008); k.decal('troller', 0.3, 0.056, 0.32, 1.12, zt - 0.024, Math.PI); k.decal('placa', 0.4, 0.13, 0.32, 0.76, zt - 0.03, Math.PI); k.caixa('cromo', 0.1, 0.025, 0.03, 0.44, 1.02, zt - 0.02, 0.008);
  for (const s of [1, -1]) { k.decal(novo ? 'trollerN' : 'troller', novo ? 0.4 : 0.34, novo ? 0.058 : 0.064, s * (hx + 0.012), 1.13, -1.42, s * Math.PI / 2); k.decal('x4', 0.2, 0.107, s * (hx + 0.012), 0.83, 0.12, s * Math.PI / 2); }
  k.vidraca({ w: 1.42, y0: 1.225, y1: 1.82, z0: 0.49, z1: 0.27, mat: 'lata', borda: 0.05, limpa: 'baixo', raio: 0.06, vidro: novo && 'vidroP' });
  k.painel({ x: 0, y: 1.12, z: 0.38, w: 1.4, h: 0.2, mat: 'plastico', rel: 'relogioS', rw: 0.4, rh: 0.12, rx: 0.36 });
  return { hx, cint, piso, zp: 0.45, zt, zg, F, yb: 0.6, lp: 1.6, yt: 1.85, zs: 0.27, lb: 1.42, tomba: 0.1, zb: -0.55, xs: 0.66, ys: 1.05, arco: 0.49, est: [-0.2, 1.02, zt], paraC: 'nenhum', banco: -0.02, teto: 'rigido', porta: 1, ...(e.carroceria === 'troller30' ? { corTeto: 'plastico', corLado: 'plastico', fume: 1 } : { corTeto: 'creme', corLado: 'creme' }), alarga: xo, cofre: 1.02, janelaUma: 1 };
}

// ---------------------------------------------------------------- Land Rover Defender 90
function defender(k, e) {
  const hx = 0.8, piso = 0.68, cint = 1.27, ez = e.entre / 2, zt = -1.68, zg = 1.6, F = 1.75, yR = 0.41, rx = 0.49, ry = 0.47, a0 = Math.asin((piso - yR) / ry), c = Math.cos(a0) * rx, xo = 0.89;
  const lado = caminho(s => { s.moveTo(zg, 0.74); s.lineTo(zg, 1.2); s.lineTo(0.5, 1.235); s.lineTo(0.5, cint); s.lineTo(zt + 0.03, cint); s.lineTo(zt + 0.03, piso); s.lineTo(-ez - c, piso); s.absellipse(-ez, yR, rx, ry, Math.PI - a0, a0, true); s.lineTo(ez - c, piso); s.absellipse(ez, yR, rx, ry, Math.PI - a0, Math.asin((0.74 - yR) / ry), true); s.lineTo(zg, 0.74); });
  k.par(() => {
    k.chapa('lata', lado, hx, 0.03); k.canto('lata', hx - 0.03, zt + 0.03, piso, cint, 0.03, Math.PI / 2);
    for (const z of [ez, -ez]) k.aba('lata', z, yR, [[hx - 0.002, rx + 0.055, ry + 0.055], [hx + 0.03, rx + 0.05, ry + 0.05], [xo - 0.01, rx + 0.026, ry + 0.026], [xo, rx + 0.006, ry + 0.004], [xo - 0.008, rx - 0.012, ry - 0.012], [hx - 0.02, rx - 0.012, ry - 0.012]], a0 - 0.08, z > 0 ? 0.72 : a0 - 0.08);
    // vinco do ombro, cantoneira galvanizada e rebites
    k.fio('lata', [[hx + 0.002, 1.15, 0.42], [hx + 0.002, 1.15, -0.44]], 0.009); k.fio('lata', [[hx + 0.002, 1.15, -0.5], [hx + 0.002, 1.15, zt + 0.04]], 0.009); k.fio('lata', [[hx + 0.002, 1.13, zg - 0.02], [hx + 0.002, 1.15, 0.52]], 0.009);
    k.caixa('ferro', 0.03, 0.03, zt * -1 - 0.52, hx - 0.008, cint - 0.008, (zt - 0.5) / 2 + 0.01, 0.006); k.caixa('ferro', 0.035, 0.59, 0.012, hx - 0.02, (cint + piso) / 2, zt - 0.002, 0.004);
    for (let i = 0; i < 9; i++) k.tubo('lata', [hx, 0.74, zt + 0.06 + i * 0.03], [hx + 0.006, 0.74, zt + 0.06 + i * 0.03], 0.006, 6); for (let i = 0; i < 8; i++) k.tubo('lata', [hx, 1.205, -0.56 - i * 0.14], [hx + 0.005, 1.205, -0.56 - i * 0.14], 0.007, 6);
    // porta com dobradiças grossas
    k.risco([[0.43, cint], [0.43, 0.7], [-0.46, 0.7], [-0.46, cint]], hx + 0.004); for (const y of [0.84, 1.2]) { k.placa('lata', 0.16, 0.055, 0.012, 0.02, hx + 0.01, y, 0.43, Math.PI / 2); k.tubo('lata', [hx + 0.022, y - 0.035, 0.445], [hx + 0.022, y + 0.035, 0.445], 0.013, 8); }
    k.placa('preto', 0.15, 0.075, 0.012, 0.018, hx + 0.004, 1.075, -0.35, Math.PI / 2); k.caixa('preto', 0.014, 0.026, 0.12, hx + 0.02, 1.085, -0.35, 0.005);
    k.caixa('preto', 0.05, 0.06, 2 * (ez - c) - 0.02, hx - 0.03, piso - 0.02, 0, 0.012); k.risco([[0.5, 0.7], [0.5, 1.23]], hx + 0.004);
    k.tubo('ferro', [hx - 0.01, 1.0, -0.62], [hx + 0.006, 1.0, -0.62], 0.055, 20); k.tubo('preto', [hx, 1.0, -0.62], [hx + 0.016, 1.0, -0.62], 0.04, 18);
    // respiro do para-lama, pisca lateral
    k.placa('plastico', 0.2, 0.13, 0.012, 0.016, hx + 0.006, 1.03, 0.61, Math.PI / 2); for (let i = 0; i < 5; i++) k.caixa('radiador', 0.01, 0.009, 0.17, hx + 0.014, 0.99 + i * 0.02, 0.61, 0.002); k.lanterna(hx + 0.004, 1.09, 0.8, 0.018, 'ambar');
    // topo do para-lama e a cara em pé
    k.placa('lata', 0.26, zg - 0.5, 0.01, 0.02, 0, 0, 0); { const g = k.P.lata.pop(); g.rotateX(-Math.PI / 2 + 0.032); g.translate(hx - 0.135, 1.207, (zg + 0.5) / 2); k.P.lata.push(g); }
    k.placa('lata', 0.36, 0.47, 0.02, 0.03, hx - 0.182, 0.97, zg + 0.002); k.placa('lata', 0.31, 0.37, 0.02, 0.014, hx - 0.19, 0.985, zg + 0.02); k.moldura('grafite', 0.32, 0.38, 0.02, 0.006, 0.008, hx - 0.19, 0.985, zg + 0.024);
    k.farolR(0.575, 1.02, zg + 0.03, 0.09, 'preto'); k.lanterna(0.725, 1.105, zg + 0.028, 0.034, 'ambar', 1); k.lanterna(0.725, 0.945, zg + 0.028, 0.034, 'branco', 1); k.caixa('lata', 0.02, 0.44, 0.1, 0.437, 0.97, zg - 0.05, 0);
    // para-choque de aço, ponta de plástico
    k.caixa('ferro', 0.07, 0.09, 0.16, 0.36, 0.62, F - 0.12, 0.01); k.gancho(0.36, 0.55, F + 0.03); if (e.m.parachoque === 'pc0') k.tubo('plastico', [0.83, 0.62, F - 0.02], [0.875, 0.62, F - 0.02], 0.055, 14);
    // ferragem do capô e do para-brisa
    k.caixa('preto', 0.05, 0.02, 0.06, 0.44, 1.285, 0.55, 0.006); k.placa('plastico', 0.5, 0.07, 0.012, 0.012, 0.34, 1.335, 0.527); k.caixa('lata', 0.05, 0.09, 0.05, 0.71, 1.31, 0.49, 0.01);
    // traseira: lanternas redondas
    k.lanterna(hx - 0.085, 1.1, zt - 0.012, 0.042); k.lanterna(hx - 0.085, 0.985, zt - 0.012, 0.042, 'ambar'); k.lanterna(hx - 0.085, 0.87, zt - 0.012, 0.03, 'branco'); k.caixa('preto', 0.1, 0.05, 0.02, hx - 0.085, 0.78, zt - 0.012, 0.006);
    k.caixa('preto', 0.36, 0.11, 0.07, 0.62, 0.66, zt - 0.06, 0.01); k.espelho([hx - 0.02, 1.38, 0.47], [hx + 0.17, 1.47, 0.48], 1); k.caixa('lata', 0.24, 0.32, 0.98, hx - 0.15, 0.96, -ez, 0.02);
    k.placa('lata', 0.0201, 0.5, 0.004, 0.02, 0.72, 1.6, 0.44);
  });
  // capô chato de beirada levantada
  { const S = (z, y, w) => { const m = [[w, y - 0.06], [w, y - 0.014], [w - 0.014, y], [w - 0.06, y + 0.002], [w - 0.085, y - 0.012], [0.33, y - 0.012], [0.3, y + 0.014], [0.27, y + 0.02], [0, y + 0.024]]; return { z, p: [...m, ...m.slice(0, -1).reverse().map(([x, q]) => [-x, q])] }; }; k.loft('lata', [S(0.52, 1.284, 0.545), S(1.0, 1.268, 0.54), S(1.5, 1.245, 0.535), S(1.575, 1.235, 0.533), S(1.605, 1.215, 0.53), S(1.615, 1.19, 0.527)], 0.5); }
  for (const s of [1, -1]) k.fio('radiador', [[s * 0.548, 1.236, 0.53], [s * 0.536, 1.202, 1.6]], 0.006, 4);
  k.loft('lata', [[0.36, 1.58], [0.535, 1.56]].map(([z, w]) => ({ z, p: secao(w, 0.96, 1.295, 0.02, 0.003) })), 0.6);
  // painel recuado e grade preta
  k.placa('lata', 0.88, 0.5, 0.01, 0.02, 0, 0.96, zg - 0.08); k.placa('plastico', 0.82, 0.36, 0.02, 0.09, 0, 1.0, zg - 0.03); k.placa('radiador', 0.77, 0.31, 0.012, 0.01, 0, 1.0, zg + 0.016); for (let i = 0; i < 8; i++) k.caixa('grafite', 0.78, 0.017, 0.026, 0, 0.86 + i * 0.04, zg + 0.024, 0.005); for (const x of [-0.26, 0.26]) k.caixa('plastico', 0.012, 0.31, 0.02, x, 1.0, zg + 0.022, 0.003);
  k.decal('land', 0.17, 0.086, 0, 1.0, zg + 0.044); k.decal('defender', 0.44, 0.066, 0, 1.2, zg + 0.024); k.placa('lata', 0.9, 0.1, 0.01, 0.02, 0, 0.745, zg - 0.02);
  if (e.m.parachoque === 'pc0') { k.caixa('preto', 1.66, 0.13, 0.06, 0, 0.62, F, 0.008); for (const y of [0.062, -0.062]) k.caixa('preto', 1.66, 0.012, 0.11, 0, 0.62 + y, F - 0.04, 0.004); } k.decal('placa', 0.38, 0.12, -0.0, 0.62, F + 0.035);
  // traseira: porta única no meio
  k.placa('lata', 1.52, cint - piso, 0.01, 0.02, 0, (cint + piso) / 2, zt + 0.01); k.placa('lata', 0.88, 0.56, 0.02, 0.03, 0, 0.98, zt - 0.008); for (const y of [0.82, 1.18]) k.placa('ferro', 0.17, 0.045, 0.01, 0.016, -0.44, y, zt - 0.03); k.caixa('preto', 0.12, 0.03, 0.03, 0.36, 1.1, zt - 0.03, 0.008); k.decal('placa', 0.38, 0.12, 0.58, 0.79, zt - 0.075, Math.PI); k.placa('preto', 0.4, 0.14, 0.01, 0.02, 0.58, 0.79, zt - 0.062); k.decal('land', 0.12, 0.061, 0.32, 1.0, zt - 0.026, Math.PI);
  // vidrinhos alpinos na curva do teto
  if (['te0', 'te3'].includes(e.m.teto)) k.par(() => { const g = new THREE.BoxGeometry(0.006, 0.066, 0.62); g.rotateZ(0.615); g.translate(0.735, 1.926, -1.08); k.bota('vidroE', g); });
  k.vidraca({ w: 1.48, y0: 1.36, y1: 1.88, z0: 0.5, z1: 0.42, mat: 'lata', borda: 0.045, limpa: 'baixo', raio: 0.04 });
  k.painel({ x: 0, y: 1.2, z: 0.36, w: 1.5, h: 0.16, mat: 'plastico', rel: 'relogioT', rw: 0.42, rh: 0.12, rx: 0.36 });
  return { hx, cint, piso, zp: 0.45, zt, zg, F, yb: 0.62, lp: 1.6, yt: 1.945, zs: 0.42, lb: 1.48, tomba: 0.08, zb: -0.47, xs: 0.76, ys: 1.12, arco: 0.49, est: [-0.1, 1.12, zt], paraC: 'nenhum', banco: 0.1, teto: 'rigido', porta: 1, corTeto: 'creme', alarga: xo, cofre: 1.16, redondo: 1 };
}

// ---------------------------------------------------------------- Suzuki Jimny (JB43)
function jimny(k, e) {
  const hx = 0.735, piso = 0.54, cint = 1.13, ez = e.entre / 2, zt = -1.62, zg = 1.6, F = 1.74, yR = 0.355, rx = 0.455, ry = 0.44, a0 = Math.asin((piso - yR) / ry), c = Math.cos(a0) * rx, xo = 0.8, R = 0.09;
  const lado = caminho(s => { s.moveTo(1.5, 0.66); s.lineTo(1.53, 0.86); s.quadraticCurveTo(1.5, 0.94, 1.36, 0.965); s.lineTo(0.62, 1.03); s.lineTo(0.5, cint); s.lineTo(zt + R, cint); s.lineTo(zt + R, piso); s.lineTo(-ez - c, piso); s.absellipse(-ez, yR, rx, ry, Math.PI - a0, a0, true); s.lineTo(ez - c, piso); s.absellipse(ez, yR, rx, ry, Math.PI - a0, Math.asin((0.66 - yR) / ry), true); s.lineTo(1.5, 0.66); });
  k.par(() => {
    k.chapa('lata', lado, hx, 0.03); k.canto('lata', hx - R, zt + R, piso, cint, R, Math.PI / 2);
    for (const z of [ez, -ez]) k.aba('lata', z, yR, [[hx - 0.004, rx + 0.075, ry + 0.07], [hx + 0.024, rx + 0.066, ry + 0.063], [xo - 0.012, rx + 0.04, ry + 0.038], [xo, rx + 0.012, ry + 0.01], [xo - 0.006, rx - 0.01, ry - 0.01], [hx - 0.02, rx - 0.012, ry - 0.012]], a0 - 0.06, z > 0 ? 0.62 : a0 - 0.06);
    k.caixa('lata', 0.06, 0.12, 2 * (ez - c) - 0.02, hx + 0.004, 0.545, 0, 0.022); k.fio('lata', [[hx + 0.002, 0.79, 0.42], [hx + 0.002, 0.79, -0.54]], 0.012); k.risco([[0.42, 0.772], [-0.54, 0.772]], hx + 0.004);
    // porta, maçaneta e vinco
    k.risco([[0.47, cint - 0.04], [0.45, 0.72], [0.4, 0.625], [-0.42, 0.625], [-0.55, 0.76], [-0.55, cint - 0.01]], hx + 0.004); k.fio('lata', [[hx + 0.001, 1.055, 0.44], [hx + 0.001, 1.055, -0.53]], 0.007); k.fio('lata', [[hx + 0.001, 1.055, -0.57], [hx + 0.001, 1.055, zt + 0.1]], 0.007);
    k.placa('radiador', 0.13, 0.06, 0.025, 0.01, hx + 0.004, 0.975, -0.42, Math.PI / 2); k.caixa('lata', 0.018, 0.026, 0.14, hx + 0.016, 0.985, -0.42, 0.009);
    k.placa('lata', 0.17, 0.15, 0.03, 0.01, hx + 0.004, 0.94, -1.35, Math.PI / 2); k.caixa('ambar', 0.014, 0.035, 0.08, hx + 0.004, 0.915, 0.62, 0.006);
    // farol grande de canto redondo com pisca na ponta
    k.farolQ(0.485, 0.865, zg + 0.014, 0.25, 0.185, 'grafite', 0.055); k.placa('ambar', 0.045, 0.14, 0.02, 0.03, 0.638, 0.865, zg + 0.016); k.canto('lata', hx - 0.075, zg - 0.075, 0.64, 0.875, 0.075, 0);
    // para-choque na cor, com ponta redonda e neblina
    if (e.m.parachoque === 'pc0') { k.placa('radiador', 0.2, 0.09, 0.03, 0.02, 0.5, 0.6, F + 0.006); k.farolR(0.52, 0.6, F + 0.01, 0.036, 'preto'); } k.gancho(0.34, 0.47, F + 0.01);
    // lanterna no para-choque de trás
    k.caixa('lata', 0.44, 0.17, 0.11, 0.5, 0.6, zt - 0.06, 0.03); k.caixa('lata', 0.05, 0.17, 0.2, hx - 0.01, 0.6, zt + 0.01, 0.02); k.caixa('freio', 0.13, 0.07, 0.03, 0.62, 0.62, zt - 0.108, 0.01); k.caixa('ambar', 0.06, 0.07, 0.03, 0.515, 0.62, zt - 0.108, 0.01); k.caixa('freio', 0.085, 0.27, 0.05, hx - 0.055, 0.985, zt + 0.015, 0.02); k.caixa('branco', 0.08, 0.055, 0.052, hx - 0.055, 0.9, zt + 0.013, 0.012);
    k.espelho([hx - 0.01, 1.15, 0.42], [hx + 0.14, 1.23, 0.42], 2); k.caixa('lata', 0.09, 0.09, 0.07, hx + 0.13, 1.23, 0.45, 0.03); k.caixa('lata', 0.22, 0.26, 0.86, hx - 0.14, 0.85, -ez, 0.05);
    // longarina do teto
    if (['te0', 'te3'].includes(e.m.teto) && e.m.bagageiro === 'ba0') { k.fio('plastico', [[0.56, 1.69, 0.06], [0.56, 1.735, -0.02], [0.57, 1.74, -0.7], [0.57, 1.735, -1.36], [0.57, 1.69, -1.44]], 0.014, 8); k.caixa('plastico', 0.03, 0.05, 0.07, 0.57, 1.705, -0.7, 0.01); }
  });
  // capô concha, redondo, que cobre o para-lama, com tomada de ar
  const S = (z, y, w, a) => { const m = [[w, y - 0.085], [w - 0.002, y - 0.045], [w - 0.02, y - 0.012], [w - 0.07, y + 0.012], [w - 0.16, y + 0.03 + a * 0.3], [0.4, y + 0.045 + a * 0.75], [0.3, y + 0.05 + a], [0, y + 0.06 + a]]; return { z, p: [...m, ...m.slice(0, -1).reverse().map(([x, q]) => [-x, q])] }; };
  k.loft('lata', [S(0.52, 1.045, hx - 0.004, 0.05), S(0.8, 1.02, hx - 0.004, 0.05), S(1.1, 0.995, hx - 0.006, 0.042), S(1.35, 0.965, hx - 0.012, 0.03), S(1.48, 0.945, hx - 0.03, 0.018), S(1.56, 0.925, hx - 0.06, 0.004), S(1.61, 0.9, hx - 0.09, -0.014), S(1.622, 0.87, hx - 0.1, -0.03)], 0.7);
  { const Q = (z, w, y, h) => ({ z, p: [[-w, y], [-w * 0.86, y + h * 0.8], [-w * 0.6, y + h], [0, y + h * 1.06], [w * 0.6, y + h], [w * 0.86, y + h * 0.8], [w, y]].reverse() }); k.loft('lata', [Q(0.78, 0.2, 1.12, 0.004), Q(0.98, 0.205, 1.1, 0.032), Q(1.12, 0.21, 1.085, 0.042)], 0.8); k.placa('radiador', 0.34, 0.03, 0.012, 0.01, 0, 1.103, 1.118); }
  k.loft('lata', [[0.36, 1.45], [0.54, 1.43]].map(([z, w]) => ({ z, p: secao(w, 0.92, 1.135, 0.08, 0.01) })), 0.5); k.caixa('plastico', 1.2, 0.012, 0.09, 0, 1.142, 0.53, 0.004);
  // frente: grade de vãos em pé, emblema e para-choque
  k.placa('lata', 1.32, 0.34, 0.05, 0.03, 0, 0.8, zg - 0.03); k.placa('radiador', 0.62, 0.17, 0.03, 0.02, 0, 0.86, zg + 0.004); k.moldura('lata', 0.66, 0.21, 0.04, 0.022, 0.03, 0, 0.86, zg + 0.012); for (const x of [-0.22, -0.11, 0.11, 0.22]) k.caixa('lata', 0.044, 0.18, 0.034, x, 0.86, zg + 0.012, 0.014); k.caixa('lata', 0.12, 0.17, 0.02, 0, 0.86, zg + 0.012, 0.01); k.decal('emblemaS', 0.105, 0.105, 0, 0.86, zg + 0.026);
  if (e.m.parachoque === 'pc0') { const X = hx + 0.012, P = caminho(s => { s.moveTo(-X, zg - 0.05); s.lineTo(-X, zg + 0.01); s.quadraticCurveTo(-X + 0.02, F - 0.03, -0.52, F - 0.012); s.lineTo(0.52, F - 0.012); s.quadraticCurveTo(X - 0.02, F - 0.03, X, zg + 0.01); s.lineTo(X, zg - 0.05); s.closePath(); }), g = new THREE.ExtrudeGeometry(P, { depth: 0.16, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 3, curveSegments: 14 }); g.rotateX(Math.PI / 2); g.translate(0, 0.702, 0); k.bota('lata', g); } if (e.m.parachoque === 'pc0') k.placa('radiador', 0.62, 0.075, 0.03, 0.02, 0, 0.665, F + 0.006); k.placa('grafite', 0.9, 0.06, 0.02, 0.05, 0, 0.515, F - 0.03); k.decal('placa', 0.38, 0.12, 0, 0.585, F + 0.03);
  // traseira
  k.placa('lata', 1.3, cint - piso, 0.02, 0.02, 0, (cint + piso) / 2, zt + 0.012); k.risco3([[-0.56, 0.7, zt - 0.002], [-0.56, 1.12, zt - 0.002]]); k.risco3([[0.56, 0.7, zt - 0.002], [0.56, 1.12, zt - 0.002]]); k.decal('jimny', 0.2, 0.05, 0.4, 1.03, zt - 0.006, Math.PI); k.decal('placa', 0.38, 0.12, 0.0, 0.61, zt - 0.06, Math.PI); k.caixa('plastico', 0.5, 0.16, 0.05, 0, 0.6, zt - 0.03, 0.02); k.caixa('preto', 0.12, 0.03, 0.03, 0.46, 0.9, zt - 0.01, 0.01);
  for (const s of [1, -1]) k.decal('jimny', 0.2, 0.05, s * (hx + 0.007), 0.93, -0.72, s * Math.PI / 2);
  k.vidraca({ w: 1.34, y0: 1.13, y1: 1.64, z0: 0.6, z1: 0.24, mat: 'lata', borda: 0.045, limpa: 'baixo', raio: 0.09 });
  k.painel({ x: 0, y: 1.05, z: 0.42, w: 1.36, h: 0.2, mat: 'plastico', rel: 'relogioS', rw: 0.36, rh: 0.11, rx: 0.36 });
  return { hx, cint, piso, zp: 0.48, zt, zg, F, yb: 0.6, lp: 1.4, yt: 1.66, zs: 0.24, lb: 1.34, tomba: 0.13, zb: -0.55, xs: 0.7, ys: 0.96, arco: 0.455, est: [-0.12, 0.98, zt], paraC: 'nenhum', banco: -0.05, teto: 'rigido', porta: 1, corTeto: 'lata', alarga: xo, cofre: 0.9, janelaUma: 1, canto: R, cantoLiso: 1, redondo: 1 };
}
// ---------------------------------------------------------------- Engesa 4 (EE-12)
function engesa(k, e) {
  const hx = 0.775, piso = 0.63, cint = 1.17, ez = e.entre / 2, zt = -1.68, zg = 1.6, F = 1.75, yR = e.r0, xo = 0.895;
  const lado = caminho(s => { s.moveTo(zg - 0.1, 0.9); s.lineTo(zg - 0.1, 1.04); s.lineTo(0.56, 1.1); s.lineTo(0.56, cint); s.lineTo(zt + 0.04, cint); s.lineTo(zt + 0.04, piso + 0.04); s.lineTo(-ez - 0.45, piso + 0.04); s.lineTo(-ez - 0.33, 0.92); s.lineTo(-ez + 0.35, 0.92); s.lineTo(-ez + 0.54, piso); s.lineTo(ez - 0.54, piso); s.lineTo(ez - 0.35, 0.92); s.lineTo(ez + 0.34, 0.92); s.closePath(); });
  k.par(() => {
    k.chapa('lata', lado, hx, 0.03); k.canto('lata', hx - 0.04, zt + 0.04, piso + 0.04, cint, 0.04, Math.PI / 2);
    // alargador preto em ângulo nos quatro arcos
    const arco = (z, f) => { const q = (a, b) => f > 0 ? [z + a, b] : [z - a, b], o = [q(-0.6, 0.58), q(-0.36, 0.94), q(0.36, 0.94), q(0.45, f > 0 ? 0.83 : 0.76)], n = [q(-0.49, 0.58), q(-0.3, 0.87), q(0.3, 0.87), q(0.37, f > 0 ? 0.81 : 0.74)]; alargador(k, 'plastico', f > 0 ? o : o.reverse(), f > 0 ? n : n.reverse(), hx - 0.02, xo); }; arco(ez, 1); arco(-ez, -1);
    // porta de chapa com dobradiça de fora
    k.chapa('plastico', poli([[0.42, cint - 0.004], [0.42, 0.675], [-0.24, 0.675], [-0.47, 0.86], [-0.47, cint - 0.004]]), hx + 0.012, 0.02); k.risco([[0.432, cint], [0.432, 0.664], [-0.245, 0.664], [-0.482, 0.855], [-0.482, cint]], hx + 0.004); for (const y of [0.76, 1.07]) k.tubo('preto', [hx + 0.02, y - 0.035, 0.435], [hx + 0.02, y + 0.035, 0.435], 0.012, 8);
    k.placa('preto', 0.14, 0.07, 0.012, 0.018, hx + 0.004, 1.06, -0.37, Math.PI / 2); k.caixa('preto', 0.013, 0.025, 0.11, hx + 0.018, 1.068, -0.37, 0.005);
    k.fio('lata', [[hx + 0.001, 0.98, -0.52], [hx + 0.001, 0.98, zt + 0.06]], 0.008); k.fio('lata', [[hx - 0.004, cint + 0.004, 0.5], [hx - 0.004, cint + 0.004, zt + 0.05]], 0.013);
    k.tubo('preto', [hx, 1.06, -0.72], [hx + 0.014, 1.06, -0.72], 0.045, 18); for (const z of [-0.6, -1.0, -1.4]) k.caixa('ferro', 0.014, 0.045, 0.02, hx + 0.006, cint - 0.05, z, 0.004);
    // estribo, presilhas do capô e ganchos
    k.caixa('preto', 0.13, 0.035, 0.62, hx + 0.03, 0.53, 0.0, 0.012); for (const z of [0.22, -0.22]) k.tubo('preto', [hx - 0.2, 0.57, z], [hx + 0.02, 0.53, z], 0.015, 6);
    k.fio('preto', [[hx + 0.004, 0.99, 1.12], [hx + 0.012, 1.05, 1.12], [hx + 0.006, 1.11, 1.12], [hx - 0.05, 1.125, 1.12]], 0.01, 6); k.gancho(0.36, 0.69, F + 0.04); k.caixa('preto', 0.07, 0.1, 0.2, 0.36, 0.62, F - 0.14, 0.01);
    // ponta da frente: face virada para fora, nicho preto com farol por dentro e pisca por fora
    face(k, 0.43, zg + 0.04, Math.atan2(0.13, 0.335), () => { const S = poli([[0, 0.862], [0, 1.045], [0.36, 1.04], [0.36, 0.898]]); S.holes.push(new THREE.Path(poli([[0.022, 0.9], [0.022, 1.018], [0.33, 1.014], [0.308, 0.913]]).getPoints())); k.frente('lata', S, -0.03, 0.03); k.caixa('radiador', 0.33, 0.14, 0.01, 0.175, 0.96, -0.04, 0);
      k.farolR(0.093, 0.957, -0.026, 0.052, 'preto'); k.lanterna(0.232, 0.96, -0.02, 0.043, 'ambar', 1); });
    k.placa('lata', 0.1, 0.075, 0.008, 0.012, 0.56, 1.215, 0.53); k.placa('lata', 0.1, 0.075, 0.008, 0.012, 0.2, 1.215, 0.53); for (const x of [0.2, 0.56]) k.tubo('lata', [x - 0.045, 1.205, 0.54], [x + 0.045, 1.205, 0.54], 0.012, 8); // dobradiças do para-brisa
    if (e.m.parachoque === 'pc0') k.caixa('preto', 0.015, 0.15, 0.13, 0.81, 0.68, F - 0.035, 0.004);
    // traseira
    k.caixa('freio', 0.085, 0.09, 0.05, hx - 0.075, 0.965, zt - 0.012, 0.015); k.caixa('ambar', 0.085, 0.06, 0.05, hx - 0.075, 0.89, zt - 0.012, 0.015); k.caixa('preto', 0.36, 0.11, 0.07, 0.56, 0.58, zt - 0.09, 0.01); k.gancho(0.36, 0.56, zt - 0.1);
    k.espelho([hx - 0.03, 1.26, 0.44], [hx + 0.15, 1.33, 0.45], 0); k.caixa('lata', 0.22, 0.28, 0.96, hx - 0.14, 0.9, -ez, 0.03); k.caixa('preto', 0.02, 0.2, 0.86, hx - 0.024, 0.83, -ez, 0.004); k.caixa('preto', 0.02, 0.34, 0.9, 0.42, 0.86, ez, 0.004); k.caixa('preto', 0.36, 0.4, 0.02, 0.58, 0.82, ez - 0.49, 0.004);
  });
  // capô em cunha, de dobra seca: chapa do meio subindo até o para-brisa e abas caindo para os lados
  { const A = [0, 1.085, zg + 0.045], B = [0.43, 1.068, zg + 0.045], C = [hx - 0.012, 1.052, zg - 0.09], N = [0, 1.262, 0.54], E = [0.6, 1.235, 0.54], G = [hx - 0.002, 1.11, 0.54], b = (q, h = 0.02) => [q[0], q[1] - h, q[2]], v = q => [q[0], q[1], zg - 0.28], me = (p, q, t) => p.map((n, i) => n + (q[i] - n) * t), t = 0.3, A1 = me(A, N, t), B1 = me(B, E, t); A1[1] += 0.012; B1[1] += 0.018;
    k.par(() => { planos(k, 'lata', [[A, B, B1, A1], [A1, B1, E, N], [B, C, B1, B1], [C, G, E, B1], [b(A), b(B), B, A], [b(B), b(C), C, B], [b(C), b(G), G, C], [b(G, 0.12), b(E, 0.12), E, G], [E, b(E, 0.12), b(N, 0.12), N]]); k.fio('radiador', [b(A, 0.027), b(B, 0.027), b(C, 0.027), [hx + 0.001, 1.083, 0.56]].map(q => q), 0.006, 4); }); }
  k.tubo('preto', [0, 1.14, 1.18], [0, 1.18, 1.18], 0.012, 8); k.caixa('preto', 0.045, 0.012, 0.05, 0, 1.18, 1.19, 0.004);
  { const n = k.P.decal.length; k.decal('engesa', 0.34, 0.09, 0, 0, 0); for (const g of k.P.decal.slice(n)) { g.rotateX(-1.36); g.translate(0.22, 1.125, zg - 0.09); } } for (const s of [1, -1]) k.decal('engesa', 0.22, 0.045, s * (hx + 0.004), 0.98, 0.56, s * Math.PI / 2);
  k.loft('lata', [[0.4, 1.5], [0.545, 1.5]].map(([z, w]) => ({ z, p: secao(w, 0.9, 1.19, 0.03, 0.004) })), 0.6); 
  // miolo da frente: tela larga e baixa entre os nichos; embaixo, só o vão preto
  { const S = poli([[-0.432, 0.862], [-0.432, 1.045], [0.432, 1.045], [0.432, 0.862]]); S.holes.push(new THREE.Path(poli([[-0.405, 0.888], [-0.405, 1.022], [0.405, 1.022], [0.405, 0.888]]).getPoints())); k.frente('lata', S, zg + 0.01, 0.03); k.caixa('radiador', 0.84, 0.16, 0.01, 0, 0.955, zg - 0.002, 0);
    for (let i = 0; i < 41; i++) k.caixa('ferro', 0.004, 0.134, 0.004, -0.4 + i * 0.02, 0.955, zg + 0.022, 0); for (let i = 0; i < 8; i++) k.caixa('ferro', 0.81, 0.004, 0.004, 0, 0.892 + i * 0.018, zg + 0.025, 0); k.caixa('ferro', 0.008, 0.134, 0.012, 0, 0.955, zg + 0.026, 0); }
  k.caixa('radiador', 1.2, 0.3, 0.02, 0, 0.77, zg - 0.13, 0); bico(k, 'preto', [[0.43, zg + 0.01], [0.75, zg - 0.115]], zg - 0.3, 0.84, 0.866, 0.004);
  if (e.m.parachoque === 'pc0') { k.caixa('preto', 1.62, 0.15, 0.06, 0, 0.68, F, 0.008); for (const y of [0.066, -0.066]) k.caixa('preto', 1.62, 0.012, 0.11, 0, 0.68 + y, F - 0.04, 0.004); } k.decal('placa', 0.38, 0.12, 0, 0.68, F + 0.033);
  k.placa('lata', 1.47, cint - piso - 0.04, 0.01, 0.02, 0, (cint + piso + 0.04) / 2, zt + 0.01); k.placa('lata', 1.02, 0.42, 0.02, 0.022, 0, 0.93, zt - 0.01); for (const x of [-0.34, 0.34]) k.placa('ferro', 0.06, 0.1, 0.01, 0.016, x, 0.73, zt - 0.02);
  k.decal('engesa', 0.38, 0.07, 0.3, 1.07, zt - 0.023, Math.PI); k.decal('placa', 0.4, 0.13, 0.3, 0.83, zt - 0.03, Math.PI);
  k.vidraca({ w: 1.42, y0: 1.19, y1: 1.79, z0: 0.5, z1: 0.27, mat: 'lata', borda: 0.045, limpa: 'cima', raio: 0.03 }); k.par(() => k.tubo('ferro', [0.72, 1.2, 0.51], [0.72, 1.4, 0.43], 0.012, 6));
  k.painel({ x: 0, y: 1.11, z: 0.37, w: 1.4, h: 0.17, mat: 'lata', rel: 'relogioT', rw: 0.42, rh: 0.12, rx: 0.36 });
  return { hx, cint, piso, zp: 0.56, zt, zg, F, yb: 0.67, lp: 1.6, yt: 1.83, zs: 0.27, lb: 1.42, tomba: 0.07, zb: -0.47, xs: 0.6, ys: 1.05, arco: 0.47, est: [-0.34, 1.0, zt], paraC: 'nenhum', banco: 0.02, teto: 'lona', porta: 1, alarga: xo, cofre: 1.02 };
}

// ---------------------------------------------------------------- Agrale Marruá AM200, picape de cabine simples
// alargador de chapa em ângulo: fora e dentro são caminhos (z, y) de trás para a frente
export const alargador = (k, m, fora, dentro, xi, xo) => { k.chapa(m, caminho(s => { fora.forEach(([z, y], i) => i ? s.lineTo(z, y) : s.moveTo(z, y)); dentro.slice().reverse().forEach(([z, y]) => s.lineTo(z, y)); s.closePath(); }), xo, 0.03); k.varre(m, fora, xi, xo - 0.004, { r: 0.016, aba: 0.004, reto: 1 }); };
// capô da largura do carro: S = [z, meia largura, altura]
export const caposo = (k, L, sobe = 0.022) => { const T = L.map(([z, w, y]) => { const m = [[w, y - 0.14], [w, y - 0.045], [w - 0.014, y - 0.018], [w - 0.05, y], [w * 0.62, y + 0.012], [w * 0.55, y + 0.012 + sobe], [0, y + 0.018 + sobe]]; return { z, p: [...m, ...m.slice(0, -1).reverse().map(([x, q]) => [-x, q])] }; }), u = T.at(-1); k.loft('lata', T, 0.45); k.frente('lata', caminho(s => { u.p.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); }), u.z - 0.016, 0.018); };
// faz peças de frente (x para o lado, y para cima, z para fora) e as leva para uma face virada
export const face = (k, x, z, ang, f) => { const n = {}; for (const m in k.P) n[m] = k.P[m].length; f(); for (const m in n) for (const g of k.P[m].slice(n[m])) { g.rotateY(ang); g.translate(x, 0, z); } };
export const poli = L => caminho(s => { L.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); });
// chapas planas de quatro cantos, para capô de dobra seca
const planos = (k, m, Q) => { const p = []; for (const [a, b, c, d] of Q) p.push(...a, ...b, ...c, ...a, ...c, ...d); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); k.bota(m, g); };
// prateleira facetada vista de cima: P são os cantos do lado esquerdo, do meio para fora
const bico = (k, m, P, zt, y0, y1, b = 0.008) => { const X = P.at(-1)[0], S = poli([[X, zt], ...P.slice().reverse(), ...P.map(([x, z]) => [-x, z]), [-X, zt]]), g = new THREE.ExtrudeGeometry(S, { depth: y1 - y0 - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 }); g.rotateX(Math.PI / 2); g.translate(0, y1 - b, 0); k.bota(m, g); };
// para-choque visto de cima, com as pontas voltadas para trás
const choque = (k, m, X, z0, z1, y0, y1, reto, b = 0.012) => { const P = caminho(s => { s.moveTo(-X, z0); s.lineTo(-X, z0 + 0.06); s.quadraticCurveTo(-X + 0.03, z1 - 0.05, -reto, z1); s.lineTo(reto, z1); s.quadraticCurveTo(X - 0.03, z1 - 0.05, X, z0 + 0.06); s.lineTo(X, z0); s.closePath(); }), g = new THREE.ExtrudeGeometry(P, { depth: y1 - y0 - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 12 }); g.rotateX(Math.PI / 2); g.translate(0, y1 - b, 0); k.bota(m, g); };

function marrua(k, e) {
  const hx = 0.86, piso = 0.72, cint = 1.3, ez = e.entre / 2, zt = -2.46, zc = -0.52, zg = 2.1, F = 2.27, xo = 0.99, z0 = zc - 0.03, d = 0.3, cc = 1.32, tomba = 0.1;
  const lado = caminho(s => { s.moveTo(zg, 0.86); s.lineTo(zg, 1.1); s.lineTo(0.82, 1.24); s.lineTo(0.82, cint); s.lineTo(zc, cint); s.lineTo(zc, piso - 0.03); s.lineTo(ez - 0.72, piso - 0.03); s.lineTo(ez - 0.49, 1.07); s.lineTo(ez + 0.4, 1.07); s.lineTo(ez + 0.54, 0.9); s.closePath(); });
  const cacamba = caminho(s => { s.moveTo(z0, piso - 0.03); s.lineTo(z0, cc); s.lineTo(zt, cc); s.lineTo(zt, 0.8); s.lineTo(-ez - 0.56, 0.8); s.lineTo(-ez - 0.44, 1.07); s.lineTo(-ez + 0.48, 1.07); s.lineTo(-ez + 0.72, piso - 0.03); s.closePath(); });
  k.par(() => {
    k.chapa('lata', lado, hx, 0.03); k.chapa('lata', cacamba, hx, 0.03); k.risco([[zc - 0.014, piso], [zc - 0.014, cint]], hx + 0.002);
    k.fio('lata', [[hx + 0.001, 1.19, 0.72], [hx + 0.001, 1.19, zt + 0.1]], 0.007); k.fio('lata', [[hx - 0.012, cc + 0.002, z0], [hx - 0.012, cc + 0.002, zt + 0.02]], 0.016, 8);
    // alargadores pretos em ângulo, a marca do Marruá
    alargador(k, 'plastico', [[ez - 0.84, 0.6], [ez - 0.54, 1.08], [ez - 0.47, 1.12], [ez + 0.42, 1.12], [ez + 0.64, 0.9]], [[ez - 0.66, 0.6], [ez - 0.43, 0.96], [ez - 0.38, 0.99], [ez + 0.34, 0.99], [ez + 0.5, 0.85]], hx - 0.02, xo);
    alargador(k, 'plastico', [[-ez - 0.64, 0.74], [-ez - 0.48, 1.12], [-ez + 0.47, 1.12], [-ez + 0.54, 1.08], [-ez + 0.82, 0.6]], [[-ez - 0.5, 0.74], [-ez - 0.37, 0.99], [-ez + 0.37, 0.99], [-ez + 0.42, 0.96], [-ez + 0.65, 0.6]], hx - 0.02, xo);
    k.caixa('plastico', 0.012, 0.09, 0.62, xo - 0.002, 1.055, -ez, 0.004); k.caixa('plastico', 0.012, 0.09, 0.62, xo - 0.002, 1.055, ez, 0.004);
    k.caixa('plastico', 0.18, 0.06, 2 * (ez - 0.8), hx + 0.0, piso - 0.08, 0, 0.012); for (let i = 0; i < 7; i++) k.caixa('preto', 0.1, 0.006, 0.05, hx + 0.03, piso - 0.047, -0.45 + i * 0.15, 0.002); // soleira que é estribo
    // porta: recorte com almofada baixa, dobradiça preta e maçaneta redonda
    k.risco([[0.73, cint], [0.73, 0.84], [0.7, 0.78], [-0.08, 0.78], [-0.13, 0.84], [-0.13, cint]], hx + 0.004); k.risco([[0.62, 1.13], [0.62, 0.86], [-0.05, 0.86], [-0.05, 1.13]], hx + 0.003);
    for (const y of [0.89, 1.235]) { k.placa('preto', 0.17, 0.06, 0.008, 0.026, hx + 0.012, y, 0.7, Math.PI / 2); k.tubo('preto', [hx + 0.026, y - 0.034, 0.74], [hx + 0.026, y + 0.034, 0.74], 0.016, 8); }
    k.tubo('preto', [hx, 1.2, -0.03], [hx + 0.02, 1.2, -0.03], 0.034, 18); k.caixa('preto', 0.018, 0.03, 0.15, hx + 0.026, 1.2, -0.02, 0.008);
    k.caixa('ambar', 0.022, 0.035, 0.08, hx + 0.008, 1.175, 0.95, 0.008); k.tubo('freio', [hx, 1.05, 0.79], [hx + 0.006, 1.05, 0.79], 0.028, 16); k.caixa('plastico', 0.02, 0.1, 0.16, hx - 0.03, 1.265, 0.885, 0.004); for (let i = 0; i < 4; i++) k.caixa('radiador', 0.012, 0.012, 0.13, hx - 0.018, 1.235 + i * 0.02, 0.885, 0.002);
    // vidro estreito e inclinado atrás da porta
    { const n = k.P.vidroE.length; k.chapa('vidroE', caminho(s => { s.moveTo(-0.22, 1.38); s.lineTo(-0.44, 1.38); s.lineTo(-0.38, 1.79); s.lineTo(-0.22, 1.79); s.closePath(); }), hx + 0.001, 0.014); k.fio('plastico', [[hx - 0.002, 1.38, -0.22], [hx - 0.002, 1.38, -0.44], [hx - 0.002, 1.79, -0.38], [hx - 0.002, 1.79, -0.22], [hx - 0.002, 1.38, -0.22]], 0.011, 5); for (const g of [...k.P.vidroE.slice(n), k.P.plastico.at(-1)]) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) - (p.getY(i) - cint) * tomba); } }
    // farol redondo com pisca redondo do lado
    // ponta da cara: face levemente virada, farol e pisca fundos num nicho da própria lata
    face(k, 0.5, zg + 0.05, 0.2, () => { const S = poli([[0, 0.9], [0, 1.175], [0.35, 1.165], [0.375, 0.98], [0.33, 0.9]]); S.holes.push(new THREE.Path(poli([[0.045, 0.955], [0.03, 1.12], [0.315, 1.11], [0.335, 0.985], [0.3, 0.955]]).getPoints())); k.frente('lata', S, -0.045, 0.045); k.caixa('lata', 0.34, 0.2, 0.012, 0.18, 1.04, -0.05, 0);
      k.farolR(0.118, 1.036, -0.034, 0.066, 'preto'); k.lanterna(0.255, 1.036, -0.03, 0.046, 'ambar', 1);
      k.frente('lata', poli([[0, 0.8], [0, 0.888], [0.32, 0.888], [0.27, 0.815]]), -0.06, 0.04); k.caixa('radiador', 0.2, 0.024, 0.014, 0.15, 0.852, -0.016, 0.004); k.caixa('branco', 0.17, 0.012, 0.012, 0.15, 0.852, -0.01, 0.004); });
    k.caixa('lata', 0.22, 0.1, 0.12, 0.35, 0.838, zg + 0.05, 0.02);
    // ponta do para-choque com neblina; ganchos
    if (e.m.parachoque === 'pc0') { const an = 0.4; face(k, 0.55, F, an, () => { k.frente('plastico', poli([[0, 0.57], [0, 0.765], [0.44, 0.85], [0.44, 0.65]]), -0.06, 0.06); for (const x of [0.17, 0.29]) k.farolR(x, 0.7 + x * 0.12, -0.012, 0.036, 'preto'); });
      k.chapa('plastico', poli([[zg - 0.16, 0.7], [zg - 0.16, 0.83], [zg + 0.08, 0.85], [zg + 0.08, 0.65]]), 0.965, 0.05); k.placa('ferro', 0.13, 0.13, 0.012, 0.014, 0.42, 0.67, F + 0.004); } k.gancho(0.42, 0.64, F + 0.045); k.caixa('preto', 0.08, 0.12, 0.18, 0.38, 0.6, F - 0.14, 0.01);
    // traseira: coluna preta com lanterna redonda e para-choque que sobe na lateral
    k.caixa('plastico', 0.2, 0.4, 0.16, hx - 0.085, 1.11, zt + 0.05, 0.02); k.lanterna(hx - 0.09, 1.2, zt - 0.032, 0.05); k.lanterna(hx - 0.09, 1.07, zt - 0.032, 0.036, 'branco'); k.caixa('ambar', 0.1, 0.025, 0.02, hx - 0.09, 1.27, zt - 0.03, 0.006);
    k.chapa('plastico', caminho(s => { s.moveTo(zt - 0.12, 0.62); s.lineTo(zt - 0.12, 0.86); s.lineTo(zt - 0.04, 0.93); s.lineTo(-ez - 0.55, 0.93); s.lineTo(-ez - 0.6, 0.8); s.lineTo(-ez - 0.6, 0.62); s.closePath(); }), xo - 0.01, 0.14); k.gancho(0.42, 0.66, zt - 0.14); k.caixa('freio', 0.06, 0.035, 0.012, 0.62, 0.8, zt - 0.142, 0.006);
    k.caixa('lata', 0.24, 0.22, 0.98, hx - 0.14, 0.92, -ez, 0.02); k.caixa('preto', 0.02, 0.28, 1.12, hx - 0.014, 0.93, -ez, 0.004); k.caixa('preto', 0.02, 0.42, 1.2, 0.47, 0.92, ez + 0.05, 0.004); k.caixa('preto', 0.38, 0.4, 0.02, 0.655, 0.92, ez - 0.6, 0.004);
    // espelho grande em braço preto
    k.fio('preto', [[hx, 1.27, 0.68], [hx + 0.12, 1.3, 0.72], [hx + 0.17, 1.44, 0.72]], 0.016, 8); k.fio('preto', [[hx, 1.2, 0.66], [hx + 0.1, 1.27, 0.71]], 0.012, 6); k.placa('plastico', 0.18, 0.25, 0.035, 0.07, hx + 0.17, 1.53, 0.72); k.placa('cromo', 0.15, 0.21, 0.025, 0.006, hx + 0.17, 1.53, 0.682);
    k.fio('preto', [[0.6, 1.24, 1.86], [0.6, 1.255, 1.93]], 0.012, 6); 
  });
  // capô chato da largura da cabine
  caposo(k, [[0.8, hx - 0.004, 1.3], [1.4, hx - 0.006, 1.268], [1.9, hx - 0.012, 1.232], [zg - 0.07, hx - 0.02, 1.215], [zg - 0.02, hx - 0.05, 1.2]]);
  bico(k, 'lata', [[0.5, zg + 0.075], [0.852, zg]], zg - 0.14, 1.178, 1.212, 0.01); k.caixa('lata', 0.96, 0.03, 0.12, 0, 1.218, zg + 0.0, 0.012); { const n = k.P.decal.length; k.decal('agrale', 0.42, 0.13, 0, 0, 0); for (const g of k.P.decal.slice(n)) { g.rotateX(-Math.PI / 2 + 0.09); g.translate(0, 1.268, zg - 0.13); } }
  // tela preta atravessada no capô, perto do para-brisa
  { const n = {}; for (const m of ['plastico', 'radiador']) n[m] = k.P[m].length; k.frente('plastico', poli([[-0.5, -0.07], [-0.44, 0.08], [0.44, 0.08], [0.5, -0.07]]), 0, 0.012); k.frente('radiador', poli([[-0.45, -0.045], [-0.41, 0.055], [0.41, 0.055], [0.45, -0.045]]), 0.006, 0.012); for (let i = 0; i < 22; i++) k.caixa('plastico', 0.008, 0.1, 0.008, -0.4 + i * 0.038, 0.005, 0.018, 0); for (const y of [-0.02, 0.005, 0.03]) k.caixa('plastico', 0.84, 0.007, 0.008, 0, y, 0.018, 0); for (const m in n) for (const g of k.P[m].slice(n[m])) { g.rotateX(-Math.PI / 2 + 0.054); g.translate(0, 1.333, 1.06); } }
  for (const s of [1, -1]) k.fio('radiador', [[s * (hx + 0.001), 1.185, 0.84], [s * (hx - 0.004), 1.12, zg - 0.02]], 0.005, 4);
  // cara: cinco vãos altos que vão de baixo do capô até o queixo, tela por trás e o "A" cromado no do meio
  { const S = poli([[-0.502, 0.9], [-0.502, 1.175], [0.502, 1.175], [0.502, 0.9]]); for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.19, l = i === 0 ? 0.035 : 0, r = i === 4 ? 0.035 : 0; S.holes.push(new THREE.Path(poli([[x - 0.066 + l, 0.925 + i * 0.0003], [x - 0.066, 0.925 + l * 1.4 + i * 0.0003], [x - 0.066, 1.165 + (i % 2) * 0.0006], [x + 0.066, 1.165 + (i % 2) * 0.0006], [x + 0.066, 0.925 + r * 1.4 + i * 0.0003], [x + 0.066 - r, 0.925 + i * 0.0003]]).getPoints())); }
    k.frente('lata', S, zg, 0.052); k.caixa('radiador', 0.98, 0.27, 0.01, 0, 1.04, zg - 0.006, 0); for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.19; for (let j = 0; j < 7; j++) k.caixa('ferro', 0.004, 0.235, 0.003, x - 0.057 + j * 0.019, 1.045, zg + 0.006, 0); for (let j = 0; j < 11; j++) k.caixa('ferro', 0.13, 0.004, 0.003, x, 0.94 + j * 0.021, zg + 0.007, 0); } }
  { const T = poli([[-0.076, 0.965], [-0.068, 0.995], [-0.03, 1.105], [0.03, 1.105], [0.068, 0.995], [0.076, 0.965], [0.03, 0.965], [0.03, 0.99], [-0.03, 0.99], [-0.03, 0.965]]); T.holes.push(new THREE.Path(poli([[-0.03, 1.02], [-0.016, 1.066], [0.016, 1.066], [0.03, 1.02]]).getPoints())); k.frente('cromo', T, zg + 0.05, 0.026); k.frente('preto', poli([[-0.066, 0.97], [-0.028, 1.1], [0.028, 1.1], [0.066, 0.97]]), zg + 0.04, 0.016); }
  k.caixa('radiador', 0.5, 0.09, 0.02, 0, 0.838, zg + 0.03, 0.004); for (let i = 0; i < 4; i++) k.caixa('ferro', 0.48, 0.005, 0.006, 0, 0.81 + i * 0.019, zg + 0.042, 0); k.caixa('lata', 1.0, 0.03, 0.1, 0, 0.893, zg + 0.0, 0.008); bico(k, 'lata', [[0.5, zg + 0.0], [0.8, zg - 0.06]], zg - 0.2, 0.8, 0.9, 0.006);
  if (e.m.parachoque === 'pc0') { k.caixa('plastico', 1.12, 0.195, 0.07, 0, 0.6675, F - 0.035, 0.008); bico(k, 'plastico', [[0.545, F - 0.01], [0.94, F - 0.175]], zg - 0.1, 0.75, 0.768, 0.004); k.frente('preto', poli([[-0.5, 0.49], [-0.55, 0.575], [0.55, 0.575], [0.5, 0.49]]), F - 0.11, 0.05); for (const y of [0.515, 0.545]) k.caixa('radiador', 0.84, 0.01, 0.01, 0, y, F - 0.058, 0.002); } k.decal('placa', 0.38, 0.12, 0, 0.67, F + 0.004);
  // caçamba lisa, tampa com o nome
  k.placa('lata', 1.66, cint - piso, 0.01, 0.02, 0, (cint + piso) / 2, zc + 0.012); k.caixa('lata', hx * 2 - 0.05, 0.54, 0.03, 0, 1.04, z0 - 0.02, 0.006); k.caixa('ferro', hx * 2 - 0.06, 0.025, z0 - zt - 0.03, 0, 0.8, (z0 + zt) / 2, 0.004); for (let i = 0; i < 13; i++) k.caixa('ferro', 0.05, 0.012, z0 - zt - 0.06, -0.72 + i * 0.12, 0.818, (z0 + zt) / 2, 0.004);
  k.caixa('lata', 1.4, 0.44, 0.04, 0, 1.095, zt + 0.0, 0.012); k.moldura('lata', 1.28, 0.33, 0.02, 0.012, 0.01, 0, 1.095, zt - 0.02); k.caixa('preto', 0.15, 0.05, 0.02, 0, 1.2, zt - 0.022, 0.01); k.decal('marrua', 0.62, 0.17, 0, 1.06, zt - 0.027, Math.PI);
  k.caixa('plastico', 1.94, 0.26, 0.14, 0, 0.75, zt - 0.07, 0.03); k.caixa('preto', 0.6, 0.12, 0.03, 0, 0.75, zt - 0.14, 0.01); k.decal('placa', 0.38, 0.12, 0, 0.75, zt - 0.158, Math.PI);
  for (const s of [1, -1]) { k.decal('x4', 0.17, 0.09, s * (hx + 0.004), 1.2, zt + 0.32, s * Math.PI / 2); k.decal('marrua', 0.3, 0.075, s * (xo + 0.008), 1.055, -ez, s * Math.PI / 2); }
  k.loft('lata', [[0.68, 1.68], [0.84, 1.68]].map(([z, w]) => ({ z, p: secao(w, 0.98, 1.33, 0.02, 0.003) })), 0.6); k.caixa('plastico', 1.4, 0.012, 0.08, 0, 1.337, 0.82, 0.004);
  k.vidraca({ w: 1.62, y0: 1.32, y1: 1.9, z0: 0.82, z1: 0.52, mat: 'lata', borda: 0.05, limpa: 'baixo', raio: 0.03 });
  k.painel({ x: 0, y: 1.23, z: 0.65, w: 1.6, h: 0.18, mat: 'plastico', rel: 'relogioT', rw: 0.44, rh: 0.13, rx: 0.36 });
  return { hx, cint, piso, zp: 0.74, zt, zc, zg, F, yb: 0.68, lp: 1.7, yt: 1.93, zs: 0.52, lb: 1.62, tomba, zb: -0.13, xs: 0.8, ys: 1.2, arco: 0.52, est: [-0.4, 1.2, zt], ze: z0 - 0.06, janelaT: 1.24, paraC: 'nenhum', banco: 0.1, teto: 'rigido', porta: 1, alarga: xo, cofre: 1.1, janelaUma: 1 };
}

// ---------------------------------------------------------------- Ford / Willys F-75: cabine fechada e caçamba de estribo
function f75(k, e) {
  const hx = 0.8, piso = 0.58, cint = 1.18, ez = e.entre / 2, zt = -2.22, zc = -0.42, zg = 2.02, F = 2.2, yR = e.r0, rx = 0.48, ry = 0.46, a0 = Math.asin((piso - yR) / ry), c = Math.cos(a0) * rx, bx = 0.66, z0 = zc - 0.07, xo = 0.885;
  const lado = caminho(s => { s.moveTo(1.0, piso); s.lineTo(1.0, 0.95); s.lineTo(0.8, 1.1); s.lineTo(0.78, cint); s.lineTo(zc + 0.09, cint); s.lineTo(zc + 0.09, piso); s.lineTo(1.0, piso); });
  k.par(() => {
    k.chapa('lata', lado, hx, 0.03); k.canto('lata', hx - 0.09, zc + 0.09, piso, cint, 0.09, Math.PI / 2);
    // para-lama gordo que nasce na porta e morre no farol
    // para-lama de tampo reto, com quina, e arco de roda achatado
    k.paralama([[0.7, 1.0], [0.78, 1.045], [0.95, 1.06], [1.5, 1.05], [1.9, 1.02], [2.02, 0.985], [2.06, 0.93], [2.06, 0.8], [2.045, 0.66]], [[ez - 0.54, piso], [ez - 0.44, 0.74], [ez - 0.3, 0.865], [ez - 0.12, 0.905], [ez + 0.14, 0.905], [ez + 0.3, 0.86], [ez + 0.42, 0.74], [ez + 0.47, 0.6]], 0.6, xo, 0.045);
    k.placa('lata', 0.4, 0.42, 0.02, 0.02, 0.6, 0.8, 0.99); for (const y of [0.75, 0.785, 0.82]) k.fio('lata', [[hx + 0.002, y, 0.5], [hx + 0.002, y, zc + 0.09]], 0.008, 5);
    k.fio('lata', [[hx + 0.002, 1.04, 0.66], [hx + 0.002, 1.04, zc + 0.09]], 0.012);
    // porta de cabine com maçaneta cromada
    k.risco([[0.66, cint], [0.64, 0.74], [0.56, 0.65], [-0.18, 0.65], [-0.26, 0.74], [-0.26, cint]], hx + 0.004); k.caixa('cromo', 0.022, 0.03, 0.13, hx + 0.014, 1.095, -0.16, 0.01); k.tubo('cromo', [hx, 1.095, -0.12], [hx + 0.02, 1.095, -0.12], 0.018, 10); for (const y of [0.78, 1.1]) k.tubo('lata', [hx + 0.006, y - 0.035, 0.665], [hx + 0.006, y + 0.035, 0.665], 0.012, 8);
    k.caixa('preto', 0.16, 0.03, 0.8, hx + 0.02, 0.5, 0.2, 0.012); for (const z of [0.45, -0.05]) k.tubo('preto', [hx - 0.25, 0.55, z], [hx + 0.02, 0.5, z], 0.015, 6);
    // farol redondo na ponta do para-lama, pisca embaixo
    k.farolR(0.715, 0.87, 2.065, 0.1); k.lanterna(0.775, 0.715, 2.055, 0.03, 'branco', 1);
    k.gancho(0.4, 0.6, F + 0.03); k.caixa('preto', 0.06, 0.09, 0.2, 0.4, 0.56, F - 0.14, 0.01); 
    // caçamba com para-lama por fora e estribo entre a cabine e a roda
    const cb = caminho(s => { s.moveTo(z0, 0.62); s.lineTo(z0, 1.12); s.lineTo(zt + 0.02, 1.12); s.lineTo(zt + 0.02, 0.62); s.lineTo(z0, 0.62); }); k.chapa('lata', cb, bx, 0.025); k.fio('lata', [[bx + 0.002, 1.125, z0], [bx + 0.002, 1.125, zt + 0.02]], 0.022, 8); k.fio('lata', [[bx + 0.002, 0.98, z0 - 0.02], [bx + 0.002, 0.98, zt + 0.04]], 0.009);
    for (const z of [z0 - 0.04, -1.32, zt + 0.06]) k.caixa('lata', 0.03, 0.48, 0.05, bx + 0.012, 0.87, z, 0.008); for (const z of [z0 - 0.2, -1.0, -1.7]) k.fio('ferro', [[bx + 0.03, 1.05, z], [bx + 0.06, 1.03, z], [bx + 0.03, 1.01, z]], 0.006, 5);
    k.paralama([[-ez - 0.6, 0.6], [-ez - 0.56, 0.75], [-ez - 0.42, 0.9], [-ez - 0.2, 0.97], [-ez + 0.12, 0.975], [-ez + 0.36, 0.91], [-ez + 0.52, 0.76], [-ez + 0.58, 0.6]], [[-ez - 0.46, 0.6], [-ez - 0.38, 0.72], [-ez - 0.22, yR + 0.42], [-ez, yR + 0.46], [-ez + 0.22, yR + 0.42], [-ez + 0.38, 0.72], [-ez + 0.46, 0.6]], bx - 0.03, xo, 0.07);
    k.caixa('preto', 0.17, 0.025, 0.3, bx + 0.1, 0.62, z0 - 0.15, 0.006); k.caixa('lata', 0.2, 0.26, 0.92, bx - 0.1, 0.84, -ez, 0.03);
    k.lanterna(bx + 0.07, 0.78, zt + 0.03, 0.045); k.lanterna(bx + 0.07, 0.68, zt + 0.03, 0.03, 'ambar'); k.caixa('preto', 0.05, 0.2, 0.02, bx + 0.05, 0.73, zt + 0.05, 0.006); k.caixa('preto', 0.36, 0.09, 0.05, 0.5, 0.56, zt - 0.07, 0.01);
    k.fio('ferro', [[bx - 0.02, 1.08, zt + 0.02], [bx - 0.1, 0.98, zt - 0.02], [bx - 0.12, 0.86, zt - 0.02]], 0.006, 5); k.espelho([hx, 1.02, 0.6], [hx + 0.2, 1.42, 0.66], 0);
  });
  // capô: redondo, alto no meio, com friso
  k.loft('lata', [[0.74, 1.38, 1.2], [1.1, 1.3, 1.195], [1.5, 1.2, 1.18], [1.84, 1.1, 1.16], [1.95, 1.07, 1.145], [1.985, 1.05, 1.125], [1.99, 1.03, 1.1]].map(([z, w, t]) => ({ z, p: secao(w, 1.03, t, 0.05, 0.03, 0.014) })), 0.6); k.caixa('radiador', 0.96, 0.05, 0.03, 0, 1.075, 1.965, 0.004); k.caixa('lata', 1.02, 0.018, 0.1, 0, 1.108, 1.955, 0.008);
  k.loft('lata', [[0.8, 1.052], [1.5, 1.05], [1.9, 1.022], [2.02, 0.992], [2.05, 0.95]].map(([z, y]) => ({ z, p: [[0.64, y - 0.2], [0.64, y], [0.3, y + 0.004], [-0.3, y + 0.004], [-0.64, y], [-0.64, y - 0.2]] })), 0.5);
  k.loft('lata', [[0.62, 1.54], [0.77, 1.5]].map(([z, w]) => ({ z, p: secao(w, 0.96, 1.2, 0.07, 0.012) })), 0.6); k.caixa('plastico', 0.5, 0.012, 0.07, 0, 1.206, 0.71, 0.004); 
  // cara brasileira: duas telas claras que deixam um "V" de lata no meio
  { const S = caminho(s => { s.moveTo(-0.63, 0.66); s.lineTo(-0.63, 0.99); s.lineTo(0.63, 0.99); s.lineTo(0.63, 0.66); s.closePath(); });
    for (const s of [1, -1]) { const h = new THREE.Path(), p = [[0.125, 0.945], [0.05, 0.735], [0.545, 0.735], [0.5, 0.945]].map(([x, y]) => [x * s, y]); h.moveTo(...p[0]); for (const q of p.slice(1)) h.lineTo(...q); h.closePath(); S.holes.push(h); }
    k.frente('lata', S, 2.045, 0.024); k.caixa('radiador', 1.16, 0.26, 0.02, 0, 0.84, 1.985, 0);
    k.par(() => { k.fio('lata', [[0.125, 0.945], [0.05, 0.735], [0.545, 0.735], [0.5, 0.945], [0.125, 0.945]].map(([x, y]) => [x, y, 2.068]), 0.011, 6); for (let i = 0; i < 9; i++) { const y = 0.752 + i * 0.022, f = (y - 0.735) / 0.21; k.tubo('creme', [0.05 + f * 0.075, y, 2.04], [0.545 - f * 0.045, y, 2.04], 0.0042, 4); } for (let i = 0; i < 20; i++) { const x = 0.075 + i * 0.024, a = x < 0.125 ? 0.735 + (x - 0.05) / 0.075 * 0.21 : 0.945, b = x > 0.5 ? 0.945 - (x - 0.5) / 0.045 * 0.21 : 0.945; k.tubo('creme', [x, 0.735, 2.036], [x, Math.min(a, b), 2.036], 0.0036, 4); } }); }
  if (e.m.parachoque === 'pc0') { choque(k, 'creme', 0.9, 2.0, F, 0.535, 0.665, 0.5, 0.03); k.par(() => { for (const x of [0.3, 0.7]) k.tubo('ferro', [x, 0.6, F - 0.03], [x, 0.6, F + (x > 0.5 ? -0.012 : 0.036)], 0.014, 8); }); } k.decal('placa', 0.38, 0.12, 0, 0.6, F + 0.03);
  // fundo da cabine, assoalho e tampa da caçamba
  k.placa('lata', 1.42, cint - piso, 0.01, 0.02, 0, (cint + piso) / 2, zc + 0.012); k.caixa('lata', bx * 2 - 0.02, 0.5, 0.025, 0, 0.87, z0 - 0.01, 0.006); k.caixa('ferro', bx * 2 - 0.04, 0.025, z0 - zt - 0.03, 0, 0.71, (z0 + zt) / 2, 0.004); for (let i = 0; i < 9; i++) k.caixa('ferro', 0.03, 0.012, z0 - zt - 0.06, -0.52 + i * 0.13, 0.728, (z0 + zt) / 2, 0.004);
  k.caixa('lata', bx * 2 - 0.03, 0.44, 0.03, 0, 0.9, zt + 0.01, 0.01); k.placa('lata', 1.1, 0.3, 0.02, 0.016, 0, 0.9, zt - 0.01); k.decal('ford', 0.62, 0.17, 0, 0.92, zt - 0.026, Math.PI); k.decal('placa', 0.4, 0.13, -0.38, 0.6, zt - 0.1, Math.PI);
  // carga: caixa térmica e lona enrolada
  k.caixa('xadrez', 0.4, 0.28, 0.5, 0.3, 0.87, zt + 0.42, 0.03); k.caixa('creme', 0.42, 0.06, 0.52, 0.3, 1.03, zt + 0.42, 0.02); k.tubo('lona', [-0.5, 0.83, zt + 0.25], [-0.5, 0.83, z0 - 0.5], 0.1, 14); for (const z of [zt + 0.5, z0 - 0.8]) k.tubo('preto', [-0.5, 0.83, z], [-0.5, 0.83, z + 0.03], 0.104, 14);
  k.vidraca({ w: 1.46, y0: 1.2, y1: 1.76, z0: 0.72, z1: 0.5, mat: 'lata', borda: 0.045, limpa: 'baixo', raio: 0.09 });
  k.painel({ x: 0, y: 1.1, z: 0.6, w: 1.42, h: 0.17, mat: 'lata', rel: 'relogioW', rw: 0.38, rh: 0.15, rx: 0.36 });
  return { hx, cint, piso, zp: 0.68, zt, zc, zg, F, yb: 0.6, lp: 1.6, yt: 1.79, zs: 0.5, lb: 1.46, tomba: 0.13, zb: -0.28, xs: 0.62, ys: 1.12, arco: 0.48, est: [-0.02, 1.08, zt], ze: z0 - 0.06, paraC: 'nenhum', banco: 0.0, teto: 'rigido', porta: 1, corTeto: 'lata', alarga: xo, cofre: 1.0, redondo: 1, janelaUma: 1 };
}

// ---------------------------------------------------------------- picapes de cabine dupla
// lateral inteira com o arco da frente e o canto da cabine comido pela roda de trás, caçamba, portas, bancos e fundo
export const dupla = (k, e, D) => {
  const { hx, piso, cint, ez, zt, zc, yR, rx, ry, nariz, linha, borda, pb } = D, a0 = Math.asin((piso - yR) / ry), c = Math.cos(a0) * rx, solta = zc + ez > rx * 0.96, t1 = Math.acos(Math.min(1, (zc + ez) / rx)), y1 = yR + Math.sin(t1) * ry, z0 = zc - 0.022, t0 = Math.acos(Math.min(1, (z0 + ez) / rx)), ab = Math.asin((pb - yR) / ry), cb = Math.cos(ab) * rx, an = Math.asin((nariz[0][1] - yR) / ry);
  const lado = caminho(s => { s.moveTo(...nariz[0]); for (const p of nariz.slice(1)) s.lineTo(...p); for (const p of linha) s.lineTo(...p); s.lineTo(zc, cint); if (solta) s.lineTo(zc, piso); else { s.lineTo(zc, y1); s.absellipse(-ez, yR, rx, ry, t1, a0, true); } s.lineTo(ez - c, piso); s.absellipse(ez, yR, rx, ry, Math.PI - a0, an, true); s.closePath(); });
  const cama = caminho(s => { s.moveTo(z0, borda); s.lineTo(zt, borda); s.lineTo(zt, pb); s.lineTo(-ez - cb, pb); s.absellipse(-ez, yR, rx, ry, Math.PI - ab, solta ? ab : t0, true); if (solta) s.lineTo(z0, pb); s.closePath(); });
  k.par(() => {
    k.chapa('lata', lado, hx, 0.03); k.chapa('lata', cama, hx, 0.03);
    // portas: a de trás acompanha a roda
    const zp = D.porta, zm = D.meio, zf = zc + 0.1; k.risco([[zp, cint - 0.01], [zp + 0.015, piso + 0.09], [zp - 0.03, piso + 0.035], [zm + 0.03, piso + 0.035], [zm, piso + 0.07], [zm, cint - 0.01]], hx + 0.004); k.risco(solta ? [[zm - 0.012, piso + 0.05], [zf, piso + 0.05], [zf - 0.03, piso + 0.12], [zf - 0.03, cint - 0.01]] : [[zm - 0.012, piso + 0.05], [zf + 0.2, piso + 0.05], [zf + 0.09, piso + 0.13], [zf, piso + 0.29], [zf, cint - 0.01]], hx + 0.004);
    for (const z of [zm + 0.13, zf + 0.13]) { k.placa('radiador', 0.13, 0.062, 0.022, 0.008, hx + 0.003, D.maca, z, Math.PI / 2); k.caixa(D.puxa, 0.02, 0.028, 0.125, hx + 0.015, D.maca + 0.006, z, 0.009); }
    // beirada da caçamba, forro das rodas e degrau de encosto
    k.fio('lata', [[hx - 0.008, borda, z0 + 0.002], [hx - 0.008, borda, zt + 0.002]], 0.02, 8); k.caixa('plastico', 0.05, 0.012, z0 - zt - 0.04, hx - 0.03, borda + 0.018, (z0 + zt) / 2, 0.005); k.caixa('lata', 0.2, 0.26, 0.9, hx - 0.13, 0.78, -ez, 0.05);
    k.caixa('plastico', 0.02, 0.24, 0.03, hx - 0.08, 0.5, -ez - rx - 0.02, 0.004); // lameira
    // banco de trás
    k.caixa('couro', 0.6, 0.13, 0.42, 0.33, piso + 0.29, zc + 0.36, 0.05); { const g = new THREE.BoxGeometry(0.62, 0.5, 0.11); g.rotateX(-0.14); g.translate(0.33, piso + 0.56, zc + 0.15); k.bota('couro', g); } k.caixa('couro', 0.26, 0.15, 0.08, 0.36, piso + 0.88, zc + 0.12, 0.04);
  });
  // fundo da cabine, assoalho e parede da caçamba
  k.placa('lata', hx * 2 - 0.06, cint - 0.6, 0.02, 0.02, 0, (cint + 0.6) / 2, zc + 0.012); k.caixa('lata', hx * 2 - 0.06, borda - 0.62, 0.025, 0, (borda + 0.62) / 2, z0 - 0.02, 0.006); k.caixa('ferro', hx * 2 - 0.06, 0.025, z0 - zt - 0.04, 0, 0.65, (z0 + zt) / 2, 0.004); for (let i = 0; i < 11; i++) k.caixa('ferro', 0.035, 0.014, z0 - zt - 0.08, -0.6 + i * 0.12, 0.668, (z0 + zt) / 2, 0.004);
};
// capô concha que cobre os para-lamas: S = [z, y da beirada, meia largura, altura do meio]
export const concha = (k, L) => k.loft('lata', L.map(([z, y, w, a, q = 0.05]) => { const m = [[w, y - q], [w - 0.002, y - q / 2], [w - 0.018, y], [w - 0.06, y + 0.014], [w - 0.15, y + 0.024 + a * 0.3], [w * 0.55, y + 0.034 + a * 0.75], [w * 0.38, y + 0.038 + a], [0, y + 0.045 + a]]; return { z, p: [...m, ...m.slice(0, -1).reverse().map(([x, q]) => [-x, q])] }; }), 0.7);
// para-choque moldado, visto de cima, com a ponta virando até a roda
export const moldado = (k, m, X, z0, z1, y0, y1, reto, b) => { const P = caminho(s => { s.moveTo(-X, z0); s.lineTo(-X, z1 - 0.2); s.quadraticCurveTo(-X + 0.01, z1 - 0.055, -reto, z1 - 0.02); s.quadraticCurveTo(-reto * 0.6, z1, -reto * 0.4, z1); s.lineTo(reto * 0.4, z1); s.quadraticCurveTo(reto * 0.6, z1, reto, z1 - 0.02); s.quadraticCurveTo(X - 0.01, z1 - 0.055, X, z1 - 0.2); s.lineTo(X, z0); s.closePath(); }), g = new THREE.ExtrudeGeometry(P, { depth: y1 - y0 - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 4, curveSegments: 12 }); g.rotateX(Math.PI / 2); g.translate(0, y1 - b, 0); k.bota(m, g); };

// Toyota Hilux SR5 cabine dupla de 1998: farol deitado com pisca na quina, grade de barras e para-choque cromado
function hilux(k, e) {
  const hx = 0.79, piso = 0.5, cint = 1.13, ez = e.entre / 2, zt = -2.5, zc = -1.06, zg = 2.1, F = 2.23, yR = e.r0 + 0.01, rx = 0.465, ry = 0.445, xo = 0.848, R = 0.12;
  const a0 = Math.asin((piso - yR) / ry), c = Math.cos(a0) * rx, pc0 = e.m.parachoque === 'pc0';
  dupla(k, e, { hx, piso, cint, ez, zt, zc, yR, rx, ry, borda: 1.12, pb: 0.56, porta: 0.86, meio: -0.17, maca: 0.955, puxa: 'preto', nariz: [[zg - R, 0.62], [zg - R, 0.925]], linha: [[1.7, 0.965], [1.02, 1.02], [0.94, cint]] });
  k.par(() => {
    // alargador de quina arredondada na cor do carro
    for (const z of [ez, -ez]) k.aba('lata', z, yR, [[hx - 0.004, rx + 0.09, ry + 0.085], [hx + 0.03, rx + 0.08, ry + 0.076], [xo - 0.008, rx + 0.06, ry + 0.056], [xo, rx + 0.03, ry + 0.027], [xo - 0.004, rx - 0.006, ry - 0.006], [hx - 0.02, rx - 0.012, ry - 0.012]], z > 0 ? a0 : 0.42, z > 0 ? 0.62 : a0);
    // friso com filete cromado, vinco e faixa de baixo
    for (const [a, b] of [[0.85, -0.16], [-0.185, -0.94], [-1.95, zt + 0.02]]) { const n = Math.min(b, a); k.caixa('plastico', 0.022, 0.05, a - n - 0.012, hx + 0.008, 0.765, (a + n) / 2, 0.007); k.caixa('cromo', 0.006, 0.012, a - n - 0.02, hx + 0.02, 0.772, (a + n) / 2, 0.002); }
    for (const [a, b] of [[1.02, -0.17], [-0.19, zc + 0.02], [zc - 0.05, zt + 0.02]]) k.fio('lata', [[hx + 0.001, 1.03, a], [hx + 0.001, 1.03, b]], 0.0075);
    // estribo largo de alumínio
    k.caixa('prata', 0.15, 0.03, 2 * (ez - c) - 0.1, hx + 0.02, 0.43, 0, 0.012); for (let i = 0; i < 4; i++) k.caixa('plastico', 0.012, 0.006, 2 * (ez - c) - 0.2, hx - 0.02 + i * 0.028, 0.447, 0, 0.002); for (const z of [0.7, 0, -0.7]) k.tubo('preto', [hx - 0.3, 0.47, z], [hx, 0.43, z], 0.014, 6);
    // quina da frente: farol, pisca âmbar que dobra para o lado e aro cromado
    k.canto('lata', hx - R, zg - R, 0.62, 0.8, R, 0); k.canto('ambar', hx - R - 0.002, zg - R, 0.8, 0.95, R, 0); k.canto('lata', hx - R, zg - R, 0.948, 0.965, R, 0); k.caixa('ambar', 0.012, 0.13, 0.05, hx - 0.002, 0.875, zg - R - 0.015, 0.004);
    k.farolQ(0.545, 0.875, zg + 0.004, 0.225, 0.145, 'cromo', 0.02); k.caixa('cromo', 0.27, 0.014, 0.02, 0.55, 0.794, zg + 0.008, 0.004); k.caixa('cromo', 0.02, 0.17, 0.03, 0.412, 0.876, zg + 0.008, 0.005);
    if (pc0) { k.placa('ambar', 0.19, 0.062, 0.012, 0.014, 0.55, 0.665, F + 0.002); k.moldura('preto', 0.21, 0.08, 0.016, 0.01, 0.01, 0.55, 0.665, F + 0.002); }
    k.gancho(0.36, 0.5, F - 0.06); k.caixa('preto', 0.05, 0.1, 0.24, 0.36, 0.53, F - 0.2, 0.01);
    // retrovisor cromado
    k.fio('plastico', [[hx - 0.01, 1.17, 0.74], [hx + 0.06, 1.18, 0.75]], 0.03, 8); k.caixa('cromo', 0.21, 0.135, 0.085, hx + 0.14, 1.215, 0.76, 0.035); k.placa('vidroE', 0.18, 0.105, 0.02, 0.006, hx + 0.14, 1.215, 0.714);
    // lanterna em pé na quina da caçamba e para-choque de degrau
    k.caixa('freio', 0.105, 0.13, 0.06, hx - 0.042, 1.0, zt + 0.02, 0.012); k.caixa('ambar', 0.105, 0.075, 0.06, hx - 0.042, 0.893, zt + 0.02, 0.01); k.caixa('branco', 0.105, 0.065, 0.06, hx - 0.042, 0.82, zt + 0.02, 0.01); k.caixa('lata', 0.09, 0.2, 0.03, hx - 0.05, 0.68, zt + 0.012, 0.01);
    k.caixa('cromo', 0.5, 0.13, 0.13, 0.55, 0.56, zt - 0.09, 0.03); k.caixa('plastico', 0.44, 0.01, 0.1, 0.55, 0.628, zt - 0.09, 0.004); k.caixa('ferro', 0.05, 0.08, 0.2, 0.4, 0.56, zt + 0.02, 0.01);
    // santo-antônio cromado
    k.fio('cromo', [[0.66, 1.13, zc - 0.12], [0.62, 1.52, zc - 0.13], [0.52, 1.6, zc - 0.13], [0, 1.61, zc - 0.13]], 0.03, 10); k.fio('cromo', [[0.6, 1.55, zc - 0.13], [0.64, 1.4, zc - 0.3], [0.67, 1.13, zc - 0.42]], 0.026, 10); k.caixa('cromo', 0.09, 0.025, 0.42, 0.68, 1.143, zc - 0.27, 0.01);
    for (const [z, y] of [[-1.7, 1.02], [-2.3, 1.02]]) k.fio('ferro', [[hx - 0.045, y, z], [hx - 0.075, y - 0.02, z], [hx - 0.045, y - 0.05, z]], 0.006, 5);
  });
  // capô reto com dois vincos
  concha(k, [[1.0, 1.05, hx - 0.006, 0.03], [1.35, 1.025, hx - 0.006, 0.03], [1.7, 0.99, hx - 0.01, 0.026], [1.92, 0.98, hx - 0.006, 0.02, 0.03], [2.04, 0.978, hx - 0.014, 0.006, 0.022], [2.08, 0.975, hx - 0.05, -0.006, 0.02], [2.105, 0.97, hx - 0.1, -0.02, 0.016], [2.118, 0.962, hx - 0.13, -0.034, 0.01]]);
  for (const s of [1, -1]) k.fio('lata', [[s * 0.36, 1.112, 1.05], [s * 0.35, 1.088, 1.4], [s * 0.34, 1.05, 1.75], [s * 0.33, 1.005, 2.0]], 0.006);
  k.loft('lata', [[0.9, 1.5], [1.03, 1.48]].map(([z, w]) => ({ z, p: secao(w, 0.95, 1.125, 0.07, 0.012) })), 0.6); k.caixa('plastico', 1.24, 0.012, 0.09, 0, 1.132, 0.97, 0.004); k.caixa('preto', 1.3, 0.24, 0.05, 0, 0.79, zg - 0.05, 0);
  // grade preta de barras deitadas com aro cromado e o emblema no meio
  k.placa('radiador', 0.78, 0.17, 0.02, 0.02, 0, 0.876, zg - 0.006); for (let i = 0; i < 4; i++) k.caixa('plastico', 0.76, 0.014, 0.03, 0, 0.822 + i * 0.036, zg + 0.008, 0.004); for (const x of [-0.19, 0.19]) k.caixa('plastico', 0.012, 0.15, 0.02, x, 0.876, zg + 0.004, 0.003);
  k.moldura('cromo', 0.81, 0.188, 0.022, 0.016, 0.02, 0, 0.876, zg + 0.014); k.placa('plastico', 0.15, 0.13, 0.05, 0.012, 0, 0.876, zg + 0.018); k.decal('emblemaT', 0.15, 0.105, 0, 0.876, zg + 0.032);
  if (pc0) { moldado(k, 'cromo', hx + 0.035, zg - 0.36, F, 0.585, 0.745, 0.6, 0.026); k.caixa('plastico', 1.2, 0.012, 0.1, 0, 0.75, F - 0.09, 0.004); k.caixa('preto', 0.52, 0.055, 0.02, 0, 0.62, F - 0.004, 0.01); } else k.caixa('preto', 1.2, 0.14, 0.1, 0, 0.66, zg - 0.04, 0.02);
  { const g = new THREE.BoxGeometry(0.9, 0.012, 0.4); g.rotateX(-0.62); g.translate(0, 0.45, F - 0.3); k.bota('preto', g); for (let i = 0; i < 5; i++) { const q = new THREE.BoxGeometry(0.1, 0.02, 0.05); q.rotateX(-0.62); q.translate(-0.3 + i * 0.15, 0.468, F - 0.29); k.bota('radiador', q); } k.caixa('preto', 1.1, 0.05, 0.05, 0, 0.545, F - 0.12, 0.01); }
  k.decal('placa', 0.38, 0.12, 0, 0.655, F + 0.012);
  // tampa com TOYOTA
  k.caixa('lata', hx * 2 - 0.2, 0.46, 0.035, 0, 0.885, zt + 0.012, 0.012); k.placa('lata', 1.16, 0.25, 0.03, 0.012, 0, 0.9, zt - 0.006); k.decal('toyotaB', 0.74, 0.165, 0, 0.9, zt - 0.015, Math.PI); k.placa('radiador', 0.17, 0.06, 0.012, 0.012, 0, 1.07, zt - 0.006); k.caixa('preto', 0.13, 0.02, 0.02, 0, 1.075, zt - 0.016, 0.006); k.decal('placa', 0.4, 0.13, 0, 0.58, zt - 0.165, Math.PI); k.decal('sr5', 0.13, 0.06, -0.5, 1.055, zt - 0.007, Math.PI);
  for (const s of [1, -1]) { k.decal('hilux', 0.17, 0.033, s * (hx + 0.006), 0.955, 0.985, s * Math.PI / 2); k.decal('sr5', 0.085, 0.036, s * (hx + 0.006), 0.915, 0.985, s * Math.PI / 2); }
  k.caixa('xadrez', 0.44, 0.3, 0.6, 0.28, 0.83, -2.05, 0.03); k.caixa('creme', 0.46, 0.06, 0.62, 0.28, 1.0, -2.05, 0.02); k.tubo('lona', [-0.44, 0.78, -2.35], [-0.44, 0.78, -1.45], 0.1, 14);
  k.vidraca({ w: 1.44, y0: 1.12, y1: 1.71, z0: 0.97, z1: 0.4, mat: 'lata', borda: 0.045, limpa: 'baixo', raio: 0.09 });
  k.painel({ x: 0, y: 1.05, z: 0.76, w: 1.42, h: 0.2, mat: 'plastico', rel: 'relogioS', rw: 0.4, rh: 0.12, rx: 0.36 });
  return { hx, cint, piso, zp: 0.86, zt, zc, zg, F, yb: 0.66, lp: 1.5, yt: 1.735, zs: 0.4, lb: 1.44, tomba: 0.12, zb: -0.17, xs: 0.74, ys: 1.0, arco: 0.46, est: [0, 0.5, zt], estBaixo: -2.12, janelaT: 1.16, paraC: 'nenhum', banco: 0.02, teto: 'rigido', porta: 1, corTeto: 'lata', alarga: xo, cofre: 0.92, janelaUma: 1, redondo: 1, liso: 1, coluna: 0.13 };
}

// Mitsubishi L200 Outdoor HPE de 2007: farol duplo em moldura grafite, grade de tela com os três diamantes e abas largas
function l200(k, e) {
  const hx = 0.815, piso = 0.52, cint = 1.17, ez = e.entre / 2, zt = -2.54, zc = -1.09, zg = 2.17, F = 2.3, yR = e.r0 + 0.01, rx = 0.475, ry = 0.455, xo = 0.89, R = 0.16;
  const a0 = Math.asin((piso - yR) / ry), c = Math.cos(a0) * rx, pc0 = e.m.parachoque === 'pc0'; k.M.grafite.color.set('#5d6163');
  dupla(k, e, { hx, piso, cint, ez, zt, zc, yR, rx, ry, borda: 1.15, pb: 0.6, porta: 0.9, meio: -0.16, maca: 0.99, puxa: 'lata', nariz: [[zg - 0.24, 0.72], [zg - 0.24, 0.965]], linha: [[1.62, 1.015], [1.06, 1.065], [0.97, cint]] });
  k.par(() => {
    // abas grafite, largas e gordas
    for (const z of [ez, -ez]) k.aba('grafite', z, yR, [[hx - 0.004, rx + 0.115, ry + 0.11], [hx + 0.028, rx + 0.108, ry + 0.103], [xo - 0.018, rx + 0.085, ry + 0.082], [xo, rx + 0.05, ry + 0.048], [xo, rx + 0.02, ry + 0.018], [xo - 0.008, rx - 0.008, ry - 0.008], [hx - 0.02, rx - 0.014, ry - 0.014]], z > 0 ? a0 - 0.1 : 0.3, z > 0 ? 0.42 : a0 - 0.1);
    // friso grafite, vinco alto e estribo oval
    for (const [a, b] of [[0.89, -0.15], [-0.175, -0.93], [-2.08, zt + 0.03]]) k.caixa('grafite', 0.028, 0.085, a - b - 0.012, hx + 0.01, 0.77, (a + b) / 2, 0.01);
    for (const [a, b] of [[1.05, -0.16], [-0.18, zc + 0.02], [zc - 0.05, zt + 0.02]]) k.fio('lata', [[hx + 0.001, 1.075, a], [hx + 0.001, 1.075, b]], 0.008);
    k.fio('preto', [[hx - 0.16, 0.45, ez - c - 0.02], [hx + 0.05, 0.415, ez - c - 0.14], [hx + 0.05, 0.415, -ez + c + 0.14], [hx - 0.16, 0.45, -ez + c + 0.02]], 0.036, 12); k.caixa('plastico', 0.07, 0.01, 1.3, hx + 0.05, 0.45, 0, 0.004);
    k.caixa('ambar', 0.016, 0.034, 0.075, hx + 0.008, 0.95, 1.0, 0.008);
    // farol: moldura grafite inclinada, redondo grande por fora e pequeno por dentro
    face(k, 0.585, zg - 0.045, 0.34, () => {
      const T = poli([[-0.2, 0.81], [0.17, 0.805], [0.195, 0.84], [0.195, 0.965], [0.17, 0.99], [-0.12, 0.99], [-0.2, 0.86]]); k.frente('lata', T, -0.02, 0.02); k.frente('grafite', poli([[-0.185, 0.828], [0.16, 0.822], [0.18, 0.848], [0.18, 0.95], [0.155, 0.974], [-0.11, 0.974], [-0.185, 0.855]]), -0.004, 0.022);
      k.farolR(0.095, 0.898, 0.016, 0.068, 'grafite'); k.farolR(-0.06, 0.885, 0.016, 0.047, 'cromo');
    });
    k.canto('lata', hx - R, zg - 0.05 - R - 0.05, 0.72, 0.985, R, 0); k.canto('grafite', hx - R - 0.004, zg - 0.05 - R - 0.045, 0.835, 0.98, R, 0.5);
    // neblina, ganchos
    if (pc0) face(k, 0.62, F - 0.04, 0.2, () => { k.farolR(0, 0.655, 0.0, 0.05, 'preto'); });
    k.gancho(0.36, 0.47, F - 0.1); k.caixa('preto', 0.05, 0.1, 0.24, 0.36, 0.5, F - 0.25, 0.01);
    // retrovisor
    k.fio('plastico', [[hx - 0.01, 1.2, 0.8], [hx + 0.06, 1.215, 0.81]], 0.032, 8); k.caixa('lata', 0.19, 0.17, 0.1, hx + 0.13, 1.26, 0.82, 0.045); k.placa('cromo', 0.155, 0.13, 0.02, 0.006, hx + 0.13, 1.26, 0.767);
    // lanterna de dois redondos em moldura grafite
    k.caixa('grafite', 0.135, 0.34, 0.06, hx - 0.052, 0.96, zt + 0.018, 0.02); k.caixa('lata', 0.13, 0.2, 0.035, hx - 0.06, 0.72, zt + 0.014, 0.01); k.lanterna(hx - 0.06, 1.045, zt - 0.014, 0.055); k.lanterna(hx - 0.06, 0.915, zt - 0.014, 0.055, 'branco'); k.lanterna(hx - 0.06, 0.915, zt - 0.02, 0.026, 'ambar');
    k.caixa('branco', 0.13, 0.045, 0.02, 0.56, 0.625, zt - 0.158, 0.006); k.caixa('freio', 0.06, 0.045, 0.022, 0.655, 0.625, zt - 0.158, 0.006);
    // rack atrás da cabine
    k.fio('grafite', [[0.7, 1.16, zc - 0.1], [0.62, 1.54, zc - 0.12], [0.54, 1.6, zc - 0.12], [0, 1.61, zc - 0.12]], 0.034, 10); k.fio('grafite', [[0.62, 1.52, zc - 0.12], [0.7, 1.17, zc - 0.44]], 0.03, 10); k.caixa('grafite', 0.09, 0.028, 0.44, 0.7, 1.176, zc - 0.27, 0.01);
    for (const z of [-1.7, -2.3]) k.fio('ferro', [[hx - 0.045, 1.04, z], [hx - 0.075, 1.02, z], [hx - 0.045, 0.99, z]], 0.006, 5);
  });
  // capô arredondado, com ressalto em V e a tomada de ar
  concha(k, [[1.05, 1.09, hx - 0.006, 0.045], [1.4, 1.065, hx - 0.008, 0.045], [1.7, 1.035, hx - 0.01, 0.04], [1.9, 1.015, hx - 0.016, 0.03, 0.045], [2.03, 1.005, hx - 0.04, 0.018, 0.035], [2.1, 1.0, hx - 0.15, 0.008, 0.028], [2.15, 0.997, hx - 0.28, -0.004, 0.024], [2.19, 0.99, hx - 0.38, -0.018, 0.02], [2.21, 0.975, hx - 0.4, -0.034, 0.01]]);
  for (const s of [1, -1]) k.fio('lata', [[s * 0.52, 1.128, 1.08], [s * 0.46, 1.112, 1.5], [s * 0.4, 1.07, 1.85], [s * 0.34, 1.02, 2.1]], 0.009);
  { const Q = (z, w, y, h) => ({ z, p: [[-w, y], [-w * 0.86, y + h * 0.8], [-w * 0.6, y + h], [0, y + h * 1.06], [w * 0.6, y + h], [w * 0.86, y + h * 0.8], [w, y]].reverse().map(([x, q]) => [x + 0.2, q]) }); k.loft('lata', [Q(1.46, 0.13, 1.115, 0.004), Q(1.6, 0.145, 1.1, 0.03), Q(1.74, 0.155, 1.078, 0.052), Q(1.8, 0.155, 1.066, 0.052)], 0.8); k.placa('radiador', 0.26, 0.036, 0.016, 0.014, 0.2, 1.092, 1.8); }
  k.loft('lata', [[0.94, 1.54], [1.08, 1.52]].map(([z, w]) => ({ z, p: secao(w, 0.98, 1.17, 0.08, 0.012) })), 0.6); k.caixa('plastico', 1.26, 0.012, 0.1, 0, 1.177, 1.02, 0.004); k.caixa('preto', 1.1, 0.3, 0.05, 0, 0.8, zg - 0.14, 0);
  // grade: moldura na cor do carro que mergulha no para-choque, tela preta e três diamantes
  { const fora = [[-0.42, 0.985], [0.42, 0.985], [0.41, 0.9], [0.35, 0.8], [0.26, 0.765], [-0.26, 0.765], [-0.35, 0.8], [-0.41, 0.9]], dentro = [[-0.37, 0.95], [-0.36, 0.9], [-0.31, 0.822], [-0.24, 0.8], [0.24, 0.8], [0.31, 0.822], [0.36, 0.9], [0.37, 0.95]], S = poli(fora), h = new THREE.Path(); dentro.forEach(([x, y], i) => i ? h.lineTo(x, y) : h.moveTo(x, y)); h.closePath(); S.holes.push(h); k.frente('lata', S, zg - 0.005, 0.045); k.fio('preto', [...dentro, dentro[0]].map(([x, y]) => [x, y, zg + 0.034]), 0.008, 6);
    k.caixa('radiador', 0.78, 0.19, 0.01, 0, 0.878, zg - 0.004, 0); k.decal('tela', 0.76, 0.16, 0, 0.876, zg + 0.008); k.caixa('lata', 0.7, 0.012, 0.03, 0, 0.955, zg + 0.02, 0.004); k.decal('mitsu', 0.13, 0.1144, 0, 0.878, zg + 0.046); }
  if (pc0) {
    moldado(k, 'grafite', xo - 0.012, ez + 0.4, F, 0.555, 0.8, 0.62, 0.035); k.placa('radiador', 0.74, 0.11, 0.03, 0.02, 0, 0.665, F - 0.004); k.moldura('grafite', 0.78, 0.15, 0.04, 0.02, 0.02, 0, 0.665, F); 
    { const g = new THREE.BoxGeometry(0.86, 0.02, 0.24); g.rotateX(-0.75); g.translate(0, 0.485, F - 0.09); k.bota('preto', g); k.caixa('preto', 0.92, 0.05, 0.06, 0, 0.565, F - 0.02, 0.018); for (let i = 0; i < 4; i++) k.caixa('radiador', 0.1, 0.028, 0.02, -0.27 + i * 0.18, 0.567, F + 0.006, 0.006); }
  } else k.caixa('preto', 1.3, 0.2, 0.1, 0, 0.67, zg - 0.08, 0.02);
  k.decal('placa', 0.38, 0.12, 0, 0.665, F + 0.022);
  // tampa e para-choque de trás
  k.caixa('lata', hx * 2 - 0.25, 0.46, 0.035, 0, 0.92, zt + 0.012, 0.012); k.fio('lata', [[-0.66, 1.0, zt - 0.008], [0.66, 1.0, zt - 0.008]], 0.009); k.placa('radiador', 0.19, 0.075, 0.02, 0.012, 0, 1.08, zt - 0.006); k.caixa('lata', 0.14, 0.024, 0.02, 0, 1.088, zt - 0.016, 0.006); k.decal('mitsu', 0.1, 0.088, 0, 0.93, zt - 0.009, Math.PI); k.decal('l200', 0.24, 0.06, -0.48, 0.95, zt - 0.009, Math.PI); k.decal('outdoor', 0.3, 0.047, 0.45, 0.94, zt - 0.009, Math.PI);
  { const n = k.P.grafite.length; choque(k, 'grafite', hx + 0.05, 0, 0.17, 0.53, 0.69, 0.66, 0.025); for (const g of k.P.grafite.slice(n)) { g.rotateY(Math.PI); g.translate(0, 0, zt + 0.02); } } k.caixa('plastico', 1.0, 0.01, 0.1, 0, 0.695, zt - 0.09, 0.004); k.decal('placa', 0.4, 0.13, 0, 0.6, zt - 0.156, Math.PI);
  for (const s of [1, -1]) k.decal('outdoor', 0.36, 0.057, s * (hx + 0.0255), 0.77, 0.42, s * Math.PI / 2);
  k.caixa('verde', 0.2, 0.36, 0.42, 0.48, 0.86, -1.95, 0.03); k.caixa('verde', 0.2, 0.36, 0.42, 0.24, 0.86, -1.95, 0.03); k.caixa('lona', 0.6, 0.26, 0.5, -0.32, 0.8, -2.1, 0.09);
  k.vidraca({ w: 1.48, y0: 1.16, y1: 1.75, z0: 1.02, z1: 0.42, mat: 'lata', borda: 0.045, limpa: 'baixo', raio: 0.11 });
  k.painel({ x: 0, y: 1.08, z: 0.8, w: 1.46, h: 0.2, mat: 'plastico', rel: 'relogioS', rw: 0.4, rh: 0.12, rx: 0.36 });
  return { hx, cint, piso, zp: 0.9, zt, zc, zg, F, yb: 0.67, lp: 1.6, yt: 1.775, zs: 0.42, lb: 1.48, tomba: 0.14, zb: -0.16, xs: 0.76, ys: 1.04, arco: 0.47, est: [0, 0.5, zt], estBaixo: -2.14, janelaT: 1.2, paraC: 'nenhum', banco: 0.03, teto: 'rigido', porta: 1, corTeto: 'lata', alarga: xo, cofre: 0.95, janelaUma: 1, redondo: 1, liso: 1, coluna: 0.16 };
}

export const CARROCERIAS = { willys, bandeirante, samurai, troller, troller30: troller, defender, jimny, engesa, marrua, f75, hilux, l200 };
