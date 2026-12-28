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

// Folhagem num atlas 4x4. Quadros: 0 galho folhoso, 1 fronde, 2 grimpa de araucária, 3 capim, 4 branco, 5 hortênsia, 6 folha de bananeira
export function atlas() {
  const T = 256, c = tela(T * 4), g = c.getContext('2d'), r = sorteio(3);
  const em = (k, f) => { g.save(); g.beginPath(); g.rect((k % 4) * T, (k >> 2) * T, T, T); g.clip(); g.translate((k % 4) * T, (k >> 2) * T); f(); g.restore(); };
  const tom = (h, s, l) => `hsl(${h},${s}%,${l}%)`;
  const folha = (x, y, a, L, B, cor) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = cor; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * .4, -B, L, 0); g.quadraticCurveTo(L * .4, B, 0, 0); g.fill(); g.strokeStyle = 'rgba(255,255,210,.16)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(L * .9, 0); g.stroke(); g.restore(); };
  em(0, () => { for (let k = 0; k < 190; k++) { const a = r() * 6.283, d = Math.sqrt(r()) * 88; const l = 22 + (k / 190) * 26 + r() * 8; folha(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, a + (r() - .5) * 1.8, 24 + r() * 14, 9 + r() * 4, tom(88 + r() * 26, 42, l)); } });
  em(1, () => { // fronde: base embaixo, ponta em cima
    g.strokeStyle = tom(70, 35, 26); g.lineWidth = 5; g.beginPath(); g.moveTo(128, 254); g.lineTo(128, 12); g.stroke();
    for (let y = 236; y > 10; y -= 6.5) { const f = (y / 256), L = 104 * Math.sin(Math.min(1, (1 - f) * 2.4 + .22) * 1.57) * Math.min(1, f * 1.6 + .06); for (const s of [-1, 1]) folha(128, y, s > 0 ? -.42 : Math.PI + .42, L, 6, tom(92 + r() * 14, 48, 28 + r() * 14)); }
  });
  em(2, () => { for (let k = 0; k < 260; k++) { const a = r() * 6.283, d = Math.sqrt(r()) * 62, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d; folha(x, y, a + (r() - .5) * .8, 34 + r() * 22, 4.5, tom(108 + r() * 28, 34, 15 + k / 260 * 20 + r() * 5)); } });
  em(3, () => { for (let k = 0; k < 60; k++) { const x = 60 + r() * 136, h = 90 + r() * 150, v = (x - 128) * .7 + (r() - .5) * 50; g.strokeStyle = tom(66 + r() * 30, 44, 26 + r() * 22); g.lineWidth = 3 + r() * 3; g.beginPath(); g.moveTo(x, 256); g.quadraticCurveTo(x + v * .2, 256 - h * .7, x + v, 256 - h); g.stroke(); } });
  em(4, () => { g.fillStyle = '#fff'; g.fillRect(0, 0, T, T); });
  em(5, () => {
    for (let k = 0; k < 90; k++) { const a = r() * 6.283, d = Math.sqrt(r()) * 92; folha(128 + Math.cos(a) * d, 132 + Math.sin(a) * d, a, 30, 13, tom(104 + r() * 14, 40, 22 + r() * 14)); }
    for (let k = 0; k < 8; k++) { const cx = 50 + r() * 156, cy = 44 + r() * 140, h = 214 + r() * 34; for (let q = 0; q < 46; q++) { const a = r() * 6.283, d = Math.sqrt(r()) * 25; g.fillStyle = tom(h + r() * 12, 52, 58 + r() * 20 - d * .4); g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .85, 4.6, 0, 7); g.fill(); } }
  });
  em(6, () => { for (let k = 0; k < 40; k++) { const y = 246 - k * 6, L = 58 * Math.sin(Math.min(1, k / 40 * .95 + .1) * 3.0 + .05) + 4; for (const s of [-1, 1]) { if (r() < .07) continue; g.fillStyle = tom(84 + r() * 6, 50, 34 + r() * 6); g.beginPath(); g.moveTo(128, y + 4); g.lineTo(128 + s * L, y - 14); g.lineTo(128 + s * L, y - 20.5); g.lineTo(128, y - 4); g.fill(); } } g.strokeStyle = tom(70, 50, 56); g.lineWidth = 5; g.beginPath(); g.moveTo(128, 256); g.lineTo(128, 8); g.stroke(); });
  // cor nos pixels transparentes, para a borda da folha não ficar escura
  const d = g.getImageData(0, 0, T * 4, T * 4), p = d.data;
  for (let i = 0; i < p.length; i += 4) if (p[i + 3] < 8) { p[i] = 48; p[i + 1] = 66; p[i + 2] = 30; p[i + 3] = 0; }
  const t = new THREE.DataTexture(new Uint8Array(p.buffer), T * 4, T * 4); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
