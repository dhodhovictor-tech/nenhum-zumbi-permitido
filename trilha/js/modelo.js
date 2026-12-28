// Os jipes, montados peça por peça. Medidas em metros a partir do chão; +z é a frente e +x a esquerda.
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from '../lib/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from '../lib/RoundedBoxGeometry.js';
import { CARROCERIAS } from './carrocerias.js';

const V3 = p => new THREE.Vector3(...p);
const COMUV = new Set(['decal', 'lente']);
// adesivos, relógios e lentes num desenho só: nome -> [x, y, largura, altura]
const REG = { farol: [0, 0, 256, 256], farolQ: [256, 0, 256, 176], relogioW: [512, 0, 512, 200], relogioT: [512, 200, 512, 150], relogioS: [512, 350, 512, 150], placa: [0, 260, 400, 130], jeep: [0, 400, 250, 100], jeepP: [0, 820, 250, 100], toyotaB: [260, 820, 320, 72], relevo: [590, 820, 420, 60], emblemaS: [0, 920, 100, 100], willys: [256, 400, 250, 60], toyota: [0, 510, 500, 64], emblemaT: [410, 260, 100, 70], bandeirante: [0, 580, 500, 64], suzuki: [512, 510, 400, 60], suzukiP: [512, 580, 400, 60], samurai: [0, 660, 1024, 150], troller: [260, 900, 300, 56], trollerP: [110, 964, 300, 56], land: [570, 900, 130, 66], defender: [420, 968, 330, 50], t4: [710, 900, 130, 60], jimny: [770, 964, 220, 56] };
let tinta; const adesivos = () => {
  if (tinta) return tinta; const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), em = (n, f) => { const [x, y, w, h] = REG[n]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); f(w, h); g.restore(); };
  const txt = (t, cor, f, w, h, esp = 0) => { g.font = f; g.fillStyle = cor; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = esp + 'px'; g.fillText(t, w / 2 + esp / 2, h / 2 + 2, w * 0.98); };
  const lente = (w, h) => { const q = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w * 0.55); q.addColorStop(0, '#fffdf2'); q.addColorStop(0.18, '#d9dcd8'); q.addColorStop(0.45, '#8f9797'); q.addColorStop(0.75, '#c9cecd'); q.addColorStop(1, '#6d7474'); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 9) { g.fillStyle = x % 27 ? 'rgba(255,255,255,.22)' : 'rgba(20,25,25,.3)'; g.fillRect(x, 0, 3, h); } g.fillStyle = 'rgba(30,36,36,.35)'; for (const y of [0.3, 0.62]) g.fillRect(0, h * y, w, 3); };
  em('farol', lente); em('farolQ', lente);
  const relogio = (x, y, r, n) => { g.fillStyle = '#c9ccc8'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#141513'; g.beginPath(); g.arc(x, y, r * 0.91, 0, 7); g.fill(); g.strokeStyle = '#eceadd'; for (let i = 0; i <= n; i++) { const a = 2.4 + i / n * 4.6; g.lineWidth = i % 2 ? 1.5 : 3.5; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85); g.lineTo(x + Math.cos(a) * r * 0.68, y + Math.sin(a) * r * 0.68); g.stroke(); } g.strokeStyle = '#ff5a2a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(3.1) * r * 0.7, y + Math.sin(3.1) * r * 0.7); g.stroke(); };
  em('relogioW', (w, h) => { relogio(w / 2, h / 2, 94, 12); for (const x of [60, 150, 362, 452]) relogio(x, h / 2, 38, 6); });
  em('relogioT', (w, h) => { g.fillStyle = '#1b1c1a'; g.fillRect(0, 0, w, h); relogio(150, h / 2, 68, 12); relogio(330, h / 2, 68, 12); for (const y of [42, 108]) relogio(450, y, 30, 6); });
  em('relogioS', (w, h) => { g.fillStyle = '#161716'; g.fillRect(0, 0, w, h); relogio(120, h / 2, 66, 12); relogio(280, h / 2, 66, 12); relogio(420, h / 2, 46, 6); });
  em('placa', (w, h) => { g.fillStyle = '#b9bdbb'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a3d3c'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); txt('SC   LAGES', '#2a2d2c', '600 24px Arial', w, 48); g.translate(0, 28); txt('BAR 4X40', '#1d201f', '700 78px Arial Narrow, Arial', w, h - 22, 4); });
  const L = (n, t, cor, f, e = 0) => em(n, (w, h) => txt(t, cor, f, w, h, e));
  L('jeep', 'Jeep', '#f0ecdc', '700 88px Arial, sans-serif'); L('willys', 'WILLYS', '#f0ecdc', '800 52px Arial, sans-serif', 5); L('toyota', 'TOYOTA', '#b3241c', '900 58px Arial Black, Arial, sans-serif', 16); L('bandeirante', 'BANDEIRANTE', '#e9e9e4', '800 50px Arial, sans-serif', 7); L('suzuki', 'SUZUKI', '#eceeec', '900 54px Arial Black, Arial, sans-serif', 10); L('suzukiP', 'SUZUKI', '#191a19', '900 54px Arial Black, Arial, sans-serif', 10);
  L('jeepP', 'Jeep', '#1b1a18', '700 88px Arial, sans-serif'); L('toyotaB', 'TOYOTA', '#f4f4ee', '800 66px Arial, sans-serif', 5);
  L('troller', 'TROLLER', '#f1f2f0', '900 50px Arial Black, Arial, sans-serif', 6); L('trollerP', 'TROLLER', '#191a19', '900 50px Arial Black, Arial, sans-serif', 6); L('defender', 'DEFENDER', '#f1f2ee', '800 44px Arial, sans-serif', 14); L('t4', 'T4', '#f1f2f0', 'italic 900 56px Arial Black, Arial, sans-serif'); L('jimny', 'Jimny', '#d5d8d8', 'italic 800 50px Arial, sans-serif');
  em('land', (w, h) => { g.fillStyle = '#0f3d2a'; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 2, h / 2 - 2, 0, 0, 7); g.fill(); g.strokeStyle = '#d9d6bd'; g.lineWidth = 3; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 7, h / 2 - 7, 0, 0, 7); g.stroke(); txt('LAND', '#e8e5cf', '800 21px Arial', w - 24, 44, 1); txt('ROVER', '#e8e5cf', '800 21px Arial', w + 24, 82, 1); });
  em('relevo', (w, h) => { for (const [d, c] of [[2, 'rgba(255,255,255,.4)'], [-1.5, 'rgba(0,0,0,.5)']]) { g.save(); g.translate(0, d); txt('BANDEIRANTE', c, 'italic 800 44px Arial, sans-serif', w, h, 6); g.restore(); } });
  em('emblemaS', (w, h) => { g.fillStyle = '#e8ebeb'; g.beginPath(); [[50, 6], [84, 30], [66, 42], [50, 31], [40, 38], [88, 68], [50, 94], [16, 70], [34, 58], [50, 69], [60, 62], [12, 32]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); });
  em('emblemaT', (w, h) => { g.strokeStyle = '#e4e8e8'; g.lineWidth = 6; for (const [x, y, a, b] of [[50, 35, 45, 30], [50, 35, 15, 28], [50, 22, 30, 12]]) { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.stroke(); } });
  em('samurai', (w, h) => { [['#f4f2ea', 0], ['#c42a1c', 34], ['#23262b', 68]].forEach(([k, y]) => { g.fillStyle = k; g.beginPath(); g.moveTo(0, 118 - y * 0.2); g.lineTo(w * 0.52, 118 - y * 0.2); g.lineTo(w * 0.6, 40 + y * 0.8); g.lineTo(w, 40 + y * 0.8); g.lineTo(w, 58 + y * 0.8); g.lineTo(w * 0.61, 58 + y * 0.8); g.lineTo(w * 0.53, 124 - y * 0.2); g.lineTo(0, 124 - y * 0.2); g.fill(); }); g.font = 'italic 900 84px Arial Black, Arial, sans-serif'; g.fillStyle = '#23262b'; g.textBaseline = 'middle'; g.fillText('SAMURAI', 26, 52, 460); });
  tinta = new THREE.CanvasTexture(c); tinta.colorSpace = THREE.SRGBColorSpace; tinta.anisotropy = 8; return tinta;
};
const naTinta = (g, n) => { const [x, y, w, h] = REG[n], u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (x + u.getX(i) * w) / 1024, 1 - (y + (1 - u.getY(i)) * h) / 1024); return g; };

