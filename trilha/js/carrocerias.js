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
    k.varre('lata', [[0.44, 0.935], [0.62, 0.95], [0.9, 0.955], [1.12, 0.94], [1.3, 0.885], [1.42, 0.79], [1.475, 0.69], [1.485, 0.63]], 0.4, 0.755, { r: 0.05, aba: 0.055 });
    k.placa('lata', 0.36, 0.34, 0.03, 0.012, 0.575, 0.76, 0.53); k.caixa('lata', 0.3, 0.02, 0.16, 0.6, 0.6, 0.6, 0.008);
    k.risco([[0.495, 0.58], [0.495, 1.08]], hx); k.caixa('ferro', 0.02, 0.05, 0.09, hx + 0.008, 1.06, 0.42, 0.008);
    for (const z of [-0.62, -0.95, -1.3]) k.caixa('ferro', 0.014, 0.05, 0.02, hx + 0.006, 0.965, z, 0.004); // ganchos da capota
    // caixa de roda traseira por dentro, vira banco
    k.caixa('lata', 0.24, 0.3, 0.98, hx - 0.15, 0.83, -ez - 0.02, 0.05); k.caixa('lona', 0.24, 0.05, 0.9, hx - 0.15, 1.0, -ez - 0.02, 0.02);
    k.lanterna(hx - 0.1, 0.8, zt - 0.02, 0.042); k.lanterna(hx - 0.1, 0.69, zt - 0.02, 0.028, 'ambar');
    k.farolR(0.345, 0.865, zg + 0.02, 0.088); k.lanterna(0.345, 0.69, zg + 0.02, 0.036, 'ambar', 1);
    k.caixa('ferro', 0.028, 0.075, 0.035, 0.505, 0.985, 1.0, 0.008); k.tubo('ferro', [0.52, 0.94, 1.0], [0.52, 1.01, 1.0], 0.008, 6); // presilha do capô
    k.caixa('couro', 0.05, 0.03, 0.1, 0.36, 1.115, 1.2, 0.01); k.caixa('preto', 0.06, 0.09, 0.16, 0.36, 0.53, F - 0.12, 0.01);
    k.gancho(0.42, 0.585, F + 0.05); k.caixa('preto', 0.3, 0.09, 0.05, 0.5, 0.55, zt - 0.09, 0.012);
    k.espelho([hx - 0.03, 1.12, 0.4], [hx + 0.16, 1.3, 0.42], 0); 
  });
  // capô
  k.loft('lata', [[0.47, 1.14, 0.9, 1.15], [0.8, 1.09, 0.9, 1.145], [1.15, 1.02, 0.89, 1.12], [1.38, 0.97, 0.88, 1.09], [1.45, 0.955, 0.88, 1.075], [1.475, 0.93, 0.88, 1.05]].map(([z, w, b, t]) => ({ z, p: secao(w, b, t, 0.085, 0.03) })), 0.75);
  k.loft('lata', [[0.33, 1.44], [0.46, 1.4]].map(([z, w]) => ({ z, p: secao(w, 0.9, 1.135, 0.05, 0.012) })), 0.6); k.fio('preto', [[0.572, 0.9, 0.472], [0.572, 1.06, 0.472], [0.5, 1.13, 0.472], [0, 1.152, 0.472], [-0.5, 1.13, 0.472], [-0.572, 1.06, 0.472], [-0.572, 0.9, 0.472]], 0.004);
  k.caixa('preto', 0.44, 0.012, 0.07, 0, 1.142, 0.4, 0.004); for (const x of [-0.3, 0.3]) k.caixa('lata', 0.09, 0.016, 0.1, x, 1.15, 0.47, 0.005);
  // grade estampada: 7 fendas
  const gr = caminho(s => { s.moveTo(-0.5, 0.56); s.lineTo(-0.5, 0.96); s.quadraticCurveTo(-0.49, 1.055, -0.39, 1.062); s.quadraticCurveTo(0, 1.085, 0.39, 1.062); s.quadraticCurveTo(0.49, 1.055, 0.5, 0.96); s.lineTo(0.5, 0.56); s.lineTo(0.3, 0.52); s.lineTo(-0.3, 0.52); s.lineTo(-0.5, 0.56); });
  for (let i = 0; i < 7; i++) gr.holes.push(k.furo((i - 3) * 0.068, 0.81, 0.036, 0.34, 0.018));
  k.frente('lata', gr, zg, 0.02); k.caixa('radiador', 0.62, 0.44, 0.03, 0, 0.82, zg - 0.07, 0);
  // traseira com tampa
  k.placa('lata', 1.4, cint - piso - 0.02, 0.01, 0.02, 0, (cint + piso) / 2 + 0.01, zt + 0.01); k.placa('lata', 0.92, 0.37, 0.03, 0.022, 0, 0.8, zt - 0.012); k.fio('lata', [[-0.7, cint + 0.003, zt + 0.012], [0.7, cint + 0.003, zt + 0.012]], 0.015);
  k.decal('willys', 0.44, 0.1, 0.18, 0.86, zt - 0.026, Math.PI); k.decal('placa', 0.4, 0.13, 0.4, 0.69, zt - 0.05, Math.PI); k.par(() => { k.fio('ferro', [[0.47, 0.97, zt - 0.02], [0.52, 0.9, zt - 0.03], [0.5, 0.8, zt - 0.02]], 0.006); k.tubo('ferro', [0.3, 0.63, zt - 0.02], [0.4, 0.63, zt - 0.02], 0.014, 8); });
  for (const s of [1, -1]) k.decal('jeep', 0.25, 0.1, s * 0.522, 0.99, 1.2, s * (Math.PI / 2 - 0.17));
  k.caixa('ferro', 0.12, 0.1, 0.12, 0, 0.53, zt - 0.1, 0.02); k.tubo('ferro', [hx, 0.86, -0.56], [hx + 0.02, 0.86, -0.56], 0.045, 16);
  k.vidraca({ w: 1.38, y0: 1.13, y1: 1.7, z0: 0.41, z1: 0.31, mat: 'lata', borda: 0.045, limpa: 'baixo' });
  k.par(() => k.tubo('ferro', [0.69, 1.16, 0.43], [0.69, 1.35, 0.4], 0.012, 6));
  k.painel({ x: 0, y: 1.05, z: 0.31, w: 1.36, h: 0.16, mat: 'lata', rel: 'relogioW', rw: 0.36, rh: 0.14 });
  return { hx, cint, piso, zp: 0.41, zt, zg, F, yb: 0.57, lp: 1.36, yt: 1.7, zs: 0.31, lb: 1.38, tomba: 0.05, zb: -0.46, capo: 1.12, xs: 0.58, ys: 1.02, arco: 0.47, est: [-0.36, 0.98, zt], paraC: 'preto', teto: 'nada', porta: 0 };
}

