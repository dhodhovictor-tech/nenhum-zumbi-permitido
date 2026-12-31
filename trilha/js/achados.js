// Achado de rancho: a cena do galpão velho com o carro debaixo da lona, a compra e a viagem dele no cambão até o fim da trilha.
// As regras (qual carro, quanto custa) estão em antigos.js, e a física da barra em reboque.js. Tudo aqui recebe a Cenas (c) de quem chama.
import * as THREE from 'three';
import { JIPES } from './jipes.js';
import { monta, montagemOriginal } from './pecas.js';
import { cru, crua, manco, montaPerdido, puxaria } from './antigos.js';
import { Jipe } from './fisica.js';
import { ModeloJipe } from './modelo.js';
import { acerta, cavadas, engancha, gruda, pontas, reboca, vao, CAMBAO } from './reboque.js';
import { SOCORRO } from './eventos.js';
import { puxada } from './servicos.js';
import { Kit } from './kit.js';
import { desenhaPeca } from './cargas.js';
import { PECAS, naoCabe } from './buscas.js';
import { sorteio } from './terreno.js';
import { barraca, cipoal, corta, ruina } from './garimpo.js';
import { texturas } from './mundo.js';
const CIMA = new THREE.Vector3(0, 1, 0), real = v => 'R$\u00a0' + v.toLocaleString('pt-BR');

