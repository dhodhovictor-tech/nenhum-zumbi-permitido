// O que só existe naquele lugar: farol tombado no mar, represa no cânion, fortaleza, locomotiva abandonada, geoglifo, linha do Equador…
// Cada peça vira uma malha só (Feixe), para o celular não sofrer. Onde ela fica e onde bate no jipe é decidido em terreno.js (marcos).
import * as THREE from 'three';
import { DZ, lerp, passo, ruido, sorteio } from './terreno.js';
import { mergeGeometries } from '../lib/BufferGeometryUtils.js';

const cubo = new THREE.BoxGeometry(1, 1, 1), cil = (a, b, n = 14) => new THREE.CylinderGeometry(a, b, 1, n), bola = new THREE.SphereGeometry(1, 16, 10), semi = new THREE.SphereGeometry(1, 16, 7, 0, 6.2832, 0, 1.5708);
const Q = new THREE.Quaternion(), E = new THREE.Euler(), M4 = new THREE.Matrix4(), V = new THREE.Vector3(), Z = new THREE.Vector3(), C = new THREE.Color();

class Feixe {
  constructor() { this.g = []; }
  // f = [p, giro, inclina]: tudo o que vier depois entra nesse encaixe
  bota(geo, p, s, cor, rot = [0, 0, 0]) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.applyMatrix4(M4.compose(V.set(...p), Q.setFromEuler(E.set(...rot)), Z.set(...s))); const n = g.attributes.position.count, c = new Float32Array(n * 3); C.set(cor); for (let i = 0; i < n; i++) c.set([C.r, C.g, C.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); this.g.push(g); return this;
  }
  entre(a, b, r, cor, r2 = r) { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); return this.bota(cil(r2, r, 8), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [1, L, 1], cor, [e.x, e.y, e.z]); }
  fim(W, mat) { const g = W.guarda(mergeGeometries(this.g)); for (const x of this.g) x.dispose(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; }
}

// mancha de ferrugem, reboco velho ou pedra: uma textura pequena, feita na hora
function gasto(W, tipo) {
  const c = document.createElement('canvas'); const S = c.width = c.height = tipo === 'pedra' ? 512 : 256, g = c.getContext('2d'), r = sorteio(tipo.length * 77); g.fillStyle = tipo === 'pedra' ? '#b9b0a4' : '#e9e9e9'; g.fillRect(0, 0, S, S);
  if (tipo === 'pedra') for (let y = 0, i = 0; y < S; y += 32, i++) for (let x = -(i & 1) * 26; x < S;) { const w = 34 + r() * 46, k = 152 + r() * 68 | 0; g.fillStyle = `rgb(${k},${k * 0.95 | 0},${k * 0.88 | 0})`; g.fillRect(x + 1.5, y + 1.5, w - 3, 29); x += w; }
  if (tipo === 'arroz') for (let i = 0; i < 2600; i++) { const k = r(); g.strokeStyle = k < 0.45 ? 'rgba(20,40,5,.3)' : k < 0.9 ? 'rgba(255,255,170,.38)' : 'rgba(150,170,175,.35)'; g.lineWidth = 1 + r() * 2; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 9, y + (r() - 0.5) * 9); g.stroke(); }
  else for (let i = 0; i < (tipo === 'ferro' ? 1500 : 260); i++) { const e = r(), k = r() ** 3; g.fillStyle = tipo === 'ferro' ? `rgba(${e < 0.5 ? '74,34,18' : e < 0.85 ? '196,122,78' : '120,120,110'},${0.05 + r() * 0.13})` : `rgba(${e < 0.7 ? '60,56,44' : '255,255,250'},${0.02 + r() * 0.05})`; const w = tipo === 'ferro' ? 1.5 + k * 34 : 3 + r() * 26, h = tipo === 'cal' ? 20 + r() * 90 : 1.5 + k * 40; g.beginPath(); g.ellipse(r() * S, r() * S, w * (tipo === 'cal' ? 0.25 : 0.6), h * 0.6, 0, 0, 6.3); g.fill(); }
  const T = W.guarda(new THREE.CanvasTexture(c)); T.wrapS = T.wrapT = THREE.RepeatWrapping; T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 4; return T;
}
const mat = (W, tipo, ru, me = 0) => W.guarda(new THREE.MeshStandardMaterial({ map: tipo && gasto(W, tipo), vertexColors: true, roughness: ru, metalness: me, side: THREE.DoubleSide }));

function placa(W, L, w) { // placa escrita, de um lado só, no estilo das do parque
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#1d5b3a'; g.fillRect(0, 0, 512, 160); g.strokeStyle = '#f3f1e4'; g.lineWidth = 7; g.strokeRect(9, 9, 494, 142); g.fillStyle = '#f3f1e4'; g.textAlign = 'center'; g.textBaseline = 'middle';
  L.forEach((s, i) => { let t = 74; do g.font = `700 ${t -= 3}px 'Saira Semi Condensed', Arial, sans-serif`; while (g.measureText(s).width > 450); g.fillText(s, 256, 80 + (i - (L.length - 1) / 2) * 60); });
  const T = W.guarda(new THREE.CanvasTexture(c)); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 4; return new THREE.Mesh(W.guarda(new THREE.BoxGeometry(w, w * 0.3125, 0.05)), W.guarda(new THREE.MeshStandardMaterial({ map: T, roughness: 0.6 })));
}

