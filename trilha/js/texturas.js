// Texturas desenhadas no próprio aparelho: nada para baixar.
import * as THREE from 'three';
import { sorteio } from './terreno.js';

const tela = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// campo de ruído que emenda nas bordas
function campo(n, r, camadas) {
  const a = new Float32Array(n * n);
  for (const [g, forca] of camadas) {
    const p = Float32Array.from({ length: g * g }, () => r() * 2 - 1);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const fx = x / n * g, fy = y / n * g, xi = fx | 0, yi = fy | 0; let u = fx - xi, v = fy - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
      const P = (i, j) => p[(j % g) * g + i % g];
      a[y * n + x] += forca * ((P(xi, yi) * (1 - u) + P(xi + 1, yi) * u) * (1 - v) + (P(xi, yi + 1) * (1 - u) + P(xi + 1, yi + 1) * u) * v);
    }
  }
  return a;
}
export function chao() {
  const n = 256, r = sorteio(5), a = campo(n, r, [[8, .5], [21, .45], [50, .5], [128, .55]]);
  const c = tela(n), g = c.getContext('2d'), im = g.createImageData(n, n), c2 = tela(n), g2 = c2.getContext('2d'), im2 = g2.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, v = Math.max(0, Math.min(255, 205 + a[i] * 62)); im.data.set([v, v, v, 255], i * 4);
    const dx = a[y * n + (x + 1) % n] - a[y * n + (x + n - 1) % n], dy = a[((y + 1) % n) * n + x] - a[((y + n - 1) % n) * n + x];
    const l = Math.hypot(dx, dy, 1); im2.data.set([128 - dx / l * 127, 128 + dy / l * 127, 128 + 127 / l, 255], i * 4);
  }
  g.putImageData(im, 0, 0); g2.putImageData(im2, 0, 0);
  const t = [c, c2].map(k => { const x = new THREE.CanvasTexture(k); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 4; return x; });
  t[0].colorSpace = THREE.SRGBColorSpace; return { cor: t[0], normal: t[1] };
}
export function ondas() {
  const n = 128, a = campo(n, sorteio(8), [[5, 1], [11, .6], [23, .3]]), c = tela(n), g = c.getContext('2d'), im = g.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = (a[y * n + (x + 1) % n] - a[y * n + (x + n - 1) % n]) * 2, dy = (a[((y + 1) % n) * n + x] - a[((y + n - 1) % n) * n + x]) * 2, l = Math.hypot(dx, dy, 1);
    im.data.set([128 - dx / l * 127, 128 + dy / l * 127, 128 + 127 / l, 255], (y * n + x) * 4);
  }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// Folhagem num atlas 4x4. Quadros: 0 galho folhoso, 1 fronde, 2 grimpa de araucária, 3 capim, 4 branco, 5 hortênsia, 6 folha de bananeira, 7 casca,
