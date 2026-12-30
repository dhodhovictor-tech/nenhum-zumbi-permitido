// O chamado da Defesa Civil na trilha: posto de saúde, casa ilhada com gente no telhado, família na beira, abrigo na chegada, e a água subindo em tudo quanto é rio.
// As regras e as contas estão em defesa.js. Usa as ferramentas da Cenas (c): bota, entre, chao, cor, guarda. mat = material do kit (cor por vértice).
import * as THREE from 'three';
import { Kit } from './kit.js';
import { gente } from './cargas.js';
import { sorteio } from './terreno.js';
import { cheia, PARADA } from './defesa.js';
const PI = Math.PI, cor = (c, r = 0.9) => [c, 0, r], passoS = k => k * k * (3 - 2 * k);
const PAREDE = ['#cfd8d2', '#e0c79a', '#b9cdd6', '#d9b7a3'], TELHA = '#a4532f', LAMA = '#6d5033';
export const quantos = n => n === 1 ? 'uma pessoa' : `${n} pessoas`;

export class Salvamento {
  // g: { fala, ocupa, som, raio(), entregou(), pegou(n), jipe() }
  constructor(c, M, mat, g) {
    this.c = c; this.M = M; this.mat = mat; this.g = g; this.t = c.t; this.paradas = this.t.eventos.filter(e => e.t === 'parada'); this.T = 0; this.pinta = 0; this.raio = 5; this.aguas = this.t.aguas.filter(a => a.sobe); this.ande = null; this.dito = {};
    for (const e of this.paradas) this['m_' + e.tipo](e); this.boia = []; this.entulho(); this.agua(0);
  }
  // o canto da parada: x para dentro do terreno, a estrada em x negativo, z ao longo dela (girado para o lado que for)
  canto(e, y) { const G = e.G = new THREE.Group(), cx = this.t.centro(e.z); e.u0 = e.meio0 + 1.4; G.position.set(cx + e.l * e.u0, y ?? this.t.altura(cx + e.l * (e.u0 + 2.5), e.z), e.z); G.rotation.y = e.l > 0 ? 0 : PI; this.c.m.cena.add(G); return G; }
  malha(G, K, sombra = true) { const g = this.c.guarda(K.fim()), m = new THREE.Mesh(g, this.mat); m.castShadow = sombra; m.receiveShadow = true; G.add(m); return m; }
  placa(G, texto, w, h, p, giro, fundo, tinta) {
    const k = document.createElement('canvas'); k.width = 512; k.height = Math.round(512 * h / w); const g = k.getContext('2d'); g.fillStyle = fundo; g.fillRect(0, 0, 512, k.height); g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; let q = k.height * 0.72; do g.font = `700 ${q -= 3}px 'Saira Semi Condensed', Arial, sans-serif`; while (g.measureText(texto).width > 470); g.fillText(texto, 256, k.height * 0.54);
    const T = this.c.guarda(new THREE.CanvasTexture(k)); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 4; const m = this.c.guarda(new THREE.MeshStandardMaterial({ map: T, roughness: 0.7 })), o = this.c.bota(G, this.c.cubo, [m, m, m, m, m, m], p, [w, h, 0.04], [0, giro, 0]); return o; }
  // gente, uma malha para cada um: some da cena quando sobe no carro
  pessoa(G, p, giro, s, traje, pose, pe = 0) { const K = new Kit(); gente(K, [0, pose ? 0.9 : 0, 0], 0, pose ? 0 : pe, s, traje, s % 7 === 3, pose); const m = this.malha(G, K); m.position.set(...p); m.rotation.y = giro; return m; }
  cachorro(G, p, giro) { // vira-lata caramelo
    const K = new Kit(), c = cor('#b9763a'), f = cor('#8d5526'), n = cor('#1a1412', 0.5); K.cx([0, 0.36, 0], [0.19, 0.2, 0.44], c, 0.08); K.esf([0, 0.4, 0.2], 0.115, c, [0.95, 1.05, 1], 14); K.cil([0, 0.42, 0.24], [0, 0.56, 0.34], 0.07, c, 12); K.esf([0, 0.6, 0.38], 0.095, c, [0.95, 0.95, 1.05], 14); K.cx([0, 0.575, 0.48], [0.075, 0.07, 0.13], f, 0.03); K.esf([0, 0.6, 0.545], 0.02, n, [1, 1, 1], 8);
    for (const a of [-1, 1]) { K.cx([a * 0.085, 0.66, 0.34], [0.03, 0.12, 0.07], f, 0.012, [0.2, 0, a * 0.5]); K.esf([a * 0.045, 0.635, 0.455], 0.014, n, [1, 1, 1], 8); for (const z of [0.16, -0.16]) { K.cil([a * 0.065, 0.3, z], [a * 0.065, 0.03, z], 0.032, c, 9, 0.024); K.cx([a * 0.065, 0.02, z + 0.02], [0.055, 0.04, 0.08], f, 0.015); } }
    const G2 = new THREE.Group(), m = this.malha(G2, K), R = new Kit(); R.tubo([[0, 0, 0], [0, 0.12, -0.08], [0.02, 0.24, -0.06]], 0.022, c, 7); const r = this.malha(G2, R); r.position.set(0, 0.42, -0.2); G2.rabo = r; G2.position.set(...p); G2.rotation.y = giro; G.add(G2); m.name = 'cao'; return G2; }