// ---- as peças que ficam na beira do caminho. Frente = +z, x = para fora da trilha
const PECA = {
  // locomotiva a vapor da Madeira-Mamoré, comida pela ferrugem e pelo mato, com o tênder atrás
  loco(f, r) {
    const F = '#6e3a20', P = '#3a2a22', O = '#8a4c2a', roda = (x, y, z, R) => { f.bota(new THREE.TorusGeometry(1, 0.09, 6, 22), [x, y, z], [R, R, R * 1.2], P, [0, Math.PI / 2, 0]); f.bota(cil(1, 1, 12), [x, y, z], [R * 0.24, 0.12, R * 0.24], P, [0, 0, Math.PI / 2]); for (let k = 0; k < 5; k++) f.bota(cubo, [x, y, z], [0.05, R * 1.9, 0.07], P, [k * Math.PI / 5, 0, 0]); };
    f.bota(cubo, [0, 1.05, 0.2], [1.25, 0.3, 8.2], P); f.bota(cil(0.72, 0.72, 22), [0, 2.05, 1.5], [1, 5, 1], F, [Math.PI / 2, 0, 0]); f.bota(cil(0.8, 0.8, 22), [0, 2.05, 3.7], [1, 1, 1], P, [Math.PI / 2, 0, 0]); f.bota(cil(0.5, 0.66, 22), [0, 2.05, 4.25], [1, 0.12, 1], O, [Math.PI / 2, 0, 0]);
    for (const z of [-0.6, 0.6, 1.9, 3.1]) f.bota(new THREE.TorusGeometry(0.735, 0.025, 5, 24), [0, 2.05, z], [1, 1, 1], O);
    f.bota(cil(0.2, 0.2), [0, 3.05, 3.65], [1, 0.8, 1], P); f.bota(cil(0.52, 0.2, 18), [0, 3.65, 3.65], [1, 0.55, 1], P); f.bota(cil(0.3, 0.52, 18), [0, 4.02, 3.65], [1, 0.2, 1], F); // chaminé balão
    f.bota(cil(0.32, 0.36), [0, 2.85, 1.9], [1, 0.5, 1], O); f.bota(semi, [0, 3.1, 1.9], [0.32, 0.26, 0.32], O); f.bota(cil(0.36, 0.4), [0, 2.85, 0.4], [1, 0.45, 1], F); f.bota(semi, [0, 3.07, 0.4], [0.36, 0.28, 0.36], F); f.bota(cil(0.05, 0.17), [0, 3, 2.8], [1, 0.3, 1], O);
    f.bota(cil(0.24, 0.24), [0, 3.05, 4.15], [1, 0.4, 1], P, [Math.PI / 2, 0, 0]); // farol
    for (const x of [-0.82, 0.82]) { f.bota(cubo, [x, 2.35, -1.95], [0.06, 1.5, 1.7], F); for (const z of [-2.75, -1.95, -1.15]) f.bota(cubo, [x, 3.3, z], [0.07, 0.8, 0.12], F); f.bota(cil(0.26, 0.26), [x * 0.98, 1.05, 3.5], [1, 0.95, 1], P, [Math.PI / 2, 0, 0]); f.bota(cubo, [x * 1.12, 0.72, 1.2], [0.06, 0.12, 3.6], O, [0.03, 0, 0]); f.bota(cubo, [x, 1.35, 1.2], [0.42, 0.05, 5.4], O); f.entre([x * 0.95, 2.5, -0.9], [x * 0.95, 2.5, 3.9], 0.025, P); }
    f.bota(cubo, [0, 2.75, -1.12], [1.64, 1.9, 0.06], F); f.bota(cubo, [0.05, 3.78, -2], [2, 0.07, 2.3], P, [0.02, 0, 0.05]);
    for (const x of [-0.56, 0.56]) { for (const z of [-0.9, 0.5, 1.9]) roda(x, 0.62, z, 0.62); for (const z of [3.1, 4]) roda(x, 0.36, z, 0.36); }
    for (let k = -4; k <= 4; k++) f.entre([k * 0.17, 0.95, 4.5], [k * 0.11, 0.1, 5.35 - Math.abs(k) * 0.1], 0.03, F); f.bota(cubo, [0, 1, 4.5], [1.9, 0.26, 0.14], '#7b2b1a'); f.bota(cubo, [0, 0.12, 5.2], [1.1, 0.07, 0.12], F);
    f.bota(cubo, [0, 1, -5], [1.5, 0.25, 3.4], P); for (const x of [-0.8, 0.8]) { f.bota(cubo, [x, 1.75, -5], [0.06, 1.3, 3.3], O); for (const z of [-4, -5.9]) roda(x * 0.7, 0.38, z, 0.38); } f.bota(cubo, [0, 1.75, -6.65], [1.6, 1.3, 0.06], O); f.bota(cubo, [0, 1.55, -5.2], [1.5, 0.8, 2.8], '#2b2119');
  },
  // três vagões de minério encostados desde que a mina fechou
  vagoes(f, r) {
    for (let k = 0; k < 3; k++) { const z = (k - 1) * 5.6, c = ['#74402a', '#5c3626', '#7d4a30'][k], t = k === 2 ? 0.07 : 0; f.bota(cubo, [0, 0.95, z], [1.7, 0.22, 4.8], '#33261f'); for (const x of [-1, 1]) { f.bota(cubo, [x * 1.04, 1.78, z], [0.06, 1.55, 4.7], c, [0, 0, -x * 0.16 + t]); for (let q = -2; q <= 2; q++) f.bota(cubo, [x * 1.12, 1.78, z + q * 1.08], [0.09, 1.5, 0.1], '#4b2c20', [0, 0, -x * 0.16 + t]); for (const q of [-1.8, -1.05, 1.05, 1.8]) { f.bota(cil(1, 1, 18), [x * 0.56, 0.42, z + q], [0.42, 0.1, 0.42], '#2d221c', [0, 0, Math.PI / 2]); f.bota(cil(1, 1, 14), [x * 0.63, 0.42, z + q], [0.2, 0.1, 0.2], '#58382a', [0, 0, Math.PI / 2]); } }
      for (const q of [-1, 1]) { f.bota(cubo, [0, 1.75, z + q * 2.35], [2.1, 1.5, 0.06], c); f.bota(cubo, [0, 0.95, z + q * 2.62], [0.18, 0.18, 0.5], '#33261f'); } if (k !== 1) { const g = new THREE.SphereGeometry(1, 18, 8, 0, 6.2832, 0, 1.5708), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * (0.8 + 0.3 * ruido(p.getX(i) * 4, p.getZ(i) * 4, k + 3))); g.computeVertexNormals(); f.bota(g, [0, 1.95, z], [0.98, 0.75, 2.25], '#241f22'); } }
  },
  // casa de quilombo: pau a pique barreado e teto de palha
  oca(f, r) {
    const b = '#9c6440', w = 4.2, d = 3.2, P = '#a58a55', S = '#7f683d'; f.bota(cubo, [0, 0.6, 0], [w, 2.9, d], b); f.bota(cubo, [-w / 2 - 0.01, 0.85, 0.2], [0.06, 1.8, 0.85], '#1d140e'); f.bota(cubo, [-w / 2 - 0.01, 1.2, -1.05], [0.06, 0.55, 0.5], '#1d140e'); f.bota(cubo, [0.4, 1.2, -d / 2 - 0.01], [0.6, 0.55, 0.06], '#1d140e');
    for (const x of [-1, 1]) for (const z of [-1, 1]) f.bota(cil(0.07, 0.08, 7), [x * w / 2, 0.8, z * d / 2], [1, 2.8, 1], '#4d3823');
    for (let k = 0; k < 4; k++) { const e = 1 - k * 0.22, y = 2 + k * 0.62; f.bota(new THREE.CylinderGeometry(0.62, 1, 1, 4, 1).rotateY(Math.PI / 4), [0, y + 0.22, 0], [(w / 2 + 0.75) * 1.42 * e, 0.72, (d / 2 + 0.75) * 1.42 * e], k & 1 ? S : P); }
    f.bota(cil(0.12, 0.12, 7), [0, 4.12, 0], [1, 1.6, 1], S, [0, 0, Math.PI / 2]); f.bota(cil(0.26, 0.2, 10), [-w / 2 - 0.9, 0.25, 1.3], [1, 0.5, 1], '#8a4a2c'); f.bota(cil(0.05, 0.05, 6), [-w / 2 - 1.6, 0.05, -0.9], [1, 1.1, 1], '#5a4026', [1.2, 0.5, 0]);
  },
  // cruzes na entrada da grota
  cruzes(f, r) {
    const B = '#e9e5d8', cruz = (x, z, h, g, c = B) => { f.bota(cubo, [x, h / 2, z], [h * 0.09, h, h * 0.07], c, [0, g, 0]); f.bota(cubo, [x, h * 0.72, z], [h * 0.56, h * 0.09, h * 0.07], c, [0, g, 0]); }; const g = -0.4;
    f.bota(cubo, [0, 0.1, 0], [2.4, 0.7, 2.4], '#a49a8c'); f.bota(cubo, [0, 0.5, 0], [1.5, 0.4, 1.5], '#b8ae9e'); cruz(0, 0, 3.6, g); for (let k = 0; k < 11; k++) cruz(0.9 + (k % 3) * 0.75, (k - 5) * 0.62, 0.8 + r() * 0.3, g + (r() - 0.5) * 0.3, k % 3 ? '#6a4b30' : B); for (let k = 0; k < 16; k++) f.bota(bola, [-1.3 + r() * 0.4, 0.08, (r() - 0.5) * 4], [0.13 + r() * 0.12, 0.12, 0.14 + r() * 0.1], '#8d8478');
  },
  // Marco Zero de Macapá: coluna de concreto com o furo redondo por onde passa o sol do equinócio
  zero(f, r) {
    const s = new THREE.Shape(); s.moveTo(-1.5, 0); s.lineTo(1.5, 0); s.lineTo(1.5, 21); s.absarc(0, 21, 1.5, 0, Math.PI); s.closePath(); const h = new THREE.Path(); h.absarc(0, 20.4, 0.95, 0, Math.PI * 2, true); s.holes.push(h);
    f.bota(new THREE.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: false, curveSegments: 20 }).translate(0, 0, -0.75), [0, 0, 0], [1, 1, 1], '#d9d3c4'); { const u = f.g[0].attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 7, u.getY(i) / 9); } f.bota(cubo, [0, 0, 0], [5.6, 1, 4.4], '#c9c2b2'); f.bota(cubo, [0, 0.6, 0], [4.2, 0.4, 3], '#d6d0c2'); f.bota(new THREE.TorusGeometry(1.02, 0.09, 6, 26), [0, 20.4, -0.76], [1, 1, 1], '#d8a522');
  },
};

