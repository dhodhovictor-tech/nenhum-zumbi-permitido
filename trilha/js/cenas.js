// O que se vê e o que se faz em cada evento da trilha. As regras e o sorteio estão em eventos.js; o que bate no jipe, em terreno.js.
import * as THREE from 'three';
import { lerp, passo, sorteio } from './terreno.js';
import { JIPES } from './jipes.js';
import { monta, montagemOriginal } from './pecas.js';
import { Jipe } from './fisica.js';
import { ModeloJipe } from './modelo.js';
import { AJUDA, SOCORRO, recompensa } from './eventos.js';
import { andou, amarra, puxa, acerta, saiu, vao, cava, cavadas, gruda, perto, LONGE, TRANCO } from './reboque.js';
import { daConta, puxada, doResgate } from './servicos.js';
import { carrega } from './fretes.js';
import { cru, crua } from './antigos.js';
import { montaRancho, acaoAchado, andaAchado, solta as desprende, arruma, saiuDaAgua } from './achados.js';
import { texturas } from './mundo.js';

const lim = (v, a, b) => Math.max(a, Math.min(b, v)), CIMA = new THREE.Vector3(0, 1, 0);
const NOME = { boi: 'Gado', jacare: 'Jacaré', ovelha: 'Ovelha', capivara: 'Capivara', onca: 'Onça-pintada', ema: 'Ema', lobo: 'Lobo-guará', bufalo: 'Búfalo' };