// 8 taquara, 9 palha de coqueiro, 10 leque, 11 galho seco, 12 embaúba, 13 grama rasteira, 14 mato de folha larga, 15 raiz e musgo pendurados no barranco
export function atlas() {
  const D = 256, T = 512, c = tela(T * 4), g = c.getContext('2d', { willReadFrequently: true }), r = sorteio(3), ri = Math.round; // desenha em 256 e guarda no dobro
  const em = (k, f) => { g.save(); g.beginPath(); g.rect((k % 4) * T, (k >> 2) * T, T, T); g.clip(); g.translate((k % 4) * T, (k >> 2) * T); g.scale(T / D, T / D); g.lineCap = 'round'; f(); g.restore(); };
  const tom = (h, s, l, a = 1) => `hsla(${ri(h)},${ri(s)}%,${l.toFixed(1)}%,${a})`;
  // folha com volume: uma metade pega luz, a outra fica na sombra, e o lado para onde ela aponta muda o claro
  const folha = (x, y, a, L, B, h, s, l, nerv = .5) => {
    const lado = Math.sin(a) > 0 ? -1 : 1, k = 1 + .16 * Math.cos(a + 2.2); l *= k; g.save(); g.translate(x, y); g.rotate(a);
    for (const m of [-1, 1]) { g.fillStyle = tom(h, s, l * (m === lado ? .8 : 1.16)); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * .22, m * B * 1.15, L * .62, m * B, L, 0); g.lineTo(0, 0); g.fill(); }
    if (nerv) { g.strokeStyle = tom(h - 14, s * .8, l * 1.45, nerv); g.lineWidth = Math.max(.5, B * .13); g.beginPath(); g.moveTo(0, 0); g.lineTo(L * .9, 0); g.stroke(); } g.restore(); };
  // lâmina de capim: larga no pé, fina na ponta, dobrando com o peso
  const lamina = (x, y, vx, h, w, H, S, l, cai = 0) => { const x1 = x + vx, y1 = y - h, mx = x + vx * .25, my = y - h * .72, G = g.createLinearGradient(x, y, x1, y1); G.addColorStop(0, tom(H - 6, S * .8, l * .42)); G.addColorStop(.45, tom(H, S, l * .9)); G.addColorStop(1, tom(H - 10, S * .9, l * 1.3)); g.fillStyle = G; g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(mx - w / 2, my, x1, y1 + cai); g.quadraticCurveTo(mx + w / 2, my + 3, x + w / 2, y); g.fill(); };
  // ramos saindo do meio, folha miúda dos dois lados, a camada de trás escura e a da frente clara: sobra buraco para ver o céu
  const ramagem = ({ n, camadas, R, f, B, h, dh, s, l0, l1, cx = 128, cy = 128, passo: q0 = 7, cai = 0, tal = [30, 16, 14] }) => { for (let c = 0; c < camadas; c++) { const lc = l0 + (l1 - l0) * (camadas > 1 ? c / (camadas - 1) : 1); for (let i = 0; i < n; i++) { const a = (i + r() * .8) / n * 6.283 + c * .7, ex = cx + (r() - .5) * R * .7, ey = cy + (r() - .5) * R * .7, L = Math.min(R * (.62 + r() * .42), (124 - Math.abs(ex - 128)) / Math.max(.2, Math.abs(Math.cos(a))), (124 - Math.abs(ey - 128)) / Math.max(.2, Math.abs(Math.sin(a)))), dob = (r() - .5) * .9, pt = u => [ex + Math.cos(a + dob * u) * L * u, ey + Math.sin(a + dob * u) * L * u + cai * u * u * L]; g.strokeStyle = tom(...tal); g.lineWidth = 1.7; g.beginPath(); g.moveTo(cx, cy); g.lineTo(ex, ey); for (let u = .2; u <= 1; u += .2) g.lineTo(...pt(u)); g.stroke();
      const N = ri(L / q0); for (let q = 1; q <= N; q++) { const u = q / N, [x, y] = pt(u), aa = a + dob * u * 1.6; for (const m of [-1, 1]) if (r() > .08) folha(x, y, aa + m * (.95 - u * .5) + (r() - .5) * .7, f * (.75 + r() * .5) * (1 - u * .2), B * (.8 + r() * .4), h + (r() - .5) * dh, s * (.85 + r() * .3), lc * (.8 + r() * .42)); } } } };
  em(0, () => ramagem({ n: 11, camadas: 3, R: 116, f: 19, B: 5.6, h: 86, dh: 26, s: 33, l0: 11, l1: 27 }));
  em(1, () => { // fronde: base embaixo, ponta em cima, cada pina serrilhada
    g.strokeStyle = tom(52, 30, 20); g.lineWidth = 4; g.beginPath(); g.moveTo(128, 254); g.lineTo(128, 12); g.stroke();
    for (let y = 238; y > 8; y -= 5.4) { const f = y / 256, L = 108 * Math.sin(Math.min(1, (1 - f) * 2.4 + .22) * 1.57) * Math.min(1, f * 1.6 + .06); for (const s of [-1, 1]) { const a = s > 0 ? -.42 : Math.PI + .42, H = 84 + r() * 16, l = 17 + r() * 11, n = ri(L / 6); g.save(); g.translate(128, y); g.rotate(a + (r() - .5) * .1); for (let q = 0; q <= n; q++) { const u = q / (n + 1), w = 9.5 * (1 - u * .82); for (const m of [-1, 1]) folha(u * L, 0, m * 1.12, w, 2.5, H, 36, l * (m * s > 0 ? 1.18 : .82) * (.9 + u * .3), 0); } g.strokeStyle = tom(60, 30, 26); g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(L, 0); g.stroke(); g.restore(); } }
  });
  em(2, () => { for (let c = 0; c < 3; c++) for (let i = 0; i < 9; i++) { const a = (i + r()) / 9 * 6.283, L = 58 + r() * 46; g.strokeStyle = tom(28, 24, 15); g.lineWidth = 2; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * L, 128 + Math.sin(a) * L); g.stroke(); // grimpa: ramo com agulha dura em volta
    for (let q = 0; q < 30; q++) { const u = .2 + q / 30 * .8, x = 128 + Math.cos(a) * L * u, y = 128 + Math.sin(a) * L * u; for (const m of [-1, 1]) folha(x, y, a + m * (.5 + r() * .5), 17 + r() * 9, 1.5, 98 + r() * 24, 27, 8 + c * 5.5 + r() * 5, 0); } } });
  em(3, () => { for (let k = 0; k < 120; k++) { const f = k / 120, x = 128 + (r() - .5) * (r() < .5 ? 60 : 128), h = (1 - Math.abs(x - 128) / 190) * (105 + r() * 140), seca = r() < .24; lamina(x, 257, (x - 128) * .75 + (r() - .5) * 66, h, 3.4 + r() * 3, seca ? 46 : 68 + r() * 20, seca ? 36 : 36, (seca ? 38 : 23) * (.62 + f * .5), r() * h * .2); }
    for (let k = 0; k < 7; k++) { const x = 90 + r() * 76, x1 = x + (r() - .5) * 90, y1 = 14 + r() * 50; g.strokeStyle = tom(50, 34, 38); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, 256); g.quadraticCurveTo(x, 120, x1, y1); g.stroke(); for (let q = 0; q < 14; q++) folha(x1 - (x1 - x) * q * .012, y1 + q * 3, -1.57 + (q % 2 ? .4 : -.4), 7, 1.3, 42, 34, 44, 0); } }); // pendão seco
  em(4, () => { g.fillStyle = '#fff'; g.fillRect(0, 0, D, D); });
  em(5, () => { ramagem({ n: 10, camadas: 2, R: 104, f: 32, B: 12, h: 98, dh: 14, s: 34, l0: 13, l1: 25, cy: 136, passo: 13 });
    for (let k = 0; k < 7; k++) { const cx = 52 + r() * 152, cy = 48 + r() * 130, h = 216 + r() * 30; for (let q = 0; q < 95; q++) { const a = r() * 6.283, d = Math.sqrt(1 - q / 95) * 25, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .88, l = 30 + q / 95 * 22 - (y - cy) * .3; for (let e = 0; e < 4; e++) { g.fillStyle = tom(h + r() * 10, 24, l + (e & 1) * 4); g.beginPath(); g.ellipse(x + Math.cos(e * 1.57 + a) * 1.9, y + Math.sin(e * 1.57 + a) * 1.9, 2.1, 1.6, e * 1.57 + a, 0, 7); g.fill(); } } } });
  em(6, () => { const ov = u => 60 * Math.sin(Math.min(1, u * .95 + .06) * 3.02 + .05) + 4; // bananeira: folha rasgada pelo vento em tiras, nervura clara
    for (let y = 250; y > 8; y -= 1.6) { const u = (250 - y) / 242, L = ov(u); for (const s of [-1, 1]) { const rasg = Math.sin(y * .31 + s * 2) + Math.sin(y * .83 + s) > 1.35; if (rasg) continue; g.strokeStyle = tom(80 + Math.sin(y * .2) * 5, 38, (27 + Math.sin(y * 1.9 + s) * 3 + r() * 3) * (s > 0 ? 1.12 : .84)); g.lineWidth = 2.2; g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + s * L * .5, y - 12, 128 + s * L * (.97 + r() * .05), y - 14); g.stroke(); } }
    for (const s of [-1, 1]) for (let k = 0; k < 20; k++) { const u = .1 + r() * .8, L = ov(u); g.fillStyle = tom(44, 34, 30, .75); g.beginPath(); g.ellipse(128 + s * L * .95, 236 - u * 242, 3, 3 + r() * 5, 0, 0, 7); g.fill(); } g.strokeStyle = tom(62, 36, 46); g.lineWidth = 4.5; g.beginPath(); g.moveTo(128, 256); g.lineTo(128, 10); g.stroke(); });
  em(7, () => { // casca: placas compridas, fenda funda na vertical, musgo e líquen
    g.fillStyle = tom(28, 9, 50); g.fillRect(0, 0, D, D); const dois = (f, y) => { f(y); f(y - D); };
    for (let k = 0; k < 900; k++) { const x = r() * D, y = r() * D, h = 8 + r() * 50, e = r() < .55; g.strokeStyle = e ? tom(24, 22, 14, .16 + r() * .4) : tom(34, 16, 72, .08 + r() * .2); g.lineWidth = .6 + r() * (e ? 2.6 : 1.8); const d1 = (r() - .5) * 9, d2 = (r() - .5) * 7; dois(o => { g.beginPath(); g.moveTo(x, o); g.quadraticCurveTo(x + d1, o + h / 2, x + d2, o + h); g.stroke(); }, y); }
    for (let k = 0; k < 90; k++) { const x = r() * D, y = r() * D, w = 4 + r() * 8, i = (r() - .5) * 7; dois(o => { g.strokeStyle = 'rgba(24,17,12,.42)'; g.lineWidth = .8 + r() * 1.6; g.beginPath(); g.moveTo(x, o); g.lineTo(x + w, o + i); g.stroke(); g.strokeStyle = 'rgba(230,215,195,.16)'; g.beginPath(); g.moveTo(x, o + 2); g.lineTo(x + w, o + i + 2); g.stroke(); }, y); }
    for (let k = 0; k < 44; k++) { const x = r() * D, y = r() * D, m = r() < .5, R = 4 + r() * 12; for (let q = 0; q < 22; q++) { const a = r() * 6.28, d = Math.sqrt(r()) * R; g.fillStyle = m ? tom(76 + r() * 20, 26, 26 + r() * 12, .3) : tom(80 + r() * 50, 12, 62 + r() * 14, .26); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 1.5, 1 + r() * 2.4, 0, 7); g.fill(); } }
  });
  em(8, () => { for (let k = 0; k < 17; k++) { const x0 = 128 + (r() - .5) * 90, y0 = 14 + r() * 110, d = r() < .5 ? -1 : 1, x1 = x0 + d * (30 + r() * 60), y1 = y0 + 30 + r() * 70, lk = .62 + k / 17 * .55; g.strokeStyle = tom(66, 26, 26); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, y0 + 4, x1, y1); g.stroke(); for (let q = 0; q < 14; q++) { const f = q / 13; folha(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f * f, 1.57 - d * (.75 - f * .5) + (r() - .5) * 1.1, 28 + r() * 22, 3, r() < .08 ? 48 : 72 + r() * 22, 34, (19 + r() * 13) * lk, .4); } } }); // taquara
  em(9, () => { // palha de coqueiro: talo no meio e folíolos compridos caindo
    g.strokeStyle = tom(50, 34, 32); g.lineWidth = 4.5; g.beginPath(); g.moveTo(128, 256); g.lineTo(128, 10); g.stroke();
    for (let y = 240; y > 6; y -= 3.3) { const f = y / 256, L = 114 * Math.sin(Math.min(1, (1 - f) * 2.2 + .25) * 1.57) * Math.min(1, f * 1.5 + .12); for (const s of [-1, 1]) if (r() > .05) folha(128, y, (s > 0 ? -.55 : Math.PI + .55) + (r() - .5) * .2, L * (.82 + r() * .22), 2.7, r() < .07 ? 46 : 68 + r() * 18, 36, (18 + r() * 14) * (s > 0 ? 1.12 : .86), .5); }
  });
  em(10, () => { for (let c = 0; c < 2; c++) for (let k = 0; k < 34; k++) { const a = -1.57 + (k / 33 - .5) * 4.3 + (r() - .5) * .05; folha(128, 168, a, (104 + r() * 20) * (c ? .93 : 1), 5.6, 74 + r() * 18, 22, (c ? 27 : 17) + r() * 10, .6); } g.strokeStyle = tom(54, 24, 34); g.lineWidth = 5; g.beginPath(); g.moveTo(128, 256); g.lineTo(128, 160); g.stroke(); }); // leque da carnaúba
  em(11, () => { // galho seco da caatinga, com pouca folha
    const galho = (x, y, a, l, w) => { if (w < .7) return; const x1 = x + Math.cos(a) * l, y1 = y + Math.sin(a) * l; for (const [o, k] of [[0, .72], [-.22, 1.25]]) { g.strokeStyle = tom(28, 12, (32 + r() * 12) * k); g.lineWidth = w * (o ? .45 : 1); g.beginPath(); g.moveTo(x + o * w, y); g.lineTo(x1 + o * w, y1); g.stroke(); } if (w < 3) for (let q = 0; q < 8; q++) folha(x1 + (r() - .5) * 16, y1 + (r() - .5) * 16, r() * 6.28, 8 + r() * 6, 3, 58 + r() * 30, 28, 20 + r() * 17, .3); for (const s of [-1, 0, 1]) if (r() < .86) galho(x1, y1, a + s * (.45 + r() * .4), l * (.66 + r() * .14), w * .62); };
    for (const a of [-2.3, -1.57, -.85]) galho(128, 236, a, 62, 7);
  });
  em(12, () => { // folha de embaúba: mão aberta de nove dedos, verso claro
    for (let k = 0; k < 9; k++) { const a = -1.57 + (k - 4) * .62, L = 118 - Math.abs(k - 4) * 9, H = 80 + r() * 12, l = 24 + r() * 9; g.save(); g.translate(128, 140); g.rotate(a); for (const m of [-1, 1]) { g.fillStyle = tom(H, 27, l * (m > 0 ? .84 : 1.14)); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, m * 5); g.quadraticCurveTo(L * .62, m * 27, L, m * 4); g.quadraticCurveTo(L * 1.03, 0, L, 0); g.fill(); } g.strokeStyle = tom(58, 30, 46); g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(L * .93, 0); g.stroke(); g.lineWidth = .8; for (let q = 1; q < 10; q++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(L * q / 11, 0); g.lineTo(L * q / 11 + 12, s * 15); g.stroke(); } g.restore(); }
  });
  em(13, () => { for (let k = 0; k < 230; k++) { const f = k / 230, x = 14 + r() * 228, h = (46 + r() * 150) * (1 - .35 * Math.abs(x - 128) / 128), seca = r() < .2; lamina(x, 257, (r() - .5) * 74, h, 3.2 + r() * 2.6, seca ? 44 : 66 + r() * 22, 34, (seca ? 36 : 22) * (.6 + f * .55), r() * h * .16); } });
  em(14, () => { for (let k = 0; k < 9; k++) { const x = 128 + (r() - .5) * 150, h = 90 + r() * 130, x1 = x + (r() - .5) * 60, l = .65 + k / 9 * .5; g.strokeStyle = tom(70, 26, 20); g.lineWidth = 2; g.beginPath(); g.moveTo(x, 256); g.quadraticCurveTo(x, 256 - h * .6, x1, 256 - h); g.stroke(); for (let q = 0; q < 11; q++) { const u = .16 + q / 11 * .84, px = x + (x1 - x) * u * u, py = 256 - h * u; for (const m of [-1, 1]) folha(px, py, m > 0 ? -.35 - u * .6 : Math.PI + .35 + u * .6, (30 - u * 15) * (.8 + r() * .4), 8 - u * 3.5, 80 + r() * 18, 32, (17 + r() * 11) * l * (.8 + u * .4)); } if (k % 3 === 0) for (let q = 0; q < 9; q++) { g.fillStyle = tom(k % 2 ? 48 : 300, 30, 46 + r() * 12); g.beginPath(); g.arc(x1 + (r() - .5) * 13, 256 - h + (r() - .5) * 11, 2.2, 0, 7); g.fill(); } } });
  em(15, () => { // beira de barranco vista de lado: capim caindo por cima e raiz fina pendurada (o alto do quadro é a borda)
    for (let k = 0; k < 46; k++) { let x = r() * D, y = 14 + r() * 26, w = 1 + r() * 2.6; const h = 60 + r() * 170; g.strokeStyle = tom(24 + r() * 10, 26, 16 + r() * 18); while (y < h) { g.lineWidth = w * (1 - y / h * .75); g.beginPath(); g.moveTo(x, y); x += (r() - .5) * 13; y += 9; g.lineTo(x, y); g.stroke(); } }
    for (let k = 0; k < 150; k++) { const x = r() * D, y0 = r() * r() * 34, h = y0 + 24 + r() * 78, d = (r() - .5) * 34, seca = r() < .3; const G = g.createLinearGradient(0, y0, 0, h); G.addColorStop(0, tom(74, 32, 13)); G.addColorStop(1, tom(seca ? 44 : 70, 34, seca ? 34 : 24)); g.fillStyle = G; g.beginPath(); g.moveTo(x - 1.6, y0); g.quadraticCurveTo(x + d * .8 - 2, y0 + (h - y0) * .3, x + d, h); g.quadraticCurveTo(x + d * .8 + 3, y0 + (h - y0) * .3, x + 1.6, y0); g.fill(); }
  });
  // cor nos pixels transparentes, para a borda da folha não ficar escura
  const d = g.getImageData(0, 0, T * 4, T * 4), p = d.data;
  for (let i = 0; i < p.length; i += 4) if (p[i + 3] < 8) { p[i] = 48; p[i + 1] = 58; p[i + 2] = 28; p[i + 3] = 0; }
  const t = new THREE.DataTexture(new Uint8Array(p.buffer), T * 4, T * 4); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