export function lugares(W, { varios, liso, r }) {
  const { t } = W, D = t.def; let ferro, cal; const tinta = k => ['loco', 'vagoes'].includes(k) ? ferro ||= mat(W, 'ferro', 0.92, 0.25) : cal ||= mat(W, 'cal', 0.92);
  for (const m of t.marcos) {
    if (m.tipo === 'roda' || m.tipo === 'quadro') { geoglifo(W, m); continue; }
    const f = new Feixe(); PECA[m.tipo](f, r); const o = f.fim(W, tinta(m.tipo)); o.position.set(m.x, m.y, m.z); if (m.reto) leito(W, m); o.rotation.set(m.inc || 0, m.giro, 0, 'YXZ'); if (m.l < 0) o.rotation.y += Math.PI, o.rotation.x *= -1; W.cena.add(o); if (m.tipo === 'zero') equador(W, m);
  }
  if (D.farolMar) farolMar(W); if (D.lago) lago(W); if (D.torreDigital) torreDigital(W); if (D.forte) forte(W); if (D.trilhos) trilhos(W, varios, liso, r); if (D.seringa) seringa(W, varios, liso); if (D.lavoura === 'arroz') arrozal(W);
}

// aterro com trilho debaixo da locomotiva e dos vagões: o topo segue o prumo da peça e as saias morrem no chão
function leito(W, m) {
  const { t } = W, L = m.tipo === 'loco' ? 9 : 10.5, p = [], ix = [], c = [], q = new THREE.Color(), sn = Math.sin(m.giro), cs = Math.cos(m.giro), N = 26, U = [-2, -1.5, -1.05, 0, 1.05, 1.5, 2], f = new Feixe();
  for (let i = 0; i <= N; i++) { const d = lerp(-L, L, i / N), topo = m.y - Math.sin(m.inc) * d - 0.1, ponta = Math.min(1, (L - Math.abs(d)) / 2.2); U.forEach((u, j) => { const x = m.x + sn * d + cs * u, z = m.z + cs * d - sn * u, h = t.altura(x, z), k = Math.abs(u) > 1.8 ? 0 : Math.abs(u) > 1.3 ? 0.55 : 1, gr = ruido(x * 1.7, z * 1.7, 6); p.push(x, k ? Math.max(h - 0.05, lerp(h - 0.05, topo + 0.05 * gr, k * ponta)) : h - 0.15, z); q.set(gr > 0.05 ? '#7d6549' : '#77743f').multiplyScalar(0.85 + 0.45 * ruido(x * 5, z * 5, 7)); c.push(q.r, q.g, q.b); if (i < N && j < U.length - 1) { const a = i * U.length + j; ix.push(a, a + U.length, a + 1, a + 1, a + U.length, a + U.length + 1); } }); }
  const g = W.guarda(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = new THREE.Mesh(g, W.guarda(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }))); o.receiveShadow = true; W.cena.add(o);
  for (const l of [-0.57, 0.57]) f.bota(cubo, [l, -0.04, 0], [0.07, 0.12, L * 1.9], '#7a4226'); for (let d = -L * 0.92; d < L * 0.93; d += 0.8) f.bota(cubo, [0, -0.12, d], [1.9, 0.12, 0.22], '#4b3828'); const R = f.fim(W, mat(W, null, 0.9)); R.position.set(m.x, m.y, m.z); R.rotation.set(m.inc, m.giro, 0, 'YXZ'); W.cena.add(R);
}