export class Cenas {
  // g: { jipe(), esp(), corrida(), fala, ocupa, som, toque() }
  constructor(mundo, terreno, g) {
    this.m = mundo; this.t = terreno; this.g = g; this.lixo = []; this.rajada = 0; this.T = 0; this.cil = this.guarda(new THREE.CylinderGeometry(1, 1, 1, 9)); this.cubo = this.guarda(new THREE.BoxGeometry(1, 1, 1));
    this.madeira = this.cor('#8a6d4c'); this.mourao = this.cor('#5d4330'); this.terra = this.cor('#3c2314', 1); this.fio = this.cor('#8d9190', 0.5);
    for (const e of terreno.eventos) (e.t === 'socorro' ? this.m_atolado : this['m_' + e.t])?.call(this, e);
    this.igarapes = terreno.trechos.filter(s => s.varia); if (terreno.def.arena) this.festa();
  }
  // ---- encontro de jipeiros: faixa, fita, barraca, gente e dois jipes parados olhando
  festa() {
    const t = this.t, trial = t.def.arena === 'trial', zs = t.trechos.filter(s => s.zona !== undefined), S = trial ? { z0: zs[0].z0, z1: zs.at(-1).z1, len: zs.at(-1).z1 - zs[0].z0 } : t.trechos.find(s => s.clareira), r = sorteio(t.def.semente * 3 + 1), G = new THREE.Group(), laranja = this.cor('#ff5a14', 0.6), branco = this.cor('#efeade', 0.8), L = 9.6, alto = t.def.arena === 'subida', M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(); this.m.cena.add(G);
    const letra = (texto, w, h, fundo, cor) => { const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const g = c.getContext('2d'); g.fillStyle = fundo; g.fillRect(0, 0, 1024, c.height); g.fillStyle = cor; g.textAlign = 'center'; g.textBaseline = 'middle'; let q = c.height * 0.72; do g.font = `700 ${q -= 4}px 'Saira Semi Condensed', Arial, sans-serif`; while (g.measureText(texto).width > 940); g.fillText(texto, 512, c.height * 0.53); const T = this.guarda(new THREE.CanvasTexture(c)); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 4; return this.guarda(new THREE.MeshStandardMaterial({ map: T, roughness: 0.85 })); };
    // faixa de largada, antes do trecho da prova
    { const z = S.z0 - 9, a = this.chao(z, 7.6), b = this.chao(z, -7.6), y = Math.max(a[1], b[1]) + 4.6; this.entre(G, this.mourao, [a[0], a[1] - 0.4, z], [a[0], y + 0.5, z], 0.07); this.entre(G, this.mourao, [b[0], b[1] - 0.4, z], [b[0], y + 0.5, z], 0.07); this.bota(G, this.cubo, [laranja, laranja, laranja, laranja, laranja, letra(t.def.nome, 15, 1.1, '#f3ecd8', '#183322')], [(a[0] + b[0]) / 2, y, z], [15.2, 1.1, 0.03]); }
    // estacas com fita dos dois lados, e placa de metro em metro
    const est = [], fit = []; for (const l of [-1, 1]) { let ant = null; for (let z = S.z0 - 6; z < S.z1 + 6; z += 4) { const p = this.chao(z, l * L); est.push(p); if (ant) fit.push([ant, p]); ant = p; } }
    const ie = new THREE.InstancedMesh(this.cil, this.mourao, est.length); est.forEach((p, i) => ie.setMatrixAt(i, M.makeScale(0.035, 1.4, 0.035).setPosition(p[0], p[1] + 0.45, p[2]))); ie.castShadow = true; this.guarda(ie); G.add(ie);
    const fi = new THREE.InstancedMesh(this.cubo, laranja, fit.length); fit.forEach(([a, b], i) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = d.length(); fi.setMatrixAt(i, M.compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.98, (a[2] + b[2]) / 2), Q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize()), new THREE.Vector3(0.01, 0.07, n))); }); this.guarda(fi); G.add(fi);
    const marca = (z, txt) => { for (const l of [-1, 1]) { const p = this.chao(z, l * (L - 0.5)); this.entre(G, this.madeira, [p[0], p[1] - 0.3, z], [p[0], p[1] + 1.2, z], 0.04); this.bota(G, this.cubo, letra(txt, 1.1, 0.5, l > 0 ? '#ff5a14' : '#ff5a14', '#1d0d02'), [p[0], p[1] + 1.35, z - 0.04], [1.1, 0.5, 0.04], [0, Math.PI, 0]); } };
    if (alto) { const y0 = t.altura(t.centro(S.z0), S.z0); let q = 5; for (let z = S.z0; z < S.z1; z += 0.5) if (t.altura(t.centro(z), z) - y0 >= q) { marca(z, q + ' m'); q += 5; } } else if (trial) zs.forEach((s, i) => marca(s.z0 - 1.5, `Zona ${i + 1}`)); else for (let q = 10; q < S.len; q += 10) marca(S.z0 + q, q + ' m');
    // barracas
    const lona = ['#c8452a', '#2f5d8a', '#d8b13a', '#3f7a4a'].map(c => this.cor(c, 0.85)), teto = this.guarda(new THREE.ConeGeometry(1, 1, 4, 1)); for (let k = 0; k < 4; k++) { const l = k % 2 ? 1 : -1, z = S.z0 - 13 + (k >> 1) * 6.5 + r() * 1.5, p = this.chao(z, l * (L + 4.4 + r() * 1.5)); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) this.entre(G, this.fio, [p[0] + a * 1.45, p[1] - 0.7, z + b * 1.45], [p[0] + a * 1.45, p[1] + 2.2, z + b * 1.45], 0.03); this.bota(G, teto, lona[k], [p[0], p[1] + 2.7, z], [2.25, 1.05, 2.25], [0, Math.PI / 4, 0]); this.bota(G, this.cubo, this.madeira, [p[0], p[1] + 0.85, z], [2.2, 0.06, 0.8]); this.bota(G, this.cubo, branco, [p[0] + 0.5, p[1] + 1.05, z], [0.55, 0.36, 0.4]); }
    // gente na beira da fita, virada para a pista
    const N = 34, pes = []; for (let k = 0; k < N; k++) { const l = r() < 0.5 ? -1 : 1, z = k < 24 ? S.z0 - 4 + r() * (alto ? S.len * 0.55 : S.len * 0.8) : S.z0 - 16 + r() * 12, p = this.chao(z, l * (L + 0.8 + r() * 1.7)); pes.push({ p, a: -l * Math.PI / 2 + (r() - 0.5) * 0.9, e: 0.92 + r() * 0.15, f: r() * 6 }); }
    const perna = this.guarda(new THREE.CylinderGeometry(0.085, 0.07, 0.86, 7)), torso = this.guarda(new THREE.CapsuleGeometry(0.17, 0.34, 3, 9)), braco = this.guarda(new THREE.CapsuleGeometry(0.05, 0.42, 2, 6)), cab = this.guarda(new THREE.SphereGeometry(0.115, 10, 8)), aba = this.guarda(new THREE.CylinderGeometry(0.19, 0.2, 0.025, 12)), copa = this.guarda(new THREE.CylinderGeometry(0.1, 0.125, 0.11, 10)), tinta = this.guarda(new THREE.MeshStandardMaterial({ roughness: 0.92 }));
    const CAL = ['#3b4d63', '#4a4436', '#2c3038', '#6b5a41'], CAM = ['#a63a24', '#33583a', '#d8d2c2', '#2f5d8a', '#c9932f', '#6a3b52', '#1f2a26', '#d0662a'], PELE = ['#b98460', '#8a5a3c', '#d3a27e', '#5e3b28'], CHA = ['#cfae6c', '#33583a', '#1f2126', '#8a2f22'], c = new THREE.Color(), pecas = [];
    const poe = (g, off, esc, rot, cores) => { const im = new THREE.InstancedMesh(g, tinta, N); pes.forEach((q, i) => { E.set(rot?.[0] || 0, 0, rot?.[2] || 0); M.compose(new THREE.Vector3(...off), new THREE.Quaternion().setFromEuler(E), new THREE.Vector3(...esc)); const B = new THREE.Matrix4().compose(new THREE.Vector3(q.p[0], q.p[1], q.p[2]), Q.setFromAxisAngle(CIMA, q.a), new THREE.Vector3(q.e, q.e, q.e)); im.setMatrixAt(i, B.multiply(M)); im.setColorAt(i, c.set(cores[(i * 7 + (i >> 2)) % cores.length])); }); im.castShadow = true; this.guarda(im); G.add(im); pecas.push(im); };
    for (const s of [-1, 1]) { poe(perna, [s * 0.09, 0.43, 0], [1, 1, 1], [0, 0, 0], CAL); poe(braco, [s * 0.23, 1.12, 0.05], [1, 1, 1], [-0.35, 0, s * 0.16], CAM); } poe(torso, [0, 1.12, 0], [1, 1, 0.78], null, CAM); poe(cab, [0, 1.6, 0], [1, 1.15, 1], null, PELE); poe(aba, [0, 1.67, 0.02], [1, 1, 1], null, CHA); poe(copa, [0, 1.73, 0], [1, 1, 1], null, CHA);
    // dois jipes parados
    const l = JIPES.filter(q => q.id !== this.g.esp().id && !q.cam && !q.resgate); for (const s of [-1, 1]) { const J = l[r() * l.length | 0], esp = monta(J, montagemOriginal(J)), j = new Jipe(esp, t), z = S.z0 - 17 - r() * 3, p = this.chao(z, s * (L + 3.2)); j.poe(z); j.p[0] = p[0]; j.p[1] = p[1] + j.cg + 0.2; const h = -s * (0.5 + r() * 0.5); j.q = [0, Math.sin(h / 2), 0, Math.cos(h / 2)]; j.eixos(); for (let k = 0; k < 100; k++) j.anda(1 / 60, { gas: 0, re: 0, vira: 0, mao: true }); if (Math.abs(j.p[0] - t.centro(j.p[2])) < 7) continue;
      const m = this.guarda(new ModeloJipe(esp, ['#2f4f6b', '#c9c2ae', '#54613a', '#b8862d', '#8a2f22'][r() * 5 | 0], j.cg)); m.farol.removeFromParent(); m.farol.target.removeFromParent(); m.suj.value = 0.6; m.sujRoda.value = 0.9; m.mostra(j, 0); m.ambiente(this.m.refl, this.m.cena.environmentIntensity); this.m.cena.add(m.grupo); this.t.obst.push({ x: j.p[0], z: j.p[2], r: 1.3, e: null }); }
  }
  // ---- trial: estaca vermelha à direita e azul à esquerda, com a próxima porta acesa. Encostou, ela deita
  portas(J) {
    this.juiz = J; const pau = this.cor('#efeade', 0.7), cores = ['#2f6fd0', '#d2362a'], topo = cores.map(c => this.cor(c, 0.6)), acesa = cores.map(c => { const m = this.cor(c, 0.5); m.emissive.set(c); m.emissiveIntensity = 0.9; return m; }), pe = this.guarda(new THREE.CylinderGeometry(0.035, 0.045, 1, 8)); this.topos = { topo, acesa };
    for (const q of J.z) for (const p of q.portas) p.G = [1, -1].map((l, k) => { const G = new THREE.Group(), x = p.x + l * p.m, y = this.t.altura(x, p.z); G.position.set(x, y - 0.05, p.z); this.bota(G, pe, pau, [0, 0.75, 0], [1, 1.5, 1]); G.fita = this.bota(G, pe, topo[k], [0, 1.28, 0], [1.5, 0.46, 1.5]); G.bandeira = this.bota(G, this.cubo, topo[k], [l * 0.2, 1.38, 0], [0.38, 0.24, 0.015]); this.m.cena.add(G); return G; });
  }
  andaPortas(dt) {
    const prox = this.juiz.porta; for (const q of this.juiz.z) for (const p of q.portas) p.G.forEach((G, k) => { const m = (p === prox ? this.topos.acesa : this.topos.topo)[k]; if (G.fita.material !== m) G.fita.material = G.bandeira.material = m; const e = p === prox ? 1.25 : 1; G.bandeira.scale.set(0.38 * e, 0.24 * e, 0.015); if (p.caiu[k] && (G.cai || 0) < 1) { G.cai = Math.min(1, (G.cai || 0) + dt * 2.6); G.quaternion.setFromAxisAngle(new THREE.Vector3(p.rumo[1], 0, -p.rumo[0]).normalize(), 1.42 * G.cai * G.cai); } });
  }
  guarda(x) { this.lixo.push(x); return x; }
  cor(c, r = 0.9) { return this.guarda(new THREE.MeshStandardMaterial({ color: c, roughness: r })); }
  descarta() { for (const x of this.lixo) (x.dispose || x.descarta).call(x); this.lixo = []; }
  bota(G, g, m, p, s, r) { const o = new THREE.Mesh(g, m); o.position.set(...p); if (s) o.scale.set(...s); if (r) o.rotation.set(...r); o.castShadow = o.receiveShadow = true; G.add(o); return o; }
  entre(G, m, a, b, e) { const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), o = this.bota(G, this.cil, m, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [e, v.length(), e]); o.quaternion.setFromUnitVectors(CIMA, v.normalize()); o.castShadow = e > 0.02; return o; }
  chao(z, u) { const x = this.t.centro(z) + u; return [x, this.t.altura(x, z), z]; }

  // ---- achado de rancho (achados.js)
  m_achado(e) { this.achado = e; montaRancho(this, e); }
  get cambao() { return this.achado?.preso ? this.achado : null; }
  arruma() { if (this.achado) arruma(this, this.achado); }

  // ---- árvore caída: uma das árvores da mata, deitada, com a raiz arrancada
  m_arvore(e) {
    const G = e.G = new THREE.Group(), g = this.m.geosMata[e.tipo], a = new THREE.Mesh(g, this.m.matMata), H = e.tipo === 'folhosa' ? (Math.abs(e.u0) + 0.15) / 3.7 : e.tipo === 'pinus' ? 0.95 : 0.8; a.scale.set(H * 1.3, H, H * 1.3); a.castShadow = a.receiveShadow = true; G.add(a); e.alt = 5 * H;
    const b = this.bota(G, this.guarda(new THREE.IcosahedronGeometry(1, 2)), this.terra, [0, -0.15, 0], [0.75, 0.22, 0.75]); b.name = 'raiz'; for (let k = 0; k < 9; k++) { const q = k * 0.7, r = 0.7 + (k % 3) * 0.22; this.entre(G, this.mourao, [Math.cos(q) * 0.25, -0.05, Math.sin(q) * 0.25], [Math.cos(q) * r, -0.35 - (k % 2) * 0.2, Math.sin(q) * r], 0.035); }
    this.deita(e, 0); this.m.cena.add(G);
  }
  // k: 0 atravessada, 1 encostada na beira, ao longo da estrada
  deita(e, k) {
    const s = k * k * (3 - 2 * k), P = this.chao(e.z, e.u0 + e.l * 0.5 * s), dir = lerp(0, 1.5, s), dx = -e.l * Math.cos(dir), dz = Math.sin(dir) + e.giro * (1 - s);
    const px = P[0] + dx * e.alt, pz = P[2] + dz * e.alt, y = Math.max(this.t.altura(px, pz), this.t.altura((px + P[0]) / 2, (pz + P[2]) / 2) * 2 - P[1]); const d = new THREE.Vector3(dx * e.alt, y - P[1], dz * e.alt).normalize();
    e.G.position.set(P[0], P[1] + e.r + 0.05, P[2]); e.G.quaternion.setFromUnitVectors(CIMA, d);
  }

  // ---- árvore gigante: o tronco não sai do lugar. A motosserra abre um vão e a tora do meio rola para a beira
  m_gigante(e) {
    const { t } = this, G = e.G = new THREE.Group(), r = sorteio(e.z * 13 | 0), H = u => this.chao(e.z + u * e.giro, u), casca = this.guarda(new THREE.MeshStandardMaterial({ color: '#7d6a55', roughness: 0.95, map: texturas().chao.cor, bumpMap: texturas().chao.cor, bumpScale: 2.5 })), cerne = this.cor('#b98a57', 0.8), musgo = this.cor('#4c5c26', 1), v = e.vao, R = e.r, alto = Math.max(...[-v, -v / 2, 0, v / 2, v].map(u => H(u)[1])) + R * 0.86;
    const g = this.guarda(new THREE.CylinderGeometry(1, 1, 1, 20, 6, true)), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), f = 1 + 0.05 * Math.sin(a * 5 + p.getY(i) * 4) + 0.03 * Math.sin(a * 11 + 2); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); } g.computeVertexNormals();
    const tora = (P, a, b, ra, topo) => { const o = this.bota(P, g, casca, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]), d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); o.scale.set(ra, L, ra); o.quaternion.setFromUnitVectors(CIMA, d.normalize()); for (const s of topo) { const q = this.bota(P, this.cil, cerne, [s < 0 ? a[0] : b[0], s < 0 ? a[1] : b[1], s < 0 ? a[2] : b[2]], [ra * 0.97, 0.03, ra * 0.97]); q.quaternion.copy(o.quaternion); } return o; };
    const em = u => { const q = H(u), f = Math.abs(u) - v; return [q[0], f <= 0 ? alto : Math.max(q[1] + R * 0.5, alto + Math.min(0.9, f * 0.1)), q[2]]; }, base = e.l * (v + 5.4), ponta = -e.l * (v + 7);
    tora(G, em(e.l * v), em(base), R * 1.04, [-1]); tora(G, em(-e.l * v), em(ponta), R * 0.86, [-1]); const B = em(base); // raiz em tábua arrancada do chão
    for (let k = 0; k < 9; k++) { const a = k * 0.7, L = 1.3 + r() * 0.9, c = Math.cos(a), s = Math.sin(a); const f = new THREE.Shape(); f.moveTo(0, 0); f.quadraticCurveTo(0.25, L * 0.25, 0.35, L); f.lineTo(0.62, L * 0.95); f.quadraticCurveTo(0.9, L * 0.2, 2.4, 0); f.lineTo(0, 0); const o = this.bota(G, this.guarda(new THREE.ExtrudeGeometry(f, { depth: 0.09, bevelEnabled: false })), casca, [B[0] + e.l * 0.3, B[1], B[2]]); const X = new THREE.Vector3(-e.l, 0, -e.l * e.giro).normalize(), Y = new THREE.Vector3(0, c, s).normalize(), Z = new THREE.Vector3().crossVectors(X, Y).normalize(); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y.crossVectors(Z, X), Z)); }
    this.bota(G, this.guarda(new THREE.IcosahedronGeometry(1, 2)), this.terra, [B[0] + e.l * 0.3, B[1] - 0.05, B[2]], [0.42, 0.95, 0.95]);
    for (let k = 0; k < 26; k++) { const a = k * 2.4, q = 0.35 + r() * 0.6, L = 1.1 + r() * 1.1, c = Math.cos(a), s = Math.sin(a), x = B[0] + e.l * 0.35; const m = [x + e.l * (0.2 + r() * 0.4), B[1] + c * L * 0.6, B[2] + s * L * 0.6]; this.entre(G, k % 3 ? this.mourao : this.terra, [x, B[1] + c * q * 0.4, B[2] + s * q * 0.4], m, 0.05 + r() * 0.05); this.entre(G, this.mourao, m, [m[0] + e.l * (r() - 0.4) * 0.6, B[1] + c * L + (r() - 0.7) * 0.4, B[2] + s * L + (r() - 0.5) * 0.5], 0.03); }
    e.meio = new THREE.Group(); const c = H(0); e.meio.position.set(c[0], alto, c[2]); const q = (u, s = 1) => { const w = em(u); return [w[0] - c[0], w[1] - alto, w[2] - c[2]]; }; tora(e.meio, q(-v * 0.995), q(v * 0.995), R, [-1, 1]);
    for (let k = 0; k < 13; k++) { const u = lerp(-v - 5, v + 5, (k + r() * 0.7) / 13), dentro = Math.abs(u) < v - 0.3, w = dentro ? q(u) : em(u), P = dentro ? e.meio : G; this.bota(P, this.guarda(new THREE.IcosahedronGeometry(1, 1)), musgo, [w[0], w[1] + R * 0.8, w[2] + (r() - 0.5) * 0.4], [0.25 + r() * 0.4, 0.1, 0.18 + r() * 0.2]); }
    const f = this.m.geosMata; for (let k = 0; k < 7; k++) { const u = lerp(-v - 5, v + 5, (k + r()) / 7), dentro = Math.abs(u) < v - 0.4, w = dentro ? q(u) : em(u), o = new THREE.Mesh(k % 3 ? f.samambaia : f.moita, this.m.matMata); o.position.set(w[0], w[1] + R * 0.8, w[2]); o.rotation.y = r() * 6; o.scale.setScalar(0.5 + r() * 0.4); o.castShadow = true; (dentro ? e.meio : G).add(o); }
    e.p0 = e.meio.position.clone(); G.add(e.meio); this.m.cena.add(G); e.po = this.cor('#c79a62', 1);
  }
  // k: 0 no lugar, 1 encostada na beira, no sentido da estrada
  rola(e, k) { const s = k * k * (3 - 2 * k), l = -e.l, z = e.z + 2.2 + s * 1.4, u = l * (e.hw + 1.05), alvo = this.chao(z, u), M = e.meio; M.position.set(lerp(e.p0.x, alvo[0], s), lerp(e.p0.y, Math.max(alvo[1], this.chao(z - 1.4, u)[1]) + e.r * 0.8, s), lerp(e.p0.z, z, s)); M.rotation.set(0, l * 1.45 * s, 0); if (k === 1 && !e.pilha) { e.pilha = 1; const c = this.chao(e.z, 0); for (const x of [-1, 1]) this.bota(e.G, this.guarda(new THREE.IcosahedronGeometry(1, 1)), e.po, [c[0] + x * e.vao * 0.95, this.chao(e.z, x * e.vao * 0.95)[1], c[2] + 0.3], [0.5, 0.07, 0.4]); } }

  // ---- igarapé: mede com a vara antes de entrar
  mede(s) {
    s.medido = true; const { t } = this, l = s.raso, P = [], esp = this.g.jipe().e, cm = x => Math.round(x * 20) * 5, meio = s.fundo, raso = s.fundo * 0.66; for (const z of [s.z0 + 2, s.z1 - 2]) for (const u of [l * 0.2, l * 2.7]) { const c = this.chao(z, u), y = t.nivelAgua(c[0], z); this.entre(this.m.cena, this.madeira, [c[0], c[1] - 0.2, z], [c[0], Math.max(c[1], y) + 1.15, z], 0.03); this.bota(this.m.cena, this.cubo, this.fita ||= this.cor('#ff5a14', 0.6), [c[0], Math.max(c[1], y) + 1.02, z], [0.16, 0.12, 0.03]); }
    const cabe = h => h + 0.1 < esp.boca; this.g.fala(`Deu ${cm(meio)} cm no meio e ${cm(raso)} do lado ${l > 0 ? 'esquerdo' : 'direito'}. Finquei as varas no raso: ${cabe(meio) ? 'dá para passar.' : cabe(raso) ? 'passa entre elas, devagar!' : 'sem snorkel o motor bebe água!'}`, 6.5);
  }

  // ---- porteira fechada
  m_porteira(e) {
    const G = new THREE.Group(), { t } = this, h = u => this.chao(e.z, u), v = e.vao; e.F = new THREE.Group();
    for (const l of [-1, 1]) { const p = h(l * v); this.entre(G, this.mourao, [p[0], p[1] - 0.4, p[2]], [p[0], p[1] + 1.75, p[2]], 0.13); let a = p; for (let u = v + 2; u < v + 12.5; u += 2) { if (t.vazio(e.z, l * u, 0.2)) break; const q = h(l * u); this.entre(G, this.mourao, [q[0], q[1] - 0.3, q[2]], [q[0], q[1] + 1.2, q[2]], 0.06); for (const y of [0.3, 0.6, 0.9, 1.15]) this.entre(G, this.fio, [a[0], a[1] + y, a[2]], [q[0], q[1] + y, q[2]], 0.009); a = q; } }
    const p = h(-e.l * v), q = h(e.l * v), L = v * 2 - 0.22, y = Math.max(p[1], q[1], h(0)[1]) + 0.2; e.F.position.set(p[0] + e.l * 0.13, y, p[2]); e.F.name = 'folha';
    for (let k = 0; k < 5; k++) this.bota(e.F, this.cubo, this.madeira, [e.l * L / 2, k * 0.25, 0], [L, 0.13, 0.04]); for (const x of [0.06, L / 2, L - 0.06]) this.bota(e.F, this.cubo, this.madeira, [e.l * x, 0.5, 0.035], [0.12, 1.2, 0.04]); this.entre(e.F, this.madeira, [0, 0, -0.04], [e.l * L, 1, -0.04], 0.045);
    G.add(e.F); this.m.cena.add(G);
  }

  // ---- bicho na pista: o mesmo modelo dos que pastam na beira
  m_bicho(e) {
    const nome = { ovelha: 'bicho', capivara: 'bicho' }[e.bicho] || e.bicho, faz = this.m.molde?.[nome]; if (!faz) { this.t.resolve(e); return; }
    for (const b of e.bichos) { const G = b.G = faz(b.k); G.scale.setScalar(e.bicho === 'jacare' ? 1.35 : 1.05 - (b.k % 3) * 0.07); b.pernas = G.children.filter(c => { if (c.scale.x !== 1) return false; c.geometry.boundingBox || c.geometry.computeBoundingBox(); const q = c.geometry.boundingBox; return q.min.y < 0.05 && q.max.y > 0.25 && q.max.z - q.min.z < 0.6; }).map(c => ({ c, y: c.geometry.boundingBox.max.y, z: (c.geometry.boundingBox.max.z + c.geometry.boundingBox.min.z) / 2 })); b.f = b.k * 2; this.poeBicho(b); this.m.cena.add(G); }
  }
  m_queimada(e) { // fogo rasteiro no capim da beira, do lado de onde vem o vento
    const r = sorteio(e.z * 31 | 0); e.fogos = Array.from({ length: 16 }, (_, k) => { const p = this.chao(e.z + (r() - 0.5) * 15, e.l * (e.hw0 = this.t.meia(e.z) + 1.4 + r() * (k % 3 ? 2 : 9))); p.push(0.6 + r() * 0.7); return p; });
    for (const [k, p] of e.fogos.entries()) if (k % 4 === 0) this.bota(this.m.cena, this.cil, this.fuligem ||= this.cor('#15110e', 1), [p[0], p[1] + 0.35, p[2]], [0.05, 0.9, 0.05], [r() * 0.5, 0, r() * 0.5]);
  }
  queima(e, dt, j, d) {
    const P = this.g.part(), lado = -e.l; P.solta(dt * 46, () => { const p = e.fogos[Math.random() * e.fogos.length | 0], q = Math.random(); return { x: p[0] + (Math.random() - 0.5) * 0.9, y: p[1] + 0.1, z: p[2] + (Math.random() - 0.5) * 0.9, vx: lado * (0.4 + q * 0.6), vy: 1.2 + q * 1.3, vz: 0, tam: p[3] * (0.35 + q * 0.4), cor: q < 0.35 ? [1.6, 0.95, 0.25] : [1.4, 0.42, 0.06], a: 0.75, vida: 0.55, g: -1, cresce: -0.5 }; });
    P.solta(dt * 20, () => { const p = e.fogos[Math.random() * e.fogos.length | 0], c = 0.3 + Math.random() * 0.2; return { x: p[0], y: p[1] + 0.9, z: p[2] + (Math.random() - 0.5) * 2, vx: lado * (2.2 + Math.random() * 1.6), vy: 0.7 + Math.random() * 0.8, vz: (Math.random() - 0.5) * 0.5, tam: 1 + Math.random(), cor: [c, c * 0.92, c * 0.82], a: 0.3, vida: 3, g: -0.05, cresce: 1.3 }; });
    if (Math.abs(d) < 9) { j.temp += dt * 2.2; if ((e.parou = (e.parou || 0) + (Math.abs(j.frente) < 1 ? dt : 0)) > 4 && !e.avisou) { e.avisou = 1; this.g.fala('Não para aqui! O calor está cozinhando o motor.', 4); } }
  }
  poeBicho(b) { const x = b.x, z = b.z, { t } = this; b.G.position.set(x, Math.max(t.altura(x, z) - 0.02, t.nivelAgua(x, z) - 0.25), z); b.G.rotation.y = b.giro; }
  espanta(e, susto) { if (e.sai) return; e.sai = 1; e.susto = susto; const { hw } = e; for (const b of e.bichos) { const u = b.x - this.t.centro(b.z), l = e.bicho === 'jacare' ? e.l : Math.abs(u) < 0.4 ? e.l : Math.sign(u); b.alvo = l * (hw + (this.t.def.taipa ? 1.3 : 3.2 + b.k * 0.8)); if (this.t.vazio(b.z, b.alvo, 1.5)) b.alvo = Math.abs(b.alvo); b.v = (susto ? 3.4 : e.bicho === 'jacare' ? 0.8 : 1.3) * (0.85 + b.k * 0.08); } }
  buzina() { const j = this.g.jipe(); for (const e of this.t.eventos) if (e.t === 'bicho' && !e.feito && !e.sai && e.z > j.p[2] - 4 && e.z < j.p[2] + 26) { e.buz = (e.buz || 0) + 1; if (e.buz >= (e.bicho === 'jacare' ? 3 : 1)) { this.espanta(e); this.g.fala(e.bicho === 'jacare' ? 'Ele se convenceu. Espera sair todo.' : e.bicho === 'onca' || e.bicho === 'lobo' ? 'Olhou para você sem pressa nenhuma. Está saindo.' : 'Estão saindo. Espera o último passar.', 3); } else this.g.fala(e.buz === 1 ? 'Jacaré não liga para buzina. Insiste, ou espera ele ir para a água.' : 'Levantou a cabeça. Mais uma!', 3); } }

  // ---- outro jipe fora da estrada: é um jipe de verdade, com física própria, para dar para puxar
  m_atolado(e) {
    const r = sorteio(e.z * 77 | 0), eu = this.g.esp(), l = JIPES.filter(q => q.id !== eu.id && !q.resgate && q.massa < Math.max(1500, eu.massa * 1.15)), J = JIPES.find(q => q.id === e.v) || l[r() * l.length | 0], dela = e.favor && J.resgate, esp = carrega(monta(J, dela ? crua(J) : montagemOriginal(J)), e.com), j = e.j = new Jipe(esp, this.t); for (const c of e.corpo) c.dono = j;
    j.poe(e.z); j.p[0] += e.u; if (e.v) { const a = (r() - 0.3) * 0.12 * e.l, h = Math.atan2(j.Z[0], j.Z[2]) + a; j.q = [0, Math.sin(h / 2), 0, Math.cos(h / 2)]; j.eixos(); } j.p[1] = this.t.altura(j.p[0], j.p[2]) + j.cg + 0.35; for (let k = 0; k < 110; k++) j.anda(1 / 60, { gas: 0, re: 0, vira: 0, mao: true }); j.v = [0, 0, 0]; j.o = [0, 0, 0];
    if (dela) { esp.velho = cru(J); e.dela = 1; } const m = e.modelo = this.guarda(new ModeloJipe(esp, dela ? esp.m.cor : ['#7a2f22', '#c9c2ae', '#2f4f6b', '#54613a', '#b8862d'][r() * 5 | 0], j.cg)); m.farol.removeFromParent(); m.farol.target.removeFromParent(); m.suj.value = 0.8; m.sujRoda.value = 1; m.mostra(j, 0); m.ambiente(this.m.refl, this.m.cena.environmentIntensity); this.m.cena.add(m.grupo); e.nome = J.nome; e.z0 = j.p[2]; e.forca ||= esp.massa * 9.81 * 0.5; acerta(e);
    e.corda = new THREE.Mesh(this.cil, this.cor('#e0701c', 0.8)); e.corda.visible = false; e.corda.castShadow = true; this.m.cena.add(e.corda);
  }
  puxa(e, dt) {
    const J = this.g.jipe(), j = e.j, { A, B, D, d, aviso } = puxa(e, J, dt, this.g.ctrl().gas); J.puxaTras = e.cabo && e.liga ? { tensao: e.F, frente: e.g } : null; e.modelo.mostra(j, dt);
    const c = e.corda, folga = Math.max(0, e.L - d) * 0.25; c.visible = true; c.position.set((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - folga, (A[2] + B[2]) / 2); c.scale.set(e.cabo ? 0.009 : 0.022, d, e.cabo ? 0.009 : 0.022); c.quaternion.setFromUnitVectors(CIMA, new THREE.Vector3(...D).divideScalar(d));
    const C = this.g.corrida(), { fala } = this.g;
    if (saiu(e, this.t)) {
      if (e.acude) { this.solta(e); C.puxando = null; return saiuDaAgua(this, e); }
      if (e.g) { e.z = j.p[2]; e.u = j.p[0] - this.t.centro(e.z); e.giro = Math.atan2(j.Z[0], j.Z[2]); e.z1 = e.z + 3.2; e.sai = e.dura = 7; } // agora ele se ajeita na beira e a estrada abre
      if (e.socio) { this.solta(e); this.g.som.nota([523, 659, 784]); return this.clube.soltou(e); }
      const soc = e.t === 'socorro', v = soc ? e.valor : recompensa(this.t.def), mais = soc ? SOCORRO : AJUDA; e.feito = true; e.livre = 2; this.solta(e); C.extras.push([e.favor ? `Favor para seu Osório: ${e.nome} de volta na estrada` : soc ? `Resgate: ${e.nome} de volta na estrada` : `Ajuda: ${e.nome} desatolado`, v]); C.puxando = null; C.ajudas = (C.ajudas || 0) + 1; if (soc) C.salvou = true; this.t.def.medalhas = this.t.def.medalhas.map(m => m + mais); this.g.som.nota([523, 659, 784]);
      fala(`${e.favor ? e.dela ? 'Saiu! Seu Osório dá um tapinha no painel dela, sem dizer nada.' : 'Saiu! O compadre jura que estava quase saindo sozinho.' : e.g ? 'Saiu! Ele vai encostar na beira e a estrada está aberta. Cuidado com o buraco que ficou.' : soc ? 'Saiu! O pessoal ali já estava dormindo no carro.' : 'Saiu! Valeu demais, parceiro.'} ${this.g.livre() || !v ? '' : `Mais R$ ${v.toLocaleString('pt-BR')} ${soc ? 'quando chegar' : 'no fim'}, e `}${this.g.livre() || !v ? 'A' : 'a'} meta da medalha ganhou ${mais} segundos.`, 5.5); return;
    }
    const bate = () => { if (this.g.som.x) this.g.som.pancada(1); };
    if (aviso === 'cinta') { this.solta(e); bate(); return fala('A cinta arrebentou! Tranco forte demais: o embalo bom é de uns 10 por hora.', 5); }
    if (aviso === 'cabo') { this.solta(e); bate(); return fala('O cabo estourou! Ficou tempo demais no talo. Emenda, passa de novo e cava em volta das rodas antes.', 5.5); }
    if (aviso === 'ancora') { this.solta(e); bate(); return fala(e.g ? 'Os calços pularam e o seu caminhão foi arrastado. Para com uma árvore atrás, ou cava as rodas dele para puxar com menos força.' : 'O estepe desenterrou e o seu carro foi junto. Procura uma árvore à frente, ou cava as rodas dele para puxar com menos força.', 6); }
    if (aviso === 'escorrega') fala('A âncora está escorregando! Alivia o gás.', 3);
    if (aviso === 'desarme') fala('O guincho esquentou e desarmou. Espera esfriar, e depois puxa em pulsos.', 4.5);
    if (aviso === 'talo') fala(cavadas(e) ? 'Está no talo e o cabo vai estourar! Solta o gás. Cava em volta das rodas para aliviar.' : `Está no talo e o cabo vai estourar! Solta o gás${J.e.patesca ? '.' : '. Com patesca dobrava a força.'}`, 4);
    if (e.cabo && J.semBat && !e.bat) { e.bat = 1; fala('A bateria arriou. Segura o gás que o alternador carrega.', 5); } else if (!J.semBat) e.bat = 0;
    if (!e.cabo && aviso !== 'tranco' && e.F > gruda(e) * 0.3 && Math.abs(J.frente) < 0.4 && (e.tenta = (e.tenta || 0) + dt) > 2.5) { e.tenta = -9; fala('Só no peso não vem. Dá uma ré para folgar a cinta e sai no embalo, a uns 10 por hora.', 4.5); }
    if (d > e.L + 3.5 || J.capotado || e.cabo && d > 32) { this.solta(e); fala(e.cabo ? 'O cabo escapou! Passa de novo.' : 'A cinta escapou! Para na frente dele e amarra de novo.', 4); }
  }
  solta(e) { e.presa = false; this.g.jipe().puxaTras = null; e.corda.visible = false; this.g.corrida().puxando = null; }
  // pá em volta das rodas de quem atolou: demora, mas a lama larga um pouco
  cava(e) {
    const { fala, ocupa } = this.g, j = this.g.jipe(), n = cavadas(e); if (Math.abs(j.frente) > 1.2) return fala('Para o jipe primeiro.', 2.5); if (e.presa && e.F > 2500) return fala('Alivia antes: ninguém cava do lado de cabo esticado.', 3);
    const pr = j.e.prancha && n === 3; ocupa(9, pr ? 'Cavando e calçando com as suas pranchas…' : e.acude ? 'Com água no peito, tirando a lama da frente das rodas…' : 'Na pá, tirando a lama da frente das rodas…', () => { cava(e, pr); fala(`Aliviou. A lama agora segura ${(gruda(e) / 9810).toFixed(1).replace('.', ',')} t.${n > 1 ? '' : ' Dali para baixo é só água, não adianta cavar mais.'}`, 4); });
  }
  pesado(e, eu) {
    const k = eu.guincho.forca ? daConta(null, e, eu) : '', t = `${e.nome} carregado com ${(e.com.kg / 1000).toFixed(1).replace('.', ',')} toneladas enterrado no meio da estrada! `;
    return t + (k === 'guincho' ? 'Para a uns 12 metros, de frente para ele, e passa o cabo.' : k ? `A lama segura ${(e.forca / 9810).toFixed(0)} t. Para a uns 12 metros, cava em volta das rodas dele e só depois puxa.` : `O seu guincho da frente não dá conta desse${eu.guincho.forca && !eu.patesca ? ': com patesca dobrava a força' : ''}.`);
  }
  // o socorrido encosta: k de 0 (onde saiu do buraco) a 1 (na beira)
  arreda(e, k) { this.encosta(e, k); acerta(e); }
  // para o medidor: [nome, 0..1, cor] e, na cinta, a faixa boa de embalo
  medida() {
    const cl = this.clube?.medida(); if (cl) return cl; const e = this.g.corrida()?.puxando; if (!e?.presa) return null; const J = this.g.jipe(), falta = Math.max(0, LONGE - andou(e)), lama = ['Lama', gruda(e) / e.forca, ''];
    if (!e.cabo) { const v = Math.max(0, J.frente); return { falta, l: [lama, ['Embalo', v / 6, v > TRANCO[1] ? 'mau' : v > TRANCO[0] ? 'bom' : '', TRANCO.map(q => q / 6)]] }; }
    const f = e.F / puxada(J.e, e.g); return { falta, l: [lama, ['Cabo', f, f > 0.92 ? 'mau' : f > 0.75 ? 'meio' : 'bom'], [e.desarme ? 'Desarmado' : 'Calor', e.calor, e.desarme || e.calor > 0.8 ? 'mau' : e.calor > 0.5 ? 'meio' : 'bom']] };
  }
  // quem está atolado logo atrás do para-choque traseiro
  atras(max) { const j = this.g.jipe(); return this.t.eventos.find(e => (e.t === 'atolado' || e.t === 'socorro' || e.acude && !e.preco && !e.saiu) && !e.feito && e.j && vao(e, j) > 0.6 && vao(e, j) < max); }
  // botão do guincho com um atolado atrás: o cabo vai para trás por baixo do carro, e a frente ancora na árvore
  guincho() {
    const j = this.g.jipe(), { fala, ocupa } = this.g, C = this.g.corrida(); if (C.puxando) { const e = C.puxando, era = e.cabo; this.solta(e); fala(era ? 'Cabo solto.' : 'Cinta solta.', 2); return true; }
    const e = j.e.guinchado && !j.guincho && this.atras(20); if (!e || e.g && !j.e.guincho.forca) return false; if (Math.abs(j.frente) > 1.2) { fala('Para o jipe primeiro.', 2.5); return true; }
    const T = doResgate(j.e) === j.e.guinchoT; if (vao(e, j) < perto(j.e, e.g)) { fala(e.g ? 'Muito perto: ele vem de ré na sua direção. Fica a uns 12 metros.' : `Muito perto para o cabo: para a uns ${T ? 6 : 10} metros dele, de preferência com uma árvore adiante.`, 3.5); return true; }
    if (e.g) { const arv = j.achaArvore(16, true); ocupa((arv ? 12 : 16) + (j.e.patesca ? 3 : 0), `Levando o cabo até o chassi dele${j.e.patesca ? ', dobrado na patesca,' : ''} ${arv ? 'e prendendo a sua traseira na árvore…' : 'e calçando as suas rodas. Sem árvore atrás demora mais…'}`, () => { amarra(e, j, true); C.puxando = e; C.guinchos++; fala(`${e.arvore ? 'Traseira presa na árvore.' : 'Só no calço: puxando demais você é arrastado.'} Segura o gás para o guincho puxar, e alivia quando esquentar.`, 5.5); }); return true; }
    const arv = j.achaArvore(16); ocupa((arv ? 10 : 18) - (T ? 4 : 0) + (j.e.patesca ? 3 : 0), `${T ? 'Levando o cabo de trás até ele' : 'Passando o cabo para trás'}${j.e.patesca ? ', dobrado na patesca,' : ''} ${arv ? 'e prendendo a frente na árvore…' : 'e enterrando o estepe para servir de âncora. Sem árvore demora mais…'}`, () => { amarra(e, j, true); C.puxando = e; C.guinchos++; fala(`${e.arvore ? 'Frente presa na árvore.' : 'Estepe enterrado: puxando demais ele solta.'} Segura o gás para o guincho puxar, e alivia quando esquentar.`, 5.5); }); return true;
  }

  // ---- caminhão atravessado: o motorista perdeu a subida e fechou a estrada
  m_caminhao(e) {
    const J = JIPES.find(q => q.id === e.v), esp = monta(J, montagemOriginal(J)), j = e.j = new Jipe(esp, this.t), m = e.modelo = this.guarda(new ModeloJipe(esp, ['#2f4f6b', '#8a2f22', '#c9c2ae', '#3f5a36'][Math.abs(e.z * 7 | 0) % 4], j.cg));
    m.farol.removeFromParent(); m.farol.target.removeFromParent(); m.suj.value = 0.7; m.sujRoda.value = 1; m.ambiente(this.m.refl, this.m.cena.environmentIntensity); this.m.cena.add(m.grupo); e.nome = J.nome; this.encosta(e, 0);
  }
  // k: 0 atravessado, 1 encostado na beira. Assenta as quatro rodas no chão, sem física
  encosta(e, k) {
    const s = passo(0, 1, k), z = lerp(e.z, e.z1, s), c = this.t.centro(z), j = e.j, tg = Math.atan2(this.t.centro(z + 2) - this.t.centro(z - 2), 4), h = lerp(e.giro, tg, s), x = c + lerp(e.u, e.u1, s), sx = Math.sin(h), cx = Math.cos(h), b = j.e.bitola / 2, q = j.e.entre / 2, y = (l, f) => this.t.altura(x + cx * l * b + sx * f * q, z - sx * l * b + cx * f * q), A = y(1, 1), B = y(-1, 1), C = y(1, -1), D = y(-1, -1);
    const Z = new THREE.Vector3(sx, (A + B - C - D) / 4 / q, cx).normalize(), X = new THREE.Vector3(cx, (A - B + C - D) / 4 / b, -sx).normalize(), Y = new THREE.Vector3().crossVectors(Z, X).normalize(); X.crossVectors(Y, Z); const Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
    j.p = [x, (A + B + C + D) / 4 + j.cg - 0.04, z]; j.q = [Q.x, Q.y, Q.z, Q.w]; j.eixos(); for (const w of j.rodas) { w.comp = j.solta - (j.cg - j.e.raio); w.vira = 0; } e.modelo.mostra(j, 0);
  }
  // ---- bifurcação: sem sinal, dois caminhos iguais por fora
  m_bifurca(e) {
    const f = this.m.geosMata, r = sorteio(e.z * 19 | 0); for (let k = 0; k < 13; k++) { const z = e.z + (r() - 0.5) * 17, p = this.chao(z, (r() - 0.5) * 1.1), o = new THREE.Mesh(k % 3 ? f.moita : f.samambaia, this.m.matMata); o.position.set(p[0], p[1] - 0.03, p[2]); o.rotation.y = r() * 6; o.scale.setScalar(0.7 + r() * 0.6); o.castShadow = true; this.m.cena.add(o); }
    const p = this.chao(e.z - 9.2, 0), pl = new THREE.Group(); this.entre(pl, this.mourao, [p[0], p[1] - 0.3, p[2]], [p[0] + 0.06, p[1] + 1.5, p[2]], 0.05); for (const l of [-1, 1]) this.bota(pl, this.cubo, this.madeira, [p[0] + l * 0.32, p[1] + 1.3 - (l > 0 ? 0.24 : 0), p[2] - 0.05], [0.62, 0.17, 0.03], [0, 0, l * 0.05 + 0.02]); this.m.cena.add(pl); // placa de tábua, sem letra que se leia
  }
  olha(e) { e.visto = true; const l = -e.l; for (const d of [-9, 9]) { const p = this.chao(e.z + d, l * 4.3); this.entre(this.m.cena, this.madeira, [p[0], p[1] - 0.2, p[2]], [p[0], p[1] + 1.3, p[2]], 0.03); this.bota(this.m.cena, this.cubo, this.fita ||= this.cor('#ff5a14', 0.6), [p[0], p[1] + 1.18, p[2]], [0.2, 0.13, 0.03]); } this.g.fala(`O da ${e.l > 0 ? 'esquerda' : 'direita'} é brejo por baixo da casca. Vai pela ${l > 0 ? 'esquerda' : 'direita'}: finquei a estaca com fita.`, 5.5); }
  // ---- pedra rolando do barranco
  m_rolando(e) {
    const r = sorteio(e.z * 23 | 0), T = texturas().chao.cor, m = this.guarda(new THREE.MeshStandardMaterial({ color: '#8d857a', roughness: 0.95, map: T, bumpMap: T, bumpScale: 2 }));
    for (const p of e.pedras) { const g = this.guarda(new THREE.IcosahedronGeometry(1, 2)), a = g.attributes.position, s = r() * 9; for (let i = 0; i < a.count; i++) { const f = 1 + 0.13 * Math.sin(a.getX(i) * 4 + s) * Math.cos(a.getY(i) * 3.4 + s) + 0.08 * Math.sin(a.getZ(i) * 6 + s * 2); a.setXYZ(i, a.getX(i) * f, a.getY(i) * f * 0.9, a.getZ(i) * f); } g.computeVertexNormals(); const c = this.chao(p.z, p.u); p.G = this.bota(this.m.cena, g, m, [c[0], c[1] + p.r * 0.7, c[2]], [p.r, p.r, p.r], [r() * 6, r() * 6, 0]); }
  }
  rolam(e, dt, j) {
    let faltam = 0; const { som } = this.g; for (const p of e.pedras) { if (p.parou) continue; faltam++; if ((p.espera -= dt) > 0) continue; const s = -e.l, resto = (p.fim - p.u) * s; p.v = Math.max(0.5, p.v + dt * (resto > 3 ? 2.2 : -p.v * 0.9)); p.u += s * p.v * dt; p.a += p.v * dt / p.r; const c = this.chao(p.z, p.u), pulo = Math.abs(Math.sin(p.a * 0.7)) * 0.22 * Math.min(1, p.v / 4); p.G.position.set(c[0], c[1] + p.r * 0.8 + pulo, p.z); p.G.rotation.set(0.2, 0, -s * p.a);
      if (pulo < 0.03 && p.v > 2 && Math.abs(p.u) < 9) this.g.part().solta(1, () => ({ x: c[0], y: c[1] + 0.1, z: p.z, vx: s * 0.6, vy: 0.5, vz: (Math.random() - 0.5) * 0.8, tam: 0.3 + Math.random() * 0.3, cor: [0.42, 0.31, 0.22], a: 0.3, vida: 1.1, g: 0.2, cresce: 1.1 }));
      const dx = c[0] - j.p[0], dz = p.z - j.p[2], n = Math.hypot(j.Z[0], j.Z[2]) || 1, lz = (dx * j.Z[0] + dz * j.Z[2]) / n, lx = (dx * j.Z[2] - dz * j.Z[0]) / n, bate = Math.abs(lx) < j.e.larg / 2 + p.r * 0.8 && Math.abs(lz) < j.e.comp / 2 + p.r * 0.8;
      if (bate) { const f = Math.min(1.5, 10500 * p.r ** 3 * p.v / j.e.massa); j.v[0] += s * f; j.o[2] -= s * f * 0.35; j.amassou += 0.22 + p.r * 0.5; som.x && som.pancada(0.9); e.bateu = 1; this.g.fala('Pedra na lataria! Segura firme.', 3); }
      if (bate || resto < 0.05) { p.parou = 1; const no = Math.abs(p.u) < e.hw + 1; if (no) { this.t.obst.push({ x: c[0], z: p.z, y: c[1] - 0.05, r: p.r * 0.9, esc: p.r, tipo: 'matacao', e: null }); if (!bate && p.v > 0.8 && som.x) som.pancada(0.25); } } }
    if (!faltam) { e.feito = true; if (!e.bateu) this.g.fala('Parou. Sobrou pedra na estrada: passa pelo lado.', 3.5); }
  }

  // ---- o que dá para fazer agora: [texto do botão, ação]
  acao() {
    const cl = this.clube?.acao(); if (cl) return cl;
    const j = this.g.jipe(), z = j.p[2], anda = Math.abs(j.frente) > 1.2, { fala, ocupa } = this.g;
    for (const e of this.t.eventos) {
      if (e.feito || e.fazendo) continue; const d = e.z - z - j.e.comp / 2;
      if (e.t === 'arvore' && d > -2.5 && d < 11) { const gu = j.e.guinchado; return [gu ? 'Puxar a árvore' : 'Cortar a árvore', () => { if (anda) return fala('Para o jipe primeiro.', 2.5); const T = gu ? 8 : 17; e.fazendo = T; e.dura = T; ocupa(T, gu ? 'Cabo no tronco. O guincho vai encostando a árvore na beira…' : 'No machado, sem guincho, demora mais. Cortando e rolando para a beira…', () => { this.t.resolve(e); e.fazendo = 0; this.deita(e, 1); fala('Estrada livre!', 2.5); }); }]; }
      if (e.t === 'gigante' && d > -1.5 && d < 11) { const gu = j.e.guinchado; return ['Abrir vão no tronco', () => { if (anda) return fala('Para o jipe primeiro.', 2.5); const T = gu ? 15 : 27; e.fazendo = T; e.dura = T; ocupa(T, gu ? 'Dois cortes de motosserra, e o guincho puxa a tora para a beira…' : 'Dois cortes de motosserra, e agora é rolar a tora no braço e na alavanca…', () => { this.t.resolve(e); e.fazendo = 0; this.rola(e, 1); fala('Abriu! Passa pelo vão, sem encostar nas pontas.', 3); }); }]; }
      if (e.t === 'caminhao' && d > 0 && d < 15) { const gu = j.e.guinchado; return [gu ? 'Puxar o caminhão' : 'Ajudar a manobrar', () => { if (anda) return fala('Para o jipe primeiro.', 2.5); const T = gu ? 15 : 26; e.fazendo = T; e.dura = T; ocupa(T, gu ? 'Cabo no para-choque dele. O guincho vai endireitando o caminhão para a beira…' : 'Sem guincho, é calço e manobra: vira tudo, vem, segura, volta…', () => { this.t.resolve(e); e.fazendo = 0; this.encosta(e, 1); const L = e.comp / 2 - 1.05; for (const q of [-L, 0, L]) this.t.obst.push({ x: this.t.centro(e.z1 + q) + e.u1, z: e.z1 + q, r: 1.1, e: null }); fala('Encostou! O motorista buzinou agradecendo. Passa pelo lado.', 3.5); }); }]; }
      if (e.t === 'bifurca' && !e.visto && d > 8 && d < 26) return ['Descer e olhar o chão', () => { if (anda) return fala('Para o jipe primeiro.', 2.5); ocupa(6, 'Andando a pé um pedaço de cada lado…', () => this.olha(e)); }];
      if (e.t === 'porteira' && d > -1 && d < 9) return ['Abrir a porteira', () => { if (anda) return fala('Para o jipe primeiro.', 2.5); if (d < 0.35) return fala('Dá uma ré: a porteira precisa de espaço.', 3); e.fazendo = e.dura = 4; ocupa(4, 'Abrindo a porteira…', () => { this.t.resolve(e); e.fazendo = 0; e.F.rotation.y = e.l * -1.75; fala('Pode passar. Quem vem atrás fecha.', 3); }); }];
      if (e.t === 'bicho' && !e.sai && d > -1 && d < 24) return ['Buzinar', () => { this.g.som.buzina(); this.buzina(); }];
      if (e.t === 'atolado' || e.t === 'socorro') { if (!e.j) continue; const tras = vao(e, j), pa = cavadas(e) && tras > -9 && tras < 20 ? [`Cavar (${cavadas(e)})`, () => this.cava(e)] : []; if (e.presa) return [e.cabo ? 'Soltar o cabo' : 'Soltar a cinta', () => { this.solta(e); fala(e.cabo ? 'Cabo solto.' : 'Cinta solta.', 2); }, ...pa]; if (e.g ? j.e.guincho.forca && tras > 1 && tras < 20 : tras >= perto(j.e) && tras < 20 && j.e.guinchado) return ['Passar o cabo do guincho', () => this.guincho(), ...pa]; if (!e.g && tras > 0.6 && tras < 12) return ['Amarrar a cinta', () => { if (anda) return fala('Para o jipe primeiro.', 2.5); ocupa(6, 'Amarrando a cinta de um gancho no outro…', () => { amarra(e, j); this.g.corrida().puxando = e; fala('Cinta presa. Ré para folgar, e sai no embalo, a uns 10 por hora. Mais que 15 arrebenta.', 5.5); }); }, ...pa]; if (pa.length && !anda) return pa; }
    }
    for (const s of this.igarapes) if (!s.medido && z > s.z0 - 15 && z < s.z0 + 1) return ['Medir a fundura', () => { if (anda) return fala('Para o jipe primeiro.', 2.5); ocupa(5, 'Medindo o igarapé com a vara…', () => this.mede(s)); }];
    if (this.achado) { const a = acaoAchado(this, this.achado); if (a) return a; if (this.cambao && !anda) return ['Soltar do cambão', () => { desprende(this, this.achado); fala(`O ${this.achado.nome} fica aqui. Se chegar sem ele, volta para o ${this.achado.acude ? 'açude' : this.achado.resgate ? 'mato' : 'rancho'} e espera você.`, 5); }]; }
    return null;
  }
  // chegou de resgate com a estrada fechada: o trator já limpou
  resgate(z) { let diz = ''; if (this.clube?.ajuda) this.clube.larga(''); if (this.achado?.presa) this.solta(this.achado); for (const e of this.t.eventos) { if (e.t === 'atolado' || e.t === 'socorro') { if (e.presa) this.solta(e); if (e.g && !e.feito && Math.abs(e.z - z) < 26) { e.feito = true; e.giro = 0; e.z1 = e.z - 2; this.arreda(e, 1); diz = 'O trator tirou o caminhão e te devolveu para a estrada. Ela abriu, mas esse resgate já não é seu.'; } continue; } if (['arvore', 'gigante', 'porteira', 'bicho', 'caminhao'].includes(e.t) && !e.feito && Math.abs(e.z - z) < 14) { this.t.resolve(e); e.fazendo = 0; if (e.t === 'arvore') this.deita(e, 1); if (e.t === 'gigante') this.rola(e, 1); if (e.t === 'caminhao') this.encosta(e, 1); if (e.t === 'porteira') e.F.rotation.y = e.l * -1.75; if (e.t === 'bicho') this.espanta(e); } } return diz; }

  anda(dt) {
    this.clube?.anda(dt); if (this.juiz) this.andaPortas(dt);
    const j = this.g.jipe(), z = j.p[2], C = this.g.corrida(), T = this.g.toque(), diz = (e, t, s) => { if (e.dito) return; e.dito = 1; this.g.fala(t, s); }, tecla = T ? '' : ' (Enter)'; this.T += dt;
    if (this.achado) andaAchado(this, this.achado, dt);
    for (const e of this.t.eventos) {
      const d = e.z - z;
      if (e.t === 'arvore') {
        if (d < 30 && d > 0) diz(e, `Árvore caída na estrada! ${j.e.guinchado ? 'Encosta e puxa com o guincho' : 'Encosta e corta no machado'}${tecla}${e.copa ? ', ou força passagem pela copa' : ''}.`, 5.5);
        if (e.fazendo) { e.fazendo = Math.max(0, e.fazendo - dt); const k = 1 - e.fazendo / e.dura; this.deita(e, j.e.guinchado ? k : lim((k - 0.7) / 0.3, 0, 1)); }
        else if (!e.feito && e.copa && Math.abs(d) < 1.9) { const u = (j.p[0] - this.t.centro(z)) * -e.l; if (u > -0.6) { const f = Math.exp(-dt * 1.5); j.v[0] *= f; j.v[2] *= f; if (Math.abs(j.frente) > 2.6) j.amassou += dt * 0.5; if (!e.raspa) { e.raspa = 1; this.g.fala('Pela copa! Devagar, que galho fura radiador.', 3); } } }
      }
      if (e.t === 'gigante') { if (d < 32 && d > 0) diz(e, `Árvore gigante atravessada! Essa não tem por onde. Encosta e abre um vão na motosserra${tecla}.`, 5.5); if (e.fazendo) { e.fazendo = Math.max(0, e.fazendo - dt); const k = 1 - e.fazendo / e.dura; this.rola(e, lim((k - 0.65) / 0.35, 0, 1)); if (k < 0.65) { const c = this.chao(e.z, (k < 0.33 ? -1 : 1) * e.vao); this.g.part().solta(dt * 40, () => ({ x: c[0], y: e.p0.y + 0.2, z: c[2] - 0.5, vx: (Math.random() - 0.5) * 2, vy: 1 + Math.random() * 1.5, vz: -1 - Math.random() * 2, tam: 0.05 + Math.random() * 0.06, cor: [0.75, 0.56, 0.33], a: 0.9, vida: 0.8, g: 6, cresce: 0 })); } } }
      if (e.t === 'porteira') { if (d < 26 && d > 0) diz(e, `Porteira fechada. Para perto e abre${tecla}.`, 4); if (e.fazendo) { e.fazendo = Math.max(0, e.fazendo - dt); e.F.rotation.y = e.l * -1.75 * passo(0, 1, 1 - e.fazendo / e.dura); } }
      if (e.t === 'barreira' && d < 34 && d > 0) diz(e, 'Caiu barreira! A terra tapou um lado. Passa devagar pelo que sobrou, uma roda no pé do monte.', 5.5);
      if (e.t === 'bicho' && e.bichos[0].G) {
        if (d < 34 && d > 0) diz(e, e.bicho === 'lobo' ? 'Lobo-guará na estrada! Bicho raro. Para e deixa ele passar.' : e.bicho === 'onca' ? 'Onça-pintada na estrada! Fica no jipe e deixa ela passar.' : `${NOME[e.bicho]} na estrada! Tira o pé. Espera ou buzina${T ? '' : ' (H)'}.`, 5); if (d < -45) { for (const b of e.bichos) b.G.visible = false; continue; }
        const longe = Math.min(...e.bichos.map(b => Math.hypot(b.x - j.p[0], b.z - j.p[2]))) - j.e.comp / 2, v = Math.abs(j.frente);
        if (!e.sai) { if (longe < 13 && v < 1) { if ((e.espera = (e.espera || 0) + dt) > (e.bicho === 'jacare' ? 9 : 6)) this.espanta(e); } if (longe < 1.1 + v * 0.55 && v > 2.4) { this.espanta(e, 1); C.multa += 10; this.g.fala('Quase! Assustou a bicharada: mais 10 segundos.', 4); } else if (longe < 0.7) this.espanta(e); }
        if (e.sai && !e.feito) { let falta = 0; for (const b of e.bichos) { const c = this.t.centro(b.z), u = b.x - c, r = b.alvo - u; if (Math.abs(r) < 0.15) { b.v = 0; continue; } const s = Math.sign(r), alvo = s > 0 ? Math.PI / 2 : -Math.PI / 2; let g = alvo - b.giro; g = Math.atan2(Math.sin(g), Math.cos(g)); b.giro += lim(g, -dt * 4, dt * 4); if (Math.abs(g) < 0.8) b.x += s * b.v * dt; if (Math.abs(u) > e.hw + 0.9) b.r = 0; else falta++; b.f += dt * b.v * 5; b.pernas.forEach((p, i) => { const a = Math.sin(b.f + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.45; p.c.rotation.x = a; p.c.position.set(0, p.y - (p.y * Math.cos(a) - p.z * Math.sin(a)), p.z - (p.y * Math.sin(a) + p.z * Math.cos(a))); }); this.poeBicho(b); if (e.bicho === 'jacare') b.G.rotation.y += Math.sin(b.f * 1.6) * 0.12; }
          if (!falta && e.bichos.every(b => !b.v)) this.t.resolve(e); }
      }
      if (e.t === 'atolado' || e.t === 'socorro') { const q = e.j.p[2] - z; e.modelo.grupo.visible = Math.abs(q) < 95; if (e.sai > 0) { e.sai = Math.max(0, e.sai - dt); this.arreda(e, 1 - e.sai / e.dura); } if (e.g && d < 38 && d > 0) { if (!e.dito) diz(e, this.pesado(e, j.e), 7.5); } else if (!e.g && e.t === 'socorro' && d < 34 && d > 0) diz(e, `${e.dela ? 'Olha a Scout de seu Osório, atolada até o eixo!' : e.favor ? 'Olha a Rural do compadre, atolada até o eixo!' : `Olha lá quem chamou: ${e.nome}, atolado até o eixo!`} Passa por ${e.favor ? 'ela' : 'ele'} e para uns metros à frente, melhor ainda com uma árvore adiante.`, 6.5); else if (!e.g && e.t === 'socorro' && !e.feito && !e.presa && !e.dica && vao(e, j) > 0.6) { e.dica = 1; const k = daConta(null, e, j.e); this.g.fala(k === 'guincho' ? 'Para a uns ' + (doResgate(j.e) === j.e.guinchoT ? '6 metros dele, com uma árvore adiante, e leva o cabo de trás.' : '10 metros dele, com uma árvore adiante, e passa o cabo do guincho para trás.') : k === 'cava' ? `Esse está grudado: a lama segura ${(e.forca / 9810).toFixed(1).replace('.', ',')} t. Cava em volta das rodas antes de puxar no guincho.` : k === 'cinta' ? 'Para perto, amarra a cinta e tira no tranco. Cavar antes ajuda muito.' : `Esse é pesado: a lama segura ${(e.forca / 9810).toFixed(1).replace('.', ',')} t, e o seu não chega lá. Cavando tudo, talvez.`, 5.5); } if (e.t === 'atolado' && d < 28 && d > 0) diz(e, `Tem um ${e.nome} fora da estrada pedindo ajuda. Passa, para na frente dele e amarra a cinta${tecla}.`, 6); if (e.presa && !e.feito) this.puxa(e, dt); else if (e.livre > 0) { e.livre -= dt; e.j.anda(dt, { gas: 0, re: 0, vira: 0, mao: true }); acerta(e); e.modelo.mostra(e.j, dt); } }
      if (e.t === 'caminhao') { e.modelo.grupo.visible = Math.abs(d) < 110; if (d < 34 && d > 0) diz(e, `Caminhão atravessado na estrada! Encosta e ${j.e.guinchado ? 'puxa ele para a beira com o guincho' : 'ajuda o motorista a manobrar'}${tecla}.`, 5.5); if (e.fazendo) { e.fazendo = Math.max(0, e.fazendo - dt); const k = 1 - e.fazendo / e.dura; this.encosta(e, j.e.guinchado ? lim((k - 0.15) / 0.85, 0, 1) : lim(k + Math.sin(k * 22) * 0.05 * (1 - k), 0, 1)); } }
      if (e.t === 'enchente') { if (d < 36 && d > -30) { if (!e.dito) e.rel = 0; diz(e, 'Cabeça d’água! Choveu na serra e o rio está subindo. Ou passa agora, ou espera baixar.', 6); }
        if (e.rel !== undefined && e.rel < 74) { e.rel += dt; const q = passo(2, 24, e.rel) * (1 - passo(42, 72, e.rel)), a = e.agua; a.y = e.y0 + 0.48 * q; if ((e.pinta = (e.pinta || 0) - dt) < 0) { e.pinta = 0.12; this.m.sobeRio(a, e.y0); } if (e.rel > 42 && !e.baixa && d > -2) { e.baixa = 1; this.g.fala('Começou a baixar. Mais meio minuto e dá passagem.', 4); } if (e.rel > 70 && e.baixa === 1 && d > -2) { e.baixa = 2; this.g.fala('Baixou! Pode ir.', 3); }
          if (j.agua > 0.05 && z > a.z0 && z < a.z1) j.v[0] += e.l * 3.2 * q * Math.min(1, j.agua * 2) * dt; } } // a correnteza empurra para o lado
      if (e.t === 'bifurca') { const perto = d < 40 && d > -10; if (perto !== !!e.cego) { e.cego = perto; this.g.semGPS(perto); } if (d < 32 && d > 8) diz(e, `Sem sinal de GPS, e a estrada se divide! Um dos lados é brejo. Para e desce para olhar${tecla}, ou arrisca.`, 6); if (d < 4 && d > -8 && !e.visto && !e.errou && (j.p[0] - this.t.centro(z)) * e.l > 1.6) { e.errou = 1; this.g.fala('Era o lado errado! Embalo e não para, ou volta de ré.', 4); } }
      if (e.t === 'rolando' && !e.feito) { const v = Math.max(0, j.frente); if (!e.vai && d > -3 && d < 9 + v * 1.7) { e.vai = 1; this.g.som.trovao(0.1); this.g.fala('Pedra rolando do barranco! Freia!', 3); } if (e.vai) this.rolam(e, dt, j); }
      if (e.t === 'noite') { if (d < 4 && d > -40) { if (!e.dito) { this.m.vira('noite'); e.k = 0; } diz(e, 'Escureceu! O sol foi embora no meio do caminho. Farol ligado, e devagar onde não dá para ver.', 5.5); } if (e.dito && e.k < 1) { e.k = Math.min(1, e.k + dt / 36); this.g.farol(e.k); if (e.k > 0.6) C.clima = 'noite'; } }
      if (e.t === 'chuvarada') { if (d < 4 && d > -30) { if (!e.dito) { this.m.vira('chuva'); C.clima = 'chuva'; } diz(e, 'Fechou o tempo! Vem chuvarada: o chão vai virar sabão. Alivia o pé.', 5.5); } if (e.dito) { this.t.encharca = Math.min(1, this.t.encharca + dt / 28); if ((e.raio = (e.raio ?? 7) - dt) < 0) { e.raio = 9 + Math.random() * 14; this.m.raio(); this.g.som.trovao(0.4 + Math.random() * 1.6); } } }
      if (e.t === 'areial' && d < 30 && d > 0) diz(e, 'O vento juntou areia nova na estrada! Pneu murcho, embalo e não para no meio.', 5);
      if (e.t === 'queimada') { if (d < 36 && d > -4) { if (!e.dito) this.m.vira('fumaca'); diz(e, 'Queimada na beira da estrada! A fumaça tapa a vista. Passa pelo lado de lá, devagar e sem parar.', 5.5); } if (Math.abs(d) < 70) this.queima(e, dt, j, d); if (e.dito && !e.feito && d < -26) { this.t.resolve(e); this.m.vira('limpa'); } }
      if (e.t === 'cerracao' && d < 4 && d > -30) { if (!e.dito) this.m.vira('cerracao'); diz(e, 'Baixou a cerração! Quase não se vê a estrada. Vai no passo.', 5); }
      if (e.t === 'vento') { if (d < 4 && d > -30) diz(e, `${this.t.areia ? 'Ventania! A areia corre de lado' : 'Minuano! O vento corta de lado'} e empurra o jipe. Segura a direção.`, 5); if (e.dito) this.venta(e, dt, j); }
    }
  }
  venta(e, dt, j) {
    const onda = Math.sin(this.T * 0.55) * 0.6 + Math.sin(this.T * 1.7 + 1) * 0.4, f = this.rajada = lerp(this.rajada, Math.max(0, 0.35 + onda), 1 - Math.exp(-dt * 2)), lado = -e.l, mov = lim(Math.hypot(j.v[0], j.v[2]) / 3, 0, 1);
    j.v[0] += lado * f * 2.6 * mov * dt; j.o[2] -= lado * f * 0.35 * dt * mov; this.g.som.vento = f;
    const c = this.t.areia ? [0.8, 0.64, 0.44] : [0.75, 0.78, 0.74], P = this.g.part(); P.solta(f * dt * 60 * (this.t.areia ? 2.2 : 0.7), () => { const x = j.p[0] - lado * (4 + Math.random() * 9), z = j.p[2] - 3 + Math.random() * 18; return { x, y: this.t.altura(x, z) + 0.1 + Math.random() ** 2 * 1.6, z, vx: lado * (8 + Math.random() * 6), vy: 0.1, vz: (Math.random() - 0.5) * 1.5, tam: 0.5 + Math.random() * 0.9, cor: c, a: 0.13, vida: 1.1, g: -0.1, cresce: 0.8 }; });
  }
}