// ---- chão: cada material é uma textura só, com relevo (rg), claro/escuro (b) e altura (a)
function celulas(n, g, r) { // distância à pedrinha mais perto e à segunda, emendando nas bordas
  const X = Float32Array.from({ length: g * g }, () => r()), Y = Float32Array.from({ length: g * g }, () => r()), a = new Float32Array(n * n), b = new Float32Array(n * n), id = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const fx = x / n * g, fy = y / n * g, xi = fx | 0, yi = fy | 0; let d1 = 9, d2 = 9, q = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const k = ((yi + j + g) % g) * g + (xi + i + g) % g, dx = xi + i + X[k] - fx, dy = yi + j + Y[k] - fy, d = dx * dx + dy * dy; if (d < d1) { d2 = d1; d1 = d; q = k; } else if (d < d2) d2 = d; } const o = y * n + x; a[o] = Math.sqrt(d1); b[o] = Math.sqrt(d2); id[o] = (q * 0.618) % 1; }
  return [a, b, id];
}
const L01 = v => v < 0 ? 0 : v > 1 ? 1 : v, liso = (a, b, x) => { x = L01((x - a) / (b - a)); return x * x * (3 - 2 * x); };
function embala(n, h, lum, forca) {
  const d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, dx = (h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n]) * forca, dy = (h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]) * forca, l = Math.hypot(dx, dy, 1); d[i * 4] = 127.5 - dx / l * 127; d[i * 4 + 1] = 127.5 - dy / l * 127; d[i * 4 + 2] = L01(lum[i]) * 255; d[i * 4 + 3] = L01(h[i]) * 255; }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t;
}
export function solo() {
  const n = 512, N = n * n, r = sorteio(12), H = () => new Float32Array(N), em = (x, y) => (((y | 0) % n + n) % n) * n + ((x | 0) % n + n) % n;
  const fino = campo(n, r, [[32, .5], [64, .35], [128, .3], [256, .25]]), medio = campo(n, r, [[6, .6], [13, .4], [27, .25]]), grande = campo(n, r, [[3, .6], [7, .4]]), nuv = campo(n, r, [[4, .5], [9, .3], [19, .2], [41, .12], [83, .08]]);
  const crista = (k, a, dx, dy) => { const v = campo(n, r, k), o = H(); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; o[i] = 1 - Math.min(1, Math.abs(v[em(x + medio[i] * a + nuv[(i + 9973) % N] * dx, y + medio[(i + 7919) % N] * a + nuv[i] * dy)]) * 2.3); } return o; }; // crista torcida: raiz, dobra de barro e trinca saem daqui
  const dobra = crista([[5, .7], [11, .35]], 26, 40, 40), dobra2 = crista([[13, .7], [29, .3]], 14, 22, 22), risco = crista([[4, .8], [9, .25]], 12, 46, 18), greta = crista([[9, .8], [17, .3]], 6, 14, 14);
  const terra = H(), tl = H(), barro = H(), bl = H(), pedra = H(), pl = H(), mato = H(), ml = H(), grama = H(), gl = H();
  for (let i = 0; i < N; i++) {
    // terra batida: grão miúdo, torrão espalhado e trinca rasa
    const tor = liso(.3, .62, fino[i] * .8 + nuv[i] * .7); terra[i] = .4 + nuv[i] * .3 + fino[i] * .13 + tor * .13; tl[i] = .43 + nuv[i] * .4 + fino[i] * .2 + tor * .12;
    // barro: gomos lisos e redondos de barro amassado, com vinco fundo entre eles, e baixos parados onde junta água
    const q = Math.min(1, (1 - dobra[i]) * 1.5), q2 = Math.min(1, (1 - dobra2[i]) * 1.4), l1 = Math.sqrt(q) * liso(-.42, .2, grande[i] * .45 + medio[i] * .8); const b = .2 + l1 * .36 + Math.sqrt(q2) * (.05 + l1 * .13) + grande[i] * .1 + nuv[i] * .1 + fino[i] * .02; barro[i] = b < .3 ? .3 - (.3 - b) * .25 : b; bl[i] = .22 + barro[i] * .62 + nuv[i] * .14 + fino[i] * .04;
    // pedra: chapa quebrada em planos, trinca comprida e grão
    const pl0 = Math.floor((nuv[i] + grande[i] * .7 + 2) * 5.5), fr = ((nuv[i] + grande[i] * .7 + 2) * 5.5) % 1, deg = (pl0 + liso(.72, 1, fr)) / 5.5 - 2, tr = Math.pow(risco[i], 22), tr2 = Math.pow(greta[i], 26) * .5; pedra[i] = .5 + deg * .3 + fino[i] * .1 + nuv[i] * .1 - tr * .3 - tr2 * .2; const liq = liso(.12, .4, medio[(i + n * 97 + 131) % N] * .6 + fino[i] * .8); pl[i] = (.44 + nuv[i] * .22 + deg * .1 + fino[i] * .24) * (1 - tr * .6) * (1 - tr2 * .5) + liq * .14;
    mato[i] = .16 + nuv[i] * .16 + fino[i] * .12; ml[i] = .14 + fino[i] * .1 + nuv[i] * .08; grama[i] = .2 + nuv[i] * .1; gl[i] = .16 + fino[i] * .1;
  }
  // pedrisco de todo tamanho meio enterrado na terra: lascado, nenhum igual ao outro
  for (let k = 0; k < 420; k++) { const cx = r() * n, cy = r() * n, R = 1.2 + r() ** 4 * 11, e = .6 + r() * .5, a = r() * 6.28, c = Math.cos(a), s = Math.sin(a), claro = (r() - .42) * .4, pn = Array.from({ length: 5 }, (_, i) => [Math.cos(i * 1.257 + r()), Math.sin(i * 1.257 + r()), .72 + r() * .28]); for (let y = -R - 1 | 0; y <= R + 1; y++) for (let x = -R - 1 | 0; x <= R + 1; x++) { const u = (x * c + y * s) / R, v = (-x * s + y * c) / R / e; let d = 1; for (const [p, q, w] of pn) d = Math.min(d, w - (u * p + v * q)); d = Math.min(d, 1 - Math.hypot(u, v) * .9); if (d <= 0) continue; const o = em(cx + x, cy + y), f = liso(0, .45, d); terra[o] = Math.max(terra[o], .44 + f * Math.min(.34, R * .06)); tl[o] = tl[o] * (1 - f * .8) + (.55 + claro + fino[o] * .12) * f * .8; } }
  // tapete de folha caída: a de baixo escura e podre, a de cima clara e enrolada, graveto por cima
  const folha = (h, l, cx, cy, a, Lx, Ly, al, tom, lam) => { const c = Math.cos(a), s = Math.sin(a), inc = (r() - .5) * .16, enr = r() * .08; for (let y = -Lx | 0; y <= Lx; y++) for (let x = -Lx | 0; x <= Lx; x++) { const u = (x * c + y * s) / Lx, v = (-x * s + y * c) / Ly, L = lam ? 1 - Math.max(0, u) * .9 : (1 - u * u) * (1 - u * .25), q = Math.abs(v) / Math.max(.05, L); if (q > 1 || Math.abs(u) > 1) continue; const o = em(cx + x, cy + y); h[o] = al + (lam ? (1 - q) * .05 + u * .05 : Math.abs(v) * enr + u * inc); l[o] = tom * (lam ? .7 + u * .35 : Math.abs(v) < .1 ? .78 : v > 0 ? 1.08 : .92) + fino[o] * .06; } };
  for (let k = 0; k < 2600; k++) { const f = k / 2600, gr = r() < .16; folha(mato, ml, r() * n, r() * n, r() * 6.283, gr ? 14 + r() * 20 : 7 + r() * 11, gr ? 1.3 : 3 + r() * 4, .22 + f * .5, (.2 + r() * .55) * (.45 + f * .65)); }
  // grama vista de cima: lâmina fina para todo lado, em moita
  for (let k = 0; k < 7000; k++) { const f = k / 7000, x = r() * n, y = r() * n, o = em(x, y), t = nuv[o]; folha(grama, gl, x, y, r() * 6.283, 9 + r() * 15, 1.1 + r() * 1.1, .2 + f * .5 + t * .15, (.24 + r() * .5) * (.4 + f * .7) * (1 + t * .5), true); }
  // areia: ondinhas do vento, tortas e emendadas, com grão fino
  const areia = H(), al = H(); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, q = (y / n * 13 + grande[i] * .75 + medio[i] * .22 + nuv[i] * .2) % 1, f = q < 0 ? q + 1 : q, o = f < .7 ? f / .7 : (1 - f) / .3, amp = liso(-.5, .25, nuv[(i + 5003) % N] + grande[i] * .3); areia[i] = .3 + o * o * (3 - 2 * o) * .3 * amp + fino[i] * .035; al[i] = .5 + (o - .5) * .3 * amp + fino[i] * .22; }
  return { areia: embala(n, areia, al, 6), terra: embala(n, terra, tl, 5), barro: embala(n, barro, bl, 8), pedra: embala(n, pedra, pl, 7), mato: embala(n, mato, ml, 4), grama: embala(n, grama, gl, 4) };
}