  // ---- casa simples de interior: parede caiada, telha de barro, porta e janela para a estrada. molhou: altura da marca de lama
  casa(K, x0, [fundo, h, larg], tinta, molhou = 0, cumeeira = 1.15) {
    const w = fundo / 2, L = larg / 2, X = x0 + w, par = cor(tinta), jan = cor('#2f5f72', 0.6), vid = cor('#1b2529', 0.25), por = cor('#5a3c26'), sl = Math.atan2(cumeeira, w + 0.45), comp = Math.hypot(w + 0.45, cumeeira);
    K.cx([X, h / 2 - 0.2, 0], [fundo, h + 0.4, larg], par, 0.01); K.cx([X, molhou / 2 - 0.2, 0], [fundo + 0.02, molhou + 0.4, larg + 0.02], cor(LAMA, 0.7), 0.005); K.cx([X, molhou + 0.05, 0], [fundo + 0.012, 0.1, larg + 0.012], cor('#a08a68', 0.9), 0.004);
    for (const s of [-1, 1]) { const z = s * L; K.solta([X - w, h, z, X + w, h, z, X, h + cumeeira * w / (w + 0.45) - 0.02, z].concat([]), par); K.solta([X + w, h, z, X - w, h, z, X, h + cumeeira * w / (w + 0.45) - 0.02, z], par); }
    // telhado: duas águas com as fiadas de telha marcadas
    const y0 = h - cumeeira * 0.45 / (w + 0.45) + 0.05, y1 = y0 + cumeeira; for (const s of [-1, 1]) { K.cx([X + s * (w + 0.45) / 2, (y0 + y1) / 2, 0], [comp, 0.07, larg + 0.7], cor('#7e3d22'), 0.01, [0, 0, -s * sl]); const n = Math.round((larg + 0.6) / 0.24); for (let i = 0; i <= n; i++) { const z = -L - 0.3 + i * (larg + 0.6) / n, t = 0.85 + ((i * 7 + (s > 0 ? 3 : 0)) % 5) * 0.07, c = new THREE.Color(TELHA).multiplyScalar(t); K.cil([X, y1 + 0.045, z], [X + s * (w + 0.46), y0 + 0.045, z], 0.07, ['#' + c.getHexString(), 0, 0.92], 7); } } K.cil([X, y1 + 0.07, -L - 0.36], [X, y1 + 0.07, L + 0.36], 0.11, cor(TELHA), 9);
    // porta e janelas na frente (x menor), janela do lado
    const f = x0 - 0.01; K.cx([f, 1.0, 0.1], [0.06, 2.0, 0.86], por, 0.01); for (const z of [-larg * 0.33, larg * 0.36]) { K.cx([f, 1.45, z], [0.06, 0.95, 0.95], jan, 0.01); K.cx([f - 0.02, 1.45, z], [0.05, 0.8, 0.8], vid, 0.005); K.cx([f - 0.045, 1.45, z], [0.03, 0.82, 0.04], jan, 0.004); K.cx([f - 0.045, 1.45, z], [0.03, 0.04, 0.82], jan, 0.004); } K.cx([X, 1.45, -L - 0.01], [0.95, 0.95, 0.06], jan, 0.01); K.cx([X, 1.45, -L - 0.03], [0.8, 0.8, 0.05], vid, 0.005);
    return { y0, y1, X, w: w + 0.45, sobre: x => y1 - Math.abs(x - X) / (w + 0.45) * cumeeira + 0.1 }; // altura do telhado em x
  }