// ---------------------------------------------------------------- Toyota Bandeirante (jipe curto)
function bandeirante(k, e) {
  const hx = 0.79, piso = 0.66, cint = 1.17, ez = e.entre / 2, zt = -1.76, zg = 1.6, yR = 0.42, a0 = Math.asin((piso - yR) / 0.48), F = 1.78, quad = e.m.frente !== 'fr1';
  const lado = caminho(s => { s.moveTo(0.52, piso); s.lineTo(0.52, cint); s.lineTo(zt + 0.07, cint); s.lineTo(zt + 0.07, piso); s.lineTo(-ez - Math.cos(a0) * 0.5, piso); s.absellipse(-ez, yR, 0.5, 0.48, Math.PI - a0, a0, true); s.lineTo(0.52, piso); });
  k.par(() => {
    k.chapa('lata', lado, hx, 0.03); k.canto('lata', hx - 0.07, zt + 0.07, piso, cint, 0.07, Math.PI / 2);
    k.fio('lata', [[hx + 0.002, 1.115, 0.5], [hx + 0.002, 1.115, zt + 0.08]], 0.009); // friso estampado da cintura
    k.arco('lata', -ez, yR, 0.505, 0.485, a0, hx, 0.035, 0.014);
    // porta com frestas, dobradiças de fora e maçaneta
    k.risco([[0.34, 1.16], [0.34, 0.74], [0.3, 0.7], [-0.36, 0.7], [-0.44, 0.78], [-0.44, 1.16]], hx + 0.004);
    for (const y of [0.82, 1.06]) { k.tubo('lata', [hx + 0.016, y - 0.04, 0.35], [hx + 0.016, y + 0.04, 0.35], 0.014, 8); k.caixa('lata', 0.012, 0.05, 0.13, hx + 0.007, y, 0.28, 0.005); }
    k.caixa('cromo', 0.02, 0.05, 0.05, hx + 0.01, 1.05, -0.36, 0.01); k.caixa('cromo', 0.018, 0.022, 0.13, hx + 0.03, 1.05, -0.33, 0.008);
    k.placa('lata', 0.12, 0.13, 0.02, 0.012, hx + 0.006, 1.02, 0.43, Math.PI / 2); for (let i = 0; i < 3; i++) k.caixa('preto', 0.006, 0.008, 0.085, hx + 0.015, 0.985 + i * 0.03, 0.43, 0); // ventilação do cofre
    k.risco([[0.505, 0.68], [0.505, 1.16]], hx + 0.004);
    // para-lama reto e plano
    k.varre('lata', [[0.66, 0.62], [0.69, 0.76], [0.76, 0.9], [0.87, 0.98], [1.0, 1.0], [1.35, 1.0], [1.52, 0.985], [1.62, 0.92], [1.655, 0.82], [1.66, 0.72]], 0.46, 0.83, { r: 0.035, aba: 0.06 });
    k.caixa('lata', 0.36, 0.018, 0.4, 0.64, 0.99, 0.72, 0.006); k.placa('lata', 0.32, 0.32, 0.01, 0.012, 0.63, 0.82, 0.53);
    k.caixa('preto', 0.18, 0.03, 0.86, hx + 0.02, 0.56, -0.05, 0.012); for (const z of [0.28, -0.36]) k.caixa('preto', 0.2, 0.03, 0.04, hx - 0.1, 0.545, z, 0.004); for (let i = 0; i < 8; i++) k.caixa('ferro', 0.15, 0.006, 0.014, hx + 0.02, 0.578, 0.3 - i * 0.1, 0);
    // pisca em cima do para-lama
    k.tubo('preto', [0.7, 1.0, 1.44], [0.7, 1.025, 1.44], 0.045, 14); k.domo('ambar', 0.7, 1.025, 1.44, 0.042, 0.05);
    k.caixa('ferro', 0.02, 0.07, 0.035, 0.545, 1.08, 1.1, 0.006); k.fio('ferro', [[0.55, 1.05, 1.1], [0.57, 1.1, 1.1], [0.55, 1.14, 1.1]], 0.006);
    k.caixa('preto', 0.07, 0.11, 0.22, 0.38, 0.6, F - 0.12, 0.01); k.gancho(0.38, 0.68, F + 0.06);
    // traseira de duas portas
    k.placa('lata', 0.6, 0.43, 0.03, 0.02, 0.32, 0.93, zt - 0.006); for (const y of [0.8, 1.05]) k.tubo('lata', [0.63, y - 0.04, zt - 0.02], [0.63, y + 0.04, zt - 0.02], 0.013, 8);
    k.caixa('preto', 0.1, 0.18, 0.02, hx - 0.085, 0.83, zt - 0.012, 0.012); k.caixa('freio', 0.075, 0.075, 0.03, hx - 0.085, 0.875, zt - 0.02, 0.012); k.caixa('ambar', 0.075, 0.04, 0.03, hx - 0.085, 0.812, zt - 0.02, 0.01); k.caixa('branco', 0.075, 0.03, 0.03, hx - 0.085, 0.772, zt - 0.02, 0.008);
    k.caixa('preto', 0.42, 0.12, 0.06, 0.56, 0.6, zt - 0.13, 0.015); k.caixa('preto', 0.07, 0.08, 0.14, 0.42, 0.6, zt - 0.05, 0.01);
    k.espelho([hx + 0.01, 1.14, 0.38], [hx + 0.2, 1.36, 0.4], 1);
    if (quad) { k.farolQ(0.42, 1.0, zg + 0.055, 0.2, 0.14); } else k.farolR(0.42, 1.0, zg + 0.045, 0.092);
  });
  k.loft('lata', [[0.5, 1.22, 0.99, 1.235], [0.9, 1.18, 0.99, 1.23], [1.3, 1.13, 0.99, 1.215], [1.5, 1.105, 0.99, 1.2], [1.57, 1.1, 0.99, 1.185], [1.605, 1.08, 0.99, 1.15]].map(([z, w, b, t]) => ({ z, p: secao(w, b, t, 0.055, 0.014) })), 0.7);
  k.loft('lata', [[0.36, 1.54], [0.49, 1.5]].map(([z, w]) => ({ z, p: secao(w, 0.96, 1.215, 0.045, 0.008) })), 0.6);
  k.fio('preto', [[0.614, 1.0, 0.505], [0.614, 1.17, 0.505], [0.56, 1.222, 0.505], [0, 1.24, 0.505], [-0.56, 1.222, 0.505], [-0.614, 1.17, 0.505], [-0.614, 1.0, 0.505]], 0.004); for (let i = 0; i < 6; i++) k.caixa('preto', 0.07, 0.008, 0.05, -0.25 + i * 0.1, 1.216, 0.42, 0);
  for (const x of [-0.27, 0.27]) k.fio('lata', [[x, 1.231, 0.58], [x * 0.95, 1.224, 1.1], [x * 0.9, 1.205, 1.46]], 0.012); k.caixa('cromo', 0.1, 0.03, 0.02, 0, 1.16, 1.612, 0.008);
  // painel frontal e moldura da grade
  k.placa('lata', 1.12, 0.5, 0.05, 0.03, 0, 0.93, zg - 0.005); k.placa('lata', 1.3, 0.16, 0.03, 0.02, 0, 0.75, zg + 0.045);
  const mo = quad ? 'grafite' : 'creme'; k.moldura(mo, 1.12, 0.29, quad ? 0.035 : 0.13, 0.03, 0.055, 0, 1.0, zg + 0.012); k.placa(quad ? 'grafite' : 'radiador', 1.08, 0.26, quad ? 0.02 : 0.12, 0.01, 0, 1.0, zg + 0.015);
  if (quad) { for (let i = 0; i < 6; i++) k.caixa('preto', 0.6, 0.026, 0.03, 0, 0.905 + i * 0.038, zg + 0.045, 0.004); k.caixa('grafite', 0.6, 0.05, 0.02, 0, 1.0, zg + 0.055, 0.006); k.decal('emblemaT', 0.12, 0.084, 0, 1.0, zg + 0.07); k.par(() => k.placa(mo, 0.05, 0.27, 0.01, 0.045, 0.3, 1.0, zg + 0.03)); }
  else { for (let i = 0; i < 8; i++) k.caixa('ferro', 0.62, 0.008, 0.015, 0, 0.895 + i * 0.03, zg + 0.04, 0); for (let i = 0; i < 15; i++) k.caixa('ferro', 0.007, 0.22, 0.012, (i - 7) * 0.043, 1.0, zg + 0.037, 0); k.placa('creme', 0.62, 0.075, 0.02, 0.03, 0, 1.0, zg + 0.045); k.decal('toyota', 0.52, 0.066, 0, 1.0, zg + 0.066); k.par(() => k.placa('creme', 0.24, 0.25, 0.1, 0.02, 0.42, 1.0, zg + 0.03)); }
  // traseira
  k.placa('lata', 1.44, cint - piso, 0.01, 0.02, 0, (cint + piso) / 2, zt + 0.012); k.fio('preto', [[0, 0.7, zt - 0.018], [0, 1.16, zt - 0.018]], 0.005); k.caixa('cromo', 0.12, 0.022, 0.03, 0.12, 1.08, zt - 0.03, 0.008);
  k.decal('bandeirante', 0.42, 0.06, 0.36, 0.98, zt - 0.02, Math.PI); k.decal('placa', 0.4, 0.13, 0.36, 0.83, zt - 0.03, Math.PI); for (const s of [1, -1]) k.decal('bandeirante', 0.36, 0.05, s * 0.576, 1.06, 0.84, s * (Math.PI / 2 - 0.05));
  k.vidraca({ w: 1.42, y0: 1.2, y1: 1.84, z0: 0.45, z1: 0.38, mat: 'lata', borda: 0.05, limpa: 'cima' });
  k.painel({ x: 0, y: 1.1, z: 0.34, w: 1.44, h: 0.17, mat: 'lata', rel: 'relogioT', rw: 0.44, rh: 0.13, rx: 0.36 });
  return { hx, cint, piso, zp: 0.45, zt, zg, F, yb: 0.63, lp: 1.5, yt: 1.86, zs: 0.38, lb: 1.42, tomba: 0.075, zb: -0.45, capo: 1.2, xs: 0.63, ys: 1.1, arco: 0.5, est: [-0.34, 1.02, zt], paraC: 'preto', teto: 'rigido', porta: 1, corTeto: 'creme', alarga: 0.83 };
}