// o vulto de quem espera na beira da trilha: calça, camisa e chapéu
export function dono(c, G, [x, y, z], giro, camisa = '#d8d2c2', boné) {
  const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = giro; G.add(o); const cal = c.cor('#3b4d63'), cam = c.cor(camisa), pele = c.cor('#a8714d'), pal = c.cor(boné || '#cfae6c'), cap = c.guarda(new THREE.CapsuleGeometry(0.17, 0.34, 3, 9)), bra = c.guarda(new THREE.CapsuleGeometry(0.05, 0.42, 2, 6)), esf = c.guarda(new THREE.SphereGeometry(1, 12, 9)); for (const s of [-1, 1]) { c.bota(o, c.cil, cal, [s * 0.09, 0.43, 0], [0.08, 0.86, 0.08]); c.bota(o, bra, cam, [s * 0.23, 1.12, 0.05], null, [-0.35, 0, s * 0.16]); } c.bota(o, cap, cam, [0, 1.12, 0], [1, 1, 0.8]); c.bota(o, esf, pele, [0, 1.6, 0], [0.115, 0.135, 0.115]);
  if (boné) { c.bota(o, esf, pal, [0, 1.68, 0], [0.12, 0.08, 0.125]); c.bota(o, c.cubo, pal, [0, 1.67, 0.15], [0.16, 0.015, 0.12]); } else { c.bota(o, c.cil, pal, [0, 1.67, 0.02], [0.2, 0.024, 0.2]); c.bota(o, c.cil, pal, [0, 1.73, 0], [0.115, 0.11, 0.115]); } return o;
}
// mecânica de beira de trilha: o mesmo galpão velho, com talha, bancada, pneu empilhado e a peça esperando no palete
function mecanica(c, e, { G, L, P, sl, alto, escura, ferrugem }) {
  const mat = c.g.mKit(), malha = K => { const g = c.guarda(K.fim()), o = new THREE.Mesh(g, mat); o.castShadow = o.receiveShadow = true; G.add(o); return o; }, chao = (x, z) => c.t.altura(G.position.x + (e.l > 0 ? x : -x), e.z + (e.l > 0 ? z : -z)) - e.y0, oleo = c.guarda(new THREE.MeshStandardMaterial({ color: '#1b150f', roughness: 0.85, transparent: true, opacity: 0.4, depthWrite: false })), poca = c.guarda(new THREE.CircleGeometry(1, 40)); { const p = poca.attributes.position; for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), k = 0.82 + 0.13 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 7); p.setXY(i, p.getX(i) * k, p.getY(i) * k); } }
  // chão manchado de óleo, bancada com morsa e ferramenta, prateleira de lata
  for (const [x, z, a, b] of [[P * 0.45, 0.3, 1.1, 0.7], [P * 0.6, -L * 0.4, 0.5, 0.6], [0.5, 0.6, 0.6, 0.35]]) for (const k of [1, 0.6]) c.bota(G, poca, oleo, [x, 0.02 + (1 - k) * 0.01, z], [a * k, b * k, 1], [-Math.PI / 2, 0, z * 9]).castShadow = false;
  const K = new Kit(), B = P - 0.55; K.cx([B, 0.88, 0], [0.62, 0.07, L * 1.5], ['#6d5236', 0, 0.9], 0.006); for (const s of [-1, 1]) for (const x of [-0.24, 0.24]) K.cx([B + x, 0.43, s * L * 0.66], [0.08, 0.86, 0.08], ['#5b4530', 0, 0.95], 0.004); K.cx([B, 0.3, 0], [0.5, 0.04, L * 1.35], ['#5b4530', 0, 0.95], 0.004);
  K.cx([B - 0.16, 0.99, L * 0.45], [0.14, 0.15, 0.12], 'azul', 0.02); K.cx([B - 0.27, 1.05, L * 0.45], [0.05, 0.09, 0.16], 'acoE', 0.006); K.cil([B - 0.4, 0.99, L * 0.45], [B - 0.24, 0.99, L * 0.45], 0.014, 'aco', 8); for (let i = 0; i < 6; i++) K.cil([B - 0.18 + (i % 2) * 0.1, 0.93, -L * 0.5 + i * 0.11], [B + 0.1 + (i % 3) * 0.03, 0.93, -L * 0.48 + i * 0.12], 0.009 + (i % 3) * 0.003, 'cromo', 7);
  for (let i = 0; i < 7; i++) K.cil([B + 0.1, 0.915, L * 0.05 + i * 0.13 - 0.4], [B + 0.1, 1.05 + (i % 3) * 0.05, L * 0.05 + i * 0.13 - 0.4], 0.045, [['#b3261c', '#e0a812', '#2f6da8', '#3d7a45'][i % 4], 0.3, 0.45], 14); for (let i = 0; i < 9; i++) { const h = 0.16 + i * 0.022; K.cx([P - 0.05, 1.75 - h / 2, -L * 0.7 + i * 0.16], [0.012, h, 0.022], 'aco', 0.003); } K.cx([P - 0.045, 1.8, -L * 0.7 + 0.64], [0.02, 0.05, 1.5], ['#5b4530', 0, 0.95], 0.003);
  // talha: tripé de cano com corrente e gancho em cima da peça
  const pz = -sl * 0.35, px = 0.95, H = Math.min(2.6, alto - 0.15), pes = [[-0.95, -0.85], [-0.95, 0.85], [1.0, 0]]; if (e.tam[1] < 1.5) { for (const [a, b] of pes) K.cil([px + a, 0, pz + b], [px, H, pz], 0.034, 'amarelo', 10); K.cx([px, H - 0.1, pz], [0.14, 0.18, 0.1], 'vermelho', 0.02); const topo = e.tam[1] + 0.16; for (let y = topo; y < H - 0.2; y += 0.05) K.cx([px, y, pz], [y * 20 % 2 < 1 ? 0.012 : 0.03, 0.045, y * 20 % 2 < 1 ? 0.03 : 0.012], 'aco', 0.004); K.torno([[-0.01, 0.03], [0, 0.045], [0.01, 0.03]], [px, topo - 0.03, pz], [1, 0, 0], 'acoE', 14); }
  // o motor de um caminhão qualquer aberto no canto, e pneu empilhado do lado de fora
  if (e.item !== 'motor') desenhaPeca(K, 'motor', P * 0.62, 0, sl * (L - 0.75), PECAS.motor); malha(K);
  { const g = c.guarda(new THREE.TorusGeometry(0.36, 0.14, 10, 26)), pr = c.cor('#1c1b19', 0.95); for (let i = 0; i < 5; i++) c.bota(G, g, pr, [-0.55 + (i % 2) * 0.04, chao(-0.55, sl * (L + 0.7)) + 0.13 + i * 0.25, sl * (L + 0.7)], null, [Math.PI / 2, 0, 0]); } for (const z of [L + 1.45, L + 2.05]) c.bota(G, c.cil, ferrugem, [-0.4, chao(-0.4, sl * z) + 0.44, sl * z], [0.29, 0.88, 0.29]);
  const Q = new Kit(); desenhaPeca(Q, e.item, 0, 0, 0, e.tam); e.peca = malha(Q); e.peca.position.set(px, 0.01, pz); if (e.comprou) e.peca.visible = false;
  dono(c, G, [-0.5, chao(-0.5, -sl * (L * 0.55)), -sl * (L * 0.62)], -Math.PI / 2 + 0.3 * sl, '#2f4a6b', '#8a2b20'); c.bota(G, c.cubo, escura, [-0.02, alto + 0.42, 0], [0.05, 0.85, 2.5]);
}
export function acaoMecanica(c, e) {
  const J = c.g.jipe(), { fala, ocupa } = c.g; if (e.comprou || e.fazendo || Math.abs(J.p[2] - e.z) > e.boca / 2 + 5) return null; const o = e.pedaco === 'capota' ? 'a capota' : e.pedaco ? 'o motor' : 'a peça';
  return [e.preco ? `Comprar ${o} por ${real(e.preco)}` : `Carregar ${o}`, () => { if (Math.abs(J.frente) > 1.2) return fala('Para o jipe primeiro.', 2.5); if (J.capotado) return fala('Desvira o carro primeiro.', 2.5); if (e.pedaco) { if (J.e.frete) return fala('Você está com carga. Entrega primeiro e volta vazio: ninguém vai levar isso daqui.', 4.5); const nao = naoCabe(J.e.id, e); if (nao) return fala(`Nesse carro ${nao}. Volta com uma picape ou um caminhão.`, 5); if (e.preco && !c.g.compra(e)) return; e.preco = 0; } e.fazendo = 11; ocupa(11, e.pedaco === 'capota' ? 'Quatro cantos, quatro pessoas: a capota vai saindo de cima da barraca…' : 'Corrente na talha e quatro braços: a peça vai subindo no seu carro…', () => { e.fazendo = 0; e.comprou = 1; e.peca.visible = false; c.g.pegaPeca(e); }); }];
}
function andaMecanica(c, e, dt) {
  const z = c.g.jipe().p[2], d = e.z - z; e.G.visible = Math.abs(d) < 120; if (e.fazendo) { e.fazendo = Math.max(0, e.fazendo - dt); const k = 1 - e.fazendo / 11; e.peca.position.y = (e.py ?? 0.01) + Math.min(1, k * 1.6) * (e.py ? 0.35 : 0.75); e.peca.rotation.y = Math.sin(k * 9) * 0.12; return; }
  if (e.comprou) return; if (!e.dito && d < 40 && d > -4) { e.dito = 1; c.g.fala(e.pedaco ? `${e.pedaco === 'capota' ? 'Olha o teto daquela barraca: é a capota branca da Blazer!' : 'Olha aquele galpão: é o V8 da Blazer, tocando a bomba da lagoa!'} Para na frente${e.preco ? '' : ', que já é seu'}.` : 'É aqui a mecânica! Para na frente do galpão para comprar a peça.', 6); } if (d < -e.boca / 2 - 7 && !e.passou) { e.passou = 1; c.g.fala(e.pedaco ? `Você passou ${e.pedaco === 'capota' ? 'da barraca' : 'do galpão'}. Dá uma ré, ou fica para outro dia.` : 'Você passou da mecânica. Dá uma ré: sem a peça a viagem não serve para nada.', 6); } if (d > 0) e.passou = 0;
}
export function montaRancho(c, e) {
  if (e.oficina) { e.y0 = c.t.altura(c.t.centro(e.z) + e.l * (e.u0 + e.fundo / 2 - 0.15), e.z); return galpao(c, e, null, null); }
  const J = JIPES.find(q => q.id === e.v), esp = J.resgate ? montaPerdido(J) : monta(J, { ...montagemOriginal(J), guincho: 'gu0', cor: e.cor || J.cor }), t = c.t, j = e.j = new Jipe(esp, t), r = sorteio((e.s || 7) + 11), um = e.u0 + e.fundo / 2 - 0.15;
  esp.velho = cru(J); if (J.resgate) Object.assign(esp, manco(J, esp.velho), { nome: e.nome }); const cx = t.centro(e.z), y0 = e.y0 = t.altura(cx + e.l * um, e.z), alto = Math.max(2.75, esp.dy + 2.1 + (esp.teto || 0) * 2.2);
  // o carro, de frente para a estrada
  j.poe(e.z); const h = -e.l * Math.PI / (e.acude ? 3.6 : 2); /* no açude, o bico já aponta para a estrada e para a frente */ j.p[0] = cx + e.l * um; j.p[2] = e.z; j.q = [0, Math.sin(h / 2), 0, Math.cos(h / 2)]; j.p[1] = y0 + j.cg + 0.3; j.eixos(); j.libras = 10; for (let k = 0; k < 90; k++) j.anda(1 / 60, { gas: 0, re: 0, vira: 0, mao: true }); j.p[0] = cx + e.l * um; j.p[2] = e.z; j.v = [0, 0, 0]; j.o = [0, 0, 0]; j.eixos();
  const m = e.modelo = c.guarda(new ModeloJipe(esp, esp.m.cor, j.cg)); m.farol.removeFromParent(); m.farol.target.removeFromParent(); m.zeca.visible = m.piloto.visible = false; m.suj.value = e.acude ? 0.75 : 0.12; m.sujRoda.value = e.acude ? 1 : 0.3; m.mostra(j, 0); m.ambiente(c.m.refl, c.m.cena.environmentIntensity); c.m.cena.add(m.grupo); e.nome ??= J.nome; if (e.acude) { e.u9 = e.doMeio(); e.z0 = j.p[2]; e.forca = AFUNDADO; for (const o of e.corpo) o.dono = j; acerta(e); e.corda = new THREE.Mesh(c.cil, c.cor('#e0701c', 0.8)); e.corda.visible = false; e.corda.castShadow = true; c.m.cena.add(e.corda); }
  galpao(c, e, esp, m, j, r, alto);
}
// o galpão de tábua, com o que tem dentro e em volta. m: o carro do achado (a mecânica não tem)
function galpao(c, e, esp, m, j, r = sorteio((e.s || 7) + 11), alto = 3.1) {
  const t = c.t, cx = t.centro(e.z), y0 = e.y0, larg = e.boca, G = e.G = new THREE.Group();
  // o galpão: x para dentro, a boca virada para a estrada
  G.position.set(cx + e.l * e.u0, y0, e.z); G.rotation.y = e.l > 0 ? 0 : Math.PI; c.m.cena.add(G);
  const cinza = c.guarda(new THREE.MeshStandardMaterial({ color: '#8b7c69', roughness: 0.95, map: texturas().chao.cor, bumpMap: texturas().chao.cor, bumpScale: 1 })), escura = c.cor('#5b4b3c', 0.95), zinco = c.guarda(new THREE.MeshStandardMaterial({ color: '#94806c', roughness: 0.6, metalness: 0.45, side: THREE.DoubleSide })), ferrugem = c.guarda(new THREE.MeshStandardMaterial({ color: '#7d4a2c', roughness: 0.85, metalness: 0.25 })), feno = c.cor('#b99a52', 1), P = e.fundo, L = larg / 2, sl = e.l > 0 ? -1 : 1, // sl: o lado de quem vem chegando. A tralha fica toda nele, porque o carro sai pelo outro
     M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), E = new THREE.Euler();
  // tábua por tábua, cada uma com o seu tamanho e o seu tom, e umas faltando
  if (e.acude) acude(c, e, { G, r, L, P }); else if (e.item === 'capota') barraca(c, e, { G, L, P, sl, dono }); else if (e.resgate && !e.oficina && !e.conversa) { mato(c, e, { G, r, L, P, m, esp }); if (e.resgate === 'foto') { ruina(c, e, { G, r, L, P, sl }); if (e.oculto) cipoal(c, e, { m, esp, H: m.H, r }); } } else {
  const tab = [], poe = (x, y, z, sx, sy, sz, ry = 0, rz = 0) => tab.push([x, y, z, sx, sy, sz, ry, rz]), w = 0.23;
  for (const s of [-1, 1]) for (let x = 0.12; x < P; x += w) { if (r() < 0.05) continue; const a = alto - r() * 0.12 - 0.05; poe(x, a / 2 - 0.12, s * L, w * (0.86 + r() * 0.08), a + 0.24, 0.026, 0, (r() - 0.5) * 0.02); }
  // oitões: tábua cortada no caimento do telhado
  { const ps = [], uv = [], cr = [], qd = (A, B, C, D, k) => { for (const v of [A, B, C, A, C, D]) { ps.push(...v); uv.push(v[2] * 1.1 + k, v[1] * 0.45); cr.push(k, k, k); } }, topo = z => alto + (1 - Math.min(1, Math.abs(z) / L)) * 0.95 - 0.015;
    for (const [x, base, falha] of [[0, alto - 0.04, 0.03], [P, -0.24, 0.06]]) for (let z = -L; z < L - 0.02; z += w) { if (r() < falha) continue; const zs = [z + 0.006, Math.min(L, z + w * (0.9 + r() * 0.07))], k = 0.62 + r() * 0.45; if (zs[0] < 0 && zs[1] > 0) zs.splice(1, 0, 0);
      for (let i = 0; i + 1 < zs.length; i++) for (const d of [0.013, -0.013]) { const u = zs[i], v = zs[i + 1], q = [[x + d, base, u], [x + d, base, v], [x + d, topo(v), v], [x + d, topo(u), u]]; qd(...(d < 0 ? q : q.reverse()), k); } }
    const g = c.guarda(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(cr, 3)); g.computeVertexNormals(); const mt = c.guarda(cinza.clone()); mt.vertexColors = true; mt.side = THREE.DoubleSide; const o = new THREE.Mesh(g, mt); o.castShadow = o.receiveShadow = true; G.add(o); }
  const it = new THREE.InstancedMesh(c.cubo, cinza, tab.length), K = new THREE.Color(); tab.forEach(([x, y, z, sx, sy, sz, ry, rz], i) => { it.setMatrixAt(i, M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rz, ry, 0)), S.set(sx, sy, sz))); it.setColorAt(i, K.setScalar(0.62 + r() * 0.45)); }); it.castShadow = it.receiveShadow = true; c.guarda(it); G.add(it);
  for (const x of [0, P / 2, P]) for (const s of [-1, 1]) c.bota(G, c.cubo, escura, [x, alto / 2 - 0.3, s * (L - 0.07)], [0.15, alto + 0.6, 0.15]); c.bota(G, c.cubo, escura, [0, alto - 0.05, 0], [0.13, 0.17, larg + 0.3]);
  // telhado de zinco ondulado, com uma folha solta
  const aba = Math.hypot(L + 0.45, 0.95 * (L + 0.45) / L), ang = Math.atan2(0.95, L), n = 60, g = c.guarda(new THREE.PlaneGeometry(P + 1, aba, n, 1)), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 34) * 0.018); g.computeVertexNormals();
  for (const s of [-1, 1]) { const o = c.bota(G, g, zinco, [P / 2 - 0.1, alto + 0.98 - Math.sin(ang) * aba / 2, s * Math.cos(ang) * aba / 2]); o.rotation.set(s > 0 ? -Math.PI / 2 + ang : Math.PI / 2 - ang, 0, 0); }
  { const o = c.bota(G, c.cubo, ferrugem, [P * 0.7, alto + 0.62, L * 0.55], [1.1, 0.012, 1.7]); o.rotation.x = ang + 0.06; }
  if (e.oficina) mecanica(c, e, { G, L, P, sl, alto, escura, ferrugem }); else {
  // tralha: fardo de feno, tambor, roda velha, porta encostada
  for (const [x, y, z, a] of [[P - 0.6, 0.22, -L + 0.75, 0.1], [P - 0.62, 0.66, -L + 0.78, -0.15], [-0.5, 0.22, sl * (L + 1.15), 0.3]]) c.bota(G, c.cubo, feno, [x, y, z], [0.5, 0.44, 0.95], [0, a, 0]);
  for (const [x, z, k] of [[0.45, L - 0.5, 1], [0.6, -sl * (L + 0.4), 0]]) { const o = c.bota(G, c.cil, k ? ferrugem : c.cor('#3d5a70', 0.6), [x, 0.43, z], [0.29, 0.88, 0.29]); for (const y of [-0.17, 0.17]) c.bota(G, c.cil, ferrugem, [x, 0.43 + y * 1.7, z], [0.3, 0.025, 0.3]); o.name = 'tambor'; }
  { const g = c.guarda(new THREE.TorusGeometry(0.3, 0.11, 10, 26)), pr = c.cor('#1c1b19', 0.95); for (const [x, y, z, rx, ry] of [[0.5, 0.36, sl * (L + 0.16), sl * 0.18, 0], [-0.95, 0.12, sl * (L + 2.1), Math.PI / 2, 0], [-0.97, 0.33, sl * (L + 2.12), Math.PI / 2, 0.1]]) c.bota(G, g, pr, [x, y, z], [1, 1, 1], [rx, ry, 0]); }
  { const o = c.bota(G, c.cubo, cinza, [-0.12, alto * 0.42, sl * (L + 0.75)], [0.05, alto * 0.86, 1.15]); o.rotation.z = 0.12; }
  } }
  // placa pintada à mão. Na casa da foto não tem: ninguém está vendendo nada
  if (e.resgate !== 'foto') { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 200; const q = cv.getContext('2d'); q.fillStyle = '#cdbf9c'; q.fillRect(0, 0, 512, 200); q.fillStyle = 'rgba(90,60,30,.25)'; for (let i = 0; i < 9; i++) q.fillRect(0, i * 24 + r() * 8, 512, 2); q.fillStyle = '#7a1f14'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = "700 96px 'Saira Semi Condensed', Arial, sans-serif"; const PL = e.placa || (e.acude ? ['AÇUDE', 'da usina'] : ['VENDE-SE', 'no estado']); if (e.placa) q.font = `700 ${Math.min(96, 860 / PL[0].length)}px 'Saira Semi Condensed', Arial, sans-serif`; q.fillText(PL[0], 256, 78); q.font = `600 ${Math.min(46, 900 / PL[1].length)}px 'Saira Semi Condensed', Arial, sans-serif`; q.fillText(PL[1], 256, 156); const T = c.guarda(new THREE.CanvasTexture(cv)); T.colorSpace = THREE.SRGBColorSpace; const mp = c.guarda(new THREE.MeshStandardMaterial({ map: T, roughness: 0.9 })); const x = -1.5, z = sl * (L + 3.1); c.bota(G, c.cubo, escura, [x, 0.6, z], [0.07, 1.5, 0.07]); const o = c.bota(G, c.guarda(new THREE.PlaneGeometry(1.05, 0.42)), mp, [x - 0.045, 1.2, z]); o.rotation.y = -Math.PI / 2; const f = c.bota(G, c.cubo, cinza, [x, 1.2, z], [0.03, 0.46, 1.1]); f.name = 'placa'; if (e.oficina) c.bota(G, c.guarda(new THREE.PlaneGeometry(...(e.item === 'capota' ? [1.62, 0.55] : [2.36, 0.8]))), mp, e.item === 'capota' ? [0.31, 0.6, 0] : [-0.05, alto + 0.42, 0]).rotation.y = -Math.PI / 2; }
  if (e.oficina) return;
  // lona por cima da metade de trás do carro. No HEMTT o guindaste ficou erguido: não tem lona que cubra
  if (!e.acude && esp.carroceria !== 'hemtt') { const a = esp.comp * 0.62, b = esp.larg + 0.9, N = 26, g = c.guarda(new THREE.PlaneGeometry(a, b, N, N)), p = g.attributes.position, topo = (z, u) => { const H = m.H ??= mapaAltura(m); return H(z, u); }; for (let i = 0; i < p.count; i++) { const d = -esp.comp / 2 - 0.12 + (p.getX(i) + a / 2), u = p.getY(i); let y = -9; for (const k of [-0.12, 0, 0.12]) for (const q of [-0.1, 0, 0.1]) y = Math.max(y, topo(d + k, u + q)); const f = Math.abs(u) - esp.larg / 2 - 0.02; if (f > 0) y = Math.max(-j.cg + 0.35, topo(d, Math.sign(u) * (esp.larg / 2 - 0.12)) - f * 2.3 - 0.1); p.setXYZ(i, f > 0 ? Math.sign(u) * (esp.larg / 2 + 0.04 + f * 0.12 + 0.03 * Math.sin(d * 9)) : u, y + 0.035 + 0.014 * Math.sin(d * 13 + u * 7) + 0.01 * Math.sin(u * 19), d); } g.computeVertexNormals(); e.lona = new THREE.Mesh(g, c.guarda(new THREE.MeshStandardMaterial({ color: '#5a6246', roughness: 0.95, side: THREE.DoubleSide }))); e.lona.castShadow = e.lona.receiveShadow = true; m.corpo.add(e.lona); }
  // o dono, do lado de fora
  e.dono = dono(c, G, [-1.1, c.t.altura(G.position.x + (e.l > 0 ? -1.1 : 1.1), e.z + (e.l > 0 ? 1 : -1) * sl * (L + 1.75)) - y0, sl * (L + 1.75)], -Math.PI / 2 - 0.3 * sl); e.dono.visible = !e.oculto;
  // o cambão: barra de ferro com olhal nas pontas
  const B = e.barra = new THREE.Group(), am = c.cor('#d9a92f', 0.5); c.bota(B, c.cil, am, [0, 0, 0], [0.034, 1, 0.034]); for (const y of [-0.3, 0, 0.3]) c.bota(B, c.cil, c.cor('#1d1e1e', 0.6), [0, y, 0], [0.0355, 0.08, 0.0355]); B.visible = false; c.m.cena.add(B);
}
// caminhão largado no mato: capim da altura da porta, cipó, folha seca em cima e um tronco caído. Sem parede nenhuma
function mato(c, e, { G, r, L, P, m, esp }) {
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), E = new THREE.Euler(), K = new THREE.Color(), comp = esp.comp, meio = P / 2 - 0.15, chao = (x, z) => c.t.altura(G.position.x + (e.l > 0 ? x : -x), e.z + (e.l > 0 ? z : -z)) - e.y0;
  // folha de capim: triângulo comprido que dobra na ponta
  const g = c.guarda(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.32, 0.55, 0.06, 0.5, 0, 0, 0.32, 0.55, 0.06, -0.32, 0.55, 0.06, -0.32, 0.55, 0.06, 0.32, 0.55, 0.06, 0, 1, 0.3], 3)); g.computeVertexNormals();
  const N = 1500, it = new THREE.InstancedMesh(g, c.guarda(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, side: THREE.DoubleSide })), N), W = esp.larg / 2;
  for (let i = 0; i < N; i++) { // de um lado, do outro, atrás e um pouco debaixo. A frente fica mais rala
    const q = r(), s = r() < 0.5 ? -1 : 1, x = q < 0.72 ? meio - comp / 2 + r() * (comp + 1.2) : q < 0.9 ? meio + comp / 2 + r() * 1.4 : meio - comp / 2 - r() * 1.1, z = q < 0.72 ? s * (W + 0.02 + r() ** 1.6 * 1.3) : (r() - 0.5) * (W * 2 + 1.2), h = (q > 0.9 ? 0.3 : 0.5) + r() * (q > 0.9 ? 0.35 : 1.0);
    it.setMatrixAt(i, M.compose(V.set(x, chao(x, z) - 0.03, z), Q.setFromEuler(E.set((r() - 0.5) * 0.5, r() * 6.28, (r() - 0.5) * 0.5)), S.set(0.03 + r() * 0.05, h, h))); it.setColorAt(i, K.setHSL(0.17 + r() * 0.08, 0.42 + r() * 0.2, 0.07 + r() * 0.11)); }
  it.receiveShadow = true; c.guarda(it); G.add(it);
  // folha seca e musgo no teto e na carroceria
  const H = m.H ??= mapaAltura(m), n = 420, f = new THREE.InstancedMesh(c.guarda(new THREE.PlaneGeometry(1, 1)), c.guarda(new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide })), n); for (let i = 0; i < n; i++) { const z = (r() - 0.5) * comp * 0.94, x = (r() - 0.5) * esp.larg * 0.86, y = Math.max(-0.3, H(z, x)); f.setMatrixAt(i, M.compose(V.set(x, y + 0.012 + r() * 0.012, z), Q.setFromEuler(E.set(-Math.PI / 2 + (r() - 0.5) * 0.5, 0, r() * 6)), S.set(0.05 + r() * 0.07, 0.04 + r() * 0.05, 1))); f.setColorAt(i, r() < 0.3 ? K.setHSL(0.25, 0.45, 0.05 + r() * 0.05) : K.setHSL(0.06 + r() * 0.04, 0.5, 0.05 + r() * 0.09)); } f.receiveShadow = true; c.guarda(f); m.corpo.add(f); e.folhas = f;
  // cipó subindo pelo canto e tronco podre atrás
  const v = c.cor('#3c5a2a', 0.95); for (let k = 0; k < 7; k++) { const s = r() < 0.5 ? -1 : 1, a = -comp / 2 + r() * comp * 0.8, P = []; for (let i = 0; i <= 7; i++) { const q = i / 7, u = s * W * (1.06 - Math.max(0, q - 0.55) * 1.4), z = a + Math.sin(q * 5 + k) * 0.22; P.push(new THREE.Vector3(u, q < 0.6 ? THREE.MathUtils.lerp(-esp.dy - 0.6, Math.max(0, H(z, s * W * 0.8)), q / 0.6) : Math.max(0, H(z, u * 0.94)) + 0.03, z)); } const o = new THREE.Mesh(c.guarda(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 26, 0.014, 5)), v); o.castShadow = true; f.add(o); }
  { const o = c.bota(G, c.cil, c.cor('#4a3a2a', 1), [meio + comp / 2 + 0.9, 0.2, 0.2], [0.24, W * 2.4, 0.24], [Math.PI / 2, 0, 0.15]); o.name = 'tronco'; if (e.resgate !== 'foto') for (const [x, z] of [[-0.9, -L - 0.7], [-0.4, L + 0.5]]) c.bota(G, c.cil, c.cor('#3d5a70', 0.7), [x + 1.4, chao(x + 1.4, z) + 0.4, z], [0.29, 0.86, 0.29]); }
}
// açude: taboa na beira, aguapé boiando, cerca que entra na água e a trilha de pneu que desce o barranco
function acude(c, e, { G, r, L, P }) {
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), E = new THREE.Euler(), K = new THREE.Color(), y0 = G.position.y, sg = e.l > 0 ? 1 : -1, chao = (x, z) => c.t.altura(G.position.x + sg * x, e.z + sg * z) - y0, agua = e.cheia - y0;
  const g = c.guarda(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.36, 0.6, 0.05, 0.5, 0, 0, 0.36, 0.6, 0.05, -0.36, 0.6, 0.05, -0.36, 0.6, 0.05, 0.36, 0.6, 0.05, 0, 1, 0.22], 3)); g.computeVertexNormals();
  const N = 1700, it = new THREE.InstancedMesh(g, c.guarda(new THREE.MeshStandardMaterial({ roughness: 0.95, side: THREE.DoubleSide })), N), esp = c.guarda(new THREE.CapsuleGeometry(0.022, 0.13, 3, 7)), mar = c.cor('#5a3a22', 0.95), tufo = []; let n = 0, voltas = 0;
  // moita por moita, só onde a água é rasa e longe do caminho por onde a picape sai
  while (tufo.length < 26 && voltas++ < 900) { const x = -0.4 + r() * (P + 4), z = (r() - 0.5) * (L * 2 + 7), h = agua - chao(x, z); if (h < -0.12 || h > 0.6 || x < P * 0.6 && Math.abs(z) < 5) continue; tufo.push([x, z]); }
  for (const [x, z] of tufo) { for (let i = 0; i < 56 && n < N; i++) { const a = r() * 6.28, d = r() ** 0.7 * 0.62, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, h = 0.9 + r() * 0.85; it.setMatrixAt(n, M.compose(V.set(X, chao(X, Z) - 0.05, Z), Q.setFromEuler(E.set((r() - 0.5) * 0.3, r() * 6.28, (r() - 0.5) * 0.3)), S.set(0.022 + r() * 0.02, h, h))); it.setColorAt(n++, K.setHSL(0.2 + r() * 0.07, 0.4 + r() * 0.2, 0.09 + r() * 0.1)); }
    for (let i = 0; i < 4; i++) { const X = x + (r() - 0.5) * 0.7, Z = z + (r() - 0.5) * 0.7, b = chao(X, Z), h = 1.2 + r() * 0.5; c.bota(G, c.cil, c.taboa ||= c.cor('#7c8448', 0.9), [X, b + h / 2, Z], [0.006, h, 0.006]); c.bota(G, esp, mar, [X, b + h, Z]); } }
  it.count = n; it.receiveShadow = true; c.guarda(it); G.add(it);
  // aguapé: rodela de folha gorda, com flor lilás em algumas
  const F = 420, f = new THREE.InstancedMesh(c.guarda(new THREE.CircleGeometry(1, 7)), c.guarda(new THREE.MeshStandardMaterial({ roughness: 0.55, side: THREE.DoubleSide })), F), flor = c.guarda(new THREE.ConeGeometry(0.035, 0.13, 6)), lil = c.cor('#a58ad0', 0.8); let k = 0; for (let i = 0; i < 9; i++) { let x, z, q = 0; do { x = 1.5 + r() * (P + 0.5); z = (r() - 0.5) * L * 2.2; } while (q++ < 60 && (agua - chao(x, z) < 0.35 || Math.abs(x - P / 2) < 3.4 && Math.abs(z) < 3.4 || x < P / 2 && Math.abs(z) < 4)); if (q > 60) continue;
    for (let j = 0; j < 44 && k < F; j++) { const a = r() * 6.28, d = r() ** 0.6 * (0.5 + r() * 0.5); f.setMatrixAt(k, M.compose(V.set(x + Math.cos(a) * d, agua + 0.02 + r() * 0.07, z + Math.sin(a) * d), Q.setFromEuler(E.set(-Math.PI / 2 + (r() - 0.5) * 0.9, (r() - 0.5) * 0.9, 0)), S.setScalar(0.05 + r() * 0.05))); f.setColorAt(k++, K.setHSL(0.27 + r() * 0.05, 0.5, 0.1 + r() * 0.1)); } if (i % 2) for (let j = 0; j < 3; j++) c.bota(G, flor, lil, [x + (r() - 0.5) * 0.6, agua + 0.14, z + (r() - 0.5) * 0.6]); }
  f.count = k; f.receiveShadow = true; c.guarda(f); G.add(f);
  // cerca velha que a água engoliu
  const pau = c.cor('#6a5b48', 1), ar = c.cor('#6b5a4a', 0.6), pe = []; for (let i = 0; i < 6; i++) { const x = P - 3.5 + i * 1.15, z = L * 0.55 + i * 0.5, b = chao(x, z), a = b + 1.45 - i * 0.05; c.bota(G, c.cil, pau, [x, (a + b) / 2 - 0.15, z], [0.05, a - b + 0.3, 0.05], [(r() - 0.5) * 0.2, 0, (r() - 0.5) * 0.25]); pe.push([x, a, z]); } for (let i = 1; i < pe.length; i++) for (const d of [0.12, 0.5]) c.entre(G, ar, [pe[i - 1][0], pe[i - 1][1] - d, pe[i - 1][2]], [pe[i][0], pe[i][1] - d, pe[i][2]], 0.005);
}
// ---- a picape do açude: quem compra ainda tem que arrancar. A lama do fundo segura 16 toneladas, e só o cabo de um gigante chega lá
export const AFUNDADO = 16 * 9810;
const tira = e => puxada(e) >= AFUNDADO * 0.66;
function acaoAcude(c, e) {
  const J = c.g.jipe(), { fala, ocupa } = c.g, d = J.p[2] - e.z, t = AFUNDADO / 9810; if (d < -12 || d > 26) return null;
  const pa = cavadas(e) && !e.preco ? [`Cavar (${cavadas(e)})`, () => c.cava(e)] : []; if (e.presa) return ['Soltar o cabo', () => { c.solta(e); fala('Cabo solto.', 2); }, ...pa];
  if (e.preco) return [`Comprar por ${real(e.preco)}`, () => { if (Math.abs(J.frente) > 1.2) return fala('Para o jipe primeiro.', 2.5); if (!tira(J.e)) return fala(`A lama do fundo segura ${t.toFixed(0)} toneladas, e o cabo do seu não passa de ${(puxada(J.e) / 9810).toFixed(1).replace('.', ',')}. Isso é serviço para um caminhão gigante com guincho bom.`, 7); if (!c.g.compra(e)) return; e.preco = 0; fala('É sua, do jeito que está. Passa por ela, para uns 10 metros à frente e leva o cabo até a água.', 6.5); }];
  const v = vao(e, J); if (v > 0.6 && v < 20) return ['Passar o cabo do guincho', () => { if (!J.e.guinchado) return fala('Sem guincho não tem conversa: ela está sentada no fundo.', 4); if (!tira(J.e)) return fala(`O seu guincho não chega nas ${t.toFixed(0)} toneladas que a lama segura. Volta com um caminhão gigante.`, 5); c.guincho(); }, ...pa]; return pa.length && Math.abs(J.frente) < 1.2 ? pa : null;
}
// o cabo venceu: a picape subiu o barranco. Dali para a frente é achado comum, no cambão
export function saiuDaAgua(c, e) {
  e.saiu = true; e.escorre = 9; for (const o of e.corpo) o.z = -999; c.t.def.medalhas = c.t.def.medalhas.map(m => m + SOCORRO); c.g.som.nota([523, 659, 784]); c.g.fala(`Saiu! Olha a água descendo pelas portas… Agora é prender no cambão e levar até o fim. A meta ganhou ${SOCORRO} segundos.`, 7);
}
function andaAcude(c, e, dt) { // devolve true enquanto a cena ainda é a do açude
  if (e.escorre > 0) { e.escorre -= dt; const P = c.g.part(), j = e.j, k = e.escorre / 9; for (const l of [-1, 1]) for (const f of [0.35, -0.15, -0.42]) { const q = j.mundo(l * j.e.larg * 0.46, -0.1, f * j.e.comp); P.solta(k * 1.6, () => ({ x: q[0], y: q[1], z: q[2], vx: (Math.random() - 0.5) * 0.4, vy: -0.2, vz: (Math.random() - 0.5) * 0.4, tam: 0.02 + Math.random() * 0.03, cor: [0.3, 0.24, 0.16], a: 0.7, vida: 0.7, g: 9.8, duro: 1 })); } }
  if (e.saiu) return false; if (e.presa) { c.puxa(e, dt); if (e.presa && c.g.part && e.F > gruda(e) * 0.5) { const j = e.j, v = Math.hypot(j.v[0], j.v[2]); c.g.part().solta(dt * 60 * Math.min(2, 0.15 + v * 2.5), () => { const q = j.mundo((Math.random() - 0.5) * j.e.larg, 0, (Math.random() - 0.5) * j.e.comp); return { x: q[0], y: e.cheia + 0.03, z: q[2], vx: (Math.random() - 0.5) * 1.2, vy: 0.6 + Math.random(), vz: (Math.random() - 0.5) * 1.2, tam: 0.05 + Math.random() * 0.07, cor: [0.42, 0.36, 0.26], a: 0.5, vida: 0.7, g: 7 }; }); } } return true;
}
// altura do carro em volta, vista de cima, para a lona cair em cima dele
function mapaAltura(m) { const n = 40, L = m.e.comp / 2 + 0.3, W = m.e.larg / 2 + 0.1, A = new Float32Array(n * n).fill(-0.4), v = new THREE.Vector3(); for (const o of m.corpo.children) { if (!o.isMesh || !o.geometry?.attributes.position) continue; o.updateMatrix(); const p = o.geometry.attributes.position; const I = o.geometry.index, T = I ? I.count : p.count, q = [0, 1, 2].map(() => new THREE.Vector3()); for (let i = 0; i < T; i += 3) { q.forEach((w, k) => w.fromBufferAttribute(p, I ? I.getX(i + k) : i + k).applyMatrix4(o.matrix)); const N = Math.min(40, Math.ceil(Math.max(q[0].distanceTo(q[1]), q[1].distanceTo(q[2]), q[0].distanceTo(q[2])) / 0.07)) || 1; for (let s = 0; s <= N; s++) for (let u = 0; u <= N - s; u++) { v.copy(q[0]).multiplyScalar(1 - (s + u) / N).addScaledVector(q[1], s / N).addScaledVector(q[2], u / N); const a = Math.floor((v.z + L) / (2 * L) * n), b = Math.floor((v.x + W) / (2 * W) * n); if (a >= 0 && b >= 0 && a < n && b < n) A[a * n + b] = Math.max(A[a * n + b], v.y); } } } return (z, u) => A[Math.max(0, Math.min(n - 1, Math.floor((z + L) / (2 * L) * n))) * n + Math.max(0, Math.min(n - 1, Math.floor((u + W) / (2 * W) * n)))]; }