  m_casa(e) {
    const G = this.canto(e, e.piso), K = new Kit(), r = sorteio((e.s || 1) * 7 + 3), h = 2.55, T = this.casa(K, 1.6, [4.4, h, 5.6], PAREDE[e.s % 4], e.cheia - e.piso + 0.35), v = cor('#6f5338');
    // caixa d'água na torre, cerca meio coberta e bananeira caída
    for (const a of [-1, 1]) for (const b of [-1, 1]) K.cil([7.1 + a * 0.5, -0.3, 1.8 + b * 0.5], [7.1 + a * 0.42, 3.1, 1.8 + b * 0.42], 0.06, v, 8); K.cx([7.1, 3.14, 1.8], [1.2, 0.08, 1.2], v, 0.01); K.torno([[0, 0], [0, 0.5], [0.8, 0.62], [0.86, 0.64], [0.9, 0.6], [1.02, 0.2], [1.03, 0]], [7.1, 3.18, 1.8], [0, 1, 0], cor('#2a6fb8', 0.45), 26);
    let ant = null; for (let k = 0; k < 6; k++) { const z = -4.2 + k * 1.7, x = -0.1 + (r() - 0.5) * 0.2, t = (r() - 0.5) * 0.25; if (k === 3) { ant = null; continue; } K.cil([x, -0.3, z], [x + t, 1.35, z], 0.055, v, 7); if (ant) for (const y of [0.75, 1.2]) K.cil([ant[0], y, ant[1]], [x + t * 0.8, y, z], 0.022, cor('#8d9190', 0.5), 5); ant = [x + t * 0.8, z]; }
    this.malha(G, K); e.telhado = T;
    // a gente no telhado, sentada na água da frente, virada para a estrada
    e.gente = Array.from({ length: e.n }, (_, i) => { const fila = i >> 2, m = Math.min(4, e.n - fila * 4), x = T.X - 0.75 - fila * 0.8, z = (i % 4 - (m - 1) / 2) * 0.95 + (r() - 0.5) * 0.15; return this.pessoa(G, [x, T.sobre(x) - 0.02, z], -PI / 2 + (r() - 0.5) * 0.5, e.s + i * 3 + 1, i % 3 === 2 ? 'escola' : 'roca', '', -0.24); });
    // pano branco acenando na cumeeira
    { const p = [T.X, T.y1, 2.2], F = new Kit(); F.cil([0, 0, 0], [0, 1.7, 0], 0.022, v, 7); const o = this.malha(G, F); o.position.set(...p); const g = this.c.guarda(new THREE.PlaneGeometry(1.0, 0.62, 10, 4)); g.translate(0.5, 0, 0); e.pano = this.c.bota(G, g, this.c.guarda(new THREE.MeshStandardMaterial({ color: '#f1efe6', roughness: 0.95, side: THREE.DoubleSide })), [p[0], p[1] + 1.35, p[2]]); e.pano.base = g.attributes.position.array.slice(); }
    if (e.cao) e.caramelo = this.cachorro(G, [T.X - 0.55, T.sobre(T.X - 0.55) - 0.05, -2.3], -PI / 2);
    // o que a água levou: boia no terreiro
    const coisa = (faz, x, z) => { const Q = new Kit(); faz(Q); const o = this.malha(G, Q); o.position.set(x, 0, z); (e.soltas ||= []).push({ o, x, z, f: r() * 6 }); }; coisa(Q => { Q.cil([-0.44, 0, 0], [0.44, 0, 0], 0.29, cor('#2f63a8', 0.5), 22); for (const x of [-0.15, 0.15]) Q.torno([[x - 0.02, 0.29], [x, 0.305], [x + 0.02, 0.29]], [0, 0, 0], [1, 0, 0], cor('#2f63a8', 0.5), 22); }, 0.75, 2.6); coisa(Q => Q.cx([0, 0, 0], [0.5, 0.28, 0.36], cor('#c8402c', 0.6), 0.03), 0.5, -2.9); coisa(Q => { Q.cx([0, 0, 0], [0.74, 0.04, 0.74], cor('#e9e6da', 0.6), 0.02); for (const a of [-1, 1]) for (const b of [-1, 1]) Q.cil([a * 0.3, 0, b * 0.3], [a * 0.34, 0.62, b * 0.34], 0.022, cor('#e9e6da', 0.6), 7); }, 0.9, -1.1);
  }
  m_beira(e) {
    const G = this.canto(e), K = new Kit(), r = sorteio((e.s || 1) * 5 + 1), n = e.n; // a mudança salva às pressas, em cima de uma lona
    K.cx([1.5, 0.02, 0.9], [1.9, 0.03, 2.3], cor('#2f63a8', 0.6), 0.005); for (const q of [0, 1]) K.cx([1.7, 0.14 + q * 0.2, 1.1], [0.9, 0.17, 1.75], cor(q ? '#dfe3ea' : '#c8d3e2'), 0.05); K.cx([1.05, 0.46, 0.2], [0.55, 0.86, 0.5], cor('#ecebe4', 0.35), 0.03); K.cx([1.05, 0.9, 0.2], [0.56, 0.02, 0.51], cor('#2a2b2c', 0.5), 0.004); K.cil([1.0, 0.03, 1.75], [1.0, 0.45, 1.75], 0.16, cor('#4f86b5', 0.45), 18); K.torno([[0, 0.09], [0.07, 0.09], [0.07, 0.03]], [1.0, 0.45, 1.75], [0, 1, 0], cor('#4f86b5', 0.45), 14);
    for (const [x, y, z, a, c] of [[1.75, 0.62, 0.7, 0.3, '#7a3b2a'], [1.8, 0.6, 1.5, -0.4, '#33583a']]) { K.cx([x, y, z], [0.3, 0.42, 0.62], cor(c), 0.05, [0, a, 0]); K.tubo([[x - 0.02, y + 0.21, z - 0.1], [x, y + 0.28, z], [x + 0.02, y + 0.21, z + 0.1]], 0.015, cor('#1c1a18'), 6); } this.malha(G, K);
    const larg = Math.max(0.62, 3.6 / Math.max(1, n)); e.gente = Array.from({ length: n }, (_, i) => this.pessoa(G, [0.5 + (i % 2) * 0.55, 0, -0.5 - (i >> 1) * larg * 1.2 + (r() - 0.5) * 0.15 + (i % 2) * 0.3], -PI / 2 + (r() - 0.5) * 0.7, e.s + i * 3 + 2, i % 3 === 2 ? 'escola' : 'roca', i % 3 === 0 ? 'acena' : 'pe')); if (e.cao) e.caramelo = this.cachorro(G, [0.2, 0, 0.35], -PI / 2);
  }
  m_posto(e) {
    const G = this.canto(e), K = new Kit(); this.casa(K, 2.4, [4, 2.7, 6.2], '#eef0ea'); K.cx([4.4, 0.55, 0], [4.03, 0.5, 6.23], cor('#2f7f86', 0.7), 0.004); // calçada, varanda e caixas
    K.cx([1.9, 0.02, 0], [1.2, 0.16, 6.2], cor('#9a978e'), 0.01); for (const z of [-2.9, 0, 2.9]) K.cil([1.45, 0.1, z], [1.45, 2.45, z], 0.05, cor('#eef0ea', 0.6), 9); K.cx([1.75, 2.5, 0], [1.4, 0.06, 6.5], cor('#8a4a30'), 0.01, [0, 0, 0.12]); K.cx([2.1, 0.5, 2.1], [0.4, 0.06, 1.4], cor('#6f5338'), 0.01); for (const z of [1.5, 2.7]) K.cx([2.1, 0.28, z], [0.36, 0.42, 0.06], cor('#6f5338'), 0.005); this.malha(G, K);
    this.placa(G, 'POSTO DE SAÚDE', 2.9, 0.5, [1.04, 2.55, 0], -PI / 2, '#f4f6f2', '#1c6e76'); this.placa(G, '+', 0.6, 0.6, [2.36, 2.0, -1.1], -PI / 2, '#1c8a5a', '#ffffff');
    e.gente = [this.pessoa(G, [0.7, 0, -0.9], -PI / 2, 4, 'saude', 'acena'), this.pessoa(G, [1.0, 0, 0.6], -PI / 2 - 0.3, 6, 'saude', 'pe'), this.pessoa(G, [0.9, 0, 2.0], -PI / 2 + 0.4, 3, 'defesa', 'pe')];
    const C = new Kit(); for (let i = 0; i < 3; i++) { C.cx([1.75, 0.27 + (i === 2 ? 0.34 : 0), -1.9 + (i % 2) * 0.55 + (i === 2 ? 0.25 : 0)], [0.46, 0.33, 0.5], cor('#f2f4f3', 0.6), 0.02); C.cx([1.515, 0.29 + (i === 2 ? 0.34 : 0), -1.9 + (i % 2) * 0.55 + (i === 2 ? 0.25 : 0)], [0.01, 0.05, 0.18], cor('#1c8a5a', 0.6), 0); C.cx([1.514, 0.29 + (i === 2 ? 0.34 : 0), -1.9 + (i % 2) * 0.55 + (i === 2 ? 0.25 : 0)], [0.01, 0.18, 0.05], cor('#1c8a5a', 0.6), 0); } e.caixas = this.malha(G, C); e.caixas.visible = false;
  }
  m_abrigo(e) {
    const G = this.canto(e), K = new Kit(), lar = cor('#ef6a1c', 0.85), fer = cor('#b9bdbf', 0.4); // tenda grande, macas e três voluntários
    const X = [1.2, 6], Z = [-3.4, 3.4], h = 2.35, c = 3.35, XM = (X[0] + X[1]) / 2; for (const x of X) for (const z of [Z[0], 0, Z[1]]) K.cil([x, -0.3, z], [x, h, z], 0.045, fer, 9); for (const s of [-1, 1]) { const x = s < 0 ? X[0] - 0.25 : X[1] + 0.25; K.solta([x, h - 0.1, Z[0] - 0.2, XM, c, Z[0] - 0.2, XM, c, Z[1] + 0.2, x, h - 0.1, Z[0] - 0.2, XM, c, Z[1] + 0.2, x, h - 0.1, Z[1] + 0.2], lar); K.solta([XM, c - 0.02, Z[0] - 0.2, x, h - 0.12, Z[0] - 0.2, XM, c - 0.02, Z[1] + 0.2, XM, c - 0.02, Z[1] + 0.2, x, h - 0.12, Z[0] - 0.2, x, h - 0.12, Z[1] + 0.2], cor('#b9500f')); K.cx([x, h - 0.2, 0], [0.03, 0.26, Z[1] - Z[0] + 0.4], cor('#28324a'), 0.004); }
    for (const z of [-2.2, -0.6, 1.0]) { K.cx([4.6, 0.42, z], [1.85, 0.07, 0.7], cor('#3f6b4d'), 0.02); K.cx([5.35, 0.5, z], [0.32, 0.1, 0.5], cor('#eceae2'), 0.04); K.cx([4.3, 0.47, z], [1.1, 0.05, 0.72], cor(z > 0 ? '#8a2f2a' : '#4c6f92'), 0.02); for (const x of [3.8, 5.4]) for (const q of [-0.28, 0.28]) K.cil([x, 0, z + q], [x, 0.4, z + q], 0.018, fer, 6); }
    K.cx([2.1, 0.74, 2.5], [0.7, 0.04, 1.5], cor('#8a6b4b'), 0.01); for (const z of [1.9, 3.1]) K.cx([2.1, 0.37, z], [0.6, 0.72, 0.04], cor('#6f5338'), 0.005); K.cil([2.1, 0.76, 2.2], [2.1, 1.14, 2.2], 0.17, 'aluminio', 20); for (let i = 0; i < 6; i++) K.cx([2.3 + (i % 3) * 0.42, 0.15 + (i / 3 | 0) * 0.3, -3.0], [0.4, 0.29, 0.5], cor(i % 2 ? '#b98f5f' : '#a87f50'), 0.01); this.malha(G, K);
    this.placa(G, 'DEFESA CIVIL', 4.2, 0.62, [0.86, 2.2, 0], -PI / 2, '#28324a', '#ffb066'); e.gente = [this.pessoa(G, [0.4, 0, -1.6], -PI / 2 + 0.6, 1, 'defesa', 'acena'), this.pessoa(G, [0.7, 0, 0.5], -PI / 2 + 0.3, 8, 'defesa', 'pe'), this.pessoa(G, [1.5, 0, -2.7], -PI / 2 + 0.5, 4, 'saude', 'pe')];
    for (const l of [-1, 1]) for (const d of [-7, -4.5]) { const p = this.c.chao(e.z + d, l * (this.t.meia(e.z + d) + 0.25)), Q = new Kit(); Q.cx([0, 0.02, 0], [0.36, 0.04, 0.36], lar, 0.01); Q.torno([[0.03, 0.14], [0.3, 0.09], [0.301, 0.092], [0.45, 0.06], [0.68, 0.025], [0.69, 0]], [0, 0, 0], [0, 1, 0], lar, 18); Q.torno([[0.3, 0.094], [0.45, 0.064]], [0, 0, 0], [0, 1, 0], cor('#f2f2ee', 0.5), 18); const o = this.malha(this.c.m.cena, Q); o.position.set(...p); this.solto ||= []; this.solto.push(o); }
  }
  // galho, tábua e tambor descendo o rio
  entulho() {
    for (const a of this.aguas) if (a.rio) { const r = sorteio(a.z0 * 17 | 0); for (let k = 0; k < 6; k++) { const Q = new Kit(), q = k % 3; if (q === 0) { Q.cil([-1.3, 0, 0], [1.3, 0.05, 0.1], 0.11, cor('#5a4330'), 9, 0.07); Q.cil([0.3, 0, 0], [0.9, 0.35, 0.5], 0.04, cor('#5a4330'), 7, 0.02); Q.cil([-0.4, 0, 0], [0.1, 0.3, -0.45], 0.035, cor('#4d3826'), 7, 0.02); } else if (q === 1) { Q.cx([0, 0, 0], [1.6, 0.05, 0.24], cor('#9a7a52'), 0.008); Q.cx([0.2, 0.02, 0.22], [1.2, 0.05, 0.2], cor('#86683f'), 0.008, [0, 0.2, 0]); } else Q.cil([-0.42, 0, 0], [0.42, 0, 0], 0.28, cor(k > 3 ? '#b8452c' : '#2f63a8', 0.5), 20); const o = this.malha(this.c.m.cena, Q); this.boia.push({ o, a, x: -34 + r() * 68, z: a.rio.z0 + a.rio.len * (0.35 + r() * 0.3), v: 1.6 + r() * 0.9, f: r() * 6, g: r() * 6 }); (this.solto ||= []).push(o); } }
  }
  // nível de toda água que sobe, no segundo s do relógio
  agua(s) { const q = this.q = cheia(s, this.M.T); for (const a of this.aguas) { a.y = a.y0 + (a.y1 - a.y0) * q; this.c.m.sobeRio(a, a.y0); } }

