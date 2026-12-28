// Desenho do mundo: chão, água, mata, céu, chuva, portais.
import * as THREE from 'three';
import { DZ, passo, lerp, ruido, sorteio } from './terreno.js';
import * as Tex from './texturas.js';

let tx; const texturas = () => tx || (tx = { chao: Tex.chao(), ondas: Tex.ondas(), folhas: Tex.atlas() });
export const CLIMAS = {
  sol: { topo: '#3f7fc4', meio: '#a9cdea', baixo: '#e6ead9', sol: '#fff0d0', forca: 3.4, luz: 0.85, dir: [-0.55, 0.62, 0.35], neblina: '#c4d5d3', perto: 45, longe: 190, nuvem: 0.45, exp: 1.0 },
  neblina: { topo: '#7f8fa0', meio: '#d9bfa4', baixo: '#e8cfae', sol: '#ffc78a', forca: 2.6, luz: 0.8, dir: [0.75, 0.34, 0.5], neblina: '#cdb9a3', perto: 14, longe: 105, nuvem: 0.6, exp: 1.0 },
  noite: { topo: '#0a1220', meio: '#1d2c3d', baixo: '#33434d', sol: '#a9c0e0', forca: 0.7, luz: 0.85, dir: [-0.4, 0.6, 0.45], neblina: '#16212a', perto: 10, longe: 120, nuvem: 0.5, exp: 1.15 },
  chuva: { topo: '#4c5a63', meio: '#8b9a9e', baixo: '#a3adab', sol: '#dfe9ee', forca: 1.35, luz: 1.0, dir: [0.3, 0.85, -0.25], neblina: '#8f9c9b', perto: 12, longe: 98, nuvem: 0.95, exp: 1.05 },
};
const K = h => new THREE.Color(h);

export class Mundo {
  constructor(terreno, render) {
    this.t = terreno; this.cena = new THREE.Scene(); this.clima = CLIMAS[terreno.def.clima];
    this.tempo = { value: 0 }; this.lixo = [];
    this.#ceu(render); this.#chao(); this.#agua(); this.#mata(); this.#objetos();
    if (terreno.def.clima === 'chuva') this.#chuva();
  }
  guarda(...x) { this.lixo.push(...x); return x[0]; }
  descarta() { for (const x of this.lixo) x.dispose(); this.lixo = []; }