// geoglifo: vala redonda ou quadrada com mureta de terra dos dois lados, tudo coberto de capim
function geoglifo(W, m) {
  const { t } = W, P = [[6.4, -0.3], [4.6, 0.24], [3, 0.56], [2, 0.5], [1, 0.1], [-0.6, 0.07], [-1.6, 0.38], [-2.6, 0.44], [-4, 0.2], [-5.6, -0.3]], N = 200, p = [], c = [], ix = [], q = new THREE.Color(), alto = new THREE.Color('#b9b276'), fundo = new THREE.Color('#6a6636'), lama = new THREE.Color('#6b5a34');
  for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, k = m.tipo === 'quadro' ? 1 / Math.pow(Math.abs(Math.cos(a)) ** 9 + Math.abs(Math.sin(a)) ** 9, 1 / 9) : 1; P.forEach(([d, h], j) => { const R = (m.raio + d * 0.9) * k, x = m.x + Math.cos(a) * R, z = m.z + Math.sin(a) * R, gr = ruido(x * 0.8, z * 0.8, 9); p.push(x, t.altura(x, z) + h * (1 + 0.15 * gr), z); q.copy(fundo).lerp(alto, passo(0.05, 0.42, h + 0.1 * gr)); if (h < 0.15 && h > 0 && gr > 0.25) q.lerp(lama, 0.6); q.multiplyScalar(0.86 + 0.22 * ruido(x * 3, z * 3, 4) + 0.16 * ruido(x * 0.6, z * 0.6, 14)); c.push(q.r, q.g, q.b); if (i < N && j < P.length - 1) { const v = i * P.length + j; ix.push(v, v + P.length, v + 1, v + 1, v + P.length, v + P.length + 1); } }); }
  const g = W.guarda(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) if (n.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  const o = new THREE.Mesh(g, W.guarda(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }))); o.material.shadowSide = THREE.DoubleSide; o.receiveShadow = true; W.cena.add(o);
}