  // ---- o que dá para fazer agora
  acao() {
    const j = this.g.jipe(), z = j.p[2]; if (this.ande) return null; for (const e of this.paradas) { const d = e.z - z; if (e.feito || e.tipo === 'abrigo' || Math.abs(d) > 7.5) continue;
      const anda = Math.abs(j.frente) > 1.2, para = f => () => anda ? this.g.fala('Para o carro primeiro.', 2.5) : f();
      if (e.tipo === 'posto') return ['Entregar os remédios', para(() => { this.g.ocupa(PARADA.posto, 'Descarregando as caixas no posto…', () => { e.feito = 1; e.caixas.visible = true; this.g.entregou(); }); })];
      const casa = e.tipo === 'casa', gu = casa && j.e.guinchado, T = PARADA[e.tipo](e.n) * (gu ? 0.75 : 1); return [casa ? gu ? 'Passar o cabo até o telhado' : 'Jogar a corda no telhado' : 'Embarcar a família', para(() => { this.ande = { e, t: 0, T, de: e.gente.map(p => p.position.clone()) }; if (casa) this.corda(e, j); this.g.ocupa(T, casa ? `${gu ? 'Cabo do guincho' : 'Corda'} amarrada na cumeeira. Vêm vindo um de cada vez…` : 'Subindo no carro, com o que dá para levar na mão…', () => { this.ande = null; e.feito = 1; for (const p of e.gente) p.visible = false; if (e.caramelo) e.caramelo.visible = false; if (this.fio) { this.fio.removeFromParent(); this.fio = null; } this.g.pegou(e); }); })]; }
    return null;
  }
  corda(e, j) { const G = e.G; G.updateMatrixWorld(); const a = G.localToWorld(new THREE.Vector3(e.telhado.X, e.telhado.y1 + 0.75, 0)), b = new THREE.Vector3(...j.mundo(0, 1.25 + (j.e.dy || 0) + (j.e.teto || 0) - j.cg, -0.2)); this.fio = this.c.entre(this.c.m.cena, this.c.cor('#d9c48a'), a.toArray(), b.toArray(), 0.016); this.pontas = [a, b]; }
  move(dt, j) { // um de cada vez: do telhado pela corda, ou andando da beira até a porta
    const w = this.ande, e = w.e, n = e.gente.length, G = e.G; w.t += dt; const b = G.worldToLocal(new THREE.Vector3(...j.mundo(-e.l * 0.2, 0.9 - j.cg, 0))), quem = [...e.gente, ...(e.caramelo ? [e.caramelo] : [])], passo = (w.T - 1.2) / quem.length;
    quem.forEach((p, i) => { const k = (w.t - 0.6 - i * passo) / Math.min(passo * 1.6, 2.6); if (k <= 0) return; if (k >= 1) { p.visible = false; return; } p.ini ||= p.position.clone(); const q = passoS(k), casa = e.tipo === 'casa', to = casa && this.pontas ? G.worldToLocal(this.pontas[1].clone()).add(new THREE.Vector3(0, -0.75, 0)) : new THREE.Vector3(b.x, 0, b.z), de = casa && this.pontas ? G.worldToLocal(this.pontas[0].clone()).add(new THREE.Vector3(0, -0.75, 0)) : p.ini; const m = casa ? k < 0.2 ? p.ini.clone().lerp(de, k / 0.2) : de.clone().lerp(to, passoS((k - 0.2) / 0.8)) : p.ini.clone().lerp(to, q); if (!casa) m.y += Math.abs(Math.sin(k * 14)) * 0.05; p.position.copy(m); });
  }