export class ModeloJipe {
  constructor(e, cor, cg) {
    this.e = e; this.grupo = new THREE.Group(); this.corpo = new THREE.Group(); this.grupo.add(this.corpo);
    this.suj = { value: 0 }; this.sujRoda = { value: 0 }; this.lixo = [];
    const mt = (o, suj = this.suj, C = THREE.MeshStandardMaterial) => { const m = new C({ side: THREE.DoubleSide, ...o }); this.lixo.push(m); return suj ? this.#enlameia(m, suj) : m; };
    const M = this.M = {
      lata: mt({ color: cor, roughness: 0.46, metalness: e.tipo === 'leve' ? 0.3 : 0, clearcoat: 0.75, clearcoatRoughness: 0.16 }, this.suj, THREE.MeshPhysicalMaterial), creme: mt({ color: '#ece6d3', roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.2 }, this.suj, THREE.MeshPhysicalMaterial),
      preto: mt({ color: '#1c1b19', roughness: 0.62, metalness: 0.2 }), plastico: mt({ color: '#242524', roughness: 0.78 }), prata: mt({ color: '#aaa8a3', roughness: 0.42, metalness: 0.35 }), grafite: mt({ color: '#3b3e3f', roughness: 0.6 }), radiador: mt({ color: '#0d0d0c', roughness: 0.9 }), ferro: mt({ color: '#6b6a66', roughness: 0.42, metalness: 0.75 }), cromo: mt({ color: '#dfe3e4', roughness: 0.12, metalness: 1 }),
      lona: mt({ color: '#22221f', roughness: 0.96 }), couro: mt({ color: '#3a2c22', roughness: 0.72 }),
      vidro: mt({ color: '#8fa8a4', roughness: 0.03, metalness: 0.0, transparent: true, opacity: 0.2, envMapIntensity: 1.6, depthWrite: false }, null), vidroE: mt({ color: '#0d1312', roughness: 0.06, envMapIntensity: 1.4 }, null), farol: mt({ color: '#fff6dc', emissive: '#ffe9b0', emissiveIntensity: 0.5, roughness: 0.2 }, null),
      lente: mt({ map: adesivos(), emissive: '#ffedc0', emissiveMap: adesivos(), emissiveIntensity: 0.12, roughness: 0.08, metalness: 0.25, envMapIntensity: 1.5 }), decal: mt({ map: adesivos(), transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.FrontSide }),
      freio: mt({ color: '#a3150e', emissive: '#ff2a12', emissiveIntensity: 0.12, roughness: 0.18 }), ambar: mt({ color: '#e07a10', emissive: '#ff7a10', emissiveIntensity: 0.1, roughness: 0.18 }), branco: mt({ color: '#dfe2de', roughness: 0.2 }),
      pele: mt({ color: '#b98460', roughness: 0.75 }, null), xadrez: mt({ color: '#a63a24', roughness: 0.95 }, null), jeans: mt({ color: '#3b4d63', roughness: 0.95 }, null), verde: mt({ color: '#33583a', roughness: 0.92 }, null), palha: mt({ color: '#cfae6c', roughness: 0.95 }, null),
    };
    const P = this.P = {}; for (const k in M) P[k] = []; this.alvo = null;
    this.cg = cg; const cgm = cg - e.dy, mt0 = e.m, cx = this.caixa.bind(this), tb = this.tubo.bind(this);
    const y0 = e.livre - e.dy + 0.02, ez = e.entre / 2, R = e.r0, ya = R;
    const A = this.A = CARROCERIAS[e.carroceria || 'willys'](this, e), { hx, cint, zt, F, yb, zp, yt, zs, lb, zg } = A, longo = A.teto === 'rigido';
    const tetoT = mt0.teto === 'te0' ? A.teto : { te1: 'nada', te2: 'lona', te3: 'rigido' }[mt0.teto], rack = tetoT === 'rigido' && mt0.bagageiro === 'ba2';

    // ---- por baixo: chassi, câmbio, escape, tanque
    this.par(() => { this.fio('preto', [[0.36, y0 - 0.02, F - 0.08], [0.36, y0 - 0.02, ez + 0.3], [0.37, y0 - 0.01, 0.4], [0.37, y0 - 0.01, -0.5], [0.38, y0 + 0.05, -ez], [0.38, y0 + 0.02, zt - 0.02]], 0.045, 4); for (const z of [ez + 0.44, ez - 0.44, -ez + 0.44, -ez - 0.42]) { cx('ferro', 0.07, 0.1, 0.05, 0.42, y0 - 0.06, z, 0.01); tb('ferro', [0.37, y0 - 0.1, z], [0.47, y0 - 0.1, z], 0.014, 8); } });
    for (const z of [ez + 0.15, 0.1, -ez + 0.3, zt + 0.12]) cx('preto', 0.72, 0.06, 0.07, 0, y0 - 0.01, z, 0.01);
    cx('ferro', 0.3, 0.22, 0.5, 0, y0 + 0.02, ez - 0.3, 0.05); tb('ferro', [0, y0 + 0.08, ez - 0.5], [0, y0 + 0.06, 0.02], 0.1, 12); cx('ferro', 0.36, 0.2, 0.2, -0.06, y0 + 0.0, -0.06, 0.05);
    this.fio('ferro', [[-0.2, y0 + 0.06, ez - 0.3], [-0.24, y0 - 0.05, 0.2], [-0.24, y0 - 0.05, -0.4], [-0.27, y0 + 0.1, -ez], [-0.5, y0 - 0.0, zt + 0.2], [-0.52, y0 - 0.02, zt - 0.08]], 0.024, 8); tb('ferro', [-0.24, y0 - 0.05, 0.08], [-0.24, y0 - 0.05, -0.42], 0.075, 16);
    cx('preto', 0.4, 0.2, 0.5, 0.05, y0 + 0.06, zt + 0.42, 0.04);
    // cofre do motor e caixas de roda por dentro
    { const t = A.cofre || cint - 0.06; cx('radiador', 0.84, t - A.piso, zg - zp - 0.14, 0, (t + A.piso) / 2, (zg + zp) / 2 - 0.02, 0.02); } cx('lata', hx * 2 - 0.08, cint - A.piso - 0.08, 0.02, 0, (cint + A.piso) / 2, zp + 0.06, 0);
    this.par(() => { const g = new THREE.CylinderGeometry(A.arco + 0.01, A.arco + 0.01, 0.26, 18, 1, true, Math.PI * 0.07, Math.PI * 0.86); g.rotateZ(Math.PI / 2); g.translate(hx - 0.17, ya + 0.0, -ez); this.bota('preto', g); });
    cx('plastico', hx * 2 - 0.06, 0.03, zp - zt - 0.04, 0, A.piso + 0.015, (zp + zt) / 2, 0); for (let i = 0; i < 9; i++) cx('plastico', hx * 1.1, 0.012, 0.03, 0, A.piso + 0.033, zt + 0.15 + i * 0.09, 0.004);

    // ---- para-choque, guincho e luzes
    if (mt0.parachoque === 'pc1') { cx('preto', 0.94, 0.19, 0.16, 0, yb + 0.04, F + 0.05, 0.02); this.par(() => { const g = new RoundedBoxGeometry(0.42, 0.13, 0.14, 2, 0.02); g.rotateY(0.35); g.rotateZ(0.28); g.translate(0.63, yb + 0.09, F - 0.01); this.bota('preto', g); cx('xadrez', 0.045, 0.1, 0.09, 0.32, yb + 0.02, F + 0.15, 0.02); this.fio('xadrez', [[0.32, yb + 0.06, F + 0.18], [0.32, yb + 0.02, F + 0.235], [0.32, yb - 0.04, F + 0.2]], 0.014); for (const x of [0.12, 0.24]) tb('ferro', [x, yb + 0.1, F + 0.12], [x, yb + 0.1, F + 0.14], 0.014, 6); }); cx('ferro', 0.3, 0.07, 0.03, 0, yb + 0.04, F + 0.14, 0.01); }
    else if (mt0.parachoque === 'pc2') { this.fio('preto', [[-hx, yb - 0.02, F - 0.2], [-hx + 0.1, yb - 0.02, F], [hx - 0.1, yb - 0.02, F], [hx, yb - 0.02, F - 0.2]], 0.034, 10); this.fio('preto', [[-hx + 0.05, yb + 0.15, F - 0.1], [-0.6, yb + 0.15, F], [0.6, yb + 0.15, F], [hx - 0.05, yb + 0.15, F - 0.1]], 0.03, 10); this.fio('preto', [[-0.34, yb - 0.02, F], [-0.34, yb + 0.44, F + 0.02], [-0.28, yb + 0.54, F + 0.02], [0.28, yb + 0.54, F + 0.02], [0.34, yb + 0.44, F + 0.02], [0.34, yb - 0.02, F]], 0.028, 10); this.par(() => { tb('preto', [hx - 0.14, yb - 0.02, F], [hx - 0.14, yb + 0.15, F], 0.028); }); }
    else if (A.paraC === 'preto') { cx(A.matP || 'preto', A.lp, 0.115, 0.05, 0, yb, F + 0.01, 0.008); for (const y of [0.052, -0.052]) cx(A.matP || 'preto', A.lp, 0.012, 0.09, 0, yb + y, F - 0.03, 0.004); this.par(() => { for (const x of [0.33, 0.4]) tb('ferro', [x, yb, F + 0.03], [x, yb, F + 0.045], 0.014, 6); }); }
    if (mt0.luz === 'lu1') this.par(() => { cx('preto', 0.03, 0.1, 0.03, 0.4, yb + 0.12, F, 0.005); this.farolR(0.4, yb + 0.24, F + 0.02, 0.085, 'preto'); this.domo('preto', 0.4, yb + 0.24, F + 0.01, 0.085, -0.07, 1); });
    if (mt0.assoalho !== 'as0') { const g = new RoundedBoxGeometry(0.82, 0.014, 0.52, 1, 0.005); g.rotateX(-0.5); g.translate(0, y0 - 0.05, F - 0.28); this.bota('ferro', g); if (mt0.assoalho === 'as2') cx('ferro', 0.8, 0.014, F - zt - 0.9, 0, y0 - 0.09, -0.1, 0.004); }
    if (e.guincho.forca) { const oc = mt0.parachoque === 'pc0' && mt0.guincho === 'gu1', y = yb + (oc ? 0.0 : mt0.parachoque === 'pc1' ? 0.2 : 0.14), z = F - (oc ? 0.17 : 0.05); cx('ferro', 0.6, 0.012, 0.18, 0, y - 0.065, z, 0.004); tb('ferro', [-0.15, y, z], [0.15, y, z], 0.045, 14); for (let i = 0; i < 13; i++) { const g = new THREE.TorusGeometry(0.05, 0.0075, 5, 16); g.rotateY(Math.PI / 2); g.translate(-0.13 + i * 0.0216, y, z); this.bota('cromo', g); } this.par(() => { tb('ferro', [0.15, y, z], [0.165, y, z], 0.072, 18); tb('preto', [0.165, y, z], [0.3, y, z], 0.062, 18); }); if (!oc) cx('preto', 0.2, 0.07, 0.09, 0.02, y + 0.085, z, 0.015); if (oc) { cx('preto', 0.22, 0.05, 0.02, 0, yb - 0.085, F + 0.02, 0.008); cx('xadrez', 0.03, 0.05, 0.03, 0, yb - 0.09, F + 0.045, 0.01); } else cx('ferro', 0.24, 0.055, 0.02, 0, y - 0.0, z + 0.105, 0.008); }
    this.ganchoZ = F + 0.12; this.ganchoY = yb + 0.12 - cgm;

    // ---- teto
    if (mt0.luz === 'lu2') { cx('preto', lb * 0.84, 0.085, 0.07, 0, yt + 0.1, zs + 0.08, 0.015); for (let i = 0; i < 18; i++) this.placa('farol', lb * 0.84 / 20, 0.05, 0.006, 0.006, (i - 8.5) * lb * 0.82 / 18, yt + 0.1, zs + 0.117); this.par(() => tb('preto', [lb * 0.4, yt - 0.03, zs + 0.04], [lb * 0.4, yt + 0.1, zs + 0.07], 0.012)); }
    if (mt0.snorkel === 'sn1') { const x = -A.xs - 0.02, xt = -(lb / 2 + 0.055); this.fio('plastico', [[x + 0.06, A.ys, zp + 0.42], [x - 0.02, A.ys + 0.02, zp + 0.3], [x - 0.02, A.ys + 0.09, zp + 0.12], [xt, A.ys + 0.3, zp + 0.06], [xt, yt - 0.05, zs + 0.06], [xt, yt + 0.08, zs + 0.06]], e.tipo === 'leve' ? 0.048 : 0.036, 10); cx('plastico', 0.1, 0.12, 0.15, xt, yt + 0.13, zs + 0.08, 0.025); for (let i = 0; i < 4; i++) cx('preto', 0.08, 0.008, 0.01, xt, yt + 0.1 + i * 0.02, zs + 0.156, 0); }
    this.#capota(tetoT, A, rack);
    // estepe
    this.estepe = this.#pneu(Math.min(e.raio, 0.45), e.pn.larg * 0.95); for (const g of Object.values(this.estepe)) { g.rotateY(Math.PI / 2); g.translate(A.est[0], Math.max(A.est[1], A.piso + Math.min(e.raio, 0.45) - 0.12), zt - 0.07 - e.pn.larg / 2); } cx('preto', 0.2, 0.2, 0.08, A.est[0], A.est[1], zt - 0.05, 0.02);

    const ys = y0 + (A.banco || 0); // altura do assento
    // bancos com costura, volante, alavancas, pedais
    this.par(() => {
      const x = 0.36, z = zp - 0.64; cx('couro', 0.44, 0.13, 0.44, x, ys + 0.31, z, 0.05); for (const q of [-0.1, 0, 0.1]) tb('preto', [x + q, ys + 0.377, z - 0.18], [x + q, ys + 0.377, z + 0.18], 0.004, 5); cx('ferro', 0.36, 0.14, 0.34, x, ys + 0.2, z, 0.01);
      const g = new RoundedBoxGeometry(0.44, 0.52, 0.11, 3, 0.05); g.rotateX(-0.18); g.translate(x, ys + 0.6, z - 0.27); this.bota('couro', g);
    });
    { const c = [0.36, ys + 0.6, zp - 0.27], g = new THREE.TorusGeometry(0.185, 0.013, 8, 28); g.rotateX(-0.5); g.translate(...c); this.bota('preto', g); for (const a of [0.5, 2.6, 4.71]) tb('preto', c, [c[0] + Math.cos(a) * 0.18, c[1] + Math.sin(a) * 0.18 * 0.88, c[2] - Math.sin(a) * 0.18 * 0.48], 0.009, 6); tb('preto', c, [0.36, y0 + 0.3, zp + 0.1], 0.02, 8); this.domo('preto', ...c, 0.035, 0.02); }
    for (const [x, z, h, m] of [[0.05, -0.32, 0.42, 'preto'], [-0.05, -0.38, 0.3, 'xadrez'], [0.14, -0.4, 0.26, 'preto']]) { this.fio('ferro', [[x, A.piso, zp + z + 0.12], [x, A.piso + h * 0.6, zp + z + 0.06], [x, A.piso + h, zp + z]], 0.009, 6); const g = new THREE.SphereGeometry(0.024, 10, 8); g.translate(x, A.piso + h, zp + z); this.bota(m, g); }
    for (const x of [0.26, 0.36, 0.46]) cx('ferro', 0.05, 0.06, 0.012, x, A.piso + 0.14, zp - 0.04, 0.004);
    this.#gente(0.36, ys + 0.34, zp - 0.66, 'xadrez', 'verde', true);
    for (const k in P) if (P[k].length) { const g = this.#junta(P[k], COMUV.has(k)); g.translate(0, -cgm, 0); const m = new THREE.Mesh(g, M[k]); m.castShadow = !['vidro', 'decal', 'lente'].includes(k); m.receiveShadow = true; if (k === 'vidro') m.renderOrder = 3; this.corpo.add(m); P[k] = []; }
    // o Zequinha é separado para se segurar no balanço
    this.zeca = new THREE.Group(); this.zeca.position.set(-0.36, ys + 0.34 - cgm, zp - 0.66); this.corpo.add(this.zeca); this.#gente(0, 0, 0, 'verde', 'palha', false); this.#fecha(this.zeca);

    // ---- rodas
    const borracha = mt({ vertexColors: true, roughness: 0.9 }, this.sujRoda), aro = mt({ vertexColors: true, roughness: 0.4, metalness: 0.25 }, this.sujRoda); this.rodas = [];
    const gr = this.#pneu(e.raio, e.pn.larg); this.lixo.push(gr.pneu, gr.aro);
    for (const [k, m] of [['pneu', mt({ vertexColors: true, roughness: 0.9 })], ['aro', mt({ vertexColors: true, roughness: 0.4, metalness: 0.25 })]]) { this.estepe[k].translate(0, -cgm, 0); this.lixo.push(this.estepe[k]); const es = new THREE.Mesh(this.estepe[k], m); es.castShadow = es.receiveShadow = true; this.corpo.add(es); }
    for (let i = 0; i < 4; i++) { const g = new THREE.Group(), m = new THREE.Group(); for (const [k, q] of [['pneu', borracha], ['aro', aro]]) { const h = new THREE.Mesh(gr[k], q); h.castShadow = h.receiveShadow = true; m.add(h); } if (i % 2) m.rotation.y = Math.PI; g.add(m); g.roda = m; this.corpo.add(g); this.rodas.push(g); }

    // ---- eixos com a bola do diferencial no tamanho da peça montada
    const eixo = (bola, frente) => { const g = [], w = e.bitola / 2 - 0.06, dx = -0.14, T = (a, b, r, r2 = r, n = 12) => { const q = new THREE.CylinderGeometry(r2, r, b - a, n); q.rotateZ(-Math.PI / 2); q.translate((a + b) / 2, 0, 0); g.push(q); }; T(-w, w, 0.038); T(dx - bola * 1.5, dx, 0.045, bola * 0.7); T(dx, dx + bola * 1.5, bola * 0.7, 0.045);
      const s = new THREE.SphereGeometry(bola, 18, 12); s.scale(0.78, 1, 0.92); s.translate(dx, 0, 0); g.push(s); const c = new THREE.CylinderGeometry(bola * 0.86, bola * 0.9, 0.02, 20); c.rotateX(Math.PI / 2); c.translate(dx, 0, (frente ? 1 : -1) * bola * 0.72); g.push(c); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, q = new THREE.CylinderGeometry(0.008, 0.008, 0.016, 6); q.rotateX(Math.PI / 2); q.translate(dx + Math.cos(a) * bola * 0.78, Math.sin(a) * bola * 0.78, (frente ? 1 : -1) * (bola * 0.72 + 0.016)); g.push(q); }
      const n = new THREE.CylinderGeometry(0.03, 0.05, bola * 1.1, 10); n.rotateX(Math.PI / 2); n.translate(dx, 0, (frente ? -1 : 1) * bola); g.push(n); for (const q of [-1, 1]) { const f = new THREE.CylinderGeometry(0.11, 0.11, 0.05, 18); f.rotateZ(Math.PI / 2); f.translate(q * w, 0, 0); g.push(f); if (frente) { const o = new THREE.SphereGeometry(0.075, 12, 9); o.translate(q * (w - 0.06), 0, 0); g.push(o); } for (const z of [-0.05, 0.05]) { const u = new THREE.BoxGeometry(0.09, 0.13, 0.014); u.translate(q * 0.4, 0.03, z); g.push(u); } }
      if (frente) { const b = new THREE.CylinderGeometry(0.014, 0.014, w * 1.7, 8); b.rotateZ(Math.PI / 2); b.translate(0, 0.03, 0.17); g.push(b); } const j = mergeGeometries(g.map(q => { q.deleteAttribute('uv'); return q.index ? q.toNonIndexed() : q; })); this.lixo.push(j); return j; };
    this.eixos = [0, 1].map(k => { const m = new THREE.Mesh(eixo(k ? e.bolaBT || 0.14 : e.bolaBD || 0.13, !k), M.preto); m.castShadow = true; this.corpo.add(m); return m; });
    const gc = new THREE.CylinderGeometry(0.026, 0.026, 1, 10); this.lixo.push(gc); this.cardas = [0, 1].map(k => { const m = new THREE.Mesh(gc, M.ferro); this.corpo.add(m); return { m, a: V3([-0.14, y0 - cgm, k ? -0.18 : 0.08]) }; });

    // ---- feixe de molas arqueado e amortecedor de cada roda
    const heli = this.heli = e.molas === 'heli', helice = () => { const c = new THREE.Curve(); c.getPoint = (u, o = new THREE.Vector3()) => o.set(Math.cos(u * 34.5) * 0.062, u - 0.5, Math.sin(u * 34.5) * 0.062); return new THREE.TubeGeometry(c, 84, 0.0085, 6); };
    const fx = heli ? helice() : mergeGeometries([0, 1, 2, 3, 4].map(k => { const L = 0.94 - k * 0.17, g = new THREE.BoxGeometry(0.055, 0.008, L, 1, 1, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + 0.05 - k * 0.0095 + 0.075 * (p.getZ(i) / 0.47) ** 2); return g; })); fx.computeVertexNormals();
    const am = mergeGeometries([[0.03, 0.5, -0.25], [0.019, 0.5, 0.25]].map(([r, h, y]) => { const g = new THREE.CylinderGeometry(r, r, h, 12); g.translate(0, y, 0); return g; })); this.lixo.push(fx, am);
    const mAm = mt({ color: e.m.amortecedor === 'am0' ? '#2b2a27' : e.m.amortecedor === 'am1' ? '#d9a514' : '#b3261c', roughness: 0.35, metalness: 0.2 });
    const mMola = heli && mt({ color: '#23282b', roughness: 0.45, metalness: 0.3 });
    this.susp = [0, 1, 2, 3].map(i => { const f = new THREE.Mesh(fx, heli ? mMola : M.preto), a = new THREE.Mesh(am, mAm), s = i % 2 ? -1 : 1; a.castShadow = f.castShadow = true; this.corpo.add(f, a); return { f, a, x: s * 0.42, topo: y0 + 0.16 - cgm }; });
    // alargador de borracha quando o pneu passa da lataria
    const fora = A.alarga || hx + 0.005, alarga = e.pn.larg / 2 + e.bitola / 2 - fora; if (alarga > 0.025) for (const s of [-1, 1]) for (const z of [-ez, ez]) { const n = 22, r = A.arco + 0.005, L = alarga + 0.05, h = new THREE.BufferGeometry(), p = [], ix = []; for (let i = 0; i <= n; i++) { const a = Math.PI * (0.06 + 0.88 * i / n), c = Math.cos(a), q = Math.sin(a); for (const [x, d] of [[fora - 0.04, 0.01], [fora - 0.05 + L * 0.8, 0.004], [fora - 0.05 + L, -0.025], [fora - 0.055 + L, -0.05]]) p.push(s * x, ya + 0.02 - cgm + q * (r + d), z + c * (r + d)); if (i < n) for (let k = 0; k < 3; k++) { const b = i * 4 + k; ix.push(b, b + 1, b + 4, b + 1, b + 5, b + 4); } } h.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); h.setIndex(ix); h.computeVertexNormals(); this.lixo.push(h); const m = new THREE.Mesh(h, M.plastico); m.castShadow = true; this.corpo.add(m); }
    // farol de verdade para a noite
    this.farol = new THREE.SpotLight('#fff0cf', 0, 75, 0.62, 0.7, 1.1); this.farol.position.set(0, 0.35, F + 0.1); this.farol.target.position.set(0, -0.6, F + 12); this.corpo.add(this.farol, this.farol.target);
    // cabo do guincho
    this.cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 1, 6), new THREE.MeshStandardMaterial({ color: '#d8d4c8', roughness: 0.35, metalness: 0.7 })); this.cabo.visible = false; this.cabo.frustumCulled = false;
    this.cinta = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.1, 12, 1, true), new THREE.MeshStandardMaterial({ color: '#ffb020', roughness: 0.8, side: THREE.DoubleSide })); this.cinta.visible = false;
    this.lixo.push(this.cabo.geometry, this.cabo.material, this.cinta.geometry, this.cinta.material);
  }
  // teto de lona, rígido ou só santantônio
  #capota(tipo, A, rack) {
    const { hx, cint, zt, yt, zs, zb, tomba, lb } = A, duro = tipo === 'rigido', Rk = duro && A.canto || 0, zr = Rk ? zt + 0.012 : zt + 0.05, zl = zr + Rk, inc = y => (y - cint) * tomba, topo = yt - 0.05, lado = (m, s, esp) => { const n = this.P[m].length; this.chapa(m, s, hx - 0.012, esp); return n; };
    const inclina = f => { const g = this.bota; this.bota = (m, q) => { const p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) - Math.max(0, inc(p.getY(i)))); g.call(this, m, q); }; f(); delete this.bota; };
    if (tipo === 'nada' || tipo === 'lona') {
      const x = hx - 0.1, z = zb - 0.12; this.fio('preto', [[x, A.piso + 0.02, z], [x, topo - 0.2, z], [x - 0.04, topo - 0.09, z], [x - 0.13, topo - 0.05, z], [-x + 0.13, topo - 0.05, z], [-x + 0.04, topo - 0.09, z], [-x, topo - 0.2, z], [-x, A.piso + 0.02, z]], 0.026, 12); this.par(() => { this.fio('preto', [[x - 0.05, topo - 0.1, z], [x - 0.03, cint + 0.2, zt + 0.35], [x - 0.02, cint - 0.1, zt + 0.12]], 0.022, 10); this.tubo('plastico', [0.1, topo - 0.05, z], [0.42, topo - 0.05, z], 0.042, 12); this.caixa('preto', 0.012, 0.42, 0.05, 0.2, cint + 0.02, zb - 0.06, 0); });
      if (tipo === 'nada') { this.caixa('verde', 0.17, 0.42, 0.3, -hx + 0.42, A.piso + 0.25, zt + 0.22, 0.03); this.caixa('lona', 0.62, 0.26, 0.4, 0.16, A.piso + 0.17, zt + 0.3, 0.09); return; }
    }
    const m = tipo === 'lona' ? 'lona' : A.corTeto || 'lata', q = tipo === 'lona' ? 'lona' : A.teto === 'rigido' ? 'lata' : m, qL = duro && A.corLado || q, wt = hx - inc(topo) + 0.008;
    // vidro lateral atrás da porta e janela da porta
    const jan = (a, b, y1, y2, r) => this.furo((a + b) / 2, (y1 + y2) / 2, Math.abs(b - a), y2 - y1, r), y1 = cint + 0.1, y2 = topo - 0.07;
    this.par(() => inclina(() => {
      const S = new THREE.Shape(); S.moveTo(zb + 0.02, cint - 0.005); S.lineTo(zb + 0.02, topo); S.lineTo(zl, topo); S.lineTo(zl, cint - 0.005); S.closePath(); S.holes.push(jan(zl + 0.08, zb - 0.09, y1, y2, 0.06));
      if (Rk) { const X = hx - 0.012 - Rk; this.canto(qL, X, zl, cint - 0.005, topo, Rk, Math.PI / 2); if (!A.cantoLiso) { this.canto('radiador', X, zl, y1 - 0.02, y2 + 0.02, Rk + 0.004, Math.PI / 2); this.canto('vidroE', X, zl, y1, y2, Rk + 0.007, Math.PI / 2); } } this.chapa(qL, S, hx - 0.012, tipo === 'lona' ? 0.012 : 0.028); this.vidroLado(zl + 0.07, zb - 0.08, y1 - 0.01, y2 + 0.01, hx - 0.028);
      const pr = [[zl + 0.13, y1], [zb - 0.14, y1], [zb - 0.09, y1 + 0.05], [zb - 0.09, y2 - 0.05], [zb - 0.14, y2], [zl + 0.13, y2], [zl + 0.08, y2 - 0.05], [zl + 0.08, y1 + 0.05], [zl + 0.13, y1]]; if (duro) { if (A.quadroJan) this.fio(A.quadroJan, pr.map(([z, y]) => [hx - 0.004, y, z]), 0.007, 5); this.fio('plastico', pr.map(([z, y]) => [hx - 0.01, y, z]), 0.011, 5); if (!A.janelaUma) this.tubo('plastico', [hx - 0.018, y1, (zl + zb) / 2], [hx - 0.018, y2, (zl + zb) / 2], 0.009, 5); } else for (const z of [zr + 0.06, zb - 0.04]) this.risco([[z, cint + 0.02], [z, topo - 0.02]], hx - 0.008);
      if (A.porta || tipo === 'rigido') { const zf = A.zp - 0.09, D = new THREE.Shape(), d = 0.045, zz = y => zf + (zs - 0.07 - zf) * (y - cint) / (topo - cint); D.moveTo(zf, cint); D.lineTo(zb + 0.03, cint); D.lineTo(zb + 0.03, topo - 0.01); D.lineTo(zz(topo), topo - 0.01); D.closePath(); const h = new THREE.Path(); h.moveTo(zz(cint + d) - d, cint + d * 0.7); h.lineTo(zz(topo) - d, topo - d - 0.01); h.lineTo(zb + 0.03 + d, topo - d - 0.01); h.lineTo(zb + 0.03 + d, cint + d * 0.7); h.closePath(); D.holes.push(h); this.chapa(tipo === 'lona' ? 'plastico' : q, D, hx - 0.012, 0.022); if (!A.janelaUma) this.tubo('plastico', [hx - 0.02, cint + 0.03, zf - 0.2], [hx - 0.02, topo - 0.05, zf - 0.23], 0.009, 6); }
    }));
    // teto: chapa abaulada com calha
    const redondo = duro && A.redondo, sec = (z, w, t, kf = 1) => { const p = redondo ? [[w + 0.012, t - 0.075], [w + 0.014, t - 0.065], [w - 0.004, t - 0.055], [w - 0.02, t - 0.02], [w - 0.05, t + 0.01], [w - 0.11, t + 0.03], [w * 0.5, t + 0.046], [0, t + 0.05]].map(([x, y]) => [x, t - 0.075 + (y - t + 0.075) * kf]) : [[w, t - 0.075], [w, t - 0.045], [w - 0.018, t - 0.015], [w - 0.06, t + 0.004], [w * 0.55, t + 0.022], [0, t + 0.03]]; return { z, p: [...p, ...p.slice(0, -1).reverse().map(([x, y]) => [-x, y])] }; }, n = tipo === 'lona' ? 9 : 5, L = [];
    if (redondo) { const a = zr - 0.02, b = zs + 0.05, W = z => wt + (lb / 2 + 0.01 - wt) * (z - a) / (b - a); for (const [d, k, x] of [[0, 0.1, 0.05], [0.012, 0.42, 0.03], [0.04, 0.72, 0.012], [0.09, 0.93, 0], [0.17, 1, 0]]) { L.push(sec(a + d, W(a + d) - x, yt, k)); } for (const z of [0.33, 0.66]) L.push(sec(a + (b - a) * z, W(a + (b - a) * z), yt)); for (const [d, k, x] of [[0.17, 1, 0], [0.09, 0.93, 0], [0.04, 0.72, 0.012], [0.012, 0.42, 0.03], [0, 0.1, 0.05]]) L.push(sec(b - d, W(b - d) - x, yt, k)); }
    else for (let i = 0; i <= n; i++) { const f = i / n; L.push(sec(zr - 0.012 + f * (zs + 0.03 - zr), wt * (1 - 0.0 * f) - (f === 1 || f === 0 ? 0.008 : 0) + (lb / 2 + 0.01 - wt) * f, yt - (f === 0 ? 0.018 : f === 1 ? 0.022 : 0) - (tipo === 'lona' && i % 3 !== 0 && i < n ? 0.012 : 0))); } this.loft(m, L, 0.55);
    if (duro) { this.par(() => this.fio(m, [[wt + 0.004, topo - 0.012, zr], [lb / 2 + 0.014, topo - 0.012, zs + 0.03]], 0.012, 6)); for (const x of [-0.42, -0.14, 0.14, 0.42]) { const y = yt + (redondo ? 0.042 : 0.013); this.fio(m, [[x, y, zs - 0.16], [x, y + 0.002, zr + 0.2]], 0.009, 6); } }
    if (tipo === 'lona') this.fio('lona', [[-lb / 2 + 0.0, yt - 0.035, zs + 0.035], [-lb / 2 + 0.05, yt - 0.01, zs + 0.045], [lb / 2 - 0.05, yt - 0.01, zs + 0.045], [lb / 2, yt - 0.035, zs + 0.035]], 0.026, 10);
    // traseira com janela
    { const S = new THREE.Shape(), fe = A.cantoLiso ? 0.02 : 0, a = hx - 0.03 - Rk + fe, b = wt - 0.02 - Rk + fe; S.moveTo(-a, cint); S.lineTo(a, cint); S.lineTo(b, topo - 0.02); S.lineTo(-b, topo - 0.02); S.closePath(); const hs = duro && A.canto && !A.cantoLiso ? [-0.27, 0.27] : [0]; for (const x of hs) S.holes.push(this.furo(x, (y1 + y2) / 2, hs.length > 1 ? 0.44 : 0.86, y2 - y1 - 0.02, 0.05)); this.frente(qL, S, zr - 0.02, 0.018); const g = new THREE.PlaneGeometry(1.2, y2 - y1); g.translate(0, (y1 + y2) / 2, zr - 0.005); this.bota('vidro', g); for (const x of hs) this.moldura('plastico', hs.length > 1 ? 0.47 : 0.89, y2 - y1 + 0.01, 0.06, 0.018, 0.01, x, (y1 + y2) / 2, zr - 0.026); }
    if (rack) { const z0 = zr + 0.08, z1 = zs - 0.12, y = yt + 0.13, w = wt - 0.12; for (const [h, r] of [[0, 0.014], [0.11, 0.013]]) this.fio('preto', [[w, y + h, z0], [w, y + h, z1], [-w, y + h, z1], [-w, y + h, z0], [w, y + h, z0]], r, 8); for (let k = 0; k <= 8; k++) this.tubo('preto', [-w, y, z0 + k * (z1 - z0) / 8], [w, y, z0 + k * (z1 - z0) / 8], 0.009, 6); this.par(() => { for (let k = 0; k <= 4; k++) this.tubo('preto', [w, y - (k % 2 ? 0 : 0.12), z0 + k * (z1 - z0) / 4], [w, y + 0.11, z0 + k * (z1 - z0) / 4], 0.011, 6); }); this.caixa('lona', 0.8, 0.22, 0.62, -0.12, y + 0.12, z0 + 0.42, 0.08); for (const z of [0.25, 0.58]) this.caixa('xadrez', 0.82, 0.235, 0.025, -0.12, y + 0.12, z0 + z, 0.01); this.caixa('verde', 0.17, 0.3, 0.4, 0.46, y + 0.16, z0 + 0.4, 0.03); }
  }
  descarta() { this.lixo.forEach(x => x.dispose()); }
  pinta(cor) { this.M.lata.color.set(cor); }

  bota(m, g) { this.P[m].push(g); }
  caixa(m, w, h, d, x, y, z, r = 0.02) { const g = r > 0.002 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); this.bota(m, g); }
  tubo(m, a, b, r, N = 10) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), N); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(...A.add(B).multiplyScalar(0.5).toArray()); this.bota(m, g); }
  // ---- ferramentas de funilaria
  // tudo que f() criar do lado esquerdo sai espelhado do outro
  par(f) { const antes = {}; for (const k in this.P) antes[k] = this.P[k].length; f(); for (const k in antes) for (const g of this.P[k].slice(antes[k])) { const h = g.index ? g.toNonIndexed() : g.clone(); h.scale(-1, 1, 1); for (const a of Object.values(h.attributes)) { const v = a.array, n = a.itemSize; for (let i = 0; i < a.count; i += 3) for (let j = 0; j < n; j++) { const t = v[(i + 1) * n + j]; v[(i + 1) * n + j] = v[(i + 2) * n + j]; v[(i + 2) * n + j] = t; } } this.P[k].push(h); } }
  loft(m, S, ang = 0.6) { const p = []; for (let k = 0; k < S.length - 1; k++) { const A = S[k], B = S[k + 1]; for (let i = 0; i < A.p.length - 1; i++) { const a = [...A.p[i], A.z], b = [...A.p[i + 1], A.z], c = [...B.p[i], B.z], d = [...B.p[i + 1], B.z]; p.push(...a, ...b, ...c, ...b, ...d, ...c); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); this.bota(m, toCreasedNormals(g, ang)); }
  // chapa recortada no plano (z, y), com a face de fora em x
  chapa(m, S, x, esp) { const g = new THREE.ExtrudeGeometry(S, { depth: esp - 0.01, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 2, curveSegments: 18 }); g.rotateY(-Math.PI / 2); g.translate(x - 0.005, 0, 0); this.bota(m, g); }
  frente(m, S, z, esp) { const g = new THREE.ExtrudeGeometry(S, { depth: esp - 0.008, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, z); this.bota(m, g); }
  #redondo(P, x, y, w, h, r) { r = Math.min(r, w / 2.001, h / 2.001); const a = x - w / 2, b = y - h / 2, c = x + w / 2, d = y + h / 2; P.moveTo(a + r, b); P.lineTo(c - r, b); P.quadraticCurveTo(c, b, c, b + r); P.lineTo(c, d - r); P.quadraticCurveTo(c, d, c - r, d); P.lineTo(a + r, d); P.quadraticCurveTo(a, d, a, d - r); P.lineTo(a, b + r); P.quadraticCurveTo(a, b, a + r, b); return P; }
  furo(x, y, w, h, r) { return this.#redondo(new THREE.Path(), x, y, w, h, r); }
  placa(m, w, h, r, esp, x, y, z, ry = 0) { const g = new THREE.ExtrudeGeometry(this.#redondo(new THREE.Shape(), 0, 0, w - 0.006, h - 0.006, r), { depth: Math.max(0.001, esp - 0.006), bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, -esp / 2); g.rotateY(ry); g.translate(x, y, z); this.bota(m, g); }
  moldura(m, w, h, r, b, esp, x, y, z, rx = 0) { const S = this.#redondo(new THREE.Shape(), 0, 0, w, h, r); S.holes.push(this.furo(0, 0, w - b * 2, h - b * 2, Math.max(0.01, r - b * 0.6))); const g = new THREE.ExtrudeGeometry(S, { depth: esp, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -esp / 2); g.rotateX(rx); g.translate(x, y, z); this.bota(m, g); }
  canto(m, x, z, y0, y1, r, t0) { const g = new THREE.CylinderGeometry(r, r, y1 - y0, 8, 1, true, t0, Math.PI / 2); g.translate(x, (y0 + y1) / 2, z); this.bota(m, g); }
  fio(m, pts, r, N = 6) { // tubo que segue os pontos, com quina curta
    const V = pts.map(V3), c = new THREE.CurvePath(); let u = V[0]; for (let i = 1; i < V.length - 1; i++) { const a = V[i].clone().lerp(V[i - 1], Math.min(0.5, 0.05 / Math.max(1e-6, V[i].distanceTo(V[i - 1])))), b = V[i].clone().lerp(V[i + 1], Math.min(0.5, 0.05 / Math.max(1e-6, V[i].distanceTo(V[i + 1])))); if (u.distanceTo(a) > 1e-5) c.add(new THREE.LineCurve3(u, a)); c.add(new THREE.QuadraticBezierCurve3(a, V[i], b)); u = b; } c.add(new THREE.LineCurve3(u, V.at(-1)));
    // pontos só onde há curva
    const P = []; for (const q of c.curves) { const n = q.isLineCurve3 ? 1 : 4; for (let i = P.length ? 1 : 0; i <= n; i++) P.push(q.getPoint(i / n)); }
    const F = P.map((p, i) => P[Math.min(P.length - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize()), pos = [], no = [], ix = []; let e = Math.abs(F[0].y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    P.forEach((p, i) => { const l = new THREE.Vector3().crossVectors(F[i], e).normalize(); e = new THREE.Vector3().crossVectors(l, F[i]).normalize(); for (let k = 0; k <= N; k++) { const a = (k + 0.5) / N * Math.PI * 2, n = l.clone().multiplyScalar(Math.cos(a)).addScaledVector(e, Math.sin(a)); no.push(n.x, n.y, n.z); pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r); if (i && k < N) { const o = i * (N + 1) + k, q = o - N - 1; ix.push(q, o, q + 1, o, o + 1, q + 1); } } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(no, 3)); g.setIndex(ix); this.bota(m, g);
  }
  risco(zy, x) { this.fio('radiador', zy.map(([z, y]) => [x, y, z]), 0.0042, 4); }
  risco3(p) { this.fio('radiador', p, 0.0045, 4); }
  // para-lama: chapa que segue um caminho (z, y), de xi até xo, com a beirada virada para baixo
  varre(m, cam, xi, xo, { r = 0.04, aba = 0.05, reto = 0 } = {}) {
    const c = new THREE.CatmullRomCurve3(cam.map(([z, y]) => new THREE.Vector3(0, y, z)), false, 'centripetal'), P = reto ? cam.map(([z, y]) => new THREE.Vector3(0, y, z)) : c.getPoints(30), S = [[xi, 0], [(xi + xo) / 2, 0.007]]; for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; S.push([xo - r + Math.sin(a) * r, -r + Math.cos(a) * r]); } S.push([xo, -r - aba], [xo - 0.012, -r - aba], [xo - 0.014, -r]);
    const L = P.map((p, i) => { const t = P[Math.min(P.length - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(); return S.map(([x, n]) => [x, p.y + n * t.z, p.z - n * t.y]); }), pos = []; for (let k = 0; k < L.length - 1; k++) for (let i = 0; i < S.length - 1; i++) pos.push(...L[k][i], ...L[k + 1][i], ...L[k][i + 1], ...L[k][i + 1], ...L[k + 1][i], ...L[k + 1][i + 1]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); this.bota(m, toCreasedNormals(g, 0.7));
  }
  // para-lama com lateral recortada no arco da roda e beirada dobrada; caminhos de trás para a frente
  paralama(topo, arco, xi, xo, r) {
    const cv = (c, n) => new THREE.CatmullRomCurve3(c.map(([z, y]) => new THREE.Vector3(z, y, 0)), false, 'centripetal').getPoints(n), T = cv(topo, 30), A = cv(arco, 26), S = new THREE.Shape();
    this.varre('lata', topo, xi, xo, { r, aba: 0.004 }); T.map((p, i) => { const t = T[Math.min(T.length - 1, i + 1)].clone().sub(T[Math.max(0, i - 1)]).normalize(); return [p.x + t.y * r, p.y - t.x * r]; }).forEach(([z, y], i) => i ? S.lineTo(z, y) : S.moveTo(z, y)); for (const p of A.slice().reverse()) S.lineTo(p.x, p.y); S.closePath();
    this.chapa('lata', S, xo, 0.014); this.fio('lata', A.filter((_, i) => i % 2 === 0).map(p => [xo - 0.002, p.y, p.x]), 0.011, 6);
  }
  // arco de roda redondo: anéis [x, raio z, raio y] ligados um no outro
  aba(m, z, y, L, a, b) { const N = 26, p = []; const P = (l, i) => { const t = Math.PI - a - (Math.PI - a - b) * i / N; return [l[0], y + Math.sin(t) * l[2], z + Math.cos(t) * l[1]]; }; for (let k = 0; k < L.length - 1; k++) for (let i = 0; i < N; i++) { const q = P(L[k], i), u = P(L[k], i + 1), v = P(L[k + 1], i), w = P(L[k + 1], i + 1); p.push(...q, ...v, ...u, ...u, ...v, ...w); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); this.bota(m, toCreasedNormals(g, 0.8)); }
  arco(m, z, y, rx, ry, a0, x, larg, esp) { const P = []; for (let i = 0; i <= 18; i++) { const a = Math.PI - a0 - (Math.PI - 2 * a0) * i / 18; P.push([z + Math.cos(a) * rx, y + Math.sin(a) * ry]); } this.varre(m, P, x - 0.02, x + larg, { r: 0.01, aba: esp, reto: 1 }); }
  domo(m, x, y, z, r, h, eixoZ = 0) { const g = new THREE.SphereGeometry(r, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, h / r, 1); if (eixoZ) g.rotateX(Math.PI / 2); g.translate(x, y, z); this.bota(m, g); }
  decal(n, w, h, x, y, z, ry = 0) { const g = naTinta(new THREE.PlaneGeometry(w, h), n); g.rotateY(ry); g.translate(x, y, z); this.bota('decal', g); }
  // farol: aro, refletor e lente estriada
  farolR(x, y, z, r, aro = 'cromo') { const a = new THREE.TorusGeometry(r, r * 0.13, 10, 32); a.translate(x, y, z + 0.018); this.bota(aro, a); this.tubo('preto', [x, y, z - 0.03], [x, y, z + 0.014], r * 1.04, 28); const h = new THREE.RingGeometry(0.0001, r * 0.96, 28, 5), p = h.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, r * 0.26 * (1 - (p.getX(i) ** 2 + p.getY(i) ** 2) / (r * r))); h.computeVertexNormals(); naTinta(h, 'farol'); h.translate(x, y, z + 0.018); this.bota('lente', h); }
  farolQ(x, y, z, w, h, aro = 'cromo', r = 0.018) { this.placa(aro === 'cromo' ? 'preto' : 'lata', w + 0.03, h + 0.03, r + 0.002, 0.03, x, y, z - 0.012); this.moldura(aro, w + 0.012, h + 0.012, r, 0.009, 0.012, x, y, z + 0.004); const g = naTinta(new THREE.PlaneGeometry(w, h, 6, 6), 'farolQ'), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.012 * (1 - (p.getX(i) / w * 2) ** 2) * (1 - (p.getY(i) / h * 2) ** 2)); g.computeVertexNormals(); g.translate(x, y, z + 0.006); this.bota('lente', g); }
  lanterna(x, y, z, r, m = 'freio', frente = 0) { const s = frente ? 1 : -1; this.tubo('cromo', [x, y, z - 0.012], [x, y, z + 0.012], r * 1.12, 20); const g = new THREE.SphereGeometry(r, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 0.45, 1); g.rotateX(s * Math.PI / 2); g.translate(x, y, z + s * 0.012); this.bota(m, g); }
  gancho(x, y, z) { this.fio('ferro', [[x, y, z - 0.08], [x, y, z], [x, y + 0.05, z + 0.02], [x, y + 0.055, z - 0.03]], 0.012, 8); }
  espelho(a, b, tipo) { this.fio('preto', [a, [(a[0] + b[0]) / 2 + 0.03, (a[1] + b[1]) / 2, a[2]], b], 0.008, 6); if (tipo) { const [w, h] = tipo === 1 ? [0.15, 0.21] : [0.17, 0.12]; this.placa('plastico', w, h, 0.025, 0.035, b[0], b[1], b[2]); this.placa('cromo', w - 0.02, h - 0.02, 0.02, 0.006, b[0], b[1], b[2] - 0.02); } else { this.tubo('preto', [b[0], b[1], b[2] - 0.012], [b[0], b[1], b[2] + 0.012], 0.068, 20); this.tubo('cromo', [b[0], b[1], b[2] - 0.016], [b[0], b[1], b[2] - 0.011], 0.062, 20); } }
  vidraca({ w, y0, y1, z0, z1, mat, borda, limpa, saia = 0, raio = 0.055 }) {
    if (saia) { const f = saia / (y1 - y0), q = z0 + (z1 - z0) * f; this.placa(mat, w, saia + 0.02, 0.02, 0.03, 0, y0 + saia / 2, (z0 + q) / 2); y0 += saia; z0 = q; }
    const H = Math.hypot(y1 - y0, z0 - z1), rx = -Math.atan2(z0 - z1, y1 - y0), y = (y0 + y1) / 2, z = (z0 + z1) / 2; this.moldura(mat, w, H, raio, borda, 0.03, 0, y, z, rx); this.moldura('preto', w - borda * 2 + 0.02, H - borda * 2 + 0.02, 0.045, 0.016, 0.036, 0, y, z, rx);
    const g = new THREE.PlaneGeometry(w - borda * 2, H - borda * 2); g.rotateX(rx); g.translate(0, y, z); this.bota('vidro', g);
    const em = (x, v) => { const f = (v - y0) / (y1 - y0); return [x, v, z0 + (z1 - z0) * f + 0.028]; }; for (const x of [-0.36, 0.3]) { const a = limpa === 'cima' ? y1 - 0.02 : y0 + 0.02, b = limpa === 'cima' ? y0 + 0.2 : y1 - 0.16; this.tubo('preto', em(x, a), em(x + 0.2, (a + b) / 2), 0.005, 5); this.tubo('preto', em(x + 0.06, a + (b - a) * 0.22), em(x + 0.3, b), 0.007, 5); this.tubo('preto', em(x, a), [x, a, em(x, a)[2] - 0.03], 0.013, 8); }
    this.placa('plastico', 0.2, 0.055, 0.02, 0.02, 0, y1 - 0.09, z1 - 0.07); this.placa('cromo', 0.185, 0.043, 0.016, 0.006, 0, y1 - 0.09, z1 - 0.082);
  }
  painel({ y, z, w, h, mat, rel, rw, rh, rx = 0 }) { this.placa(mat, w, h, 0.02, 0.03, 0, y, z); this.decal(rel, rw, rh, rx, y, z - 0.02, Math.PI); this.par(() => this.tubo('preto', [0.12, y - h * 0.3, z - 0.02], [0.12, y - h * 0.3, z - 0.045], 0.011, 8)); this.placa('preto', 0.3, h * 0.55, 0.01, 0.01, -0.42, y, z - 0.018); }
  vidroLado(z0, z1, y0, y1, x) { const g = new THREE.PlaneGeometry(Math.abs(z1 - z0), y1 - y0); g.rotateY(Math.PI / 2); g.translate(x, (y0 + y1) / 2, (z0 + z1) / 2); this.bota('vidro', g); }
  #junta(L, uv) { const g = mergeGeometries(L.map(x => { const y = x.index ? x.toNonIndexed() : x; for (const a of Object.keys(y.attributes)) if (!['position', 'normal', uv && 'uv'].includes(a)) y.deleteAttribute(a); return y; })); this.lixo.push(g); return g; }

  // pneu com o desenho de cada tipo e roda de aço estampada
  #pneu(R, L) {
    const cor = (g, c) => { const k = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
    const e = this.e, a = (e.aro || 16) * 0.0127, id = e.pn.id, tipo = id.slice(0, 2), l = L / 2, h = R - a, alto = { mi: 0.02, at: 0.013, mt: 0.024, la: 0.036, gr: 0.022 }[tipo], r = R - alto, t = [];
    const meio = [[a + 0.002, l * 0.7], [a + 0.012, l * 0.84], [a + 0.022, l * 0.86], [a + h * 0.22, l * 0.95], [a + h * 0.3, l * 0.96], [a + h * 0.31, l * 1.0], [a + h * 0.36, l * 1.0], [a + h * 0.37, l * 0.985], [a + h * 0.62, l * 1.0], [a + h * 0.72, l * 0.985], [r - 0.012, l * 0.9], [r, l * 0.8], [r + 0.002, l * 0.4]], pf = [...meio, [r + 0.003, 0], ...meio.slice().reverse().map(([x, y]) => [x, -y])].map(([x, y]) => new THREE.Vector2(x, y)).reverse();
    const pn = new THREE.LatheGeometry(pf, 44); pn.rotateZ(-Math.PI / 2); t.push(cor(pn, '#1b1a19'));
    const bloco = (w, d, x, ang, giro, c = '#141312', inc = 0) => { const g = new THREE.BoxGeometry(w, alto * 1.5, d), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * 0.93); p.setZ(i, p.getZ(i) * 0.86); } g.computeVertexNormals(); g.rotateY(ang); g.rotateZ(inc); g.translate(x, r + alto * 0.25 - (inc ? 0.006 : 0), 0); g.rotateX(giro); t.push(cor(g, c)); }, V = Math.PI * 2;
    if (tipo === 'mi') { const N = 24; for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const g = (i + (s > 0 ? 0.5 : 0)) / N * V; bloco(l * 0.72, R * 0.13, s * l * 0.52, 0, g); bloco(l * 0.3, R * 0.12, s * l * 0.12, s * 0.7, g + 0.06); bloco(l * 0.2, R * 0.12, s * l * 0.93, 0, g, '#141312', -s * 0.9); } }
    else if (tipo === 'at') { const N = 36; for (let i = 0; i < N; i++) { for (const x of [-0.36, 0, 0.36]) bloco(l * 0.31, R * 0.12, x * l, 0.35, (i + (x ? 0.5 : 0)) / N * V); for (const s of [-1, 1]) bloco(l * 0.26, R * 0.125, s * l * 0.74, -0.12 * s, (i + 0.25) / N * V); } }
    else if (tipo === 'la') { const N = 15; for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const g = (i + (s > 0 ? 0.5 : 0)) / N * V; bloco(l * 1.06, R * 0.1, s * l * 0.46, s * 0.62, g); bloco(l * 0.3, R * 0.13, s * l * 0.98, s * 0.2, g - 0.05, '#141312', -s * 1.0); } }
    else { const N = tipo === 'gr' ? 20 : 18; for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const g = (i + (s > 0 ? 0.5 : 0)) / N * V; bloco(l * 0.42, R * 0.2, s * l * 0.22, s * 0.5, g); bloco(l * 0.44, R * 0.17, s * l * 0.68, -s * 0.12, g + 0.1); if (i % 2) bloco(l * 0.3, R * 0.15, s * l * 0.97, 0, g + 0.1, '#141312', -s * 0.95); } }
    // roda
    const C = e.m.corRoda, q = [], d = L * 0.16, liga = e.roda?.liga; const ap = [[a + 0.012, l * 0.8], [a + 0.012, l * 0.9], [a - 0.001, l * 0.91], [a - 0.008, l * 0.8], [a - 0.014, l * 0.62], [a - 0.034, l * 0.52], [a - 0.036, d * 0.9], [a - 0.045, d * 0.8], ...(liga ? [[a * 0.8, d * 0.6], [a * 0.79, -l * 0.5]] : [...(e.roda?.tam?.[0] > 0.09 ? [[a * 0.86, d * 1.05], [a * 0.58, d * 1.25], [a * 0.53, d * 1.55]] : [[a * 0.72, d * 1.25], [a * 0.62, d * 1.6], [a * 0.54, d * 1.6]]), [a * 0.46, d * 1.15], [a * 0.2, d * 1.1], [0.0001, d * 1.1]])].map(([x, y]) => new THREE.Vector2(x, y)).reverse();
    const g1 = new THREE.LatheGeometry(ap, 36); g1.rotateZ(-Math.PI / 2); q.push(cor(toCreasedNormals(g1.toNonIndexed(), 0.5), C)); const b = new THREE.CylinderGeometry(a - 0.01, a - 0.01, L * 0.9, 24, 1, true); b.rotateZ(Math.PI / 2); b.translate(-L * 0.05, 0, 0); q.push(cor(b, '#22211f'));
    const tb = new THREE.CylinderGeometry(a * 0.86, a * 0.86, 0.06, 24); tb.rotateZ(Math.PI / 2); tb.translate(-l * 0.4, 0, 0); q.push(cor(tb, '#2e2c29'));
    if (liga) { const x1 = d * 0.95; for (let i = 0; i < liga; i++) { const g = new THREE.BoxGeometry(0.03, a * 0.68, a * 0.34, 1, 3, 2), p = g.attributes.position; for (let v = 0; v < p.count; v++) { const f = p.getY(v) / (a * 0.68) + 0.5, z = p.getZ(v); p.setZ(v, z * (0.78 + 0.42 * f)); p.setX(v, p.getX(v) + (1 - f) * d * 0.55 - (Math.abs(z) > 0.001 ? 0.009 : 0)); p.setY(v, a * (0.2 + 0.66 * f)); } g.rotateX(i / liga * V); g.translate(x1, 0, 0); q.push(cor(toCreasedNormals(g.toNonIndexed(), 0.4), C)); }
      const g = new THREE.CylinderGeometry(a * 0.3, a * 0.33, 0.04, 24); g.rotateZ(-Math.PI / 2); g.translate(d * 1.4, 0, 0); q.push(cor(g, C)); const dk = new THREE.CylinderGeometry(a * 0.7, a * 0.7, 0.02, 28); dk.rotateZ(Math.PI / 2); dk.translate(-l * 0.1, 0, 0); q.push(cor(dk, '#6f7070')); }
    const jn = liga ? 0 : e.roda?.janelas || 8; for (let i = 0; i < jn; i++) { const g = new THREE.CylinderGeometry(1, 1, 0.012, 16); g.rotateZ(Math.PI / 2); const jt = e.roda?.tam || [0.075, 0.13]; g.scale(1, a * jt[0], a * jt[1]); g.rotateZ(0.32); g.translate(d * (jt[0] > 0.09 ? 1.16 : 1.12), a * (jt[0] > 0.09 ? 0.725 : 0.755), 0); g.rotateX(i / jn * V); q.push(cor(g, '#0c0b0a')); }
    const pr = e.roda?.furos || 5; for (let i = 0; i < pr; i++) { const g = new THREE.CylinderGeometry(0.011, 0.013, 0.024, 6); g.rotateZ(-Math.PI / 2); g.translate(d * 1.15 + 0.012, a * 0.36, 0); g.rotateX(i / pr * V); q.push(cor(g, '#c9ccc9')); }
    const cubo = (r1, r2, x0, x1, c, n = 18) => { const g = new THREE.CylinderGeometry(r2, r1, x1 - x0, n); g.rotateZ(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, 0); q.push(cor(g, c)); }; cubo(a * 0.25, a * 0.24, d, d + 0.045, '#55544f'); cubo(a * 0.21, a * 0.19, d + 0.045, d + 0.07, e.roda?.cubo ? '#1b1b1a' : '#b9bcb9', 12); cubo(a * 0.12, a * 0.1, d + 0.07, d + 0.078, e.roda?.cubo || '#a3221a'); // roda livre
    return { pneu: mergeGeometries(t), aro: mergeGeometries(q) };
  }
  #gente(x, y, z, camisa, chapeu, volante) {
    const cx = this.caixa.bind(this), tb = this.tubo.bind(this);
    cx(camisa, 0.36, 0.48, 0.22, x, y + 0.28, z - 0.05, 0.09); for (const s of [-1, 1]) { tb('jeans', [x + s * 0.09, y + 0.08, z], [x + s * 0.1, y + 0.1, z + 0.36], 0.075); tb('jeans', [x + s * 0.1, y + 0.1, z + 0.36], [x + s * 0.1, y - 0.22, z + 0.44], 0.06); }
    const mao = volante ? [[-0.14, 0.4, 0.4], [0.14, 0.4, 0.4]] : [[-0.26, 0.38, 0.32], [0.2, 0.34, 0.42]];
    mao.forEach((m, k) => { const s = k ? 1 : -1, c = [x + s * 0.24, y + 0.2, z + 0.12]; tb(camisa, [x + s * 0.18, y + 0.44, z - 0.05], c, 0.05); tb('pele', c, [x + m[0], y + m[1], z + m[2]], 0.036); });
    mao.forEach(m => { const g = new THREE.SphereGeometry(0.045, 10, 8); g.scale(1, 0.8, 1.2); g.translate(x + m[0], y + m[1], z + m[2]); this.bota('pele', g); });
    const E = (m, r, sx, sy, sz, dx, dy, dz, n = 18) => { const g = new THREE.SphereGeometry(r, n, n * 0.7 | 0); g.scale(sx, sy, sz); g.translate(x + dx, y + dy, z + dz); this.bota(m, g); };
    E('pele', 0.105, 0.88, 1.12, 1, 0, 0.69, 0); E('pele', 0.068, 0.92, 0.8, 1, 0, 0.612, 0.028); E('pele', 0.018, 0.8, 1.3, 1.2, 0, 0.675, 0.108, 8); for (const s of [-1, 1]) E('pele', 0.026, 0.5, 1.2, 0.8, s * 0.094, 0.675, 0, 8); tb('pele', [x, y + 0.48, z - 0.02], [x, y + 0.62, z - 0.005], 0.05);
    if (volante) { E('couro', 0.078, 0.98, 0.62, 1, 0, 0.59, 0.03); cx('couro', 0.07, 0.016, 0.02, x, y + 0.642, z + 0.1, 0.007); } else cx('couro', 0.085, 0.02, 0.025, x, y + 0.643, z + 0.098, 0.009); // barba e bigode
    for (const s of [-1, 1]) { cx('radiador', 0.058, 0.034, 0.012, x + s * 0.038, y + 0.705, z + 0.103, 0.005); cx('radiador', 0.006, 0.01, 0.1, x + s * 0.09, y + 0.712, z + 0.05, 0); } cx('radiador', 0.03, 0.006, 0.01, x, y + 0.713, z + 0.105, 0); // óculos
    const c = new THREE.SphereGeometry(0.118, 18, 9, 0, 6.3, 0, 1.5); c.translate(x, y + 0.728, z); this.bota(chapeu, c); cx('jeans', 0.37, 0.05, 0.23, x, y + 0.07, z - 0.05, 0.02);
    if (chapeu === 'palha') { const a = new THREE.CylinderGeometry(0.25, 0.26, 0.018, 22); a.translate(x, y + 0.745, z); this.bota(chapeu, a); } else cx(chapeu, 0.18, 0.018, 0.15, x, y + 0.742, z + 0.15, 0.008);
  }
  #fecha(G) { for (const k in this.P) if (this.P[k].length) { const g = mergeGeometries(this.P[k].map(x => { const y = x.index ? x.toNonIndexed() : x; y.deleteAttribute('uv'); return y; })); this.lixo.push(g); const m = new THREE.Mesh(g, this.M[k]); m.castShadow = true; G.add(m); this.P[k] = []; } }

  // a lama sobe pela lataria conforme uSuj cresce
  #enlameia(m, suj) {
    const roda = suj === this.sujRoda;
    m.onBeforeCompile = s => {
      s.uniforms.uSuj = suj;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vL; uniform float uSuj; float lama;
        float hh(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
        float rr(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        mat3 gi=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6); vec3 v1=gi*vL, v2=gi*v1, v3=gi*v2; float nl=rr(v1*5.)*.42+rr(v2*13.)*.27+rr(v3*31.)*.18+rr(gi*v3*73.)*.13, resp=rr(v2*27.)*.75+rr(v3*70.)*.25, esc=rr(vec3(vL.x*26.,vL.y*3.,vL.z*26.)+nl*3.);
        ${roda ? 'lama=smoothstep(.0,.16,uSuj*1.15-nl*.95);' : 'float alt=max(vL.y+.35,0.); lama=smoothstep(0.,.09,uSuj*1.9-alt*1.15-nl*.95-esc*.1); lama=max(lama,smoothstep(.0,.05,uSuj*1.25-alt*.45-1.05+resp*.62)*step(.02,uSuj));'}
        float po=${roda ? '.05' : 'smoothstep(.6,.0,vL.y+.4)*.13'}*(.4+nl);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.17,.1),po);
        float seca=smoothstep(.35,.7,rr(vL*3.+7.));
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.1,.045,.022),vec3(.2,.1,.052),nl*.7+seca*.35),lama*.97);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness+po*.6,.3+seca*.5+nl*.2,lama);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=metalness*(1.-lama);')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float hL=lama*(.2+nl*.8+rr(v2*27.)*.25)*.006; vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition), r1=cross(py,normal), r2=cross(normal,px); float dt=dot(px,r1); normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(hL)*r1+dFdy(hL)*r2)); }`)
        .replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>\n#ifdef USE_CLEARCOAT\n clearcoatNormal=normal;\n#endif')
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\n material.clearcoat*=1.-lama;\n#endif');
    };
    m.customProgramCacheKey = () => 'lama2' + roda; return m;
  }

  // copia o estado da física
  mostra(j, dt) {
    this.grupo.position.set(...j.p); this.grupo.quaternion.set(...j.q);
    j.rodas.forEach((r, i) => { const g = this.rodas[i], y = -(j.solta - r.comp); g.position.y += (y - g.position.y) * Math.min(1, dt * 45); if (dt === 0) g.position.y = y; g.position.x = r.x; g.position.z = r.z; g.rotation.y = r.frente ? j.vira : 0; g.roda.rotation.x = i % 2 ? -r.giro : r.giro; const m = j.libras < 0.6; g.roda.scale.set(m ? 1.08 : 1, 1, 1); });
    this.susp.forEach((s, i) => { const r = this.rodas[i].position, y = r.y; if (this.heli) { const b = y + 0.04, c = s.topo + 0.06; s.f.position.set(s.x, (b + c) / 2, r.z); s.f.scale.y = Math.max(0.1, c - b); } else s.f.position.set(s.x, y, r.z); s.a.position.set(s.x * 1.18, (y + s.topo + 0.12) / 2, r.z - Math.sign(r.z) * 0.12); s.a.scale.y = Math.max(0.1, s.topo + 0.12 - y); });
    this.eixos.forEach((m, k) => { const a = this.rodas[k * 2].position, b = this.rodas[k * 2 + 1].position; m.position.set(0, (a.y + b.y) / 2, a.z); m.rotation.z = Math.atan2(a.y - b.y, a.x - b.x); const c = this.cardas[k], f = V3([-0.14, m.position.y + 0.01, a.z - Math.sign(a.z) * 0.2]), d = f.clone().sub(c.a); c.m.position.copy(c.a).addScaledVector(d, 0.5); c.m.scale.y = d.length(); c.m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); });
    const rol = -j.X[1]; this.zeca.rotation.z += (rol * 0.8 - this.zeca.rotation.z) * Math.min(1, dt * 5); this.zeca.rotation.x += (-j.Z[1] * 0.35 - this.zeca.rotation.x) * Math.min(1, dt * 5);
    const g = j.guincho; this.cabo.visible = this.cinta.visible = !!g;
    if (g) { const P = new THREE.Vector3(...j.mundo(0, this.ganchoY, this.ganchoZ)), A = new THREE.Vector3(...g.A), d = A.clone().sub(P), l = d.length(); this.cabo.position.copy(P).addScaledVector(d, 0.5); this.cabo.scale.y = l; this.cabo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); this.cinta.position.copy(A); this.cinta.scale.set(g.raio || 0.33, 1, g.raio || 0.33); }
  }
}