  #ceu(render) {
    const c = this.clima, dir = this.dirSol = new THREE.Vector3(...c.dir).normalize();
    const mat = this.guarda(new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { a: { value: K(c.topo) }, b: { value: K(c.meio) }, c: { value: K(c.baixo) }, s: { value: K(c.sol) }, d: { value: dir }, n: { value: c.nuvem }, f: { value: K(c.neblina) } },
      vertexShader: 'varying vec3 v; void main(){ v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 v; uniform vec3 a,b,c,s,d,f; uniform float n;
        float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
        float r(vec2 p){ vec2 i=floor(p),q=fract(p); q=q*q*(3.-2.*q); return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y); }
        void main(){ vec3 w=normalize(v); float y=max(w.y,0.);
          vec3 k=mix(c,b,smoothstep(0.,.18,y)); k=mix(k,a,smoothstep(.12,.75,y));
          vec2 p=w.xz/(y+.12)*1.3; float m=r(p)*.5+r(p*2.1+3.)*.27+r(p*4.3)*.15+r(p*9.)*.08;
          float q=smoothstep(.72-n*.42,.95-n*.3,m)*smoothstep(.02,.2,y);
          k=mix(k,mix(vec3(1.),b,.25+n*.35)*mix(1.,.86,m),q*.85);
          float g=max(dot(w,d),0.); k+=s*(pow(g,900.)*3.*(1.-q)+pow(g,9.)*.22);
          k=mix(f,k,smoothstep(-.02,.13,w.y));
          gl_FragColor=vec4(k,1.); #include <tonemapping_fragment>
          #include <colorspace_fragment> }`.replace('#include <tonemapping_fragment>', '\n#include <tonemapping_fragment>'),
    }));
    const geo = this.guarda(new THREE.SphereGeometry(420, 32, 20));
    this.ceu = new THREE.Mesh(geo, mat); this.ceu.renderOrder = -10; this.ceu.frustumCulled = false; this.cena.add(this.ceu);
    // o céu também ilumina e aparece refletido no barro molhado
    const cs = new THREE.Scene(); cs.add(new THREE.Mesh(geo, mat)); const pm = new THREE.PMREMGenerator(render), rt = pm.fromScene(cs, 0, 1, 1000); pm.dispose();
    this.guarda(rt); this.cena.environment = rt.texture; this.cena.environmentIntensity = c.luz * 1.15;
    this.cena.add(new THREE.HemisphereLight(c.meio, '#6b4a2e', c.luz * 0.9));
    this.cena.fog = new THREE.Fog(c.neblina, c.perto, c.longe); this.cena.background = K(c.neblina);

    // serras no horizonte
    const g = new THREE.BufferGeometry(), pos = [], cor = [], ix = [], base = K(c.neblina), longe = K(c.topo).lerp(K('#2f4a3c'), 0.5);
    for (let k = 0; k < 3; k++) { const R = 395 - k * 25, N = 120, o = pos.length / 3, tom = base.clone().lerp(longe, [0.16, 0.3, 0.44][k] * (this.t.def.clima === 'sol' ? 1 : 0.45));
      for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, q = i % N; const h = [78, 56, 34][k] * (0.62 + 0.55 * ruido(q / 7, k * 9, 5) * Math.min(1, Math.min(q, N - q) / 6) + 0.14 * ruido(q / 1.6, k * 5, 6) * Math.min(1, Math.min(q, N - q) / 3)); pos.push(Math.cos(a) * R, -60, Math.sin(a) * R, Math.cos(a) * R, h, Math.sin(a) * R); cor.push(base.r, base.g, base.b, tom.r, tom.g, tom.b); if (i < N) { const b = o + i * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.setIndex(ix);
    this.serras = new THREE.Mesh(this.guarda(g), this.guarda(new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide, depthWrite: false }))); this.serras.renderOrder = -9; this.serras.frustumCulled = false; this.cena.add(this.serras);

    const sol = this.sol = new THREE.DirectionalLight(c.sol, c.forca); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
    const S = sol.shadow.camera; S.left = S.bottom = -24; S.right = S.top = 24; S.near = 1; S.far = 130; sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.05; sol.shadow.radius = 3;
    this.cena.add(sol, sol.target);
  }

  #chao() {
    const { t } = this, { n, m, U, C } = t, LIN = 90; this.LIN = LIN; this.pedacos = [];
    this.tinta = { terra: K('#9a5c36'), mole: K('#7d4526'), poco: K('#7a4526'), mato: K('#5c6c30'), folhas: K('#5a4426'), pedra: K('#7d7a72') };
    const { cor, normal } = texturas().chao;
    const mat = this.guarda(new THREE.MeshStandardMaterial({ vertexColors: true, map: cor, normalMap: normal, normalScale: new THREE.Vector2(0.75, 0.75), roughness: 0.95 }));
    mat.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float brilho; varying float vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=brilho;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vB;')
        .replace('#include <map_fragment>', 'vec4 d1=texture2D(map,vMapUv); vec4 d2=texture2D(map,vMapUv*.17+.3); diffuseColor.rgb*=d1.rgb*(.55+d2.rgb*.7);')
        .replace('#include <normal_fragment_maps>', 'vec3 mapN=texture2D(normalMap,vNormalMapUv).xyz*2.-1.; mapN.xy*=normalScale*mix(1.,.42,vB); normal=normalize(tbn*mapN);')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.97,.46,vB)+(1.-d1.r)*.4*vB;');
    };
    const ix = []; for (let i = 0; i < LIN; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j; ix.push(a, a + m, a + 1, a + 1, a + m, a + m + 1); }
    const indice = new THREE.BufferAttribute(new Uint16Array(ix), 1);
    for (let i0 = 0; i0 < n - 1; i0 += LIN) {
      const nl = Math.min(LIN, n - 1 - i0) + 1, N = nl * m, g = this.guarda(new THREE.BufferGeometry());
      const p = new Float32Array(N * 3), uv = new Float32Array(N * 2);
      for (let i = 0; i < nl; i++) for (let j = 0; j < m; j++) { const k = i * m + j, x = C[i0 + i] + U[j], z = (i0 + i) * DZ; p[k * 3] = x; p[k * 3 + 2] = z; uv[k * 2] = x / 2.6; uv[k * 2 + 1] = z / 2.6; }
      const at = (a, s) => { const b = new THREE.BufferAttribute(a, s); b.setUsage(THREE.DynamicDrawUsage); return b; };
      g.setAttribute('position', at(p, 3)); g.setAttribute('normal', at(new Float32Array(N * 3), 3)); g.setAttribute('color', at(new Float32Array(N * 3), 3)); g.setAttribute('brilho', at(new Float32Array(N), 1)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      if (nl === LIN + 1) g.setIndex(indice); else g.setIndex(ix.slice(0, (nl - 1) * (m - 1) * 6));
      const q = { g, i0, nl }; this.pedacos.push(q); this.#pinta(q, 0, nl - 1); g.computeBoundingSphere();
      const me = new THREE.Mesh(g, mat); me.receiveShadow = true; this.cena.add(me);
    }
  }
  // recalcula altura, normal e cor das linhas i0..i1 de um pedaço
  #pinta(q, a, b) {
    const { t, tinta: T } = this, { n, m, U, C, H, M, M0, W, P, larg } = t, A = q.g.attributes, p = A.position.array, nn = A.normal.array, co = A.color.array, br = A.brilho.array;
    const h = v => H[v] + M[v];
    for (let r = a; r <= b; r++) {
      const i = q.i0 + r, hw = larg[i], ia = Math.max(0, i - 1), ib = Math.min(n - 1, i + 1);
      for (let j = 0; j < m; j++) {
        const v = i * m + j, k = r * m + j, k3 = k * 3; p[k3 + 1] = h(v);
        const ja = Math.max(0, j - 1), jb = Math.min(m - 1, j + 1);
        // tangentes: T1 ao longo da trilha (inclui o desvio lateral), T2 de lado
        const x1 = C[ib] - C[ia], y1 = h(ib * m + j) - h(ia * m + j), z1 = (ib - ia) * DZ, x2 = U[jb] - U[ja], y2 = h(i * m + jb) - h(i * m + ja);
        const nx = -z1 * y2, ny = z1 * x2, nz = x1 * y2 - y1 * x2, l = 1 / Math.hypot(nx, ny, nz); nn[k3] = nx * l; nn[k3 + 1] = ny * l; nn[k3 + 2] = nz * l;
        const au = Math.abs(U[j]), x = C[i] + U[j], z = i * DZ, w = W[v], out = au - hw;
        const mancha = ruido(x / 1.9, z / 1.9, 71) * 0.5 + 0.5, fora = passo(-0.35 + mancha * 0.5, 0.5 + mancha * 0.9, out);
        const cavou = Math.max(0, M0[v] - M[v]), poco = passo(0.06, 0.2, M0[v]);
        let R = lerp(T.terra.r, T.mole.r, w), G = lerp(T.terra.g, T.mole.g, w), B = lerp(T.terra.b, T.mole.b, w);
        const e = Math.min(1, poco * 0.75 + passo(0.01, 0.22, cavou) * 0.7); R = lerp(R, T.poco.r, e); G = lerp(G, T.poco.g, e); B = lerp(B, T.poco.b, e);
        if (fora > 0 && poco < 1) { const f = fora * (1 - poco), s = mancha > 0.62 ? T.folhas : T.mato, c = 0.8 + mancha * 0.4; R = lerp(R, s.r * c, f); G = lerp(G, s.g * c, f); B = lerp(B, s.b * c, f); }
        // barranco íngreme mostra a terra vermelha
        const ing = passo(0.86, 0.66, 0) ? 0 : passo(0.14, 0.4, 1 - ny * l) * (out < 6 ? 1 : 0.2); R = lerp(R, T.terra.r * 1.1, ing * 0.7); G = lerp(G, T.terra.g * 0.98, ing * 0.7); B = lerp(B, T.terra.b * 0.92, ing * 0.7);
        if (P[v]) { const f = P[v], c = 0.75 + mancha * 0.5; R = lerp(R, T.pedra.r * c, f); G = lerp(G, T.pedra.g * c, f); B = lerp(B, T.pedra.b * c, f); }
        co[k3] = R; co[k3 + 1] = G; co[k3 + 2] = B;
        br[k] = Math.min(1, (poco * 0.55 + passo(0.4, 1, w) * 0.4 + (P[v] ? 0.06 : 0) + passo(0.02, 0.2, cavou) * 0.3) * (1 - fora * 0.8));
      }
    }
  }
  atualizaChao() {
    const { t } = this; if (t.sujo1 < 0) return;
    const a = Math.max(0, t.sujo0), b = Math.min(t.n - 1, t.sujo1), m = t.m; t.sujo0 = Infinity; t.sujo1 = -1;
    for (const q of this.pedacos) {
      const r0 = Math.max(0, a - q.i0), r1 = Math.min(q.nl - 1, b - q.i0); if (r0 > r1) continue;
      this.#pinta(q, r0, r1);
      for (const [k, s] of [['position', 3], ['normal', 3], ['color', 3], ['brilho', 1]]) { const at = q.g.attributes[k]; at.clearUpdateRanges(); at.addUpdateRange(r0 * m * s, (r1 - r0 + 1) * m * s); at.needsUpdate = true; }
    }
  }

  #agua() {
    const { t } = this, nm = texturas().ondas; this.aguaTempo = [];
    const faz = (cor, op, vel, esc, forca) => {
      const mat = this.guarda(new THREE.MeshStandardMaterial({ color: cor, transparent: true, opacity: op, roughness: 0.07, metalness: 0, normalMap: nm, normalScale: new THREE.Vector2(forca, forca), envMapIntensity: 1 }));
      mat.onBeforeCompile = s => { s.uniforms.uT = this.tempo; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <normal_fragment_maps>', `vec3 na=texture2D(normalMap,vNormalMapUv*${esc}+vec2(uT*${vel},uT*.02)).xyz*2.-1.; vec3 nb=texture2D(normalMap,vNormalMapUv*${esc}*.6+vec2(uT*${vel}*.7,-uT*.03)+.4).xyz*2.-1.; normal=normalize(vNormal+(viewMatrix*vec4(na.x+nb.x,0.,na.y+nb.y,0.)).xyz*normalScale.x);`); };
      mat.customProgramCacheKey = () => 'agua' + vel + esc; return mat;
    };
    const rio = faz('#4d5a48', 0.78, '.11', '1.', 0.16), poca = faz('#7a4c2c', 0.82, '.006', '1.6', 0.03);
    const tira = (z0, z1, y, l0, l1, mat) => {
      const N = Math.max(2, Math.ceil((z1 - z0) / 1)), p = [], uv = [], no = [], ix = [];
      for (let i = 0; i <= N; i++) { const z = lerp(z0, z1, i / N), c = t.centro(z); for (const l of [l0, l1]) { const x = c + l; p.push(x, y, z); uv.push(x / 5, z / 5); no.push(0, 1, 0); } if (i < N) { const a = i * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
      const g = this.guarda(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(no, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
      const me = new THREE.Mesh(g, mat); me.receiveShadow = true; me.renderOrder = 2; this.cena.add(me);
    };
    for (const a of t.aguas) tira(a.z0, a.z1, a.y, a.vala ? -9 : -148, a.vala ? 9 : 148, a.vala ? poca : rio);
    for (const a of t.pocas) tira(a.z0 - 1, a.z1 + 1, a.y, -a.larg / 2 - 0.2, a.larg / 2 + 0.2, poca);
  }

  #mata() {
    const { t } = this, r = sorteio(t.def.semente * 5);
    const mat = this.guarda(new THREE.MeshStandardMaterial({ map: texturas().folhas, alphaTest: 0.4, vertexColors: true, side: THREE.DoubleSide, roughness: 0.85, envMapIntensity: 0.8 }));
    mat.onBeforeCompile = s => {
      s.uniforms.uT = this.tempo;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n float ba=min(position.y,6.)*.012; transformed.x+=sin(uT*1.3+instanceMatrix[3].x*.7+position.z)*ba; transformed.z+=cos(uT*1.1+instanceMatrix[3].z*.6+position.x)*ba;\n#endif');
      // folha vista por trás continua com a normal da copa (nada de lado preto)
      s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;');
    };
    const geos = modelosMata(); for (const g of Object.values(geos)) this.guarda(g);
    const itens = {}; const poe = (tipo, x, y, z, e, g, c, inc = 0) => { const k = tipo + '|' + Math.floor(z / 45); (itens[k] || (itens[k] = [])).push([x, y, z, e, g, c, inc]); };
    for (const a of t.arvores) poe(a.tipo, a.x, a.y, a.z, a.esc, a.giro, 0.82 + r() * 0.36, (r() - 0.5) * 0.08);
    const serra = t.def.clima !== 'neblina';
    for (let z = 1; z < t.fim - 1; z += 0.13) {
      const l = r() < 0.5 ? -1 : 1, u = l * (t.meia(z) + 0.15 + Math.pow(r(), 1.7) * 13), x = t.centro(z) + u, y = t.altura(x, z);
      if (t.noRio(x, z, 0.1)) continue;
      const perto = Math.abs(u) - t.meia(z), k = r(), zona = ruido(z / 16, l * 3, 4);
      if (perto > 0.6 && u > 0 && perto < 7 && Math.abs(z - t.largada - 3) < 10) continue; // clareira para a câmera do menu
      let tipo = perto < 1.1 ? 'capim' : k < 0.42 ? 'capim' : k < 0.82 ? 'samambaia' : 'moita';
      if (perto > 0.9 && perto < 4 && serra && zona > 0.3 && k > 0.35) tipo = 'hortensia';
      if (perto > 2.2 && !serra && zona > 0.25 && k > 0.8) tipo = 'bananeira';
      poe(tipo, x, y - 0.05, z, (tipo === 'capim' ? 0.55 : 0.75) + r() * 0.6, r() * 6.28, 0.75 + r() * 0.45);
    }
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), Z = new THREE.Vector3(), cor = new THREE.Color(); this.moitas = [];
    for (const [k, l] of Object.entries(itens)) {
      const tipo = k.split('|')[0], im = new THREE.InstancedMesh(geos[tipo], mat, l.length);
      l.forEach(([x, y, z, e, g, c, inc], i) => { E.set(inc, g, inc); M.compose(V.set(x, y, z), Q.setFromEuler(E), Z.set(e, e, e)); im.setMatrixAt(i, M); im.setColorAt(i, cor.setRGB(c, c * (0.94 + (i % 7) * 0.02), c * 0.92)); });
      im.computeBoundingSphere(); im.castShadow = ['araucaria', 'folhosa', 'xaxim', 'bananeira', 'hortensia', 'moita'].includes(tipo); im.receiveShadow = true;
      this.cena.add(im); this.guarda(im); this.moitas.push({ im, z: (+k.split('|')[1] + 0.5) * 45, baixo: ['capim', 'samambaia', 'moita', 'hortensia'].includes(tipo) });
    }
  }

  #objetos() {
    const { t } = this, casca = this.guarda(new THREE.MeshStandardMaterial({ color: '#6b4c33', roughness: 0.9 })), tabua = this.guarda(new THREE.MeshStandardMaterial({ color: '#8c7152', roughness: 0.85, map: texturas().chao.cor }));
    const cil = this.guarda(new THREE.CylinderGeometry(1, 1, 1, 10)), cubo = this.guarda(new THREE.BoxGeometry(1, 1, 1));
    const bota = (g, m, p, s, rot) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.scale.set(...s); if (rot) o.rotation.set(...rot); o.castShadow = o.receiveShadow = true; this.cena.add(o); return o; };
    for (const a of t.troncos) bota(cil, casca, [a.x, a.y, a.z], [a.r, a.len, a.r], [0, 0, Math.PI / 2]);
    for (const a of t.pranchas) { bota(cubo, tabua, [a.x, a.y - 0.06, (a.z0 + a.z1) / 2], [a.meia * 2, 0.12, a.z1 - a.z0]); for (let z = a.z0 + 0.6; z < a.z1; z += 1.2) bota(cubo, casca, [a.x, a.y + 0.004, z], [a.meia * 1.9, 0.02, 0.09]); }
    for (let k = 0; k < t.pranchas.length; k += 2) { const a = t.pranchas[k], b = t.pranchas[k + 1]; for (let z = a.z0 + 2; z < a.z1; z += 3.4) bota(cil, casca, [(a.x + b.x) / 2, a.y - 0.24, z], [0.13, 2.6, 0.13], [0, 0, Math.PI / 2]); }
    // portais
    const portal = (z, texto) => {
      const x = t.centro(z), a = Math.atan2(t.centro(z + 1) - t.centro(z - 1), 2), hw = t.meia(z) + 0.9, G = new THREE.Group(); G.position.set(x, t.altura(x, z), z); G.rotation.y = a;
      for (const s of [-1, 1]) { const o = new THREE.Mesh(cil, casca); o.scale.set(0.13, 5, 0.13); o.position.set(s * hw, 1.7, 0); o.castShadow = true; G.add(o); }
      const c = document.createElement('canvas'); c.width = 1024; c.height = 176; const g = c.getContext('2d'); g.fillStyle = '#f4f1e6'; g.fillRect(0, 0, 1024, 176); g.fillStyle = '#e8551a'; for (let i = -1; i < 24; i++) { for (const y of [0, 152]) { g.beginPath(); g.moveTo(i * 48, y); g.lineTo(i * 48 + 24, y); g.lineTo(i * 48 + 44, y + 24); g.lineTo(i * 48 + 20, y + 24); g.fill(); } }
      g.fillStyle = '#183322'; g.font = "400 104px 'Saira Stencil One', Impact, sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, 512, 92);
      const T = this.guarda(new THREE.CanvasTexture(c)); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 4;
      const f = new THREE.Mesh(this.guarda(new THREE.PlaneGeometry(hw * 2, 0.95)), this.guarda(new THREE.MeshStandardMaterial({ map: T, roughness: 0.8 }))); f.position.set(0, 3.5, -0.15); f.rotation.y = Math.PI; f.castShadow = true; G.add(f);
      const v = new THREE.Mesh(cubo, casca); v.scale.set(hw * 2 + 0.5, 0.95, 0.12); v.position.set(0, 3.5, 0); v.castShadow = true; G.add(v); this.cena.add(G);
    };
    portal(t.largada + 4, 'LARGADA'); portal(t.chegada, 'CHEGADA');
    // fita laranja marcando a trilha, como nos encontros de jipe
    const fita = this.guarda(new THREE.MeshStandardMaterial({ color: '#ff5a14', roughness: 0.6, side: THREE.DoubleSide, emissive: '#7a2200', emissiveIntensity: 0.5 }));
    let ult = -20; for (const a of t.arvores) if (Math.abs(a.u) < t.meia(a.z) + 2.8 && a.z - ult > 9) { ult = a.z; bota(cil, fita, [a.x, a.y + 1.45, a.z], [a.r * 1.12, 0.09, a.r * 1.12]); bota(cubo, fita, [a.x, a.y + 1.25, a.z - a.r * 1.15], [0.05, 0.42, 0.01], [0.1, 0, 0.15]); }
  }

  #chuva() {
    const N = 1100, p = new Float32Array(N * 6), q = new Float32Array(N * 2), r = sorteio(2);
    for (let i = 0; i < N; i++) { const x = r() * 26, y = r() * 14, z = r() * 26; p.set([x, y, z, x, y, z], i * 6); q[i * 2 + 1] = 1; }
    const g = this.guarda(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('q', new THREE.BufferAttribute(q, 1));
    this.olho = { value: new THREE.Vector3() };
    const m = this.guarda(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: this.tempo, o: this.olho }, vertexShader: 'attribute float q; uniform float uT; uniform vec3 o; varying float a; void main(){ vec3 b=vec3(26.,14.,26.); vec3 p=mod(position+vec3(uT*1.5,-uT*17.,0.)-o,b)-b*.5+o; p+=q*vec3(-.05,.5,0.); vec4 v=viewMatrix*vec4(p,1.); a=smoothstep(.6,3.,-v.z)*(1.-q*.7); gl_Position=projectionMatrix*v; }', fragmentShader: 'varying float a; void main(){ gl_FragColor=vec4(.8,.87,.9,a*.34); }' }));
    const l = new THREE.LineSegments(g, m); l.frustumCulled = false; l.renderOrder = 5; this.cena.add(l);
  }

  anda(dt, alvo, cam) {
    this.tempo.value += dt; this.ceu.position.copy(cam.position); this.serras.position.set(cam.position.x, cam.position.y - 6, cam.position.z); this.olho?.value.copy(cam.position);
    // passo inteiro de textura para a sombra não tremer
    const g = 48 / 2048 * 8, x = Math.round(alvo.x / g) * g, z = Math.round(alvo.z / g) * g;
    this.sol.target.position.set(x, alvo.y, z); this.sol.position.set(x, alvo.y, z).addScaledVector(this.dirSol, 60);
    const L = this.clima.longe + 30; for (const m of this.moitas) m.im.visible = Math.abs(m.z - cam.position.z) < (m.baixo ? Math.min(L, 70) : L);
    this.atualizaChao();
  }
}