// a linha do Equador atravessa a estrada: baldrame de concreto rente ao chão e uma placa para cada hemisfério
function equador(W, m) {
  const { t } = W, z = m.z, p = [], ix = [], a = -t.meia(z) - 2.4, b = m.u - 1.5, N = 60; for (let i = 0; i <= N; i++) { const x = t.centro(z) + lerp(a, b, i / N); for (const d of [-0.22, 0.22]) p.push(x, t.altura(x, z + d) + 0.03, z + d); if (i < N) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }
  const g = W.guarda(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = new THREE.Mesh(g, W.guarda(new THREE.MeshStandardMaterial({ color: '#d9b845', roughness: 0.85, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))); o.receiveShadow = true; W.cena.add(o);
  for (const [s, d] of [[['HEMISFÉRIO', 'SUL'], -2.6], [['HEMISFÉRIO', 'NORTE'], 2.6]]) { const u = -t.meia(z + d) - 1.5, x = t.centro(z + d) + u, y = t.altura(x, z + d), G = new THREE.Group(), q = placa(W, s, 1.9); q.position.y = 1.75; q.rotation.y = Math.PI; G.add(q); const f = new Feixe(); for (const l of [-0.7, 0.7]) f.bota(cil(0.05, 0.06, 8), [l, 0.9, 0.06], [1, 2.4, 1], '#6b4c33'); G.add(f.fim(W, mat(W, null, 0.9))); G.position.set(x, y, z + d); G.rotation.y = 0.18; W.cena.add(G); }
}

// o Farol do Cabeço: o mar levou a vila e ele ficou sozinho lá dentro, inclinado; em volta, o que sobrou das casas
function farolMar(W) {
  const { t } = W, f = new Feixe(), B = '#e4ddcf', X = '#8c4a2c', r = sorteio(91); f.bota(cil(1.15, 1.9, 24), [0, 5, 0], [1, 14, 1], B); f.bota(cil(1.21, 1.3, 24), [0, 9.4, 0], [1, 1.5, 1], '#a4452f'); f.bota(cil(1.62, 1.77, 24), [0, 3.1, 0], [1, 1.6, 1], '#a4452f'); f.bota(cil(2.4, 2.6, 20), [0, -1, 0], [1, 2.6, 1], '#8f8a7c');
  f.bota(cil(1.75, 1.4, 24), [0, 12.1, 0], [1, 0.4, 1], '#b9b1a2'); f.bota(cil(0.72, 0.78, 12), [0, 13.2, 0], [1, 1.9, 1], '#2f3a3e'); f.bota(cil(0.05, 0.98, 14), [0, 14.6, 0], [1, 0.9, 1], X); for (let k = 0; k < 12; k++) if (k !== 4 && k !== 5) { const a = k / 12 * 6.2832; f.bota(cil(0.03, 0.03, 5), [Math.cos(a) * 1.65, 12.8, Math.sin(a) * 1.65], [1, 1, 1], X); } f.bota(new THREE.TorusGeometry(1.65, 0.035, 5, 28, 5.1), [0, 13.3, 0], [1, 1, 1], X, [Math.PI / 2, 0, 2.6]);
  for (const [y, a] of [[4.6, 0.3], [8, 0.5], [1.8, 0.1]]) f.bota(cubo, [Math.cos(a) * 1.42, y, -Math.sin(a) * 1.42], [0.5, 0.9, 0.5], '#2b2a27', [0, a, 0]);
  const z = lerp(t.largada, t.chegada, 0.3), o = f.fim(W, mat(W, 'cal', 0.85)); o.position.set(t.centro(z) - 27, t.mar - 0.8, z); o.rotation.set(-0.07, 0.4, 0.2); W.cena.add(o);
  const q = new Feixe(); for (let k = 0; k < 7; k++) { const zz = z + (r() - 0.5) * 62, x = t.centro(zz) - 11 - r() * 12, y = Math.max(t.altura(x, zz), t.mar - 1.2); if (k < 3) { q.bota(cubo, [x, y + 0.35, zz], [0.25, 1.6 + r(), 2.6 + r() * 2], '#b9a78c', [0.1 * r(), r() * 3, 0.12]); q.bota(cubo, [x + 1.4, y + 0.1, zz + 1.2], [2.4, 1.1, 0.25], '#a98f76', [0, r() * 3, 0.2]); } else q.bota(cil(0.13, 0.2, 9), [x, y + 0.8, zz], [1, 2.6 + r(), 1], '#77695a', [(r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5]); }
  W.cena.add(q.fim(W, o.material));
}

// represa de Xingó: água verde parada no fundo do paredão, com os catamarãs de passeio
function lago(W) {
  const { t } = W, y = t.E[Math.round(t.largada / DZ)] - 41, p = [], uv = [], ix = [], N = Math.ceil(t.fim / 5); for (let i = 0; i <= N; i++) { const z = Math.min(t.fim, i * 5), c = t.centro(z); for (const u of [-12, -100]) { p.push(c + u, y, z); uv.push((c + u) / 14, z / 14); } if (i < N) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = W.guarda(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const ond = W.ondas; const m = new THREE.Mesh(g, W.guarda(new THREE.MeshStandardMaterial({ color: '#0f6a5c', roughness: 0.14, metalness: 0.1, side: THREE.DoubleSide, envMapIntensity: 0.8, normalMap: ond, normalScale: new THREE.Vector2(0.25, 0.25) }))); m.frustumCulled = false; W.cena.add(m);
  const f = new Feixe(); for (const [q, u, a] of [[0.32, -44, 0.2], [0.55, -38, 2.9], [0.78, -47, 0.5]]) { const z = lerp(t.largada, t.chegada, q), x = t.centro(z) + u, R = (dx, dz) => [x + dx * Math.cos(a) + dz * Math.sin(a), z - dx * Math.sin(a) + dz * Math.cos(a)], b = (dx, h, dz, s, c) => { const [X, ZZ] = R(dx, dz); f.bota(cubo, [X, y + h, ZZ], s, c, [0, a, 0]); }; for (const l of [-2, 2]) b(l, 0.4, 0, [1, 1.1, 13], '#f1f3f2'); b(0, 1.1, 0, [5.4, 0.25, 12.4], '#dfe4e4'); b(0, 3.6, -0.6, [5.2, 0.18, 9.6], '#2f7db0'); for (const l of [-2.4, 2.4]) for (const d of [-5, -1.8, 1.4, 4]) b(l, 2.3, d, [0.12, 2.5, 0.12], '#f1f3f2'); b(0, 1.7, 0, [3.6, 0.9, 7.4], '#c9763a'); }
  W.cena.add(f.fim(W, mat(W, null, 0.5)));
}

// Torre de TV Digital de Brasília, a "Flor do Cerrado", no alto do morro, lá longe
function torreDigital(W) {
  const f = new Feixe(), c = new THREE.Color(W.clima.neblina), cor = (h, k = 0.42) => '#' + new THREE.Color(h).lerp(c, k).getHexString(), B = cor('#e6e2da'), S = cor('#8e9296'); f.bota(cil(2, 3.4, 18), [0, 40, 0], [1, 80, 1], B);
  for (const [l, y, h] of [[1, 34, 17], [-1, 44, 17]]) { let a = [0, y, 0]; for (let k = 1; k <= 6; k++) { const e = k / 6, b = [l * (3 + 9 * Math.sin(e * 1.5708)), y + h * (1 - Math.cos(e * 1.5708)) * 0.9, 0]; f.entre(a, b, 1.5, B); a = b; } f.bota(cil(5.2, 1.6, 18), [a[0], a[1] + 1.4, 0], [1, 2.6, 1], B); f.bota(semi, [a[0], a[1] + 2.6, 0], [5, 4.6, 5], S); }
  for (let k = 0; k < 6; k++) f.bota(cil(0.75 - k * 0.09, 0.85 - k * 0.09, 8), [0, 82 + k * 5.4, 0], [1, 5.4, 1], cor(k & 1 ? '#f0ece4' : '#c23b26'));
  const o = f.fim(W, W.guarda(new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }))); o.castShadow = o.receiveShadow = false; const a = Math.atan2(W.t.centro(W.t.chegada) - W.t.centro(W.t.largada), W.t.chegada - W.t.largada) + 0.05; o.position.set(Math.sin(a) * 332, 18, Math.cos(a) * 332); o.rotation.y = a; o.renderOrder = -8; o.frustumCulled = false; W.serras.add(o);
}

// Real Forte Príncipe da Beira: muralha em estrela, de pedra canga, com guarita na ponta de cada baluarte
function forte(W) {
  const { t } = W, z0 = t.chegada + 38, x0 = t.centro(z0), y0 = t.E[Math.round(t.chegada / DZ)], H = 8.4, P = [[-37, 60], [-37, 14], [-44, 13], [-47, -10], [-24, -8], [-23, 0], [23, 0], [24, -8], [47, -10], [44, 13], [37, 14], [37, 60]], p = [], uv = [], ix = [], f = new Feixe(), C1 = '#7d6250', C2 = '#94765f';
  let d = 0; P.forEach(([x, z], i) => { if (i) d += Math.hypot(x - P[i - 1][0], z - P[i - 1][1]); const k = 0.965; for (const [y, e] of [[-6, 1.02], [H, k]]) { p.push(x0 + x * e, y0 + y, z0 + (z - 25) * e + 25); uv.push(d / 7.6, y / 7.6); } if (i) { const a = i * 2 - 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } });
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g = g.toNonIndexed(); g.computeVertexNormals(); const m = new THREE.Mesh(W.guarda(g), W.guarda(new THREE.MeshStandardMaterial({ map: gasto(W, 'pedra'), color: '#a67f62', roughness: 0.95, side: THREE.DoubleSide }))); m.material.shadowSide = THREE.DoubleSide; m.castShadow = m.receiveShadow = true; W.cena.add(m);
  const T = ([x, z]) => [x0 + x * 0.965, z0 + (z - 25) * 0.965 + 25]; for (let i = 1; i < P.length; i++) { const [ax, az] = T(P[i - 1]), [bx, bz] = T(P[i]), L = Math.hypot(bx - ax, bz - az), a = Math.atan2(bx - ax, bz - az), n = Math.max(1, Math.round(L / 4.6)); f.bota(cil(0.26, 0.26, 8), [(ax + bx) / 2, y0 + H, (az + bz) / 2], [1, L + 0.3, 1], C2, [Math.PI / 2, 0, -a]); for (let k = 0; k < n; k++) { const e = (k + 0.5) / n; f.bota(cubo, [lerp(ax, bx, e), y0 + H + 0.75, lerp(az, bz, e)], [1.3, 1.5, L / n - (n > 1 ? 1.2 : 0)], C1, [0, a, 0]); } }
  for (const i of [3, 8]) { const [x, z] = T(P[i]); f.bota(cil(1.15, 0.25, 12), [x, y0 + H - 0.7, z], [1, 1.8, 1], C2); f.bota(cil(1.1, 1.1, 12), [x, y0 + H + 1.4, z], [1, 2.6, 1], C1); f.bota(semi, [x, y0 + H + 2.7, z], [1.25, 1.2, 1.25], C2); f.bota(bola, [x, y0 + H + 4, z], [0.2, 0.25, 0.2], C2); for (const a of [-0.7, 0, 0.7]) f.bota(cubo, [x + Math.sin(a) * 1.08, y0 + H + 1.7, z - Math.cos(a) * 1.08], [0.22, 0.8, 0.2], '#17120e', [0, -a, 0]); }
  const s = new THREE.Shape(); s.moveTo(-1.7, 0); s.lineTo(1.7, 0); s.lineTo(1.7, 2.9); s.absarc(0, 2.9, 1.7, 0, Math.PI); s.closePath(); const zf = z0 + 25 - 25 * 0.985; f.bota(cubo, [x0, y0 + 3.2, zf + 0.35], [7, 7.4, 1.1], C2); f.bota(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }), [x0, y0, zf - 0.27], [1, 1, 1], '#120d0a'); f.bota(cubo, [x0, y0 + 7.1, zf + 0.2], [7.8, 0.5, 1.6], C1); f.bota(cubo, [x0, y0 + 5.7, zf - 0.23], [1.3, 1.1, 0.12], '#cfc4ae'); for (const l of [-2.6, 2.6]) f.bota(cubo, [x0 + l, y0 + 2.9, zf - 0.28], [0.7, 6.6, 0.3], C1);
  const zp = zf - 0.4, za = t.chegada + 22; for (let z = za; z < zp; z += 0.42) f.bota(cubo, [lerp(t.centro(z), x0, (z - za) / (zp - za)), y0 + 0.14, z], [3.6, 0.09, 0.38], z * 7 % 2 < 1 ? '#7b6145' : '#6a5139'); W.cena.add(f.fim(W, mat(W, 'cal', 0.95)));
}

// estrada de ferro morta: dormente podre rente ao chão e trilho retorcido jogado na beira
function trilhos(W, varios, liso, r) {
  const { t } = W, D = [], T = []; for (let z = 6; z < t.fim - 4; z += 0.78) { if (t.trecho(z).t !== 'livre' || ruido(z / 9, 3, 71) < -0.12 || r() < 0.18) continue; const u = (r() - 0.5) * 0.24, x = t.centro(z) + u, g = Math.atan2(t.centro(z + 1) - t.centro(z - 1), 2), a = t.altura(x - 0.7, z), b = t.altura(x + 0.7, z), o = t.amostra(x, z, {}); if (o.m > 0.12 || t.nivelAgua(x, z) > o.h - 0.05) continue; D.push([[x, (a + b) / 2 - 0.045, z], [2.05 - r() * 0.35, 0.13, 0.22], [0, g + (r() - 0.5) * 0.12, Math.atan2(b - a, 1.4)], 0.6 + r() * 0.45]); }
  const L = 7; for (const l of [-1, 1]) for (let z = 8; z < t.fim - 12; z += L) { if (ruido(z / 26, l * 6, 13) < 0.02 || t.marcos.some(m => Math.abs(m.z - z) < 14 && m.l === l)) continue; for (const d of [0, 1]) { const u = q => l * (t.meia(q) + 1.1 + d * 1.02 + 0.35 * ruido(q / 9, l + d, 5)), a = z, b = z + L + 0.05, xa = t.centro(a) + u(a), xb = t.centro(b) + u(b), ya = t.altura(xa, a) + 0.07, yb = t.altura(xb, b) + 0.07; if (t.noRio(xa, a, 0.1) || t.noRio(xb, b, 0.1) || t.trecho(a).t === 'ponte' || t.trecho(b).t === 'ponte') continue; const w = Math.hypot(xb - xa, L); for (const [h, q, e] of [[0.02, 0.12, 0.03], [0.07, 0.03, 0.09], [0.12, 0.065, 0.035]]) T.push([[(xa + xb) / 2, (ya + yb) / 2 + h - 0.05, z + L / 2], [q, e, Math.hypot(w, yb - ya)], [-Math.atan2(yb - ya, w), Math.atan2(xb - xa, L), 0], 0.8 + r() * 0.3]); } }
  varios(W.guarda(cubo.clone()), liso('#5b4431', 0.95), D); const f = liso('#7a4226', 0.8); f.metalness = 0.35; varios(W.guarda(cubo.clone()), f, T);
}

// seringueira riscada: os cortes em bandeira e a tigelinha aparando o leite
function seringa(W, varios, liso) {
  const { t } = W, R = [], L = [], K = [], q = sorteio(t.def.semente * 23); for (const a of t.arvores) { if (!['alta', 'folhosa', 'castanheira'].includes(a.tipo) || a.tipo === 'castanheira' || Math.abs(a.u) > t.meia(a.z) + 7 || q() < 0.35) continue; const s = Math.sign(a.u), n = -s, e = a.r * 0.98, g = n > 0 ? Math.PI / 2 : -Math.PI / 2, fx = a.x + n * e * 0.86, fz = a.z - e * 0.55, gi = Math.atan2(n * 0.86, -0.55); for (let k = 0; k < 7; k++) R.push([[fx, a.y + 1.05 + k * 0.13, fz], [e * 1.15, 0.03, 0.05], [0, gi, 0.5], 0.9 + q() * 0.2]); L.push([[fx, a.y + 1.35, fz], [0.02, 0.95, 0.055], [0, gi, 0], 1]); K.push([[fx + n * 0.07, a.y + 0.86, fz - 0.05], [1, 1, 1], [0, 0, 0], 1]); }
  varios(W.guarda(cubo.clone()), liso('#d9b48a', 0.9), R); varios(W.guarda(cubo.clone()), liso('#f4f0e4', 0.5), L); varios(W.guarda(new THREE.CylinderGeometry(0.075, 0.05, 0.09, 10)), liso('#b9bdbd', 0.4), K);
}

// arrozal ao longe: tabuleiros verdes alagados, separados por taipas de barro. De perto, o pé de arroz é o da mata (mundo.js)
function arrozal(W) {
  const { t } = W, y = t.aguas[0].y, p = [], n = [], c = [], uv = [], ix = [], q = new THREE.Color(), f = new Feixe(); for (const l of [-1, 1]) for (let z = -6; z < t.fim; z += 34) for (const [a, b] of [[15, 38], [41, 68], [71, 104], [107, 140]]) { const o = p.length / 3, k = 0.85 + 0.25 * ruido(z, a * l, 3); for (let i = 0; i <= 8; i++) for (const u of [a, (a + b) / 2, b]) { const zz = z + i / 8 * 32, x = t.centro(Math.min(t.fim - 1, Math.max(0, zz))) + l * u; p.push(x, y + 0.36 + 0.08 * ruido(x / 3, zz / 3, 5), zz); n.push(0, 1, 0); uv.push(x / 4.6, zz / 4.6); q.set('#a3c552').multiplyScalar(k * (0.9 + 0.2 * ruido(x / 4, zz / 4, 8))); c.push(q.r, q.g, q.b); } for (let i = 0; i < 8; i++) for (const j of [0, 1]) { const v = o + i * 3 + j; ix.push(v, v + 3, v + 1, v + 1, v + 3, v + 4); }
    if (z > 0 && z < t.fim - 34) { if (a === 15) { const xb = t.centro(z + 16) + l * 13.4, g = Math.atan2(t.centro(z + 33) - t.centro(z - 1), 34); f.bota(cubo, [xb, y + 0.1, z + 16], [1.7, 0.75, 35], '#40382c', [0, g, 0]); } const x = t.centro(z + 16) + l * (b + 1.5); f.bota(cil(0.35, 1.3, 6), [x, y + 0.2, z + 16], [1, 0.9, 1], '#3c342a'); f.bota(cubo, [x, y + 0.1, z + 16], [1.8, 0.7, 34], '#40382c'); const xz = t.centro(z - 1) + l * (a + b) / 2; f.bota(cubo, [xz, y + 0.1, z - 1], [b - a + 3, 0.7, 1.5], '#40382c'); } }
  const g = W.guarda(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const m = new THREE.Mesh(g, W.guarda(new THREE.MeshStandardMaterial({ map: gasto(W, 'arroz'), vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }))); m.receiveShadow = true; W.cena.add(m); W.cena.add(f.fim(W, mat(W, null, 0.95)));
}
