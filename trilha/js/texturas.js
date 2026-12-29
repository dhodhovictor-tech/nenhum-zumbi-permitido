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
  em(7, () => { // casca: fendas na vertical, placas e líquen
    g.fillStyle = tom(28, 9, 52); g.fillRect(0, 0, T, T);
    for (let k = 0; k < 420; k++) { const x = r() * T, y = r() * T, h = 14 + r() * 60; g.strokeStyle = r() < .6 ? `rgba(30,22,16,${.2 + r() * .45})` : `rgba(225,210,190,${.1 + r() * .22})`; g.lineWidth = 1 + r() * 3.5; for (const o of [0, -T]) { g.beginPath(); g.moveTo(x, y + o); g.quadraticCurveTo(x + (r() - .5) * 9, y + h / 2 + o, x + (r() - .5) * 7, y + h + o); g.stroke(); } }
    for (let k = 0; k < 70; k++) { const x = r() * T, y = r() * T; g.strokeStyle = 'rgba(28,20,15,.4)'; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 + r() * 16, y + (r() - .5) * 8); g.stroke(); }
    for (let k = 0; k < 26; k++) { g.fillStyle = `hsla(${80 + r() * 50},22%,${55 + r() * 18}%,.3)`; g.beginPath(); g.ellipse(r() * T, r() * T, 4 + r() * 13, 5 + r() * 18, r(), 0, 7); g.fill(); }
  });
  em(8, () => { for (let k = 0; k < 13; k++) { const x0 = 128 + (r() - .5) * 90, y0 = 20 + r() * 110, d = r() < .5 ? -1 : 1, x1 = x0 + d * (30 + r() * 60), y1 = y0 + 30 + r() * 70; g.strokeStyle = tom(70, 30, 30); g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, y0 + 4, x1, y1); g.stroke(); for (let q = 0; q < 9; q++) { const f = q / 8; folha(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f * f, 1.57 - d * (.75 - f * .5) + (r() - .5) * .9, 38 + r() * 26, 5.5, tom(76 + r() * 24, 46, 26 + r() * 18)); } } }); // taquara
  em(6, () => { for (let k = 0; k < 40; k++) { const y = 246 - k * 6, L = 58 * Math.sin(Math.min(1, k / 40 * .95 + .1) * 3.0 + .05) + 4; for (const s of [-1, 1]) { if (r() < .07) continue; g.fillStyle = tom(84 + r() * 6, 50, 34 + r() * 6); g.beginPath(); g.moveTo(128, y + 4); g.lineTo(128 + s * L, y - 14); g.lineTo(128 + s * L, y - 20.5); g.lineTo(128, y - 4); g.fill(); } } g.strokeStyle = tom(70, 50, 56); g.lineWidth = 5; g.beginPath(); g.moveTo(128, 256); g.lineTo(128, 8); g.stroke(); });
  em(9, () => { // palha de coqueiro: talo no meio e folíolos compridos caindo
    g.strokeStyle = tom(58, 45, 40); g.lineWidth = 6; g.beginPath(); g.moveTo(128, 256); g.lineTo(128, 10); g.stroke();
    for (let y = 238; y > 8; y -= 4.6) { const f = y / 256, L = 112 * Math.sin(Math.min(1, (1 - f) * 2.2 + .25) * 1.57) * Math.min(1, f * 1.5 + .12); for (const s of [-1, 1]) if (r() > .06) folha(128, y, (s > 0 ? -.55 : Math.PI + .55) + (r() - .5) * .16, L * (.85 + r() * .2), 4.2, tom(74 + r() * 16, 46, 27 + r() * 17)); }
  });
  em(10, () => { for (let k = 0; k < 30; k++) { const a = -1.57 + (k / 29 - .5) * 4.3; folha(128, 168, a, 108 + r() * 18, 8, tom(82 + r() * 18, 28, 36 + r() * 16)); } g.strokeStyle = tom(60, 30, 40); g.lineWidth = 6; g.beginPath(); g.moveTo(128, 256); g.lineTo(128, 160); g.stroke(); }); // leque da carnaúba
  em(11, () => { // galho seco da caatinga, com pouca folha
    const galho = (x, y, a, l, w) => { if (w < .8) return; const x1 = x + Math.cos(a) * l, y1 = y + Math.sin(a) * l; g.strokeStyle = tom(26, 14, 40 + r() * 16); g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); if (w < 3) for (let q = 0; q < 5; q++) folha(x1 + (r() - .5) * 14, y1 + (r() - .5) * 14, r() * 6.28, 13 + r() * 8, 5, tom(64 + r() * 34, 34, 30 + r() * 20)); for (const s of [-1, 0, 1]) if (r() < .86) galho(x1, y1, a + s * (.45 + r() * .4), l * .74, w * .62); };
    for (const a of [-2.3, -1.57, -.85]) galho(128, 236, a, 62, 7);
  });
  em(12, () => { // folha de embaúba: mão aberta de nove dedos, verso claro
    for (let k = 0; k < 9; k++) { const a = -1.57 + (k - 4) * .62, L = 118 - Math.abs(k - 4) * 9; g.save(); g.translate(128, 140); g.rotate(a); g.fillStyle = tom(88 + r() * 12, 34, 32 + r() * 12); g.beginPath(); g.moveTo(0, -5); g.quadraticCurveTo(L * .62, -27, L, -4); g.quadraticCurveTo(L * 1.03, 0, L, 4); g.quadraticCurveTo(L * .62, 27, 0, 5); g.fill(); g.strokeStyle = tom(62, 40, 60); g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(L * .93, 0); g.stroke(); g.lineWidth = 1; for (let q = 1; q < 7; q++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(L * q / 8, 0); g.lineTo(L * q / 8 + 14, s * 15); g.stroke(); } g.restore(); }
  });
  // cor nos pixels transparentes, para a borda da folha não ficar escura
  const d = g.getImageData(0, 0, T * 4, T * 4), p = d.data;
  for (let i = 0; i < p.length; i += 4) if (p[i + 3] < 8) { p[i] = 48; p[i + 1] = 66; p[i + 2] = 30; p[i + 3] = 0; }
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
  const n = 512, N = n * n, r = sorteio(12), H = () => new Float32Array(N);
  const fino = campo(n, r, [[32, .5], [64, .35], [128, .3], [256, .25]]), medio = campo(n, r, [[6, .6], [13, .4], [27, .25]]), grande = campo(n, r, [[3, .6], [7, .4]]);
  const [p1, , i1] = celulas(n, 22, r), [q1, q2, iq] = celulas(n, 9, r), [m1, m2] = celulas(n, 15, r), [c1] = celulas(n, 60, r);
  const terra = H(), tl = H(), barro = H(), bl = H(), pedra = H(), pl = H(), mato = H(), ml = H();
  for (let i = 0; i < N; i++) {
    // terra batida com pedrisco enterrado
    const seixo = i1[i] > .62 ? liso(.34, .1, p1[i]) * (.5 + i1[i] * .5) : 0; terra[i] = .38 + medio[i] * .16 + fino[i] * .12 + seixo * .32; tl[i] = .5 + fino[i] * .16 + medio[i] * .1 + seixo * (.16 + (i1[i] - .8) * .7);
    // barro: calombo mole, sulco e fundo liso onde junta água
    const cal = 1 - liso(.0, .75, m1[i]), sul = 1 - Math.abs(medio[i]) * 1.7; let b = .16 + cal * .34 + sul * .2 + grande[i] * .22 + fino[i] * .07 + (1 - liso(0, .5, c1[i])) * .07; barro[i] = b < .3 ? .3 - (.3 - b) * .25 : b; bl[i] = .3 + barro[i] * .55 + fino[i] * .1;
    // pedra: lascas, trincas e grão
    const lasca = iq[i] * .35 + (q2[i] - q1[i]) * .1, trinca = liso(.0, .07, q2[i] - q1[i] + fino[i] * .035), rid = 1 - Math.abs(medio[i] + fino[i] * .4); pedra[i] = (.22 + lasca + rid * .24 + fino[i] * .13) * (.55 + .45 * trinca); const liq = liso(.12, .4, medio[(i * 1 + n * 97 + 131) % N] + fino[i] * .5); pl[i] = (.36 + iq[i] * .16 + rid * .12 + fino[i] * .26) * (.55 + .45 * trinca) + liq * .16;
    mato[i] = .2 + medio[i] * .12 + fino[i] * .14; ml[i] = .2 + fino[i] * .14;
  }
  // folhas caídas e grimpa, uma por cima da outra
  for (let k = 0; k < 900; k++) { const cx = r() * n, cy = r() * n, a = r() * 6.283, c = Math.cos(a), s = Math.sin(a), gr = r() < .35, Lx = gr ? 16 + r() * 16 : 9 + r() * 11, Ly = gr ? 2 : 4 + r() * 4, al = .3 + k / 900 * .45, tom = .42 + r() * .5, inc = (r() - .5) * .16;
    for (let y = -Lx | 0; y <= Lx; y++) for (let x = -Lx | 0; x <= Lx; x++) { const u = (x * c + y * s) / Lx, v = (-x * s + y * c) / Ly, q = Math.abs(v) - (1 - u * u); if (q > 0 || Math.abs(u) > 1) continue; const o = ((cy + y + n * 2 | 0) % n) * n + (cx + x + n * 2 | 0) % n; mato[o] = al + (1 - Math.abs(v)) * .05 + u * inc; ml[o] = tom * (Math.abs(v) < .14 ? .8 : 1) + fino[o] * .08; } }
  // areia: ondinhas do vento, tortas e emendadas, com grão fino
  const areia = H(), al = H(); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, q = (y / n * 13 + grande[i] * .55 + medio[i] * .1) % 1, f = q < 0 ? q + 1 : q, o = f < .7 ? f / .7 : (1 - f) / .3; areia[i] = .3 + o * o * (3 - 2 * o) * .3 + fino[i] * .05; al[i] = .5 + (o - .5) * .3 + fino[i] * .3; }
  return { areia: embala(n, areia, al, 6), terra: embala(n, terra, tl, 5), barro: embala(n, barro, bl, 7), pedra: embala(n, pedra, pl, 6), mato: embala(n, mato, ml, 4) };
}
