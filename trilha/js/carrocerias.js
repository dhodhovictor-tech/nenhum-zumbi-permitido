// Lataria de cada jipe, em metros a partir do chão com pneu original; +z é a frente, +x a esquerda.
// Cada função recebe k (as ferramentas de modelo.js) e devolve os pontos onde o resto se encaixa.
import * as THREE from 'three';

const caminho = f => { const s = new THREE.Shape(); f(s); return s; };
// capô: seção com lateral, quina redonda e topo abaulado. w = largura, b = base, t = topo
const secao = (w, b, t, r = 0.06, c = 0.025, meio = 0) => {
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
export const CARROCERIAS = { willys, bandeirante, samurai };