  // relógio s = tempo da corrida com multa. Devolve 'fechou' quando a água fecha a estrada
  anda(dt, s, valendo) {
    const j = this.g.jipe(), z = j.p[2], M = this.M, diz = (k, t, q) => { if (this.dito[k]) return; this.dito[k] = 1; this.g.fala(t, q); }; this.T += dt; if (this.ande) this.move(dt, j);
    if (valendo && (this.pinta -= dt) < 0) { this.pinta = 0.35; this.agua(s); this.t.encharca = 0.25 * Math.min(1, s / M.T); }
    if ((this.raio -= dt) < 0) { this.raio = 11 + Math.random() * 16; this.g.raio(); }
    for (const e of this.paradas) {
      const d = e.z - z; e.G.visible = Math.abs(d) < 110; if (!e.G.visible) continue;
      if (e.pano) { const p = e.pano.geometry.attributes.position, b = e.pano.base; for (let i = 0; i < p.count; i++) { const x = b[i * 3]; p.array[i * 3 + 2] = Math.sin(this.T * 7 - x * 5) * 0.13 * x; p.array[i * 3 + 1] = b[i * 3 + 1] - x * 0.12 + Math.sin(this.T * 5 - x * 3) * 0.05 * x; } p.needsUpdate = true; e.pano.geometry.computeVertexNormals(); e.pano.rotation.y = PI / 2 + Math.sin(this.T * 0.7) * 0.5; }
      if (e.soltas) for (const q of e.soltas) { q.o.position.set(q.x + Math.sin(this.T * 0.3 + q.f) * 0.25, e.agua.y - e.piso + 0.02 + Math.sin(this.T * 1.6 + q.f) * 0.03, q.z + Math.cos(this.T * 0.23 + q.f) * 0.3); q.o.rotation.set(Math.sin(this.T * 1.3 + q.f) * 0.07, q.f + this.T * 0.05, Math.cos(this.T * 1.1 + q.f) * 0.09); }
      if (e.caramelo?.visible) e.caramelo.rabo.rotation.z = Math.sin(this.T * 13) * 0.6;
      if (e.feito) continue;
      if (e.tipo === 'posto') { if (d < 36 && d > 0) diz('posto', 'Ali é o posto de saúde. Encosta do lado e entrega os remédios.', 5); if (d < -14 && d > -40) diz('posto2', 'Passou o posto! Volta de ré, que estão esperando os remédios.', 5); }
      if (e.tipo === 'casa' || e.tipo === 'beira') { const q = quantos(e.n); if (d < 40 && d > 0) diz('g' + e.z, e.tipo === 'casa' ? `Casa ilhada! ${q[0].toUpperCase() + q.slice(1)} no telhado${e.cao ? ', e o cachorro' : ''}. Para do lado e joga a corda.` : `Tem gente na beira da estrada: ${q}${e.cao ? ' e um cachorro' : ''}. Encosta e embarca.`, 5.5); if (d < -14 && d > -45) diz('v' + e.z, 'Ficou gente para trás! Volta de ré.', 4); }
    }
    for (const b of this.boia) { const a = b.a; b.o.visible = Math.abs(b.z - z) < 90; b.x += b.v * dt * (0.8 + this.q * 0.7); if (b.x > 36) b.x = -36; if (!b.o.visible) continue; const x = this.t.centro(b.z) + b.x, fora = this.t.altura(x, b.z) > a.y - 0.12; b.o.visible = !fora; b.o.position.set(x, a.y - 0.03 + Math.sin(this.T * 1.7 + b.f) * 0.03, b.z + Math.sin(b.x * 0.2 + b.f) * 0.5); b.o.rotation.set(0, b.g + Math.sin(this.T * 0.3 + b.f) * 0.6, Math.sin(this.T * 1.2 + b.f) * 0.06); }
    // a correnteza empurra de lado quem está no rio cheio
    for (const a of this.aguas) if (a.rio && j.agua > 0.05 && z > a.z0 && z < a.z1) { j.v[0] += 2.6 * this.q * Math.min(1, j.agua * 2) * dt; diz('r' + a.z0, this.q > 0.45 ? 'O rio subiu demais! Mira rio acima, que a correnteza leva.' : 'A água está barrenta: não dá para ver o fundo. Devagar e sem parar.', 4); }
    if (!valendo) return ''; const r = M.sobra(s); if (r < 90) diz('m90', 'Pelo rádio: menos de um minuto e meio para a água fechar a estrada!', 4.5); if (r < 30) diz('m30', 'Trinta segundos! Vai para o abrigo!', 3.5);
    return r <= 0 ? 'fechou' : '';
  }
  // próxima parada adiante, para o mostrador
  proxima(z) { const e = this.paradas.find(e => !e.feito && e.z - z > -7.5); if (!e) return ''; const m = Math.max(0, Math.round((e.z - z) / 5) * 5), n = { posto: 'Posto de saúde', casa: `${e.n} no telhado`, beira: `${e.n} na beira`, abrigo: 'Abrigo' }[e.tipo]; return Math.abs(e.z - z) < 7.5 ? `${n}: é aqui` : `${n} a ${m} m`; }
  semRemedio() { for (const e of this.paradas) if (e.tipo === 'posto') e.feito = 1; } // largou as caixas: não tem mais o que entregar
  falta() { return this.paradas.filter(e => !e.feito && e.n).reduce((s, e) => s + e.n, 0); }
  descarta() { for (const e of this.paradas) e.G.removeFromParent(); for (const o of this.solto || []) o.removeFromParent(); }
}