const perto = (e, j) => Math.abs(j.p[2] - e.z) < 13 && !e.saiu || e.saiu && Math.hypot(e.j.p[0] - j.p[0], e.j.p[2] - j.p[2]) < (e.j.e.comp + j.e.comp) / 2 + 9;
// o que dá para fazer com o achado agora
export function acaoAchado(c, e) {
  if (e.oculto) return null; if (e.oficina) return acaoMecanica(c, e);
  const J = c.g.jipe(), { fala, ocupa } = c.g; if (e.fazendo) return null;
  if (e.preso) { if (e.j.capotado) return [`Desvirar o ${e.nome}`, () => { if (Math.abs(J.frente) > 1.2) return fala('Para o jipe primeiro.', 2.5); ocupa(11, `No macaco e no braço, desvirando o ${e.nome}…`, () => { engancha(e.j, J); fala('De pé outra vez. Curva mais aberta e mais devagar.', 3.5); }); }]; return null; }
  if (e.acude && !e.saiu) return acaoAcude(c, e); if (e.assumido || !perto(e, J)) return null;
  if (e.conversa) return e.ouviu ? null : ['Perguntar se vende', () => { if (Math.abs(J.frente) > 1.2) return fala('Para o jipe primeiro.', 2.5); e.ouviu = 1; c.g.conversa(e); }];
  if (e.resgate === 'roda') return assumir(c, e, J);
  return [e.preco ? `Comprar por ${real(e.preco)}` : 'Prender no cambão', () => {
    if (Math.abs(J.frente) > 1.2) return fala('Para o jipe primeiro.', 2.5); if (J.p[2] - J.e.comp / 2 - e.j.e.comp - CAMBAO < 6) return fala('Anda mais um pouco para a frente: precisa caber ele atrás.', 3.5);
    if (!puxaria(J.e.massa, e)) return fala(`O ${e.nome} pesa ${(e.massa / 1000).toFixed(1).replace('.', ',')} toneladas: o seu carro não segura isso no cambão. Volta com um de ${(Math.ceil(e.massa / 115) / 10).toFixed(1).replace('.', ',')} para cima.`, 6);
    if (e.preco && !c.g.compra(e)) return; e.preco = 0;
    const A = { p: e.j.p.slice(), q: new THREE.Quaternion(...e.j.q), comp: e.j.rodas.map(r => r.comp), alto: e.j.p[1] - c.t.altura(e.j.p[0], e.j.p[2]) }, frente = [e.j.Z[0], e.j.Z[1], e.j.Z[2]]; engancha(e.j, J); const Bp = e.j.p.slice(), Bq = new THREE.Quaternion(...e.j.q), tras = [-e.j.Z[0], 0, -e.j.Z[2]]; e.vai = { A, frente, Bp, Bq, tras }; e.fazendo = e.dura = 9; if (e.lona) e.lona.visible = false; e.modelo.piloto.visible = true; leva(c, e, 0);
    ocupa(9, e.saiu ? 'Prendendo o cambão outra vez…' : `Empurrando o ${e.nome} para fora e prendendo o cambão…`, () => { e.fazendo = 0; e.saiu = true; engancha(e.j, J); e.preso = true; e.barra.visible = true; c.g.noCambao(e); });
  }];
}
// pesado demais para o cambão: bota bateria, diesel e sai dirigindo. Um amigo leva o carro que veio
function assumir(c, e, J) {
  const { fala, ocupa } = c.g; return [e.preco ? `Ficar com ele por ${real(e.preco)}` : 'Fazer pegar e sair com ele', () => {
    if (Math.abs(J.frente) > 1.2) return fala('Para o jipe primeiro.', 2.5); if (J.e.frete) return fala('Você está com carga. Entrega primeiro e volta vazio: ele não vai fugir.', 4.5); if (c.cambao) return fala('Solta o cambão primeiro.', 3);
    if (J.p[2] > e.z + 3) return fala('Dá uma ré: ele precisa de espaço para sair na sua frente.', 4); if (e.preco && !c.g.compra(e)) return; e.preco = 0;
    const j = e.j, z = Math.max(e.z - 1, J.p[2] + (J.e.comp + j.e.comp) / 2 + 1.6), A = { p: j.p.slice(), q: new THREE.Quaternion(...j.q), comp: j.rodas.map(r => r.comp), alto: j.p[1] - c.t.altura(j.p[0], j.p[2]) }, frente = [j.Z[0], j.Z[1], j.Z[2]]; j.poe(z); e.vai = { A, frente, Bp: j.p.slice(), Bq: new THREE.Quaternion(...j.q), tras: [-j.Z[0], 0, -j.Z[2]] }; e.fazendo = e.dura = 15; e.espera = 0.55; e.modelo.piloto.visible = true; if (e.lona) e.lona.visible = false; if (e.folhas) e.folhas.count = 90; leva(c, e, 0);
    ocupa(15, `Bateria emprestada, diesel limpo, sangria nos bicos… o ${e.nome} vai pegar!`, () => { e.fazendo = 0; e.saiu = e.assumido = true; j.poe(z); c.g.assume(e); });
  }];
}
// k de 0 a 1: sai pela boca do rancho e vai encostando atrás do outro
function leva(c, e, k) {
  const { A, frente, Bp, Bq, tras } = e.vai, s = k * k * (3 - 2 * k), D = Math.min(7, Math.hypot(Bp[0] - A.p[0], Bp[2] - A.p[2]) * 0.9), a = (1 - s) ** 3, b = 3 * s * (1 - s) ** 2, d = 3 * s * s * (1 - s), f = s ** 3, X = i => a * A.p[i] + b * (A.p[i] + frente[i] * D) + d * (Bp[i] + tras[i] * D * 0.6) + f * Bp[i], j = e.j;
  const x = X(0), z = X(2), y = c.t.altura(x, z) + A.alto; j.p = [x, y, z]; const q = A.q.clone().slerp(Bq, s); j.q = [q.x, q.y, q.z, q.w]; j.v = [0, 0, 0]; j.o = [0, 0, 0]; j.eixos(); j.rodas.forEach((r, i) => { r.comp = A.comp[i]; r.giro += 0.01 * D; }); e.modelo.mostra(j, 0);
}
export function solta(c, e) { e.preso = false; e.barra.visible = false; e.j.solto = false; }
export function andaAchado(c, e, dt) {
  if (e.oficina) return andaMecanica(c, e, dt);
  const J = c.g.jipe(), z = J.p[2], d = e.z - z, j = e.j;
  if (e.cortando) corta(e, dt); if (e.oculto) { e.G.visible = Math.abs(d) < 160; e.modelo.grupo.visible = Math.hypot(j.p[0] - J.p[0], j.p[2] - z) < 160; return; }
  if (!e.dito && d < 36 && d > -4) { e.dito = 1; c.g.fala(e.acude ? `${e.preco ? '' : 'Já é sua. '}Olha ali dentro do açude: é uma ${e.nome}, com água na janela! ${e.preco ? e.diz + ' ' : ''}A lama do fundo segura ${(AFUNDADO / 9810).toFixed(0)} toneladas.` : e.pedaco ? `${e.preco ? '' : 'Já é sua. '}Olha ali: é o ${e.nome}! ${e.diz} Para do lado para ver.` : e.conversa ? `Olha naquele galpão: é uma ${e.nome}, debaixo da lona! O dono está na porta. Para do lado e puxa conversa.` : e.resgate === 'foto' ? `${e.preco ? '' : 'Já é seu. '}Olha a casa da foto! O ${e.nome} está do lado, esperando.` : e.resgate ? `${e.preco ? '' : 'Já é seu. '}Olha ali no meio do mato: um ${e.nome} abandonado! ${e.diz} Para do lado para ver.` : e.pago ? `O seu ${e.nome} continua no rancho. Para do lado e prende no cambão.` : `Olha aquele rancho! Tem um ${e.nome} parado ali, debaixo da lona. Para do lado para ver.`, 6); }
  e.G.visible = Math.abs(d) < 120; e.modelo.grupo.visible = Math.hypot(j.p[0] - J.p[0], j.p[2] - z) < 110;
  if (e.assumido || e.acude && andaAcude(c, e, dt)) return;
  if (e.fazendo) { e.fazendo = Math.max(0, e.fazendo - dt); const k = 1 - e.fazendo / e.dura, w = e.espera || 0; if (w && (k > w * 0.35 && k < w * 0.45 || k > w * 0.6 && k < w * 0.72 || k > w * 0.85)) c.g.fumaca(j, k > w * 0.85 ? 1 : 0.6); if (w && k > w && !e.pegou) { e.pegou = 1; c.g.fala('PEGOU! Olha a fumaça… agora sai devagar.', 4); } return leva(c, e, Math.max(0, (k - w) / (1 - w))); }
  if (!e.preso) { if (e.saiu && Math.abs(j.p[2] - z) < 60) { j.anda(dt, { gas: 0, re: 0, vira: 0, mao: true }); e.modelo.mostra(j, dt); } return; }
  e.F = reboca(j, J, dt); e.modelo.mostra(j, dt); if (e.modelo.suj.value < 1) { const m = Math.max(...j.rodas.map(r => r.barro || 0)), v = Math.min(1, Math.abs(j.frente) / 4); e.modelo.suj.value = Math.min(1, e.modelo.suj.value + m * v * dt * 0.12); e.modelo.sujRoda.value = Math.min(1, e.modelo.sujRoda.value + m * v * dt * 1.2 + v * dt * 0.004); }
  const [A, B] = pontas(j, J), D = new THREE.Vector3(A[0] - B[0], A[1] - B[1], A[2] - B[2]), L = D.length(); e.barra.position.set((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2); e.barra.scale.y = L; e.barra.quaternion.setFromUnitVectors(CIMA, D.divideScalar(L || 1));
  if (Math.abs(L - CAMBAO) > 1.6) { engancha(j, J); return; }
  if (j.capotado) { if ((e.tomba = (e.tomba || 0) + dt) > 1 && !e.avisou) { e.avisou = 1; c.g.fala(`O ${e.nome} tombou! Para e desvira.`, 4); } } else e.tomba = e.avisou = 0;
}
// o trator devolveu o jipe para trás: o rebocado vai junto
export function arruma(c, e) { if (e.assumido || e.oficina || e.acude && !e.saiu) return; if (e.fazendo && e.resgate === 'roda') return; if (e.fazendo) { e.fazendo = 0; e.saiu = true; e.preso = true; e.barra.visible = true; c.g.noCambao(e); } if (e.preso) { engancha(e.j, c.g.jipe()); e.modelo.mostra(e.j, 0); } }