// ---------------------------------------------------------------- Suzuki Samurai
function samurai(k, e) {
  const hx = 0.725, piso = 0.55, cint = 1.03, ez = e.entre / 2, zt = -1.62, zg = 1.5, yR = 0.36, ry = 0.43, rx = 0.45, a0 = Math.asin((piso - yR) / ry), F = 1.63, c = Math.cos(a0) * rx;
  // arco quase quadrado, típico dele
  const arco = (s, z) => { s.lineTo(z - c - 0.02, piso); s.lineTo(z - rx * 0.8, yR + ry * 0.72); s.quadraticCurveTo(z - rx * 0.66, yR + ry, z - rx * 0.36, yR + ry); s.lineTo(z + rx * 0.36, yR + ry); s.quadraticCurveTo(z + rx * 0.66, yR + ry, z + rx * 0.8, yR + ry * 0.72); s.lineTo(z + c + 0.02, piso); };
  const pts = z => [[z - c - 0.02, piso], [z - rx * 0.8, yR + ry * 0.72], [z - rx * 0.62, yR + ry * 0.93], [z - rx * 0.36, yR + ry], [z + rx * 0.36, yR + ry], [z + rx * 0.62, yR + ry * 0.93], [z + rx * 0.8, yR + ry * 0.72], [z + c + 0.02, piso]];
  const lado = caminho(s => { s.moveTo(1.46, piso); s.lineTo(1.48, 0.93); s.lineTo(0.5, 0.965); s.lineTo(0.46, cint); s.lineTo(zt + 0.05, cint); s.lineTo(zt + 0.05, piso + 0.03); arco(s, -ez); arco(s, ez); s.lineTo(1.46, piso); });
  k.par(() => {
    k.chapa('lata', lado, hx, 0.03); k.canto('lata', hx - 0.05, zt + 0.05, piso + 0.03, cint, 0.05, Math.PI / 2);
    for (const z of [ez, -ez]) k.varre('plastico', pts(z), hx - 0.03, hx + 0.045, { r: 0.014, aba: 0.02, reto: 1 });
    k.fio('lata', [[hx + 0.002, 0.885, 1.44], [hx + 0.002, 0.9, zt + 0.06]], 0.008); k.caixa('plastico', 0.016, 0.05, 1.0, hx + 0.004, 0.685, 0, 0.006); k.caixa('plastico', 0.05, 0.06, 1.05, hx - 0.03, 0.55, 0, 0.012);
    k.risco([[0.44, 1.02], [0.44, 0.68], [0.36, 0.6], [-0.34, 0.6], [-0.4, 0.68], [-0.4, 1.02]], hx + 0.003); k.risco([[0.52, 0.6], [0.52, 0.95]], hx + 0.003);
    k.placa('plastico', 0.15, 0.06, 0.012, 0.012, hx + 0.004, 0.95, -0.28, Math.PI / 2); k.caixa('preto', 0.012, 0.022, 0.1, hx + 0.014, 0.955, -0.28, 0.004); for (const y of [0.72, 0.9]) k.caixa('lata', 0.016, 0.05, 0.05, hx + 0.006, y, 0.46, 0.005);
    // frente
    k.farolR(0.5, 0.835, zg + 0.012, 0.09, 'plastico'); k.caixa('ambar', 0.16, 0.055, 0.03, 0.56, 0.68, zg + 0.012, 0.01); k.canto('lata', hx - 0.045, zg - 0.045, piso + 0.05, 0.93, 0.045, 0);
    k.canto('plastico', hx - 0.04, F - 0.04, 0.44, 0.57, 0.06, 0); k.caixa('plastico', 0.05, 0.13, 0.16, hx - 0.005, 0.505, F - 0.12, 0.015); k.caixa('ferro', 0.06, 0.07, 0.16, 0.36, 0.5, F - 0.14, 0.01); k.gancho(0.36, 0.43, F + 0.0);
    k.risco3([[0.575, 0.985, 0.55], [0.565, 0.965, 1.46]]);
    // lanterna traseira de três cores
    k.caixa('preto', 0.1, 0.23, 0.02, hx - 0.08, 0.77, zt - 0.006, 0.01); k.caixa('freio', 0.082, 0.1, 0.03, hx - 0.08, 0.825, zt - 0.014, 0.008); k.caixa('ambar', 0.082, 0.055, 0.03, hx - 0.08, 0.742, zt - 0.014, 0.008); k.caixa('branco', 0.082, 0.04, 0.03, hx - 0.08, 0.69, zt - 0.014, 0.008);
    k.caixa('plastico', 0.5, 0.11, 0.07, 0.42, 0.53, zt - 0.09, 0.02); k.espelho([hx, 1.03, 0.4], [hx + 0.15, 1.14, 0.42], 2);
    k.caixa('lata', 0.22, 0.26, 0.86, hx - 0.14, 0.8, -ez, 0.05);
  });
  // capô inteiro com vinco e para-lama
  const S = (z, y, w, b) => { const m = [[hx - 0.016, y - 0.07], [hx - 0.012, y - 0.04], [hx - 0.03, y - 0.022], [w + 0.01, y], [w, y + 0.002], [w - 0.012, y + 0.022], [0.36, y + 0.034], [0.32, y + 0.034 + b], [0, y + 0.04 + b]]; return { z, p: [...m, ...m.slice(0, -1).reverse().map(([x, q]) => [-x, q])] }; };
  k.loft('lata', [S(0.5, 1.005, 0.58, 0.022), S(0.8, 0.998, 0.577, 0.024), S(1.2, 0.975, 0.57, 0.022), S(1.42, 0.953, 0.566, 0.014), S(1.485, 0.935, 0.565, 0.004), S(1.505, 0.9, 0.565, 0)], 0.42);
  k.loft('lata', [[0.4, 1.4], [0.515, 1.4]].map(([z, w]) => ({ z, p: secao(w, 0.9, 1.055, 0.03, 0.006) })), 0.5); k.caixa('plastico', 1.1, 0.012, 0.07, 0, 1.058, 0.47, 0.004); k.fio('preto', [[0.6, 1.0, 0.52], [0.36, 1.045, 0.52], [-0.36, 1.045, 0.52], [-0.6, 1.0, 0.52]], 0.004);
  for (let i = 0; i < 6; i++) k.caixa('preto', 0.012, 0.012, 0.13, -0.47 + i * 0.026, 1.012, 0.78, 0.002);
  k.placa('lata', 1.36, 0.36, 0.03, 0.03, 0, 0.755, zg - 0.01); k.placa('plastico', 0.78, 0.235, 0.02, 0.03, 0, 0.83, zg + 0.012); for (let i = 0; i < 12; i++) k.placa('radiador', 0.036, 0.15, 0.006, 0.008, (i - 5.5) * 0.054, 0.805, zg + 0.04); k.decal('suzuki', 0.3, 0.045, 0, 0.918, zg + 0.044);
  k.caixa('plastico', 1.34, 0.13, 0.1, 0, 0.505, F - 0.02, 0.025); k.caixa('preto', 0.9, 0.03, 0.02, 0, 0.505, F + 0.032, 0.004); k.placa('lata', 1.2, 0.08, 0.01, 0.02, 0, 0.6, zg);
  k.placa('lata', 1.35, cint - piso - 0.03, 0.01, 0.02, 0, (cint + piso) / 2 + 0.015, zt + 0.01); k.placa('lata', 1.02, 0.4, 0.03, 0.02, 0, 0.81, zt - 0.008); k.decal('placa', 0.4, 0.13, 0.36, 0.7, zt - 0.03, Math.PI); k.decal('suzukiP', 0.26, 0.04, 0.38, 0.95, zt - 0.022, Math.PI); k.caixa('plastico', 0.09, 0.04, 0.02, 0.44, 0.87, zt - 0.02, 0.006);
  for (const s of [1, -1]) k.decal('samurai', 0.86, 0.13, s * (hx + 0.004), 0.79, 0.01, s * Math.PI / 2);
  k.vidraca({ w: 1.3, y0: 1.06, y1: 1.58, z0: 0.47, z1: 0.24, mat: 'lata', borda: 0.045, limpa: 'baixo' });
  k.painel({ x: 0, y: 0.99, z: 0.36, w: 1.32, h: 0.18, mat: 'plastico', rel: 'relogioS', rw: 0.4, rh: 0.12, rx: 0.34 });
  return { hx, cint, piso, zp: 0.44, zt, zg, F, yb: 0.505, lp: 1.3, yt: 1.6, zs: 0.24, lb: 1.3, tomba: 0.09, zb: -0.42, capo: 1.0, xs: 0.68, ys: 0.95, arco: 0.44, est: [-0.28, 0.9, zt], paraC: 'nenhum', banco: -0.11, teto: 'lona', porta: 1, corTeto: 'plastico', alarga: 0.77 };
}
export const CARROCERIAS = { willys, bandeirante, samurai };