// ---- plantas -------------------------------------------------------------
function modelosMata() {
  const r = sorteio(9);
  class Malha {
    p = []; n = []; u = []; c = []; i = [];
    v(p, n, u, c) { this.p.push(...p); this.n.push(...n); this.u.push(...u); this.c.push(...c); return this.p.length / 3 - 1; }
    // carta: base, vetor largura, vetor altura, normal, quadro do atlas
    carta(b, L, A, n, k, c = [1, 1, 1], v0 = 0, v1 = 1) {
      const s = 0.25, x = (k % 4) * s, y = (k >> 2) * s, e = 0.004, P = (a, h) => [0, 1, 2].map(q => b[q] + L[q] * a + A[q] * h);
      const uv = (a, h) => [x + e + a * (s - 2 * e), y + e + (1 - h) * (s - 2 * e)];
      const q = [this.v(P(-.5, 0), n, uv(0, v0), c), this.v(P(.5, 0), n, uv(1, v0), c), this.v(P(.5, 1), n, uv(1, v1), c), this.v(P(-.5, 1), n, uv(0, v1), c)]; this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); return this;
    }
    tubo(a, b, ra, rb, c, N = 6) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), z = d.map(k => k / l), h = Math.abs(z[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
      let s = [h[1] * z[2] - h[2] * z[1], h[2] * z[0] - h[0] * z[2], h[0] * z[1] - h[1] * z[0]]; const m = Math.hypot(...s); s = s.map(k => k / m); const t = [z[1] * s[2] - z[2] * s[1], z[2] * s[0] - z[0] * s[2], z[0] * s[1] - z[1] * s[0]], o = this.p.length / 3;
      for (let i = 0; i <= N; i++) { const g = i / N * 6.2832, n = [0, 1, 2].map(k => s[k] * Math.cos(g) + t[k] * Math.sin(g)), f = 0.8 + 0.4 * ((i * 7) % 3) / 2, cc = c.map(k => k * f); this.v(n.map((k, q) => a[q] + k * ra), n, [.125, .375], cc); this.v(n.map((k, q) => b[q] + k * rb), n, [.125, .375], cc); }
      for (let i = 0; i < N; i++) { const q = o + i * 2; this.i.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } return this;
    }
    fim() { const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2], ['color', this.c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.setIndex(this.i); return g; }
  }
  const nor = v => { const l = Math.hypot(...v) || 1; return v.map(k => k / l); }, G = {};

  { // araucária: tronco reto e copa em taça, só lá em cima
    const m = new Malha(), H = 11.5, cs = [.2, .15, .11]; m.tubo([0, -.3, 0], [0.1, H, 0], .32, .15, cs, 8);
    for (const [y, N, R, sobe] of [[H - 2.1, 9, 3.6, 1.0], [H - 1.1, 9, 3.2, 1.05], [H - .2, 7, 2.2, 1.0], [H - 4.2, 4, 2.5, .5]]) for (let i = 0; i < N; i++) {
      const a = (i + r() * .5) / N * 6.283, c = Math.cos(a), s = Math.sin(a), q = R * (.85 + r() * .25), meio = [c * q * .6, y - .12, s * q * .6], fim = [c * q, y + sobe * .75, s * q];
      m.tubo([0, y - .1, 0], meio, .06, .045, cs, 3).tubo(meio, fim, .045, .025, cs, 3);
      for (let k = 0; k < 3; k++) { const e = 1.35 + r() * .5, f = 1 - k * .24, b = [c * q * f, fim[1] - .5 + (k ? -.25 * k : 0), s * q * f], n = nor([c * .5, 1, s * .5]), g = 0.85 + r() * .3;
        m.carta(b, [-s * e, 0, c * e], [0, e * .8, 0], n, 2, [g, g, g]); m.carta([b[0] - c * e / 2, b[1] + .42, b[2] - s * e / 2], [-s * e, .1, c * e], [c * e, .22, s * e], n, 2, [g, g, g]); }
    }
    G.araucaria = m.fim();
  }
  { // folhosa de mata atlântica
    const m = new Malha(), cs = [.17, .13, .095]; m.tubo([0, -.3, 0], [.15, 3.2, .1], .24, .16, cs, 7);
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + r(); m.tubo([.15, 3.1, .1], [Math.cos(a) * 1.5, 5 + r(), Math.sin(a) * 1.5], .11, .05, cs, 4); }
    for (let i = 0; i < 46; i++) { const y = 1 - (i + .5) / 46 * 1.55, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, R = .72 + r() * .4, d = [Math.cos(a) * q, y, Math.sin(a) * q], b = [d[0] * 2.35 * R, 5.5 + d[1] * 1.9 * R, d[2] * 2.35 * R], e = 1.7 + r() * .7, g = r() * 6.28, L = [Math.cos(g) * e, (r() - .5) * .6, Math.sin(g) * e], A = nor([-Math.sin(g) * .7 * (r() - .3), 1, Math.cos(g) * .7 * (r() - .3)]).map(k => k * e), f = .62 + .45 * (y * .5 + .5) + r() * .12;
      m.carta(b.map((k, q) => k - A[q] / 2), L, A, nor([d[0], d[1] + .5, d[2]]), 0, [f, f, f * .95]); }
    G.folhosa = m.fim();
  }
  const frondes = (m, y, N, L, larg, cai, c0) => { for (let i = 0; i < N; i++) { const a = (i + r() * .5) / N * 6.283, c = Math.cos(a), s = Math.sin(a), l = L * (.8 + r() * .35), g = c0 * (.8 + r() * .4), w = [-s * larg, 0, c * larg], p1 = [c * .05, y, s * .05], v1 = [c * l * .5, l * .36, s * l * .5], v2 = [c * l * .52, -l * cai, s * l * .52], n = nor([c * .5, 1, s * .5]); m.carta(p1, w, v1, n, 1, [g, g, g], 0, .5); m.carta(p1.map((k, q) => k + v1[q]), w, v2, n, 1, [g, g, g], .5, 1); } };
  { const m = new Malha(); m.tubo([0, -.2, 0], [.08, 2.3, 0], .19, .15, [.09, .06, .045], 7); frondes(m, 2.3, 12, 2.6, 1.05, .16, 1.05); frondes(m, 2.35, 6, 1.7, .8, -.1, 1.2); G.xaxim = m.fim(); }
  { const m = new Malha(); frondes(m, 0, 8, 1.15, .5, .2, 1); G.samambaia = m.fim(); }
  { const m = new Malha(); for (let i = 0; i < 4; i++) { const a = i * .785 + r() * .3; m.carta([0, -.03, 0], [Math.cos(a) * .95, 0, Math.sin(a) * .95], [0, .72, 0], [0, 1, 0], 3); } G.capim = m.fim(); }
  const tufo = (k, N, R, H, E) => { const m = new Malha(); for (let i = 0; i < N; i++) { const a = i * 2.4, q = Math.sqrt(i / N) * R, d = [Math.cos(a) * q, H * (1 - (q / R) ** 2 * .6), Math.sin(a) * q], e = E * (.85 + r() * .3), g = r() * 6.28, f = .75 + r() * .35; m.carta([d[0], d[1] - e * .5, d[2]], [Math.cos(g) * e, 0, Math.sin(g) * e], [d[0] * .3, e, d[2] * .3], nor([d[0], 1, d[2]]), k, [f, f, f]); } return m.fim(); };
  G.moita = tufo(0, 9, .6, .75, 1.1); G.hortensia = tufo(5, 11, .7, .8, .95);
  { const m = new Malha(); m.tubo([0, -.2, 0], [.05, 1.9, 0], .15, .1, [.3, .33, .15], 7); for (let i = 0; i < 8; i++) { const a = i * 2.4 + r() * .4, c = Math.cos(a), s = Math.sin(a), l = 1.9 + r() * .7, w = [-s * .75, 0, c * .75], v1 = [c * l * .3, l * .55, s * l * .3], v2 = [c * l * .6, -.1 - r() * .5, s * l * .6], n = nor([c * .6, 1, s * .6]), p1 = [0, 1.8, 0]; m.carta(p1, w, v1, n, 6, [1, 1, 1], 0, .5); m.carta(p1.map((k, q) => k + v1[q]), w, v2, n, 6, [1, 1, 1], .5, 1); } G.bananeira = m.fim(); }
  return G;
}
