// Desenho do mundo: chão, água, mata, céu, chuva, portais.
import * as THREE from 'three';
import { DZ, TAIPA, passo, lerp, ruido, sorteio } from './terreno.js';
import * as Tex from './texturas.js';
import { mergeVertices, toCreasedNormals } from '../lib/BufferGeometryUtils.js';

let tx; export const texturas = () => tx || (tx = { chao: Tex.chao(), solo: Tex.solo(), ondas: Tex.ondas(), folhas: Tex.atlas() });
export const CLIMAS = {
  sol: { topo: '#3f7fc4', meio: '#a9cdea', baixo: '#e6ead9', sol: '#fff0d0', forca: 3.4, luz: 0.85, dir: [-0.55, 0.62, 0.35], neblina: '#c4d5d3', perto: 45, longe: 190, nuvem: 0.45, exp: 1.0 },
  praia: { topo: '#2f78c8', meio: '#9fcdf0', baixo: '#e4efee', sol: '#fff2d8', forca: 3.5, luz: 0.8, dir: [0.62, 0.5, 0.42], neblina: '#cfe0e4', perto: 90, longe: 340, nuvem: 0.36, exp: 0.86, chao: '#c9a878' },
  tarde: { topo: '#41639f', meio: '#e8b98c', baixo: '#f7cf98', sol: '#ffc27c', forca: 3.7, luz: 0.62, dir: [-0.72, 0.3, 0.5], neblina: '#e6c49c', perto: 70, longe: 320, nuvem: 0.5, exp: 0.92, chao: '#b98a58' },
  sertao: { topo: '#3f82c8', meio: '#b9d6ea', baixo: '#efe6cf', sol: '#fff0cc', forca: 3.8, luz: 0.8, dir: [-0.4, 0.75, 0.35], neblina: '#e0d6c0', perto: 60, longe: 230, nuvem: 0.25, exp: 0.92, chao: '#9a7248' },
  serra: { topo: '#4a86c6', meio: '#b4d0e6', baixo: '#e3e8e4', sol: '#fff0d6', forca: 3.3, luz: 0.85, dir: [0.5, 0.55, 0.45], neblina: '#cbd8dc', perto: 70, longe: 300, nuvem: 0.62, exp: 0.95, chao: '#6d6a3e' },
  cerrado: { topo: '#3a7cc6', meio: '#b6d2e8', baixo: '#efe4cd', sol: '#ffeecb', forca: 3.7, luz: 0.8, dir: [-0.5, 0.6, 0.4], neblina: '#dcd3c0', perto: 60, longe: 270, nuvem: 0.36, exp: 0.93, chao: '#7d5a38' },
  pantanal: { topo: '#3f86cc', meio: '#bcd9ea', baixo: '#f0ead6', sol: '#fff0d2', forca: 3.5, luz: 0.85, dir: [0.55, 0.5, 0.42], neblina: '#d6dccf', perto: 70, longe: 300, nuvem: 0.72, exp: 0.92, chao: '#6b6438' },
  amazonia: { topo: '#5c92c0', meio: '#bfd2d8', baixo: '#dde2d4', sol: '#fff2d6', forca: 3.3, luz: 0.92, dir: [0.42, 0.7, 0.4], neblina: '#b4c4ba', perto: 24, longe: 170, nuvem: 0.82, exp: 0.98 },
  jalapao: { topo: '#2c6cc0', meio: '#a6cdec', baixo: '#f0e6d2', sol: '#ffedc6', forca: 3.6, luz: 0.78, dir: [-0.62, 0.6, -0.34], neblina: '#dcd6c8', perto: 80, longe: 320, nuvem: 0.42, exp: 0.88, chao: '#a07c50' },
  neblina: { topo: '#7f8fa0', meio: '#d9bfa4', baixo: '#e8cfae', sol: '#ffc78a', forca: 2.6, luz: 0.8, dir: [0.75, 0.34, 0.5], neblina: '#cdb9a3', perto: 14, longe: 105, nuvem: 0.6, exp: 1.0 },
  noite: { topo: '#0a1220', meio: '#1d2c3d', baixo: '#33434d', sol: '#a9c0e0', forca: 0.7, luz: 0.85, dir: [-0.4, 0.6, 0.45], neblina: '#16212a', perto: 10, longe: 120, nuvem: 0.5, exp: 1.15 },
  chuva: { topo: '#4c5a63', meio: '#8b9a9e', baixo: '#a3adab', sol: '#dfe9ee', forca: 1.35, luz: 1.0, dir: [0.3, 0.85, -0.25], neblina: '#8f9c9b', perto: 12, longe: 98, nuvem: 0.95, exp: 1.05 },
};
const K = h => new THREE.Color(h);

// cor do chão de areia: seca clara com ondinha de vento, molhada escura e lisa, falésia em camadas
const AREIA = `
  float lj=length(cameraPosition-vW), pt=smoothstep(30.,5.,lj); vec2 uv=vW.xz; vec3 N0=normalize(vN);
  vec4 g1=texture2D(tTerra,uv/3.1), g2=texture2D(tTerra,uv/19.), O=texture2D(tMato,mat2(.985,-.17,.17,.985)*uv/vec2(3.4,1.9)+(g2.xy-.5)*.12), O2=texture2D(tMato,uv/vec2(31.,17.)+.3);
  float um=vTipo.x, wP=smoothstep(.35,.65,vTipo.y+(g1.a-.5)*.25), wM=0., wB=0., lee=vTipo.z*(1.-wP); O.xy=O.xy*2.-1.; O2.xy=O2.xy*2.-1.;
  float ga=0.; vec2 gn=vec2(0.); if(vTipo.w>.02&&pt>0.){ vec2 q=vec2(vW.x*7.5,vW.z*5.5); float zz=q.y+abs(fract(q.x)-.5)*1.5; ga=smoothstep(.12,.3,abs(fract(zz)-.5)); gn=vec2(sign(fract(q.x)-.5)*.6,1.)*(smoothstep(.1,.2,abs(fract(zz)-.5))-smoothstep(.2,.34,abs(fract(zz)-.5)))*sign(fract(zz)-.5); float k=vTipo.w*pt*mix(.45,.8,um); ga*=k; gn*=k; }
  float on=(1.-um)*(1.-lee*.85)*(1.-wP)*(1.-vTipo.w*.8)*smoothstep(.3,.6,g2.b+.18);
  vec3 c=mix(vec3(.6,.4,.195),vec3(.87,.65,.37),clamp(.45+(g2.b-.5)*1.1+(g1.b-.5)*.5+(O.b-.5)*on*1.1+(O2.b-.5)*on*.4,0.,1.)); c=mix(c,vec3(.74,.6,.42),lee*.5);
  // falésia: camadas de vermelho, laranja, creme e rosa
  float ca=vW.y*.9+(g2.a-.5)*1.6+(g1.a-.5)*.35; vec3 fa=mix(vec3(.46,.13,.05),vec3(.62,.27,.1),smoothstep(-.3,.6,sin(ca*1.7))); fa=mix(fa,vec3(.74,.52,.34),smoothstep(.62,.95,sin(ca*.83+1.3))); fa=mix(fa,vec3(.55,.22,.16),smoothstep(.75,1.,sin(ca*2.9+.4))*.6); fa*=.55+g1.a*.9; c=mix(c,fa,wP);
  c*=vTom*(1.-ga*.22); c*=mix(vec3(1.),vec3(.42,.4,.4),um*(1.-wP)); agua=smoothstep(.93,1.,um)*(1.-wP)*.55; altB=0.; um*=.9*(1.-wP);
  vec4 F=texture2D(tTerra,uv/.55); nW=vec3((O.xy*1.05+O2.xy*.35)*on*mix(.25,1.,pt)+(F.xy*2.-1.)*.16*pt+(g1.xy*2.-1.)*mix(.1,.75,wP)+(g2.xy*2.-1.)*.12*(1.-um)+gn*.5,0.)*(1.-agua); diffuseColor.rgb=c;`;

export class Mundo {
  constructor(terreno, render, leve) {
    this.leve = leve; // celular: chão com menos leituras de textura
    this.t = terreno; this.cena = new THREE.Scene(); this.clima = CLIMAS[terreno.def.clima];
    this.tempo = { value: 0 }; this.lixo = [];
    this.#ceu(render); this.#chao(); this.#pedras(); this.#agua(); this.#mata(); this.#objetos();
    this.caiu = { value: 1 }; if (terreno.def.clima === 'chuva') this.#chuva(); else if (terreno.eventos.some(e => e.t === 'chuvarada')) { this.#chuva(); this.caiu.value = 0; }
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
    this.cena.add(new THREE.HemisphereLight(c.meio, c.chao || '#6b4a2e', c.luz * 0.9));
    this.cena.fog = new THREE.Fog(c.neblina, c.perto, c.longe); this.cena.background = K(c.neblina);

    // serras no horizonte
    const g = new THREE.BufferGeometry(), pos = [], cor = [], ix = [], base = this.t.areia ? K(c.neblina).lerp(K(c.chao), 0.3) : K(c.neblina), dunas = this.t.areia, mar = this.t.def.praia, longe = dunas ? K(c.chao).lerp(K('#fff'), 0.25) : K(c.topo).lerp(K(c.chao && !dunas ? '#6d6a52' : '#2f4a3c'), 0.5);
    for (let k = 0; k < 3; k++) { const R = 395 - k * 25, N = 120, o = pos.length / 3, tom = base.clone().lerp(longe, [0.16, 0.3, 0.44][k] * (c.chao || this.t.def.clima === 'sol' ? 1 : 0.45));
      for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, q = i % N; const h = (dunas || this.t.def.chapada ? 0.3 : this.t.def.plano ? 0.13 : c.chao ? 0.6 : 1) * (mar && Math.cos(a) < 0.25 ? 0 : 1) * [78, 56, 34][k] * (0.62 + 0.55 * ruido(q / 7, k * 9, 5) * Math.min(1, Math.min(q, N - q) / 6) + 0.14 * ruido(q / 1.6, k * 5, 6) * Math.min(1, Math.min(q, N - q) / 3)); pos.push(Math.cos(a) * R, -60, Math.sin(a) * R, Math.cos(a) * R, h, Math.sin(a) * R); cor.push(base.r, base.g, base.b, tom.r, tom.g, tom.b); if (i < N) { const b = o + i * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.setIndex(ix);
    this.serras = new THREE.Mesh(this.guarda(g), this.guarda(new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide, depthWrite: false }))); this.serras.renderOrder = -9; this.serras.frustumCulled = false; this.cena.add(this.serras);

    if (this.t.def.chapada) { // chapada: mesa de topo reto, paredão de arenito em camadas e saia de mato embaixo
      const g = this.guarda(new THREE.BufferGeometry()), p = [], co = [], ix = [], N = 420, q = new THREE.Color(), rocha = K('#b5653a'), clara = K('#d9a06a'), mato = K('#6f6a3c'), V = [[-20, 0], [0.02, 0], [0.5, 0.35], [0.56, 0.5], [0.72, 0.56], [0.76, 0.64], [0.97, 0.7], [1, 0.8]], mesas = [[1.25, 0.3, 74], [1.78, 0.17, 60], [2.3, 0.12, 46], [0.62, 0.15, 50], [3.5, 0.28, 56], [4.55, 0.3, 62], [5.5, 0.2, 44], [0.05, 0.12, 36]];
      for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, w = i % N; let h = 0; for (const [c, l, al] of mesas) { let d = Math.abs(a - c); d = Math.min(d, Math.PI * 2 - d) + 0.03 * ruido(w / 5, c * 9, 4) + 0.012 * ruido(w / 1.4, c * 5, 7); h = Math.max(h, al * passo(l, l * 0.82, d)); }
        const gr = ruido(w / 2.1, 3, 8), luz = 0.72 + 0.34 * Math.max(0, -Math.cos(a) * dir.x - Math.sin(a) * dir.z) + 0.2 * gr; h = Math.max(0.5, h + 1.4 * ruido(w / 9, 5, 9));
        V.forEach(([f, r], v) => { const R = 352 + r * 26 + gr * 5 * (v > 1 ? 1 : 0); p.push(Math.cos(a) * R, v ? h * f : -30, Math.sin(a) * R); q.copy(v < 3 ? mato : v % 2 ? rocha : clara).multiplyScalar(v < 3 ? 0.9 + 0.1 * gr : luz); if (v === V.length - 1) q.copy(mato); q.lerp(base, v < 2 ? 0.6 : 0.3); co.push(q.r, q.g, q.b); if (v < V.length - 1 && i < N) { const k = i * V.length + v; ix.push(k, k + 1, k + V.length, k + 1, k + V.length + 1, k + V.length); } }); }
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(co, 3)); g.setIndex(ix);
      const m = new THREE.Mesh(g, this.guarda(new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }))); m.renderOrder = -8; m.frustumCulled = false; this.serras.add(m);
    }
    if (this.t.def.pico) { // pico do Cabugi: cone de vulcão antigo, sozinho no meio do sertão
      const g = this.guarda(new THREE.BufferGeometry()), p = [], co = [], ix = [], N = 72, V = 16, b = base.clone(), topo = longe.clone().lerp(K('#4c4638'), 0.55), som = topo.clone().multiplyScalar(0.72), n = new THREE.Vector3(), q = new THREE.Color();
      for (let v = 0; v <= V; v++) for (let i = 0; i <= N; i++) { const f = v / V, a = i / N * Math.PI * 2, w = i % N, R = 8 + 150 * (1 - f) ** 1.75 * (1 + 0.1 * ruido(w / 5, v / 4, 8)) + 5 * ruido(w / 2.2, v / 2, 9) * (1 - f), h = -8 + 104 * f - (f > 0.93 ? 3 * ruido(w / 6, 3, 4) : 0); p.push(Math.cos(a) * R, h, Math.sin(a) * R); n.set(Math.cos(a), 0.8, Math.sin(a)).normalize(); q.copy(som).lerp(topo, Math.max(0, n.dot(dir)) * 1.1 + 0.12 * ruido(w / 1.5, v / 3, 7)).lerp(b, 0.18 + 0.6 * (1 - f) ** 2); co.push(q.r, q.g, q.b); if (v < V && i < N) { const k = v * (N + 1) + i; ix.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2); } }
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(co, 3)); g.setIndex(ix);
      const m = new THREE.Mesh(g, this.guarda(new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }))); m.position.set(40, 0, 330); m.scale.set(1.05, 1.35, 1.05); m.renderOrder = -8; m.frustumCulled = false; this.serras.add(m);
    }
    const sol = this.sol = new THREE.DirectionalLight(c.sol, c.forca); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
    const S = sol.shadow.camera; S.left = S.bottom = -24; S.right = S.top = 24; S.near = 1; S.far = 130; sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.05; sol.shadow.radius = 3;
    this.cena.add(sol, sol.target);
  }

  #chao() {
    const { t } = this, { n, m, U, C } = t, LIN = 90; this.LIN = LIN; // 90 divide por 2 e por 3: os pedaços de longe pulam linhas e as bordas ainda casam
    this.pedacos = [];
    const T = texturas().solo;
    const mat = this.guarda(new THREE.MeshStandardMaterial({ roughness: 0.95, envMapIntensity: 0.8 })), molha = this.molha = { value: t.def.clima === 'chuva' ? 0.35 : t.def.clima === 'neblina' ? 0.12 : 0 };
    // tipo = quanto há de barro, pedra, mato e marca de pneu em cada vértice; a textura decide quem aparece em cada pixel pela altura
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, { tTerra: { value: T.terra }, tBarro: { value: T.barro }, tPedra: { value: T.pedra }, tMato: { value: T.mato }, uMolha: molha, uT: this.tempo }); if (t.areia) s.uniforms.tMato.value = T.areia;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 tipo; attribute vec3 tom; varying vec4 vTipo; varying vec3 vTom, vW, vN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTipo=tipo; vTom=tom; vW=position; vN=normal;');
      s.fragmentShader = (this.leve ? '#define LEVE\n' : '') + s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec4 vTipo; varying vec3 vTom, vW, vN; uniform sampler2D tTerra,tBarro,tPedra,tMato; uniform float uMolha,uT; float agua,altB; vec3 nW;
        // duas escalas giradas para não repetir o desenho
        vec4 am(sampler2D t, vec2 u){
        #ifdef LEVE
          vec4 l=texture2D(t,u); l.xy=(l.xy*2.-1.)*1.3; return l;
        #endif
          vec4 a=texture2D(t,u), b=texture2D(t,mat2(.8,-.6,.6,.8)*u*.37+.31); a.xy=a.xy*2.-1.; b.xy=mat2(.8,.6,-.6,.8)*(b.xy*2.-1.); return vec4(a.xy+b.xy*.55, a.z*.62+b.z*.38, a.w*.68+b.w*.32); }`)
        .replace('#include <map_fragment>', t.areia ? (t.def.laranja ? AREIA.replace('c*=vTom*(1.-ga*.22);', 'c*=mix(vec3(1.05,.68,.4),vec3(1.),wP)*vTom*(1.-ga*.22);') : AREIA) : `
        vec3 V=normalize(cameraPosition-vW); float lj=length(cameraPosition-vW), pt=smoothstep(26.,5.,lj);
        // paralaxe: o relevo do barro e da pedra tem fundo de verdade perto da câmera
        vec2 uv=vW.xz, dv=V.xz/max(V.y,.32); float mole=vTipo.x, pd=vTipo.y;
        
        #ifndef LEVE
        if(pt>0.&&(mole>.05||pd>.05)){ float e=(mole*.085+pd*.05)*pt; for(int i=0;i<3;i++){ float h=mole>pd?texture2D(tBarro,uv/1.7).a:texture2D(tPedra,uv/2.1).a; uv=vW.xz-dv*(.62-h)*e; } }
        #endif
        vec4 A=am(tTerra,uv/1.55), B=am(tBarro,uv/1.7), M=am(tMato,uv/1.3), P;
        vec3 pn=pow(abs(normalize(vN)),vec3(5.)); pn/=pn.x+pn.y+pn.z; P=am(tPedra,uv/2.1)*pn.y; if(pn.x>.03) P+=am(tPedra,vW.zy/2.1)*pn.x; if(pn.z>.03) P+=am(tPedra,vW.xy/2.1)*pn.z;
        float wB=smoothstep(.0,.3,mole*1.3-A.a*.55+B.a*.25-.02), wP=smoothstep(.36,.62,pd+(P.a-A.a)*.5), wM=smoothstep(.3,.62,vTipo.z+(M.a-A.a)*.7);
        // marca do pneu impressa no barro
        float ga=0.; vec2 gn=vec2(0.); if(vTipo.w>.02&&pt>0.){ vec2 q=vec2(vW.x*7.5,vW.z*5.5); float zz=q.y+abs(fract(q.x)-.5)*1.5; ga=smoothstep(.12,.3,abs(fract(zz)-.5)); gn=vec2(sign(fract(q.x)-.5)*.6,1.)*(smoothstep(.1,.2,abs(fract(zz)-.5))-smoothstep(.2,.34,abs(fract(zz)-.5)))*sign(fract(zz)-.5); float k=vTipo.w*pt*.75; ga*=k; gn*=k; }
        vec3 cTerra=mix(${t.def.seco ? 'vec3(.3,.16,.085),vec3(.6,.39,.235)' : 'vec3(.2,.088,.04),vec3(.47,.25,.135)'},A.b)*(.72+A.a*.5), cBarro=mix(vec3(.05,.021,.01),vec3(.25,.115,.056),B.b)*(.6+B.a*.7), cPedra=mix(vec3(.06,.05,.036),vec3(.52,.43,.31),P.b)*(.42+P.a*.95), cMato=mix(${t.def.seco ? 'vec3(.2,.145,.07),vec3(.42,.3,.15)' : t.def.pinus ? 'vec3(.12,.058,.024),vec3(.36,.2,.095)' : t.def.palha ? 'vec3(.19,.15,.055),vec3(.52,.4,.18)' : t.def.campo ? 'vec3(.13,.145,.04),vec3(.37,.33,.13)' : 'vec3(.065,.08,.026),vec3(.2,.14,.055)'},mix(.45,smoothstep(.1,.9,M.b),.35+.45*pt))*mix(1.,.68+M.a*.64,.4+.6*pt);
        cPedra=mix(cPedra,vec3(${t.def.seco ? '.22,.2,.13' : '.1,.13,.035'})*(.5+P.b),smoothstep(.62,.85,normalize(vN).y)*smoothstep(.52,.75,P.a*.5+am(tMato,uv/5.).a*.7)*.55*(1.-mole));
        ${{ minerio: 'cTerra=mix(vec3(.15,.032,.018),vec3(.43,.135,.07),A.b)*(.72+A.a*.5); cBarro=mix(vec3(.05,.011,.006),vec3(.26,.068,.034),B.b)*(.6+B.a*.7);', roxa: 'cTerra=mix(vec3(.12,.036,.02),vec3(.37,.15,.08),A.b)*(.72+A.a*.5); cBarro=mix(vec3(.036,.012,.007),vec3(.2,.075,.038),B.b)*(.6+B.a*.7);', preta: 'cTerra=mix(vec3(.1,.075,.05),vec3(.38,.3,.205),A.b)*(.72+A.a*.5); cBarro=mix(vec3(.012,.0105,.009),vec3(.115,.092,.07),B.b)*(.6+B.a*.7);', amarela: 'cTerra=mix(vec3(.2,.105,.045),vec3(.56,.36,.19),A.b)*(.72+A.a*.5); cBarro=mix(vec3(.05,.028,.013),vec3(.3,.175,.09),B.b)*(.6+B.a*.7);', areia: 'cTerra=mix(vec3(.5,.29,.135),vec3(.86,.58,.32),A.b)*(.82+A.a*.3); cBarro=mix(vec3(.03,.024,.018),vec3(.17,.13,.09),B.b)*(.6+B.a*.7);' }[t.def.solo] || ''}
        ${t.def.asfalto ? `{ vec4 g1=texture2D(tTerra,vW.xz/.33), g2=texture2D(tTerra,vW.xz/6.), g3=texture2D(tPedra,vW.xz/3.7); float tr=smoothstep(.09,.02,abs(fract(g3.b*1.7+g2.a*.6)-.5)); // capa de asfalto: brita aparecendo, trinca de jacaré e barro na beira
          cPedra=mix(vec3(.05,.05,.052),vec3(.16,.155,.15),g1.b*.6+g2.b*.4)*(.6+g1.a*.6); cPedra*=1.-tr*.55; cPedra=mix(cPedra,vec3(.3,.17,.09)*(.5+A.a*.6),smoothstep(.42,.72,g2.a*.6+g1.a*.3+tr*.15)*.7); P.xy=P.xy*.25+(g1.xy*2.-1.)*.5; }` : ''}
        ${t.def.quartzito ? `{ vec4 g2=texture2D(tTerra,(vW.xz+vW.y*.7)/5.), g1=texture2D(tTerra,vW.xz/.6); float ca=vW.y*2.6+(g2.a-.5)*2.2+(g1.a-.5)*.3; // quartzito: chapa clara, cinza e creme em folhas, com ferrugem e líquen
          cPedra=mix(vec3(.25,.23,.205),vec3(.62,.575,.5),clamp(g2.b*.75+(P.b-.5)*.6+.12,0.,1.))*(.5+P.a*.75); cPedra=mix(cPedra,vec3(.5,.32,.18)*(.5+P.a*.7),smoothstep(.62,.95,sin(ca))*.45); cPedra=mix(cPedra,vec3(.13,.13,.12),smoothstep(.58,.76,g1.a*.5+g2.a*.55)*.55*(1.-mole)); cPedra=mix(cPedra,vec3(.1,.1,.06),smoothstep(.12,.45,mole)*.6); }` : ''}
        ${t.def.basalto ? `{ vec4 g2=texture2D(tTerra,(vW.xz+vW.y*.7)/6.), g1=texture2D(tTerra,vW.xz/.7); float em=1.-smoothstep(.55,.9,normalize(vN).y), ca=vW.y*.085+(texture2D(tTerra,vW.xz/41.).a-.5)*1.1+(g2.a-.5)*.16, fx=smoothstep(.36,.47,abs(fract(ca)-.5))*(.4+g2.b*.8); // basalto: cinza-chumbo, camada de derrame e coluna na parede, líquen claro na chapa
          float co=texture2D(tMato,vec2((abs(normalize(vN).x)>abs(normalize(vN).z)?vW.z:vW.x)/9.+g2.a*.05,vW.y/47.)).a; cPedra=mix(vec3(.085,.085,.088),vec3(.31,.3,.285),clamp(g2.b*.7+(P.b-.5)*.6+.2,0.,1.))*(.55+P.a*.7); cPedra=mix(cPedra,cPedra*vec3(1.35,.95,.72),smoothstep(.5,.75,g2.a)*.6); cPedra=mix(cPedra,vec3(.42,.43,.36),smoothstep(.6,.78,g1.a*.55+g2.b*.5)*.5*(1.-em)*(1.-mole)); cPedra*=mix(1.,mix(.5,1.3,smoothstep(.25,.75,co))*(1.-.5*fx),em); cPedra=mix(cPedra,mix(vec3(.07,.1,.025),vec3(.2,.21,.07),P.b),em*smoothstep(.5,.72,g2.a*.6+P.a*.45)*.8); cPedra=mix(cPedra,vec3(.055,.075,.03),smoothstep(.12,.45,mole)*.65*(1.-em)); }` : ''}
        ${t.def.granito ? `{ vec4 g1=texture2D(tTerra,vW.xz/.42), g2=texture2D(tTerra,(vW.xz+vW.y*.6)/7.), g3=texture2D(tMato,vec2(vW.x/2.6,vW.z/9.+vW.y*.2)); float gr=g1.b*.55+g1.a*.45;
          cPedra=mix(vec3(.235,.175,.13),vec3(.47,.385,.31),clamp(.15+g2.b*.75+(P.b-.5)*.35,0.,1.))*(.72+gr*.55); cPedra=mix(cPedra,vec3(.11,.095,.08),smoothstep(.56,.8,g3.a*.6+g2.a*.45)*(.3+.45*smoothstep(1.,.8,normalize(vN).y))); cPedra=mix(cPedra,vec3(.5,.42,.17),smoothstep(.66,.8,g2.a)*.35); P.xy*=.35; }` : ''}
        vec3 c=mix(cTerra,cMato,wM); c=mix(c,cPedra,wP); c=mix(c,cBarro,wB); c*=vTom*(1.-ga*.3*(1.-wP));
        // água que empoça nos baixos do barro
        float um=clamp(vTipo.x*1.05+uMolha*(1.-wM*.6),0.,1.); altB=mix(mix(A.a,P.a,wP),B.a,wB)-ga*.1; agua=smoothstep(.0,.06,um*.47-altB-.03)*(1.-smoothstep(.12,.3,1.-normalize(vN).y)*.9)*(1.-wM);
        c*=mix(1.,.62,um*(1.-wB*.4)*(1.-agua)); c=mix(c,vec3(.085,.042,.021)*vTom,agua*.7);
        nW=vec3(mix(mix(mix(A.xy*.8,M.xy*.8,wM),P.xy*1.15,wP),B.xy*1.25,wB)+gn*.55,0.)*mix(.3,1.,pt)*(1.-agua);
        diffuseColor.rgb=c; `)
        .replace('#include <normal_fragment_maps>', 'vec3 wn=inverseTransformDirection(normal,viewMatrix); wn=normalize(mix(wn,vec3(0.,1.,0.),agua*.7)); wn=normalize(wn+vec3(nW.x,0.,nW.y)*mix(1.,.55,1.-wn.y)+vec3(0.,(1.-wn.y)*nW.y*.4,0.)); normal=normalize((viewMatrix*vec4(wn,0.)).xyz); { vec3 da=dFdx(wn), db=dFdy(wn); roughnessFactor=min(1.,sqrt(roughnessFactor*roughnessFactor+min(.45,(dot(da,da)+dot(db,db))*1.2))); }') // brilho vira aspereza onde o relevo é menor que o pixel: sem isso o chão chuvisca

        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.96,.74,wP),mix(.62,.3,smoothstep(.35,1.,um)),max(wB,um*.75*(1.-wM))); roughnessFactor=mix(roughnessFactor,.1,agua);')
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectSpecular*=mix(1.,.42,agua);'); // debaixo da mata a poça reflete copa, não céu aberto
    };
    mat.customProgramCacheKey = () => 'chao' + (t.areia ? t.def.laranja ? 'al' : 'a' : t.def.granito ? 'g' : t.def.seco ? 's' : '') + (t.def.basalto ? 'b' : '') + (t.def.quartzito ? 'q' : '') + (t.def.pinus ? 'p' : t.def.palha ? 'h' : t.def.campo ? 'c' : '') + (t.def.solo || '') + (t.def.asfalto ? 'A' : '');
    const ix = []; for (let i = 0; i < LIN; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j; ix.push(a, a + m, a + 1, a + 1, a + m, a + m + 1); }
    const indice = new THREE.BufferAttribute(new Uint16Array(ix), 1);
    const pula = s => { const o = []; for (let i = 0; i < LIN; i += s) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + s * m; o.push(a, b, a + 1, a + 1, b, b + 1); } return new THREE.BufferAttribute(new Uint16Array(o), 1); };
    this.indices = this.leve ? [indice, pula(2), pula(3)] : null;
    for (let i0 = 0; i0 < n - 1; i0 += LIN) {
      const nl = Math.min(LIN, n - 1 - i0) + 1, N = nl * m, g = this.guarda(new THREE.BufferGeometry());
      const p = new Float32Array(N * 3);
      for (let i = 0; i < nl; i++) for (let j = 0; j < m; j++) { const k = i * m + j, x = C[i0 + i] + U[j], z = (i0 + i) * DZ; p[k * 3] = x; p[k * 3 + 2] = z; }
      const at = (a, s) => { const b = new THREE.BufferAttribute(a, s); b.setUsage(THREE.DynamicDrawUsage); return b; };
      g.setAttribute('position', at(p, 3)); g.setAttribute('normal', at(new Float32Array(N * 3), 3)); g.setAttribute('tom', at(new Float32Array(N * 3), 3)); g.setAttribute('tipo', at(new Float32Array(N * 4), 4));
      if (nl === LIN + 1) g.setIndex(indice); else g.setIndex(ix.slice(0, (nl - 1) * (m - 1) * 6));
      const q = { g, i0, nl, meio: (i0 + LIN / 2) * DZ, nivel: 0 }; this.pedacos.push(q); this.#pinta(q, 0, nl - 1); g.computeBoundingSphere();
      const me = new THREE.Mesh(g, mat); me.receiveShadow = true; this.cena.add(me);
    }
  }
  // recalcula altura, normal e cor das linhas i0..i1 de um pedaço
  #pinta(q, a, b) {
    const { t } = this, { n, m, U, C, H, M, M0, W, P, larg } = t, A = q.g.attributes, p = A.position.array, nn = A.normal.array, co = A.tom.array, ti = A.tipo.array;
    const fogo = t.eventos.filter(e => e.t === 'queimada'), dv = t.trechos.filter(s => s.desvio), h = v => H[v] + M[v], PP = v => Math.max(0, P[v]);
    for (let r = a; r <= b; r++) {
      const i = q.i0 + r, hw = larg[i], ia = Math.max(0, i - 1), ib = Math.min(n - 1, i + 1);
      for (let j = 0; j < m; j++) {
        const v = i * m + j, k = r * m + j, k3 = k * 3; p[k3 + 1] = h(v);
        const ja = Math.max(0, j - 1), jb = Math.min(m - 1, j + 1);
        // tangentes: T1 ao longo da trilha (inclui o desvio lateral), T2 de lado
        const x1 = C[ib] - C[ia], y1 = h(ib * m + j) - h(ia * m + j), z1 = (ib - ia) * DZ, x2 = U[jb] - U[ja], y2 = h(i * m + jb) - h(i * m + ja);
        const nx = -z1 * y2, ny = z1 * x2, nz = x1 * y2 - y1 * x2, l = 1 / Math.hypot(nx, ny, nz); nn[k3] = nx * l; nn[k3 + 1] = ny * l; nn[k3 + 2] = nz * l;
        const au = Math.abs(U[j]), x = C[i] + U[j], z = i * DZ, w = W[v], out = au - hw;
        const seco = t.def.seco, mancha = ruido(x / 1.9, z / 1.9, 71) * 0.5 + 0.5, ds = dv.length && dv.find(s => z > s.z0 - 15 && z < s.z1 + 15), fora = Math.min(passo(-0.35 + mancha * 0.5, 0.5 + mancha * 0.9, out), ds ? passo(1.1 + mancha * 0.4, 1.9 + mancha * 0.8, Math.abs(U[j] * t.cos[i] - t.desvio(ds, z))) : 1);
        const un = U[j] * t.cos[i], meio = PP(v) || M0[v] > 0.07 ? 0 : (t.def.capim || 0) * Math.exp(-((un / 0.36) ** 2)) * passo(-0.6, 0.1, ruido(z / 8, 61, 5)) * 0.95, folha = passo(0.25, 0.8, ruido(x / 1.1, z / 1.4, 72)) * 0.45 * passo(0.7, 1.6, Math.abs(un)), verde = passo(-0.3, 0.5, ruido(x / 8, z / 8, 73)) * Math.max(fora, meio);
        const cavou = Math.max(0, M0[v] - M[v]), poco = passo(0.06, 0.2, M0[v]);
        const ing = passo(0.14, 0.4, 1 - ny * l) * (out < 6 ? 1 : 0.2), k4 = k * 4, c = 0.86 + mancha * 0.28;
        if (t.areia) { // umidade, falésia, queda da duna e marca de pneu
          const nv = t.nivelAgua(x, z), um = nv > -1e6 ? 1 - passo(0.04, 0.5, h(v) - nv) : 0; co[k3] = co[k3 + 1] = co[k3 + 2] = 0.93 + mancha * 0.14 - passo(0.05, 0.3, cavou) * 0.1; ti[k4] = um; ti[k4 + 1] = PP(v); ti[k4 + 2] = passo(0.32, 0.55, 1 - Math.max(0, ny * l) + 0.2 * (ny * l < 0.9 && !PP(v) ? 1 : 0)); ti[k4 + 3] = Math.min(1, passo(0.008, 0.05, cavou)); continue;
        }
        co[k3] = c * (1 - 0.42 * verde); co[k3 + 1] = c * (1 - 0.05 * mancha + 0.12 * verde); co[k3 + 2] = c * (1 - 0.08 * mancha - 0.2 * verde); if (seco) { const q = c * (1 - 0.12 * verde); co[k3] = q * 1.06; co[k3 + 1] = q; co[k3 + 2] = q * 0.9; }
        if (t.def.campo) { const q = c * (1 - 0.1 * verde); co[k3] = q * 1.02; co[k3 + 1] = q; co[k3 + 2] = q * 0.92; }
        if (t.def.granito || t.def.basalto || t.def.quartzito) { // pé de pedra escuro e barriga clara: dá volume ao bloco mesmo com o sol a pino
          let q = 0; for (const e of [2, 4]) { const a = Math.max(0, i - e) * m, b = Math.min(n - 1, i + e) * m, f = Math.max(0, j - e), g = Math.min(m - 1, j + e); q += (h(a + j) + h(b + j) + h(i * m + f) + h(i * m + g)) / 4 - h(v); } q = out < 6 ? Math.max(-0.16, Math.min(0.5, q * 2.6)) : 0; for (let e = 0; e < 3; e++) co[k3 + e] *= 1 - q; }
        if (t.arenal && P[v] >= 0) { // areia solta não é barro: clara e seca em cima, úmida e escura só na beira d'água, com capim ralo
          const nv = t.nivelAgua(x, z), um = nv > -1e6 ? 1 - passo(0.03, 0.4, h(v) - nv) : 0, q = (1 + 0.16 * W[v] * (1 - fora) - 0.22 * passo(0.03, 0.2, cavou) - 0.3 * um) * (PP(v) ? 1 : 1), ralo = passo(-0.45, 0.35, ruido(x / 5, z / 6, 74)); for (let e = 0; e < 3; e++) co[k3 + e] = Math.min(1.25, c * q * (e === 2 ? 0.96 : 1));
          for (const b of fogo) { const u = U[j] * b.l; if (Math.abs(z - b.z) < 10 && u > hw + 0.3 && u < 15) { const f = passo(10, 7, Math.abs(z - b.z) + mancha * 2) * passo(hw + 0.3, hw + 1.4, u + mancha * 0.6) * passo(15, 11, u + mancha * 3); for (let e = 0; e < 3; e++) co[k3 + e] *= 1 - 0.86 * f; } }
          ti[k4] = 0; ti[k4 + 1] = PP(v); ti[k4 + 2] = fora * (1 - ing * 0.6) * (0.25 + 0.75 * ralo) * (1 - um); ti[k4 + 3] = Math.min(1, passo(0.008, 0.05, cavou)); continue; }
        if (t.V[v]) { const q = 1 + (t.V[v] < 0 ? 0.6 : 0.45) * Math.max(-1, t.V[v]); for (let e = 0; e < 3; e++) co[k3 + e] *= q; } // a vala tem de se ver de longe: fundo úmido escuro e lombo de terra clara
        ti[k4] = Math.min(1, (poco * 0.95 + passo(0.32, 0.9, w) * 0.55 * (PP(v) ? 0.4 : 1) + passo(0.02, 0.2, cavou) * 0.4) * (1 - fora * 0.85));
        ti[k4 + 1] = PP(v) * (1 - poco); ti[k4 + 2] = Math.max(fora * (1 - ing * 0.6), meio, folha * (1 - PP(v))) * (1 - poco); ti[k4 + 3] = Math.min(1, passo(0.008, 0.05, cavou));
      }
    }
  }
  atualizaChao() {
    const { t } = this; if (t.sujo1 < 0) return;
    const a = Math.max(0, t.sujo0), b = Math.min(t.n - 1, t.sujo1), m = t.m; t.sujo0 = Infinity; t.sujo1 = -1;
    for (const q of this.pedacos) {
      const r0 = Math.max(0, a - q.i0), r1 = Math.min(q.nl - 1, b - q.i0); if (r0 > r1) continue;
      this.#pinta(q, r0, r1);
      for (const [k, s] of [['position', 3], ['normal', 3], ['tom', 3], ['tipo', 4]]) { const at = q.g.attributes[k]; at.clearUpdateRanges(); at.addUpdateRange(r0 * m * s, (r1 - r0 + 1) * m * s); at.needsUpdate = true; }
    }
  }

  // pedras de verdade por cima do relevo: a física usa a mesma posição, raio e altura
  #pedras() {
    const { t } = this, r = sorteio(t.def.semente * 9), T = texturas().solo;
    const mat = this.guarda(new THREE.MeshStandardMaterial({ roughness: 0.85, envMapIntensity: 0.65 })), umido = t.def.clima === 'chuva' ? 0.6 : 0.1 + t.def.molhado * 0.5; this.umido = { value: umido };
    mat.customProgramCacheKey = () => 'rocha' + (t.def.granito ? 'g' : t.def.basalto ? 'b' : t.def.quartzito ? 'q' : '');
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, { tPedra: { value: T.pedra }, tBarro: { value: T.barro }, uU: this.umido, uMu: { value: t.def.seco ? 0.12 : 0.8 } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO, vNo; varying float vY, vH, vE; varying vec3 vTi;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec4 q=instanceMatrix*vec4(position,1.); vO=q.xyz; vNo=normalize(mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)))); vE=length(instanceMatrix[1].xyz); vH=position.y; vY=vH*vE; vTi=vec3(fract(instanceMatrix[3].x*3.7),fract(instanceMatrix[3].z*5.3),0.); }');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO, vNo, vTi; varying float vY, vH, vE; uniform sampler2D tPedra,tBarro; uniform float uU,uMu; vec3 nR;')
        .replace('#include <map_fragment>', `vec3 n0=normalize(vNo), pn=pow(abs(n0),vec3(4.)); pn/=pn.x+pn.y+pn.z; vec3 o=vO/1.25+vTi*3.; vec4 a=texture2D(tPedra,o.zy), b=texture2D(tPedra,o.xz), c=texture2D(tPedra,o.xy), g=a*pn.x+b*pn.y+c*pn.z, d=texture2D(tPedra,o.xz*3.1+o.y);
          a.xy=a.xy*2.-1.; b.xy=b.xy*2.-1.; c.xy=c.xy*2.-1.; d.xy=d.xy*2.-1.; nR=vec3(d.x,0.,d.y)*.45*pn.y+vec3(0.,a.y,a.x)*pn.x+vec3(b.x,0.,b.y)*pn.y+vec3(c.x,c.y,0.)*pn.z;
          vec3 k=mix(vec3(.055,.053,.048),mix(vec3(.5,.45,.37),vec3(.43,.33,.235),vTi.x),smoothstep(.08,.85,g.b*.62+d.b*.38))*(.35+g.a*1.05);
          float mu=smoothstep(.45,.8,n0.y)*smoothstep(.42,.62,texture2D(tBarro,o.xz*.6).a*.55+g.a*.35+vTi.y*.18); k=mix(k,mix(vec3(.035,.055,.012),vec3(.13,.17,.04),d.b),mu*uMu);
          float su=smoothstep(min(.17,vE*.4),.0,vY-g.a*min(.14,vE*.3)); k=mix(k,mix(vec3(.1,.045,.02),vec3(.3,.15,.075),g.b),su*.9); ${t.def.granito ? 'k=mix(k*1.15,mix(vec3(.3,.235,.185),vec3(.58,.485,.4),vTi.x*.5+g.b*.5)*(.6+d.b*.6),.75);' : t.def.basalto ? 'k=mix(k,mix(vec3(.13,.128,.13),vec3(.36,.335,.3),vTi.x*.55+g.b*.45)*(.55+d.b*.7),.8);' : t.def.quartzito ? 'k=mix(k,mix(vec3(.3,.275,.24),vec3(.66,.6,.51),vTi.x*.5+g.b*.5)*(.55+d.b*.65),.8);' : ''} k*=vec3(1.1,1.,.84)*mix(1.,.62,uU)*mix(.5,1.,smoothstep(-.15,.4,vH)); diffuseColor.rgb=k;`)
        .replace('#include <normal_fragment_maps>', 'vec3 wn=normalize(n0+nR*mix(.6,1.2,smoothstep(26.,6.,length(vViewPosition)))); normal=normalize((viewMatrix*vec4(wn,0.)).xyz); { vec3 da=dFdx(wn), db=dFdy(wn); roughnessFactor=min(1.,sqrt(roughnessFactor*roughnessFactor+min(.45,(dot(da,da)+dot(db,db))*1.2))); }')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.88,.36,uU*(1.-mu))+su*.1;');
    };
    // três pedras-modelo: bola lascada por planos, sempre um pouco por dentro da medida da física
    const geo = [0, 1, 2].map(q => { const g = new THREE.IcosahedronGeometry(1, q === 2 ? 2 : 5), p = g.attributes.position, pl = []; for (let i = 0; i < 13; i++) { const y = r() * 1.5 - 0.5, a = r() * 6.283, h = Math.sqrt(Math.max(0, 1 - y * y)); pl.push([Math.cos(a) * h, Math.max(-1, Math.min(1, y)), Math.sin(a) * h, 0.8 + r() * 0.16]); }
      for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i), l = 1; for (const [a, b, c, d] of pl) { const e = (x * a + y * b + z * c); if (e > 0) l = Math.min(l, d / e); } l = l * 0.75 + 0.25 * Math.min(1, l) - Math.abs(ruido(x * 2.3 + q * 9, y * 2.3 + z * 1.9, 31)) * 0.045 - Math.abs(ruido(x * 6 + z * 2, y * 6 + q, 32)) * 0.02; p.setXYZ(i, x * l, y * l, z * l); }
      g.deleteAttribute('uv'); const h = mergeVertices(g, 1e-4); h.computeVertexNormals(); return this.guarda(toCreasedNormals(h, 0.5)); });
    const lotes = {}, poe = (g, x, y, z, a, b, c, giro) => { const k = g + '|' + Math.floor(z / 30); (lotes[k] ||= []).push([x, y, z, a, b, c, giro]); };
    for (const s of t.trechos) if (s.lista) for (const p of s.lista) { const x = t.centro(p.z) + p.u, i = Math.round(p.z / DZ); poe(r() * 2 | 0, x, t.E[i] - 0.03, p.z, p.r * 1.02, p.a + 0.035, p.r * 1.02, r() * 6.28); }
    for (const a of t.arvores) if (a.tipo === 'matacao') { const e = a.esc; poe(r() * 2 | 0, a.x, a.y + e * 0.3, a.z, e, e * (0.8 + r() * 0.3), e * (0.95 + r() * 0.2), a.giro); if (e > 1.1 && r() < 0.5) poe(r() * 2 | 0, a.x + e * 0.2, a.y + e * 1.32, a.z, e * 0.55, e * 0.42, e * 0.6, r() * 6.28); } // pedra equilibrada em cima
    for (const s of t.trechos) if (s.t === 'leito' && s.blocos) for (const p of s.blocos) { const x = t.centro(p.z) + p.u; poe(p.r < 0.4 ? r() * 2 | 0 : 0, x, t.altura(x + p.r * 1.15, p.z) - 0.05, p.z, p.r * 1.03, p.a + 0.03, p.r * 1.03, r() * 6.28); }
    for (const s of t.trechos) if (s.t === 'calcada') for (let iz = 0; iz * 0.56 < s.len; iz++) for (let iu = -4; iu <= 5; iu++) { const u = (iu + 0.5 - (iz & 1) * 0.5) * 0.62, z = s.z0 + (iz + 0.5) * 0.56, q = t.pedraDeCalcada(s, u, z); if (Math.abs(u) > 2.75 || q.falta) continue; const i = Math.round(z / DZ), x = t.centro(z) + u / t.cos[i]; poe(q.g < 0.5 ? 0 : 1, x + (q.g - 0.5) * 0.08, t.altura(x, z) - 0.15, z, 0.33 + q.h * 0.05, 0.19, 0.3 + q.g * 0.05, (q.g - 0.5) * 0.9); }
    if (t.def.taipa) for (const l of [1, -1]) for (let z = t.largada; z < t.chegada; z += 0.42) { const k = t.taipa(z, l); if (k < 0.2) continue; for (let y = 0; y < 3; y++) for (const q of [-1, 1]) { if (y * 0.3 > k * 0.95 || y === 2 && q > 0) continue; const zz = z + (y % 2) * 0.21 + r() * 0.1, cs = t.cos[Math.round(zz / DZ)], u = (l * (TAIPA + 0.12 * ruido(zz / 3, 51, t.def.semente)) + q * (0.24 - y * 0.05) * (y === 2 ? 0 : 1)) / cs, x = t.centro(zz) + u, base = t.altura(t.centro(zz) + l * (TAIPA - 0.75) / cs, zz); poe(r() * 2 | 0, x, base + 0.14 + y * 0.29, zz, 0.27 + r() * 0.07, 0.19 + r() * 0.05, 0.26 + r() * 0.08, r() * 6.28); } }
    // soltas: miúdas na trilha, maiores na beira e no rio
    const solta = (z, u, e) => { if (t.vazio(z, u) || t.def.varzea) return; const x = t.centro(z) + u, o = t.amostra(x, z, {}); if (o.m > 0.12) return; poe(e < 0.16 ? 2 : r() * 2 | 0, x, o.h + o.m - e * 0.2, z, e * (0.8 + r() * 0.5), e * (0.5 + r() * 0.35), e * (0.8 + r() * 0.5), r() * 6.28); };
    if (!t.areia) for (let z = 3; z < t.fim - 3; z += 0.42) { const hw = t.meia(z), l = r() < 0.5 ? -1 : 1, k = t.trecho(z).t; solta(z, (r() * 2 - 1) * hw, 0.018 + r() * r() * 0.045); if (r() < 0.5) solta(z, l * (hw + 0.3 + r() * 2.5), 0.05 + r() * r() * (k === 'pedras' || k === 'degraus' || k === 'matacoes' ? 0.6 : 0.22)); if (k === 'cascalho') for (let q = 0; q < (this.leve ? 9 : 18); q++) solta(z + r() * 0.42, (r() * 2 - 1) * (hw + 0.6), 0.025 + r() * r() * 0.07); if (['pedras', 'degraus', 'rio', 'ovos', 'matacoes', 'leito', 'laje'].includes(k)) for (let q = 0; q < 3; q++) solta(z + r() * 0.4, (r() * 2 - 1) * (hw + 1.5), 0.03 + r() * 0.055); if (k === 'rio' || k === 'leito') { solta(z, l * (k === 'rio' ? 3 : 5.5 + r() * 11), 0.15 + r() * 0.55); solta(z, -l * (3 + r() * 14), 0.1 + r() * 0.4); } }
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), Z = new THREE.Vector3(); this.rochas = [];
    for (const [k, l] of Object.entries(lotes)) { const im = new THREE.InstancedMesh(geo[+k[0]], mat, l.length); l.forEach(([x, y, z, a, b, c, g], i) => im.setMatrixAt(i, M.compose(V.set(x, y, z), Q.setFromAxisAngle(Y, g), Z.set(a, b, c)))); im.computeBoundingSphere(); im.castShadow = k[0] !== '2'; im.receiveShadow = true; this.cena.add(im); this.guarda(im); this.rochas.push({ im, z: (+k.split('|')[1] + 0.5) * 30, miuda: k[0] === '2' }); }
  }

  #agua() {
    const { t } = this, nm = texturas().ondas; this.aguaTempo = [];
    const faz = (cor, op, vel, esc, forca) => {
      const mat = this.guarda(new THREE.MeshStandardMaterial({ color: cor, transparent: true, opacity: op, roughness: 0.07, metalness: 0, normalMap: nm, normalScale: new THREE.Vector2(forca, forca), envMapIntensity: t.def.amazonia && op > 0.86 ? 0.5 : t.def.cristal ? 0.38 : 1 }));
      mat.onBeforeCompile = s => { s.uniforms.uT = this.tempo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float fundo; varying float vF;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=fundo;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT; varying float vF;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a*=mix(.0,1.,smoothstep(.0,.85,vF));').replace('#include <normal_fragment_maps>', `vec3 na=texture2D(normalMap,vNormalMapUv*${esc}+vec2(uT*${vel},uT*.02)).xyz*2.-1.; vec3 nb=texture2D(normalMap,vNormalMapUv*${esc}*.6+vec2(uT*${vel}*.7,-uT*.03)+.4).xyz*2.-1.; normal=normalize(vNormal+(viewMatrix*vec4(na.x+nb.x,0.,na.y+nb.y,0.)).xyz*normalScale.x);`); };
      mat.customProgramCacheKey = () => 'agua' + vel + esc; return mat;
    };
    const AM = t.def.amazonia, rio = t.def.cristal ? faz('#1fa596', 0.46, '.07', '1.', 0.09) : faz(AM ? '#1d160d' : '#4d5a48', AM ? 0.9 : 0.78, '.11', '1.', 0.16), poca = faz({ minerio: '#7a3420', roxa: '#6d3a24', preta: '#4a4236', amarela: '#86603a', areia: '#8a7657' }[t.def.solo] || '#7a4c2c', 0.82, '.006', '1.6', 0.03);
    const barrenta = t.trechos.some(s => s.agua) && faz({ minerio: '#6b2f1d', roxa: '#5c3220', preta: '#3d3830', amarela: '#765231' }[t.def.solo] || '#6a4529', 0.94, '.012', '1.1', 0.05);
    const tira = (z0, z1, y, l0, l1, mat) => {
      const dz = l1 - l0 > 60 ? 1.2 : 0.6, N = Math.max(2, Math.ceil((z1 - z0) / dz)), us = []; for (let u = l0; u < l1; u += Math.max(0.5, (Math.abs(u) - 8) * 0.45)) us.push(u); us.push(l1);
      const p = [], uv = [], no = [], ix = [], f = [], K = us.length;
      for (let i = 0; i <= N; i++) { const z = lerp(z0, z1, i / N), c = t.centro(z); us.forEach((l, k) => { const x = c + l; p.push(x, y, z); uv.push(x / 5, z / 5); no.push(0, 1, 0); f.push(Math.max(0, Math.min(1, (y - t.altura(x, z) + 0.015) / 0.12))); if (i < N && k < K - 1) { const a = i * K + k; ix.push(a, a + K, a + 1, a + 1, a + K, a + K + 1); } }); }
      const g = this.guarda(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(no, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('fundo', new THREE.Float32BufferAttribute(f, 1)); g.setIndex(ix);
      const me = new THREE.Mesh(g, mat); me.receiveShadow = true; me.renderOrder = 2; this.cena.add(me);
    };
    const corrente = faz('#4a6258', 0.42, '.13', '.9', 0.13), brejo = (t.def.varzea || t.trechos.some(s => s.t === 'ponte')) && faz(AM ? '#17120b' : t.def.solo === 'preta' ? '#4c5340' : '#3f4430', AM ? 0.88 : 0.62, '.008', '1.4', 0.035), lagoa = t.areia && faz(t.def.cristal ? '#1b9c98' : '#4aa79c', t.def.cristal ? 0.6 : 0.7, '.02', '1.', 0.07); if (t.def.praia) this.#mar();
    if (t.def.cristal) this.#cristal();
    for (const a of t.aguas) if (a.fonte) continue; else if (a.lagoa) tira(a.z0, a.z1, a.y, -44, 44, lagoa); else if (a.barrenta) tira(a.z0, a.z1, a.y, a.lado - a.larg, a.lado + a.larg, barrenta); else if (a.larg) tira(a.z0, a.z1, a.y, -a.larg, a.larg, a.brejo ? brejo : corrente); else if (!a.mar) tira(a.z0, a.z1, a.y, a.vala ? -9 : t.def.canion ? -9 : -148, a.vala ? 9 : 148, a.vala ? poca : rio);
    for (const a of t.pocas) tira(a.z0 - 3, a.z1 + 3, a.y, a.lado - a.larg / 2, a.lado + a.larg / 2, poca);
  }

  // fervedouro (nascente que borbulha areia branca e não deixa afundar) e peixinho no rio transparente
  #cristal() {
    const { t } = this, r = sorteio(t.def.semente * 13), mat = t.fontes.length && this.guarda(new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.08, normalMap: texturas().ondas, normalScale: new THREE.Vector2(0.1, 0.1) }));
    if (mat) mat.onBeforeCompile = s => { s.uniforms.uT = this.tempo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float fundo; attribute vec2 dd; varying float vF; varying vec2 vD;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=fundo; vD=dd;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT; varying float vF; varying vec2 vD;').replace('#include <color_fragment>', `float rr=length(vD), n1=texture2D(normalMap,vD*.35+vec2(0.,uT*.05)).x, n2=texture2D(normalMap,vD*.6-vec2(uT*.07,uT*.03)).y, bo=smoothstep(.42,.0,rr+(n1+n2-1.)*.55); // no meio a areia ferve
        diffuseColor.rgb=mix(mix(vec3(.1,.55,.5),vec3(.02,.33,.42),smoothstep(.3,1.6,vF)),vec3(.8,.87,.8),bo*.8); diffuseColor.a=smoothstep(.0,.22,vF)*mix(.68,.92,bo);`).replace('#include <normal_fragment_maps>', 'vec3 na=texture2D(normalMap,vD*1.1+uT*.02).xyz*2.-1.; normal=normalize(vNormal+(viewMatrix*vec4(na.x,0.,na.y,0.)).xyz*(.08+bo*.25));'); };
    for (const f of t.fontes) { const p = [], no = [], uv = [], fu = [], dd = [], ix = [], N = 40, A = 12; for (let i = 0; i <= A; i++) for (let k = 0; k <= N; k++) { const q = f.r * 1.28 * i / A, a = k / N * Math.PI * 2, x = f.x + Math.cos(a) * q, z = f.z + Math.sin(a) * q; p.push(x, f.y, z); no.push(0, 1, 0); uv.push(x / 5, z / 5); fu.push(Math.max(0, f.y - t.altura(x, z))); dd.push(Math.cos(a) * i / A, Math.sin(a) * i / A); if (i < A && k < N) { const b = i * (N + 1) + k; ix.push(b, b + 1, b + N + 1, b + 1, b + N + 2, b + N + 1); } }
      const g = this.guarda(new THREE.BufferGeometry()); for (const [k, a, s] of [['position', p, 3], ['normal', no, 3], ['uv', uv, 2], ['fundo', fu, 1], ['dd', dd, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.setIndex(ix); const m = new THREE.Mesh(g, mat); m.renderOrder = 2; this.cena.add(m); }
    const rios = t.trechos.filter(s => s.t === 'rio' || s.t === 'lagoa'); if (!rios.length) return; const L = [];
    for (const s of rios) for (let k = 0; k < 5; k++) { const z = lerp(s.z0, s.z1, 0.25 + r() * 0.5), u = (r() < 0.5 ? -1 : 1) * (2.5 + r() * 9), dir = r() * 6.28; for (let i = 0; i < 7; i++) { const x = t.centro(z) + u + (r() - 0.5) * 1.6, zz = z + (r() - 0.5) * 1.6, n = t.nivelAgua(x, zz), y = t.altura(x, zz); if (n - y < 0.2) continue; L.push([x, lerp(y, n, 0.45), zz, dir + (r() - 0.5) * 0.5, 0.7 + r() * 0.6]); } } if (!L.length) return;
    const g = this.guarda(new THREE.SphereGeometry(1, 8, 6)); g.scale(0.018, 0.035, 0.11); const pele = this.guarda(new THREE.MeshStandardMaterial({ color: '#4b5a52', roughness: 0.4 })); pele.onBeforeCompile = s => { s.uniforms.uT = this.tempo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ float f=instanceMatrix[3].x*3.+instanceMatrix[3].z; transformed.x+=sin(uT*9.+f+position.z*22.)*.02*(.3+position.z*-4.); transformed.z+=sin(uT*.6+f)*.7; }'); };
    const im = new THREE.InstancedMesh(g, pele, L.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); L.forEach(([x, y, z, a, e], i) => im.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), Q.setFromAxisAngle(Y, a), new THREE.Vector3(e, e, e)))); im.computeBoundingSphere(); im.boundingSphere.radius += 1; this.cena.add(im); this.guarda(im);
  }
  // mar: cor pela fundura, espuma na beira e linhas de onda chegando
  #mar() {
    const { t } = this, y = t.mar, us = [], p = [], f = [], ix = [], no = [], uv = []; for (let u = 32; u > -248; u -= u > -34 ? 1.1 : Math.max(1.1, (-u - 34) * 0.22 + 1.1)) us.unshift(u); const N = Math.ceil(t.fim / 1.8), K = us.length;
    for (let i = 0; i <= N; i++) { const z = Math.min(i * 1.8, t.fim - 0.1), c = t.centro(z); us.forEach((u, k) => { const x = c + u; p.push(x, y, z); no.push(0, 1, 0); uv.push(x / 9, z / 9); f.push(y - t.altura(x, z)); if (i < N && k < K - 1) { const a = i * K + k; ix.push(a, a + K, a + 1, a + 1, a + K, a + K + 1); } }); }
    const g = this.guarda(new THREE.BufferGeometry()); for (const [k, a, s] of [['position', p, 3], ['normal', no, 3], ['uv', uv, 2], ['fundo', f, 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.setIndex(ix);
    const mat = this.guarda(new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.16, normalMap: texturas().ondas, envMapIntensity: 0.9 }));
    mat.onBeforeCompile = s => { s.uniforms.uT = this.tempo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float fundo; varying float vF; varying vec2 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=fundo; vP=position.xz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT; varying float vF; varying vec2 vP; float esp;').replace('#include <color_fragment>', `
        vec3 r1=texture2D(normalMap,vP/7.+vec2(uT*.03,uT*.02)).xyz, r2=texture2D(normalMap,vP/23.-vec2(uT*.012,0.)).xyz; float ru=(r1.x+r1.y-1.)*.9, rg=(r2.x+r2.y-1.);
        float d=vF+.05*sin(uT*.7+vP.y*.05)+rg*.12, fase=vF*.62+uT*.16+rg*.7+sin(vP.y*.03)*.4, cr=fract(fase), qb=smoothstep(3.4,.5,vF);
        esp=smoothstep(.16,.0,abs(d-.05)+ru*.12)+qb*smoothstep(.72,.98,cr)*smoothstep(.15,-.45,ru-qb*.35)*smoothstep(.05,.3,d); esp=clamp(esp,0.,1.);
        diffuseColor.rgb=mix(mix(vec3(.16,.42,.38),vec3(.03,.25,.3),smoothstep(.1,1.6,d)),vec3(.012,.12,.2),smoothstep(1.4,4.8,d)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.88),esp); diffuseColor.a=max(smoothstep(-.02,.1,d)*mix(.42,.97,smoothstep(.1,1.8,d)),esp*.85*smoothstep(-.06,.02,d));`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.16,.9,esp);').replace('#include <normal_fragment_maps>', 'normal=normalize(vNormal+(viewMatrix*vec4((r1.x-.5)*.34+(r2.x-.5)*.3,0.,(r1.y-.5)*.34+(r2.y-.5)*.3,0.)).xyz);'); };
    const me = new THREE.Mesh(g, mat); me.receiveShadow = true; me.renderOrder = 2; this.cena.add(me);
    const fundo = new THREE.Mesh(this.guarda(new THREE.PlaneGeometry(1600, t.fim + 1000)), this.guarda(new THREE.MeshStandardMaterial({ color: '#1f5f78', roughness: 0.3 }))); fundo.rotation.x = -Math.PI / 2; fundo.position.set(-240, y - 0.75, t.fim / 2); this.cena.add(fundo);
  }

  #mata() {
    const { t } = this, r = sorteio(t.def.semente * 5);
    const mat = this.guarda(new THREE.MeshStandardMaterial({ map: texturas().folhas, alphaTest: 0.4, alphaToCoverage: true, vertexColors: true, side: THREE.DoubleSide, roughness: 0.85, envMapIntensity: 0.8 }));
    mat.onBeforeCompile = s => {
      s.uniforms.uT = this.tempo;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n float ba=min(position.y,6.)*.012; transformed.x+=sin(uT*1.3+instanceMatrix[3].x*.7+position.z)*ba; transformed.z+=cos(uT*1.1+instanceMatrix[3].z*.6+position.x)*ba;\n#endif');
      // folha vista por trás continua com a normal da copa (nada de lado preto)
      s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;')
        // galho colado na câmera se desfaz em pontinhos em vez de tapar a vista
        .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\n{ float dc=length(vViewPosition); if(dc<3.4&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>smoothstep(1.4,3.4,dc)) discard; }');
    };
    const geos = this.geosMata = modelosMata(); this.matMata = mat; for (const g of Object.values(geos)) this.guarda(g);
    const itens = {}; const TROCA = t.def.seco ? { samambaia: 'galhos', hortensia: 'capim', bananeira: 'galhos', taquara: null, caida: null } : t.def.amazonia ? { hortensia: 'bananeira' } : {}; const poe = (tipo, x, y, z, e, g, c, inc = 0) => { if (tipo in TROCA) tipo = TROCA[tipo]; if (!tipo) return; const k = tipo + '|' + Math.floor(z / 45); (itens[k] || (itens[k] = [])).push([x, y, z, e, g, c, inc]); };
    for (const a of t.arvores) if (a.tipo !== 'matacao') poe(a.tipo !== 'xaxim' && Math.abs(a.u) > (a.tipo === 'pinus' ? 7 : this.leve ? 9 : 13) ? a.tipo + 'L' : a.tipo, a.x, a.y, a.z, a.esc, a.giro, 0.82 + r() * 0.36, (r() - 0.5) * 0.08);
    const serra = t.def.clima !== 'neblina' && !t.def.amazonia, seca = t.def.seco || t.areia;
    if (t.areia) for (let z = 1; z < t.fim - 1; z += 0.16) { // mato rasteiro em manchas, que segura a areia
      const l = r() < 0.5 ? -1 : 1, u = l * (t.meia(z) + 0.6 + r() * r() * 55), x = t.centro(z) + u, i = Math.round(z / DZ), v = i * t.m + t.coluna(u); if (t.P[v] || t.W[v] < 0.2 || ruido(x / 11, z / 13, 41) < (t.def.verde ? 0.02 : t.def.praia ? 0.12 : 0.34)) continue; const y = t.altura(x, z); if (y < t.nivelAgua(x, z) + 0.9) continue; poe(r() < 0.72 ? 'capim' : 'moita', x, y - 0.06, z, 0.35 + r() * 0.5, r() * 6.28, 0.75 + r() * 0.4); }
    else for (let z = 1; z < t.fim - 1; z += this.leve ? 0.12 : 0.085) {
      const l = r() < 0.5 ? -1 : 1, u = l * (t.meia(z) + 0.15 + Math.pow(r(), 1.6) * 19), x = t.centro(z) + u, y = t.altura(x, z);
      if (t.vazio(z, u, 0.3) || t.noRio(x, z, 0.1) || t.def.taipa && Math.abs(Math.abs(u) * t.cos[Math.round(z / DZ)] - TAIPA) < 0.5 || t.def.basalto && t.P[Math.round(z / DZ) * t.m + t.coluna(u)] || t.def.granito && (r() < 0.45 || t.P[Math.round(z / DZ) * t.m + t.coluna(u)])) continue;
      if (t.def.pinus && r() < 0.62) continue; const perto = Math.abs(u) - t.meia(z), k = r(), zona = ruido(z / 16, l * 3, 4);
      if (perto > 0.6 && u > 0 && perto < 7 && Math.abs(z - t.largada - 3) < 10) continue; // clareira para a câmera do menu
      let tipo = perto < 1.1 ? 'capim' : k < 0.42 ? 'capim' : k < 0.82 ? 'samambaia' : 'moita';
      if (perto > 0.9 && perto < 4 && serra && zona > 0.62 && k > 0.45) tipo = 'hortensia';
      if (Math.abs(z - t.rancho.z) < 4 && Math.abs(u - t.rancho.u) < 4) continue;
      if (t.def.campo) tipo = k > 0.985 ? 'moita' : 'capim';
      if (perto > 2.2 && !t.def.basalto && !serra && zona > 0.25 && k > 0.8) tipo = 'bananeira';
      poe(tipo, x, y - 0.05, z, (tipo === 'capim' ? 0.45 : 0.7) + r() * 0.65 + (perto > 7 ? 0.35 : 0), r() * 6.28, 0.6 + r() * 0.5);
    }
    if (t.def.campo) for (let z = 2; z < t.fim - 2; z += this.leve ? 0.1 : 0.05) { // o pasto continua longe do caminho
      const u = (r() < 0.5 ? -1 : 1) * (t.meia(z) + 1 + r() * 42), x = t.centro(z) + u; if (t.vazio(z, u, 0.3) || t.noRio(x, z, 0.1) || t.P[Math.round(z / DZ) * t.m + t.coluna(u)]) continue; poe('capim', x, t.altura(x, z) - 0.06, z, 0.5 + r() * 0.6, r() * 6.28, 0.6 + r() * 0.5); }
    for (const s of t.trechos) if (s.t === 'banhado') for (let k = 0; k < s.len * (this.leve ? 16 : 26); k++) { // junco: fecha dos lados e fica ralo no caminho
      const z = s.z0 - 1 + r() * (s.len + 2), u = (r() < 0.5 ? -1 : 1) * (r() < 0.035 ? r() * 2.4 : 4.1 + r() ** 1.4 * 32), x = t.centro(z) + u; if (Math.abs(u) > 3.2 && ruido(x / 6, z / 6, 77) < -0.05) continue; const y = t.altura(x, z); if (y < s.e0 - 0.6) continue; poe('junco', x, y - 0.1, z, (Math.abs(u) < 3 ? 0.4 : Math.abs(u) < 5.5 ? 0.62 : 0.85) + r() * 0.4, r() * 6.28, 0.7 + r() * 0.5); }
    // capim no meio da estrada, entre os dois trilhos de roda
    if (!t.areia) for (let z = t.largada - 14; z < t.fim - 4; z += 0.2) { const s = t.trecho(z); if (s.t !== 'livre' || r() > (t.def.capim || 0) * passo(-0.6, 0.1, ruido(z / 8, 61, 5))) continue; const x = t.centro(z) + (r() - 0.5) * 0.45, o = t.amostra(x, z, {}); if (o.m > 0.07 || o.duro) continue; poe('capim', x, o.h - 0.04, z, 0.16 + r() * 0.2, r() * 6.28, 0.7 + r() * 0.35); }
    // taquaral: touceiras que se fecham por cima do caminho
    if (!t.areia && !t.def.campo && !t.def.pinus) for (let z = t.largada + 14; z < t.fim - 6; z += 2.1) for (const l of [-1, 1]) { if (ruido(z / 15, l * 5, t.def.semente) < 0.18 || r() < 0.35) continue; const u = l * (t.meia(z) + 1.5 + r() * 2.2), x = t.centro(z) + u; if (t.noRio(x, z, 0.1) || Math.abs(z - t.chegada) < 14) continue; poe('taquara', x, t.altura(x, z) - 0.1, z, 0.8 + r() * 0.45, l > 0 ? Math.PI : 0, 0.8 + r() * 0.35, (r() - 0.5) * 0.12); }
    // árvore caída, com musgo, na beira
    if (!t.areia && !t.def.campo && !t.def.pinus) for (let z = t.largada + 20; z < t.chegada; z += 17 + r() * 16) { const l = r() < 0.5 ? -1 : 1, x = t.centro(z) + l * (t.meia(z) + 4 + r() * 3); if (!t.noRio(x, z, 0.2)) poe('caida', x, t.altura(x, z) + 0.05, z, 0.7 + r() * 0.6, r() * 6.28, 0.8 + r() * 0.3); }
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), Z = new THREE.Vector3(), cor = new THREE.Color(); this.moitas = [];
    for (const [k, l] of Object.entries(itens)) {
      const tipo = k.split('|')[0], im = new THREE.InstancedMesh(geos[tipo], mat, l.length);
      l.forEach(([x, y, z, e, g, c, inc], i) => { E.set(inc, g, inc); M.compose(V.set(x, y, z), Q.setFromEuler(E), Z.set(e, e, e)); im.setMatrixAt(i, M); im.setColorAt(i, t.arenal && tipo === 'capim' ? cor.setRGB(c * 2.9, c * (1.45 + (i % 7) * 0.07), c * 0.62) : t.arenal && tipo === 'moita' ? cor.setRGB(c * 1.7, c * 1.15, c * 0.8) : t.def.palha && tipo === 'capim' ? cor.setRGB(c * 2.1, c * (1.18 + (i % 7) * 0.06), c * 0.62) : seca && (tipo === 'capim' || tipo === 'moita') ? t.areia ? cor.setRGB(c * 1.6, c * (1.35 + (i % 7) * 0.05), c * 0.95) : tipo === 'moita' ? cor.setRGB(c * 1.9, c * (0.95 + (i % 7) * 0.05), c * 0.85) : cor.setRGB(c * 2.5, c * (1.35 + (i % 7) * 0.05), c * 0.95) : t.def.campo && tipo === 'capim' ? cor.setRGB(c * 1.4, c * (1.02 + (i % 7) * 0.05), c * 0.62) : cor.setRGB(c, c * (0.94 + (i % 7) * 0.02), c * 0.92)); });
      im.computeBoundingSphere(); im.castShadow = ['araucaria', 'folhosa', 'araucariaL', 'folhosaL', 'xaxim', 'bananeira', 'hortensia', 'moita', 'taquara', 'caida', 'galhos', 'mandacaru', 'mandacaruL', 'coqueiro', 'coqueiroL', 'carnauba', 'carnaubaL', 'juazeiro', 'juazeiroL', 'preguica', 'preguicaL', 'pinus', 'pinusL', 'ipe', 'ipeL', 'piuva', 'piuvaL', 'alta', 'altaL', 'sumauma', 'sumaumaL', 'castanheira', 'castanheiraL', 'acai', 'acaiL', 'babacu', 'babacuL', 'embauba', 'embaubaL', 'buriti', 'buritiL', 'torta', 'tortaL'].includes(tipo); im.receiveShadow = true;
      this.cena.add(im); this.guarda(im); this.moitas.push({ im, z: (+k.split('|')[1] + 0.5) * 45, baixo: ['capim', 'samambaia', 'moita', 'hortensia', 'junco'].includes(tipo) });
    }
  }

  #objetos() {
    const { t } = this, casca = this.guarda(new THREE.MeshStandardMaterial({ color: '#6b4c33', roughness: 0.9 })), tabua = this.guarda(new THREE.MeshStandardMaterial({ color: '#8c7152', roughness: 0.85, map: texturas().chao.cor }));
    const cil = this.guarda(new THREE.CylinderGeometry(1, 1, 1, 10)), cubo = this.guarda(new THREE.BoxGeometry(1, 1, 1));
    const bota = (g, m, p, s, rot) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.scale.set(...s); if (rot) o.rotation.set(...rot); o.castShadow = o.receiveShadow = true; this.cena.add(o); return o; };
    const raiz = this.guarda(new THREE.MeshStandardMaterial({ color: '#4a3524', roughness: 0.95 }));
    for (const a of t.troncos) { const o = bota(cil, a.raiz ? raiz : casca, [a.x, a.y, a.z], [a.r, a.len, a.r]); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(a.cx, a.inc, a.cz).normalize()); if (a.raiz) o.castShadow = false; }
    for (const a of t.pranchas) { if (a.ponte) continue; bota(cubo, tabua, [a.x, a.y - 0.06, (a.z0 + a.z1) / 2], [a.meia * 2, 0.12, a.z1 - a.z0]); for (let z = a.z0 + 0.6; z < a.z1; z += 1.2) bota(cubo, casca, [a.x, a.y + 0.004, z], [a.meia * 1.9, 0.02, 0.09]); }
    this.#extras(cil, cubo, bota, casca, tabua); const pq = t.pranchas.filter(a => !a.ponte); for (let k = 0; k < pq.length; k += 2) { const a = pq[k], b = pq[k + 1]; for (let z = a.z0 + 2; z < a.z1; z += 3.4) bota(cil, casca, [(a.x + b.x) / 2, a.y - 0.24, z], [0.13, 2.6, 0.13], [0, 0, Math.PI / 2]); }
    // placa de tábua pintada à mão
    const placa = (G, texto, x, y, z, w = 1.5) => {
      const c = document.createElement('canvas'); c.width = 768; c.height = 192; const g = c.getContext('2d'), r = sorteio(texto.length); g.fillStyle = '#7d6244'; g.fillRect(0, 0, 768, 192); for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? '40,28,16' : '190,160,120'},${0.08 + r() * 0.16})`; g.lineWidth = 1 + r() * 3; const y = r() * 192; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(250, y + r() * 14 - 7, 500, y + r() * 14 - 7, 768, y); g.stroke(); }
      g.fillStyle = '#f3ecd8'; g.textAlign = 'center'; g.textBaseline = 'middle'; let t = 92; do g.font = `700 ${t -= 4}px 'Saira Semi Condensed', Arial, sans-serif`; while (g.measureText(texto).width > 700); g.fillText(texto, 384, 100);
      const T = this.guarda(new THREE.CanvasTexture(c)); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 4; const f = new THREE.Mesh(this.guarda(new THREE.BoxGeometry(w, w / 4, 0.05)), this.guarda(new THREE.MeshStandardMaterial({ map: T, roughness: 0.85 }))); f.position.set(x, y, z); f.rotation.set(0, Math.PI, 0.03); f.castShadow = true; G.add(f);
    };
    // porteira aberta, com mourão e cerca de arame que some no mato
    const arame = this.guarda(new THREE.MeshStandardMaterial({ color: '#8d9190', roughness: 0.5, metalness: 0.6 })), vt = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    const entre = (G, m, a, b, e) => { const o = new THREE.Mesh(cil, m); vt.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); o.scale.set(e, vt.length(), e); o.quaternion.setFromUnitVectors(up, vt.normalize()); o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.castShadow = e > 0.02; G.add(o); };
    const porteira = (z, texto) => {
      const x = t.centro(z), y0 = t.altura(x, z), a = Math.atan2(t.centro(z + 1) - t.centro(z - 1), 2), hw = Math.max(1.9, t.meia(z) * 0.95) + 0.35, G = new THREE.Group(), ch = (u, w = 0) => t.altura(x + u * Math.cos(a) + w * Math.sin(a), z - u * Math.sin(a) + w * Math.cos(a)) - y0; G.position.set(x, y0, z); G.rotation.y = a;
      for (const s of [-1, 1]) { entre(G, casca, [s * hw, ch(s * hw) - 0.4, 0], [s * hw, ch(s * hw) + 1.65, 0], 0.13); if (t.areia) continue; let u0 = s * hw, q0 = ch(u0); for (let k = 1; k < 6; k++) { const u = s * (hw + k * 2.1), q = ch(u); entre(G, casca, [u, q - 0.3, 0], [u, q + 1.15, 0], 0.06); for (const h of [0.35, 0.7, 1.05]) entre(G, arame, [u0, q0 + h, 0], [u, q + h, 0], 0.008); u0 = u; q0 = q; } }
      if (!t.areia) { const q = ch(hw, 0.2) + 0.25, L = 2.7, d = w => [hw + 0.25 + 0.35 * w, 0.2 + w * L]; for (let k = 0; k < 5; k++) { const [a0, b0] = d(0), [a1, b1] = d(1), o = new THREE.Mesh(cubo, tabua); o.scale.set(0.035, 0.11, L); o.position.set((a0 + a1) / 2, q + k * 0.24, (b0 + b1) / 2); o.rotation.y = Math.atan2(a1 - a0, b1 - b0); o.castShadow = true; G.add(o); } entre(G, tabua, [d(0)[0], q, d(0)[1]], [d(1)[0], q + 0.96, d(1)[1]], 0.04); entre(G, tabua, [d(1)[0], q - 0.05, d(1)[1]], [d(1)[0], q + 1.02, d(1)[1]], 0.045); } else entre(G, casca, [-hw, ch(-hw) + 1.6, 0], [-hw - 1.9, ch(-hw - 1.9) + 1.6, 0], 0.05);
      placa(G, texto, -hw - 0.95, ch(-hw - 0.95) + 1.55, -0.1); this.cena.add(G);
    };
    porteira(t.largada + 13, t.def.nome); porteira(t.chegada, t.def.fim || 'Rancho');
    { // rancho de tábua no fim da picada
      const R = t.rancho, x = t.centro(R.z) + R.u, y = Math.max(...[[-2, -2], [2, -2], [-2, 2], [2, 2]].map(q => t.altura(x + q[0], R.z + q[1]))), G = new THREE.Group(); G.position.set(x, y, R.z); G.rotation.y = R.u > 0 ? -0.35 : 0.35; const zinco = this.guarda(new THREE.MeshStandardMaterial(t.areia ? { color: '#9a7f4e', roughness: 1, map: texturas().chao.cor } : { color: '#8f8579', roughness: 0.55, metalness: 0.5 })), escuro = this.guarda(new THREE.MeshStandardMaterial({ color: '#17120d', roughness: 1 }));
      const cx = (m, p, s, rz = 0) => { const o = new THREE.Mesh(cubo, m); o.position.set(...p); o.scale.set(...s); o.rotation.z = rz; o.castShadow = o.receiveShadow = true; G.add(o); }; for (const a of [-2, 2]) for (const b of [-1.7, 1.7]) cx(casca, [a, -0.8, b], [0.25, 2.2, 0.25]);
      cx(tabua, [0, 1.45, 0], [4.2, 2.4, 3.6]); for (let k = -10; k <= 10; k++) for (const b of [-1.81, 1.81]) cx(casca, [k * 0.2, 1.45, b], [0.02, 2.4, 0.012]); for (const s of [-1, 1]) cx(zinco, [s * 1.25, 3.1, 0], [2.75, 0.05, 4.6], -s * 0.42); cx(escuro, [-0.9, 1.15, -1.83], [0.85, 1.8, 0.03]); cx(escuro, [0.95, 1.6, -1.83], [0.9, 0.8, 0.03]); this.cena.add(G);
    }
    if (t.areia) this.#praia(cil, cubo, bota, casca); if (t.def.bichos) this.#bichos(cil); if (t.def.canion) this.#canion();
    // fita laranja marcando a trilha, como nos encontros de jipe
    const fita = this.guarda(new THREE.MeshStandardMaterial({ color: '#ff5a14', roughness: 0.6, side: THREE.DoubleSide, emissive: '#7a2200', emissiveIntensity: 0.5 }));
    let ult = -20; for (const a of t.arvores) if (a.tipo !== 'matacao' && Math.abs(a.u) < t.meia(a.z) + 2.8 && a.z - ult > 34) { ult = a.z; bota(cil, fita, [a.x, a.y + 1.45, a.z], [a.r * 1.12, 0.09, a.r * 1.12]); bota(cubo, fita, [a.x, a.y + 1.25, a.z - a.r * 1.15], [0.05, 0.42, 0.01], [0.1, 0, 0.15]); }
  }

  // casca contínua: cada anel é [y, z, meia largura, para cima, para baixo, quanto afina em cima]
  #casco(an, { de = 0, ate = Math.PI * 2, x0 = 0, folga = 0, reto = 0 } = {}) {
    const c = new THREE.CatmullRomCurve3(an.map(a => new THREE.Vector3(a[2], a[0], a[1]))), d = new THREE.CatmullRomCurve3(an.map(a => new THREE.Vector3(a[3], a[4], a[5] || 0))), N = an.length * 5, M = 18, po = [], ix = [], P = new THREE.Vector3(), D = new THREE.Vector3(), Q = new THREE.Vector3();
    for (let i = 0; i <= N; i++) { const f = i / N; c.getPoint(f, P); d.getPoint(f, D); c.getPoint(Math.min(1, f + 0.01), Q); const q = c.getPoint(Math.max(0, f - 0.01)); let ty = Q.y - q.y, tz = Q.z - q.z; const l = Math.hypot(ty, tz) || 1; ty /= l; tz /= l; if (reto) { ty = 0; tz = 1; }
      for (let k = 0; k <= M; k++) { const a = de + (ate - de) * k / M, sn = Math.sin(a), r = (sn > 0 ? D.x : D.y) + folga; po.push(x0 + Math.cos(a) * (P.x + folga) * (1 - D.z * Math.max(0, sn)), P.y + sn * r * tz, P.z - sn * r * ty); if (i < N && k < M) { const v = i * (M + 1) + k; ix.push(v, v + 1, v + M + 1, v + 1, v + M + 2, v + M + 1); } } }
    const g = this.guarda(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(po, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
  }
  // pontes de tábua, tocos de pinus, cupinzeiros e a bicharada grande
  #extras(cil, cubo, bota, casca, tabua) {
    const { t } = this, r = sorteio(t.def.semente * 17), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), Z = new THREE.Vector3(), cor = new THREE.Color(), liso = (c, ru = 0.9) => { const m = this.guarda(new THREE.MeshStandardMaterial({ color: c, roughness: ru })); m.side = THREE.DoubleSide; return m; };
    const varios = (g, m, L) => { if (!L.length) return; const im = new THREE.InstancedMesh(g, m, L.length); L.forEach(([p, s, q = [0, 0, 0], c = 1], i) => { im.setMatrixAt(i, M.compose(V.set(...p), Q.setFromEuler(E.set(...q)), Z.set(...s))); im.setColorAt(i, cor.setScalar(c)); }); im.computeBoundingSphere(); im.castShadow = im.receiveShadow = true; this.cena.add(im); this.guarda(im); };
    const tb = [], vg = []; for (const s of t.trechos) if (s.t === 'ponte') { const y = s.e0 + 0.1; for (const [x, a, b, L] of s.tabuas) { const n = Math.max(1, Math.round((b - a) / 0.27)), d = (b - a) / n; for (let k = 0; k < n; k++) tb.push([[x + (r() - 0.5) * 0.09, y - 0.04 + (r() - 0.5) * 0.012, a + (k + 0.5) * d], [L * 2, 0.08, d - 0.022], [0, (r() - 0.5) * 0.03, 0], 0.62 + r() * 0.5]); }
      const zc = (s.z0 + s.z1) / 2, C = s.z1 - s.z0 - 1.6; for (const l of [-1, 1]) { vg.push([[s.x + l * 0.78, y - 0.33, zc], [0.15, C, 0.15], [Math.PI / 2, 0, 0], 0.8]); vg.push([[s.x + l * 1.78, y + 0.12, zc], [0.1, C, 0.1], [Math.PI / 2, 0, 0], 1]); for (let z = s.z0 + 2.5; z < s.z1 - 1; z += 3.6) { vg.push([[s.x + l * 1.35, y - 1.2, z], [0.13, 2.4, 0.13], [0, 0, l * 0.08], 0.7]); if (l > 0) vg.push([[s.x, y - 0.5, z], [0.12, 3.5, 0.12], [0, 0, Math.PI / 2], 0.75]); } } }
    for (const s of t.trechos) if (s.some) { const [q, v] = s.some, y = s.e0 + 0.1, nv = t.nivelPonte(s), m = (q + v) / 2; // vão que a cheia levou: viga quebrada mergulhada na água, tábua boiando e galho avisando na cabeceira
      for (let k = vg.length - 1; k >= 0; k--) { const p = vg[k][0], L = vg[k][1]; if (Math.abs(p[2] - (s.z0 + s.z1) / 2) < 0.01 && L[1] > 6 && Math.abs(p[0] - s.x) < 2) { const C = L[1], a = s.z0 + 0.8, b = s.z1 - 0.8; vg.splice(k, 1); for (const [z0, z1] of [[a, q + 0.3], [v - 0.5, b]]) vg.push([[p[0], p[1], (z0 + z1) / 2], [L[0], z1 - z0, L[2]], [Math.PI / 2, 0, 0], 0.85]); } else if (p[2] > q && p[2] < v) vg.splice(k, 1); }
      for (const l of [-1, 1]) vg.push([[s.x + l * 0.8, (y + nv) / 2 - 0.55, m + l * 0.9], [0.14, 3.6, 0.14], [Math.PI / 2 - l * 0.62, 0, l * 0.12], 0.7]);
      for (let k = 0; k < 7; k++) tb.push([[s.x + (r() - 0.5) * 5, nv + 0.02, m + (r() - 0.5) * 6], [2.6 + r(), 0.07, 0.24], [(r() - 0.5) * 0.12, r() * 3, (r() - 0.5) * 0.2], 0.5 + r() * 0.3]);
      for (const z of [s.z0 - 0.6, s.z1 + 0.6]) { const x = t.centro(z), c = t.altura(x, z); vg.push([[x, c + 0.62, z], [0.07, 3.9, 0.07], [0, 0, Math.PI / 2 - 0.05], 1]); for (const l of [-1, 1]) { vg.push([[x + l * 1.5, c + 0.4, z - 0.12], [0.05, 1.5, 0.05], [0.35, 0, l * 0.12], 0.9]); vg.push([[x + l * 1.5, c + 0.4, z + 0.12], [0.05, 1.5, 0.05], [-0.35, 0, l * 0.12], 0.9]); } this.avisa(x, c + 0.95, z, s.desvio, z > m); } }
    varios(cubo, tabua, tb); varios(cil, casca, vg); if (t.def.amazonia || t.def.fauna?.includes('arara')) this.#amazonia(cil, cubo, bota, varios, liso, r);
    const tc = [], tp = []; for (const s of t.trechos) if (s.t === 'tocos') { const por = (x, y, z, a, e) => { tc.push([[x, y + a / 2 - 0.15, z], [e, a + 0.3, e], [0, r() * 6, 0], 0.8 + r() * 0.3]); tp.push([[x, y + a + 0.004, z], [e * 0.9, 0.012, e * 0.9], [0, 0, 0], 0.85 + r() * 0.3]); }; for (const p of s.blocos) por(t.centro(p.z) + p.u, t.E[Math.round(p.z / DZ)], p.z, p.a + 0.05, p.r * 1.02); for (let z = s.z0 - 3; z < s.z1 + 3; z += 2.9) for (const l of [-1, 1]) for (let k = 0; k < 6; k++) { const x = t.centro(z) + l * (4.4 + k * 3 + r() * 0.5); por(x, t.altura(x, z), z, 0.15 + r() * 0.2, 0.17 + r() * 0.08); } }
    varios(cil, casca, tc); varios(cil, liso('#c79a62', 0.85), tp);
    if (t.def.cupim) { const g = this.guarda(new THREE.IcosahedronGeometry(1, 5)), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = (y > 0 ? 1 - 0.45 * y * y : 1) * (1 + 0.16 * ruido(x * 2.4 + 5, z * 2.4 + y, 3) + 0.07 * ruido(x * 7, y * 7 + z * 5, 4)); p.setXYZ(i, x * f, y * (1 + 0.12 * ruido(x * 3, z * 3, 5)), z * f); } const h = mergeVertices((g.deleteAttribute('uv'), g.deleteAttribute('normal'), g), 1e-4); h.computeVertexNormals(); this.guarda(h);
      const L = []; for (let z = 6; z < t.fim - 6; z += 40 / t.def.cupim) { const u = (r() < 0.5 ? -1 : 1) * (t.meia(z) + 2 + r() ** 1.5 * 40), x = t.centro(z) + u, y = t.altura(x, z), e = 0.22 + r() * 0.36; if (t.noRio(x, z, 0.3) || t.arvores.some(a => Math.abs(a.x - x) < 1.2 && Math.abs(a.z - z) < 1.2)) continue; L.push([[x, y + e * 0.55, z], [e * (0.8 + r() * 0.3), e * (1.3 + r() * 0.7), e * (0.8 + r() * 0.3)], [(r() - 0.5) * 0.2, r() * 6, 0], 0.8 + r() * 0.35]); } varios(h, liso({ minerio: '#7d3a22', preta: '#77644a' }[t.def.solo] || '#96613c', 1), L); }
    if (t.def.fauna || t.eventos.some(e => ['boi', 'jacare', 'onca', 'ema', 'lobo'].includes(e.bicho))) this.#fauna(cil, liso, r);
  }
  #fauna(cil, liso, r) {
    const { t } = this, bola = this.guarda(new THREE.SphereGeometry(1, 12, 9)), cone = this.guarda(new THREE.ConeGeometry(1, 1, 9)), preto = liso('#12100e', 0.4);
    const solta = (monta, N, busca, nome) => { const po = G => (g, m, p, e, q) => { const o = new THREE.Mesh(g, m); if (p) o.position.set(...p); if (e) o.scale.set(...e); if (q) o.rotation.set(...q); o.castShadow = o.receiveShadow = true; G.add(o); }; (this.molde ||= {})[nome] = k => { const G = new THREE.Group(); monta(G, po(G), k); return G; }; if (!t.def.fauna?.includes(nome)) return; for (let k = 0, q = 0; k < N && q < N * 40; q++) { const p = busca(k); if (!p) continue; const [z, u] = p, x = t.centro(z) + u, y = t.altura(x, z); if (z < 8 || z > t.fim - 6 || Math.abs(u) < t.meia(z) + 1.8 || Math.abs(z - t.rancho.z) < 5 || t.vazio(z, u, 2) || t.arvores.some(a => Math.abs(a.x - x) < 1.3 && Math.abs(a.z - z) < 1.3)) continue; const n = t.nivelAgua(x, z); if (p[2] ? y > n - p[2] || y < n - p[3] : y < n + 0.08) continue; k++; const G = new THREE.Group(); G.name = nome; G.position.set(x, y, z); G.rotation.y = r() * 6.28; monta(G, po(G), k); this.cena.add(G); } };
    const F = [...(t.def.fauna || []), ...t.eventos.map(e => e.bicho)], vao = t.trechos.filter(s => s.t === 'livre' && s.z0 > t.largada + 15), mol = t.trechos.filter(s => ['banhado', 'ponte', 'rio'].includes(s.t));
    if (F.includes('boi')) { // nelore: branco, cupim alto e barbela
      const corpo = this.#casco([[1.06, -1.02, 0.02, 0.02, 0.02], [1.06, -0.97, 0.19, 0.2, 0.22], [1.08, -0.62, 0.29, 0.25, 0.33], [1.05, 0, 0.32, 0.27, 0.38], [1.08, 0.42, 0.29, 0.3, 0.37], [1.14, 0.62, 0.22, 0.46, 0.38, 0.35], [1.18, 0.84, 0.15, 0.2, 0.36], [1.27, 1.02, 0.11, 0.13, 0.24], [1.32, 1.1, 0.02, 0.02, 0.02]]), cara = this.#casco([[1.36, 0.96, 0.08, 0.1, 0.12], [1.4, 1.08, 0.115, 0.12, 0.15], [1.29, 1.23, 0.098, 0.1, 0.12], [1.16, 1.35, 0.078, 0.075, 0.085], [1.1, 1.41, 0.066, 0.06, 0.06], [1.08, 1.43, 0.02, 0.02, 0.02]]), perna = (z, l) => this.#casco([[0.98, z, 0.1, 0.15, 0.15], [0.55, z - 0.02, 0.055, 0.065, 0.065], [0.3, z, 0.042, 0.05, 0.05], [0.07, z, 0.045, 0.055, 0.055], [0, z + 0.02, 0.055, 0.07, 0.07]], { x0: l * 0.17 }), ps = [perna(0.55, 1), perna(0.62, -1), perna(-0.78, 1), perna(-0.7, -1)];
      const pelo = ['#cfc8ba', '#c2b9a8', '#d8d2c6', '#9b8f7f'].map(c => liso(c, 0.95)), focinho = liso('#3a332d', 0.6); let g0 = null;
      solta((G, po, k) => { const m = pelo[k % 4]; G.scale.setScalar(k % 5 === 4 ? 0.6 : 0.94 + r() * 0.12); po(corpo, m); po(cara, m); for (const p of ps) po(p, m); po(bola, focinho, [0, 1.115, 1.395], [0.066, 0.055, 0.045]); po(cil, m, [0, 0.72, -1.03], [0.02, 0.66, 0.02], [0.06, 0, 0]); po(bola, focinho, [0, 0.36, -1.05], [0.04, 0.09, 0.04]); for (const l of [-1, 1]) { po(bola, m, [l * 0.18, 1.37, 1.04], [0.11, 0.035, 0.055], [0, 0, -l * 0.5]); po(cone, focinho, [l * 0.1, 1.55, 1.05], [0.03, 0.2, 0.03], [0, 0, -l * 0.35]); po(bola, preto, [l * 0.103, 1.375, 1.15], [0.018, 0.02, 0.022]); } }, 16, k => { if (!vao.length) return; if (k % 5 === 0 || !g0) { const s = vao[r() * vao.length | 0]; g0 = [s.z0 + r() * s.len, (r() < 0.5 ? -1 : 1) * (9 + r() * 12)]; } return [g0[0] + (r() - 0.5) * 11, g0[1] + (r() - 0.5) * 9]; }, 'boi'); }
    if (F.includes('onca')) { // onça-pintada: cabeça larga, perna grossa, roseta no couro
      const corpo = this.#casco([[0.6, -0.66, 0.02, 0.02, 0.02], [0.6, -0.6, 0.12, 0.13, 0.16], [0.61, -0.35, 0.165, 0.15, 0.19], [0.57, 0, 0.165, 0.15, 0.2], [0.59, 0.32, 0.165, 0.17, 0.2], [0.65, 0.5, 0.125, 0.15, 0.16], [0.7, 0.62, 0.1, 0.11, 0.12]]), cara = this.#casco([[0.69, 0.56, 0.08, 0.09, 0.1], [0.74, 0.66, 0.125, 0.12, 0.12], [0.75, 0.75, 0.128, 0.115, 0.115], [0.715, 0.84, 0.09, 0.075, 0.085], [0.695, 0.91, 0.062, 0.05, 0.065], [0.69, 0.935, 0.02, 0.02, 0.02]]), rabo = this.#casco([[0.62, -0.62, 0.04, 0.045, 0.045], [0.48, -0.78, 0.034, 0.036, 0.036], [0.3, -0.9, 0.03, 0.032, 0.032], [0.18, -1.05, 0.028, 0.03, 0.03], [0.17, -1.2, 0.03, 0.032, 0.032], [0.2, -1.26, 0.01, 0.01, 0.01]]), pata = (z, l) => this.#casco([[0.58, z, 0.095, 0.13, 0.13], [0.32, z - 0.02, 0.068, 0.078, 0.078], [0.1, z, 0.056, 0.062, 0.062], [0.045, z + 0.03, 0.07, 0.055, 0.09], [0, z + 0.04, 0.055, 0.03, 0.07]], { x0: l * 0.11 }), ps = [pata(0.36, 1), pata(0.42, -1), pata(-0.5, 1), pata(-0.44, -1)];
      const pelo = liso('#b9782f', 0.9); pelo.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vO; vec2 hh(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5); }`).replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 q=vec2(vO.z*10.,vO.y>.44?atan(vO.y-.58,abs(vO.x))*2.1+9.:vO.y*12.), c=floor(q); float d=9.; for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){ vec2 o=vec2(float(i),float(j)); d=min(d,length(c+o+.25+hh(c+o)*.5-q)); }
          float perna=smoothstep(.42,.34,vO.y)+smoothstep(.6,.66,vO.z), an=mix(smoothstep(.2,.26,d)*(1.-smoothstep(.36,.43,d)),1.-smoothstep(.2,.28,d),clamp(perna,0.,1.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.5,.33),smoothstep(.46,.3,vO.y)*.3); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.012,.008),an*.92); }`); }; pelo.customProgramCacheKey = () => 'onca';
      solta((G, po) => { po(corpo, pelo); po(cara, pelo); po(rabo, pelo); for (const p of ps) po(p, pelo); po(bola, preto, [0, 0.705, 0.935], [0.024, 0.017, 0.014]); for (const l of [-1, 1]) { po(bola, pelo, [l * 0.095, 0.86, 0.68], [0.036, 0.04, 0.02]); po(bola, liso('#d8b23a', 0.25), [l * 0.055, 0.765, 0.835], [0.017, 0.014, 0.013]); } }, 0, () => null, 'onca'); }
    if (F.includes('ema')) { // ema: corpo de pena cinza caída, pescoço fino e perna comprida
      const corpo = this.#casco([[0.72, -0.52, 0.02, 0.02, 0.02], [0.8, -0.42, 0.15, 0.1, 0.16], [0.88, -0.2, 0.25, 0.18, 0.24], [0.92, 0.06, 0.26, 0.2, 0.24], [0.94, 0.26, 0.17, 0.15, 0.17], [0.98, 0.38, 0.07, 0.08, 0.09], [1, 0.42, 0.02, 0.02, 0.02]]), pesc = this.#casco([[0.96, 0.3, 0.075, 0.09, 0.09], [1.1, 0.42, 0.045, 0.055, 0.055], [1.28, 0.45, 0.034, 0.04, 0.04], [1.46, 0.43, 0.032, 0.036, 0.036], [1.55, 0.45, 0.045, 0.04, 0.042], [1.555, 0.53, 0.035, 0.025, 0.028], [1.54, 0.64, 0.014, 0.008, 0.01], [1.54, 0.66, 0.004, 0.004, 0.004]]), pata = l => this.#casco([[0.86, -0.02, 0.07, 0.1, 0.1], [0.62, 0.02, 0.045, 0.055, 0.055], [0.46, -0.05, 0.026, 0.03, 0.03], [0.06, 0.03, 0.019, 0.022, 0.022], [0.025, 0.06, 0.035, 0.03, 0.06], [0, 0.08, 0.03, 0.02, 0.07]], { x0: l * 0.09 }), ps = [pata(1), pata(-1)], pena = ['#8a8175', '#7a7166', '#968c7d'].map(c => liso(c, 1)), pesco = liso('#9a8f80', 0.95), perna = liso('#8d8472', 0.8);
      solta((G, po, k) => { const m = pena[k % 3]; po(corpo, m); po(pesc, pesco); for (const p of ps) po(p, perna); po(bola, preto, [0, 1.02, 0.36], [0.06, 0.09, 0.07]); for (const l of [-1, 1]) { po(bola, m, [l * 0.19, 0.84, -0.12], [0.09, 0.17, 0.34], [0.25, 0, l * 0.2]); po(bola, preto, [l * 0.036, 1.565, 0.5], [0.01, 0.012, 0.012]); } }, 9, () => { if (!vao.length) return; const s = vao[r() * vao.length | 0]; return [s.z0 + r() * s.len, (r() < 0.5 ? -1 : 1) * (8 + r() * 14)]; }, 'ema'); }
    if (F.includes('lobo')) { // lobo-guará: ruivo, perna preta comprida, orelhão, crina escura e ponta do rabo branca
      const corpo = this.#casco([[0.72, -0.5, 0.02, 0.02, 0.02], [0.72, -0.45, 0.09, 0.1, 0.11], [0.73, -0.25, 0.115, 0.11, 0.13], [0.72, 0, 0.115, 0.11, 0.14], [0.74, 0.26, 0.12, 0.13, 0.16], [0.84, 0.42, 0.085, 0.11, 0.12], [0.94, 0.52, 0.065, 0.075, 0.08]]), cara = this.#casco([[0.95, 0.46, 0.05, 0.06, 0.06], [1, 0.54, 0.075, 0.075, 0.075], [0.98, 0.62, 0.068, 0.06, 0.065], [0.945, 0.71, 0.036, 0.034, 0.035], [0.93, 0.82, 0.025, 0.022, 0.024], [0.93, 0.84, 0.008, 0.008, 0.008]]), rabo = this.#casco([[0.74, -0.46, 0.03, 0.035, 0.035], [0.64, -0.58, 0.05, 0.055, 0.055], [0.5, -0.64, 0.045, 0.05, 0.05]]), ponta = this.#casco([[0.5, -0.64, 0.045, 0.05, 0.05], [0.4, -0.66, 0.035, 0.04, 0.04], [0.33, -0.66, 0.008, 0.008, 0.008]]), pata = (z, l) => this.#casco([[0.7, z, 0.06, 0.09, 0.09], [0.42, z - 0.02, 0.034, 0.042, 0.042], [0.1, z, 0.025, 0.03, 0.03], [0.03, z + 0.02, 0.032, 0.035, 0.045], [0, z + 0.03, 0.028, 0.02, 0.04]], { x0: l * 0.075 }), ps = [pata(0.28, 1), pata(0.33, -1), pata(-0.4, 1), pata(-0.35, -1)], ruivo = liso('#a4522a', 0.95), negro = liso('#1d1613', 0.9), creme = liso('#d8cbb2', 0.95);
      solta((G, po) => { po(corpo, ruivo); po(cara, ruivo); po(rabo, ruivo); po(ponta, creme); for (const p of ps) po(p, negro); po(bola, negro, [0, 0.89, 0.27], [0.03, 0.045, 0.22], [-0.42, 0, 0]); po(bola, creme, [0, 0.83, 0.52], [0.05, 0.07, 0.045]); po(bola, preto, [0, 0.94, 0.838], [0.017, 0.014, 0.012]); po(bola, negro, [0, 0.935, 0.79], [0.026, 0.02, 0.045]); for (const l of [-1, 1]) { po(cone, ruivo, [l * 0.06, 1.125, 0.51], [0.045, 0.17, 0.022], [-0.1, 0, -l * 0.32]); po(cone, creme, [l * 0.06, 1.115, 0.527], [0.028, 0.12, 0.014], [-0.1, 0, -l * 0.32]); po(bola, preto, [l * 0.05, 1.005, 0.645], [0.01, 0.011, 0.01]); } }, 0, () => null, 'lobo'); }
    if (F.includes('jacare')) {
      const corpo = this.#casco([[0.04, -1.45, 0.008, 0.02, 0.01], [0.07, -1.05, 0.045, 0.08, 0.04], [0.11, -0.62, 0.1, 0.09, 0.08], [0.14, -0.2, 0.2, 0.1, 0.12], [0.15, 0.2, 0.2, 0.1, 0.12], [0.15, 0.48, 0.13, 0.08, 0.09], [0.15, 0.62, 0.14, 0.085, 0.07], [0.12, 0.8, 0.1, 0.05, 0.05], [0.1, 1.06, 0.075, 0.035, 0.04], [0.095, 1.16, 0.02, 0.01, 0.01]]), couro = [liso('#4b4a33', 0.7), liso('#3b3b2a', 0.7)], olho = liso('#b59a35', 0.3);
      solta((G, po, k) => { const m = couro[k % 2]; G.scale.setScalar(0.85 + r() * 0.5); po(corpo, m); for (const l of [-1, 1]) { for (const z of [0.36, -0.28]) po(bola, m, [l * 0.23, 0.08, z], [0.13, 0.05, 0.06], [0, l * 0.5, l * -0.35]); po(bola, m, [l * 0.065, 0.225, 0.66], [0.03, 0.035, 0.045]); po(bola, olho, [l * 0.082, 0.235, 0.68], [0.017, 0.017, 0.02]); } for (let i = 0; i < 13; i++) for (const l of i < 8 ? [-0.055, 0.055] : [0]) po(cone, m, [l, 0.235 - Math.max(0, i - 4) * 0.015, 0.3 - i * 0.11], [0.022, 0.05, 0.04]); }, 14, () => { const z = r() < 0.7 && mol.length ? (s => s.z0 - 5 + r() * (s.len + 10))(mol[r() * mol.length | 0]) : t.largada + r() * (t.chegada - t.largada); return [z, (r() < 0.5 ? -1 : 1) * (4 + r() * 10), ...(r() < 0.5 ? [0.02, 0.14] : [])]; }, 'jacare'); }
    if (F.includes('tuiuiu')) { // tuiuiú: branco, pescoço preto e colar vermelho
      const corpo = this.#casco([[0.86, -0.42, 0.02, 0.02, 0.02], [0.88, -0.3, 0.09, 0.07, 0.07], [0.95, -0.05, 0.15, 0.14, 0.15], [1.02, 0.16, 0.12, 0.12, 0.13], [1.08, 0.26, 0.05, 0.05, 0.05]]), pes = this.#casco([[1.04, 0.2, 0.055, 0.06, 0.06], [1.2, 0.3, 0.05, 0.055, 0.055]]), pesc = this.#casco([[1.19, 0.295, 0.044, 0.048, 0.048], [1.36, 0.3, 0.036, 0.04, 0.04], [1.5, 0.31, 0.045, 0.05, 0.05], [1.56, 0.34, 0.02, 0.02, 0.02]]), branco = liso('#eceae4', 0.85), verm = liso('#b5241c', 0.6);
      solta((G, po) => { G.scale.setScalar(0.95 + r() * 0.15); po(corpo, branco); po(pes, verm); po(pesc, preto); po(cone, preto, [0, 1.47, 0.51], [0.032, 0.36, 0.038], [Math.PI / 2 + 0.12, 0, 0]); for (const l of [-1, 1]) po(cil, preto, [l * 0.055, 0.42, -0.02], [0.012, 0.92, 0.012]); }, 8, () => { const z = mol.length ? (s => s.z0 - 6 + r() * (s.len + 12))(mol[r() * mol.length | 0]) : t.largada + r() * (t.chegada - t.largada); return [z, (r() < 0.5 ? -1 : 1) * (6 + r() * 14), ...(r() < 0.7 ? [0.03, 0.35] : [])]; }, 'tuiuiu'); }
  }
  // placa de desvio na cabeceira da ponte que caiu: seta para o lado por onde se passa
  avisa(x, y, z, lado, volta) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#d98a1c'; g.fillRect(0, 0, 256, 96); g.strokeStyle = '#1a130a'; g.lineWidth = 6; g.strokeRect(6, 6, 244, 84); g.fillStyle = '#1a130a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "700 40px 'Saira Semi Condensed', Arial, sans-serif"; const e = lado > 0 !== volta; g.fillText((e ? '◀ ' : '') + 'DESVIO' + (e ? '' : ' ▶'), 128, 50);
    const T = this.guarda(new THREE.CanvasTexture(c)); T.colorSpace = THREE.SRGBColorSpace; const o = new THREE.Mesh(this.guarda(new THREE.BoxGeometry(1.2, 0.45, 0.03)), this.guarda(new THREE.MeshStandardMaterial({ map: T, roughness: 0.7 }))); o.position.set(x, y, z + (volta ? 0.1 : -0.1)); o.rotation.set(0, volta ? 0 : Math.PI, 0.04); o.castShadow = true; this.cena.add(o);
  }
  // o que só tem na Amazônia: placa da rodovia, torre no meio da mata, vitória-régia e arara cruzando a estrada
  #amazonia(cil, cubo, bota, varios, liso, r) {
    const { t } = this, d = t.def;
    if (d.rodovia) for (const [z, km] of [[t.largada + 31, 0], [(t.largada + t.chegada) / 2, 1]]) {
      const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#1d5a3a'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#e8e6da'; g.lineWidth = 9; g.strokeRect(13, 13, 486, 230); g.fillStyle = '#eeece0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "700 104px 'Saira Semi Condensed', Arial, sans-serif"; g.fillText(d.rodovia[0], 256, 90); g.font = "600 64px 'Saira Semi Condensed', Arial, sans-serif"; const q = d.rodovia[1].split(' '); g.fillText(`${q[0]} ${+q[1] + km * 10}`, 256, 184);
      for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(${r() < 0.6 ? '110,62,30' : '30,22,14'},${0.08 + r() * 0.28})`; g.beginPath(); g.ellipse(r() * 512, 256 - r() ** 2 * 256, 3 + r() * 22, 3 + r() * 12, r() * 3, 0, 7); g.fill(); }
      const T = this.guarda(new THREE.CanvasTexture(c)); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 4; let zz = z, u = 0; for (let k = 0; k < 40; k++, zz += 1) { u = -(t.meia(zz) + 1.3); if (!t.vazio(zz, u, 1) && t.trecho(zz).t === 'livre' && !t.arvores.some(a => Math.abs(a.x - t.centro(zz) - u) < 1.3 && a.z > zz - 7 && a.z < zz + 1)) break; }
      const x = t.centro(zz) + u, y = t.altura(x, zz), ferro = liso('#7d7f7a', 0.6); for (const l of [-0.45, 0.45]) bota(cil, ferro, [x + l, y + 0.85, zz], [0.035, 2.5, 0.035]); const o = new THREE.Mesh(this.guarda(new THREE.BoxGeometry(1.5, 0.75, 0.03)), this.guarda(new THREE.MeshStandardMaterial({ map: T, roughness: 0.5 }))); o.position.set(x, y + 1.72, zz - 0.05); o.rotation.set(0, Math.PI, 0.05); o.castShadow = true; this.cena.add(o);
    }
    if (d.torre) { // torre de telefonia treliçada, vermelha e branca
      const z = t.largada + (t.chegada - t.largada) * 0.36, x = t.centro(z) + 27, y = t.altura(x, z), L = [[], []], a = new THREE.Vector3(), b = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), cima = new THREE.Vector3(0, 1, 0), H = 46, N = 16, W = h => 2.1 - 1.7 * h / H;
      const vara = (c, p, q, e) => { a.set(...p); b.set(...q).sub(a); const l = b.length(); E.setFromQuaternion(Q.setFromUnitVectors(cima, b.divideScalar(l))); L[c].push([[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [e, l, e], [E.x, E.y, E.z]]); }, pt = (k, h) => { const w = W(h); return [x + [1, 1, -1, -1][k & 3] * w, y - 0.5 + h, z + [1, -1, -1, 1][k & 3] * w]; };
      for (let n = 0; n < N; n++) { const h0 = H * n / N, h1 = H * (n + 1) / N, c = (n >> 1) & 1; for (let k = 0; k < 4; k++) { vara(c, pt(k, h0), pt(k, h1), 0.075); vara(c, pt(k, h0), pt(k + 1, h1), 0.035); vara(c, pt(k + 1, h0), pt(k, h1), 0.035); vara(c, pt(k, h1), pt(k + 1, h1), 0.035); } } varios(cil, liso('#b23a24', 0.6), L[0]); varios(cil, liso('#d8d5cc', 0.6), L[1]); for (let k = 0; k < 3; k++) bota(cil, liso('#cfd2cf', 0.5), [x + [0.8, -0.8, 0][k], y + 41 - k * 5, z + [0.5, 0.5, -0.9][k]], [0.75, 0.3, 0.75], [Math.PI / 2, 0, k * 2]);
    }
    if (d.regia) { // vitória-régia: prato de beirada levantada, com uma flor aqui e ali
      const L = [], B = [], F = []; for (let k = 0, q = 0; k < 46 && q < 900; q++) { const z = 12 + r() * (t.fim - 24), u = (r() < 0.5 ? -1 : 1) * (t.meia(z) + 4 + r() * 13), x = t.centro(z) + u, n = t.nivelAgua(x, z); if (t.altura(x, z) > n - 0.22 || t.vazio(z, u, 1.4) || t.arvores.some(a => Math.abs(a.x - x) < 1 && Math.abs(a.z - z) < 1)) continue; k++; for (let i = 0, m = 2 + r() * 5; i < m; i++) { const e = 0.34 + r() * 0.62, xx = x + (r() - 0.5) * 4, zz = z + (r() - 0.5) * 4; if (Math.abs(xx - t.linha(zz)) < 3 || t.altura(xx, zz) > n - 0.12 || L.some(p => Math.hypot(p[0][0] - xx, p[0][2] - zz) < p[1][0] + e)) continue; const c = 0.8 + r() * 0.4; L.push([[xx, n + 0.02, zz], [e, 0.02, e], [0, r() * 6, 0], c]); B.push([[xx, n + 0.045, zz], [e, 0.09, e], [0, 0, 0], c]); if (r() < 0.12) F.push([[xx + e, n + 0.12, zz + e * 0.8], [0.12, 0.1, 0.12]]); } }
      varios(cil, liso('#4d7a35', 0.6), L); varios(this.guarda(new THREE.CylinderGeometry(1, 0.97, 1, 18, 1, true)), liso('#7d5a3a', 0.7), B); varios(this.guarda(new THREE.IcosahedronGeometry(1, 1)), liso('#ead9e0', 0.6), F);
    }
    if (d.fauna?.includes('arara')) { this.araras = []; const cores = [['#1f56a8', '#d8a52a'], ['#b8261c', '#2a5aa8']], corpo = this.#casco([[0, -0.5, 0.004, 0.004, 0.004], [0, -0.42, 0.03, 0.012, 0.012], [0, -0.14, 0.04, 0.03, 0.03], [0, 0.02, 0.06, 0.055, 0.06], [0.01, 0.14, 0.05, 0.05, 0.055], [0.03, 0.22, 0.045, 0.045, 0.04], [0.02, 0.27, 0.01, 0.01, 0.01]]), asa = new THREE.BufferGeometry(); asa.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.1, 0, 0, -0.1, 0.24, 0, 0.12, 0.22, 0, -0.13, 0.5, 0, -0.03, 0.4, 0, -0.16], 3)); asa.setIndex([0, 2, 1, 1, 2, 3, 2, 4, 3, 3, 4, 5]); asa.computeVertexNormals(); this.guarda(asa); const bico = liso('#1c1a18', 0.5);
      for (let k = 0; k < 3; k++) { const z = t.largada + 45 + (t.chegada - t.largada - 90) * (k + r() * 0.6) / 3, par = []; for (let i = 0; i < 2 + (k === 1); i++) { const c = cores[k % 2], G = new THREE.Group(), m = liso(c[0], 0.7), am = liso(c[1], 0.7), A = []; G.add(new THREE.Mesh(corpo, i % 2 ? am : m)); const q = new THREE.Mesh(this.guarda(new THREE.SphereGeometry(0.028, 6, 5)), bico); q.position.set(0, 0.005, 0.27); G.add(q); for (const l of [-1, 1]) { const w = new THREE.Mesh(asa, m); w.scale.x = l; G.add(w); A.push(w); } G.scale.setScalar(1.35); G.visible = false; this.cena.add(G); par.push({ G, A, f: r() * 6, dx: -i * 1.5, dz: i * 0.9, dy: r() * 0.7 }); } this.araras.push({ z, par, l: r() < 0.5 ? -1 : 1, k: -1 }); } }
  }
  #voa(dt, alvo) { for (const a of this.araras) { if (a.k < 0) { if (a.z - alvo.z < 34 && a.z > alvo.z) a.k = 0; else continue; } a.k += dt / 9; const { t } = this, y0 = t.altura(t.centro(a.z), a.z); for (const p of a.par) { const x = t.centro(a.z) + a.l * ((a.k - 0.5) * 78 + p.dx), z = a.z + p.dz + (a.k - 0.5) * 16; p.f += dt * 13; p.G.visible = a.k < 1; p.G.position.set(x, y0 + 7.5 + p.dy + Math.sin(p.f * 0.21) * 0.4, z); p.G.rotation.y = a.l * 1.37; p.A.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (0.15 + Math.sin(p.f) * 0.75); }); } if (a.k >= 1) a.z = -1e4; } }
  // bicho de enfeite: corpo e pernas numa casca só, sempre longe da pista
  #bichos(cil) {
    const { t } = this, r = sorteio(t.def.semente * 7), liso = (c, ru = 0.95) => this.guarda(new THREE.MeshStandardMaterial({ color: c, roughness: ru })), bola = this.guarda(new THREE.SphereGeometry(1, 12, 9)), preto = liso('#14100d', 0.35), cap = t.def.bichos === 'capivara';
    const corpo = cap ? this.#casco([[0.36, -0.5, 0.02, 0.02, 0.02], [0.38, -0.46, 0.13, 0.13, 0.13], [0.4, -0.3, 0.2, 0.2, 0.21], [0.4, -0.02, 0.225, 0.2, 0.23], [0.42, 0.24, 0.19, 0.17, 0.2], [0.5, 0.42, 0.135, 0.13, 0.17], [0.56, 0.56, 0.105, 0.115, 0.13], [0.555, 0.72, 0.09, 0.095, 0.11], [0.545, 0.83, 0.08, 0.08, 0.09], [0.54, 0.86, 0.02, 0.02, 0.02]])
      : this.#casco([[0.6, -0.52, 0.02, 0.02, 0.02], [0.6, -0.48, 0.17, 0.16, 0.17], [0.6, -0.25, 0.25, 0.23, 0.24], [0.6, 0.05, 0.255, 0.23, 0.25], [0.61, 0.32, 0.22, 0.22, 0.22], [0.68, 0.46, 0.14, 0.16, 0.18], [0.7, 0.52, 0.02, 0.02, 0.02]]);
    const cara = cap ? null : this.#casco([[0.72, 0.42, 0.09, 0.1, 0.11], [0.86, 0.56, 0.08, 0.085, 0.09], [0.88, 0.66, 0.07, 0.075, 0.08], [0.82, 0.78, 0.05, 0.05, 0.055], [0.8, 0.82, 0.02, 0.02, 0.02]]);
    const perna = z => [-1, 1].map(l => this.#casco(cap ? [[0.34, z, 0.07, 0.1, 0.1], [0.16, z, 0.042, 0.05, 0.05], [0.04, z + 0.02, 0.042, 0.05, 0.06], [0, z + 0.02, 0.04, 0.05, 0.06]] : [[0.5, z, 0.06, 0.08, 0.08], [0.28, z, 0.035, 0.04, 0.04], [0.05, z, 0.03, 0.034, 0.034], [0, z, 0.034, 0.04, 0.04]], { x0: l * 0.12 }));
    const pernas = [...perna(cap ? 0.24 : 0.3), ...perna(-0.32)], pelo = (cap ? ['#6e5339', '#5f4730', '#7b6044'] : ['#a89c84', '#988c74', '#b5aa92']).map(c => { const m = liso(c, 1); m.side = THREE.DoubleSide; return m; }), escuro = liso(cap ? '#4a3120' : '#2a221c'); escuro.side = THREE.DoubleSide;
    const lugar = cap ? t.trechos.filter(s => s.t === 'banhado') : t.trechos.filter(s => s.t === 'livre' && s.z0 > t.largada + 20);
    for (const s of lugar) { const z0 = cap ? (r() < 0.5 ? s.z0 - 4 : s.z1 + 3) : s.z0 + r() * s.len, l = r() < 0.5 ? -1 : 1, u0 = l * (cap ? 6.5 + r() * 4 : 8 + r() * 9); for (let k = 0, N = 3 + r() * 4 | 0; k < N; k++) {
      const z = z0 + (r() - 0.5) * 6, u = u0 + (r() - 0.5) * 6, x = t.centro(z) + u, y = t.altura(x, z); if (Math.abs(u) < 5.5 || t.vazio(z, u, 2) || y < t.nivelAgua(x, z) - 0.12 || t.arvores.some(a => Math.abs(a.x - x) < 0.8 && Math.abs(a.z - z) < 0.8)) continue;
      const G = new THREE.Group(), m = pelo[k % 3], po = (g, mt, p, e) => { const o = new THREE.Mesh(g, mt); if (p) o.position.set(...p); if (e) o.scale.set(...e); o.castShadow = o.receiveShadow = true; G.add(o); }; G.name = 'bicho'; G.position.set(x, y - 0.02, z); G.rotation.y = r() * 6.28; G.scale.setScalar((cap ? 1.05 : 1) * (k === N - 1 ? 0.62 : 0.9 + r() * 0.2));
      (this.molde ||= {}).bicho ||= () => G.clone(); po(corpo, m); if (cara) po(cara, escuro); for (const g of pernas) po(g, escuro); for (const a of [-1, 1]) { po(bola, cap ? escuro : escuro, cap ? [a * 0.075, 0.675, 0.52] : [a * 0.12, 0.9, 0.56], cap ? [0.022, 0.032, 0.026] : [0.06, 0.02, 0.03]); po(bola, preto, cap ? [a * 0.088, 0.615, 0.62] : [a * 0.066, 0.9, 0.66], [0.012, 0.014, 0.016]); } this.cena.add(G); } }
  }
  // cânion: neblina que sobe do fundo e quedas-d'água na parede de lá
  #canion() {
    const { t } = this, p = [], uv = [], f = [], ix = [], us = [-9, -16, -24, -34, -46, -58, -70], NU = us.length, N = Math.ceil((t.fim - 4) / 4); let ym = [];
    for (let i = 0; i <= N; i++) { let q = 0; for (let k = -6; k <= 6; k++) q += t.E[Math.max(0, Math.min(t.n - 1, Math.round((i * 4 + k * 5) / DZ)))]; ym.push(q / 13 - 37); }
    const camada = dy => { const o = p.length / 3; for (let i = 0; i <= N; i++) { const z = i * 4, c = t.centro(z); us.forEach((u, k) => { p.push(c + u, ym[i] + dy, z); uv.push((c + u) / 60, z / 60 + dy * 0.05); f.push(t.abre0(z) * (k === 0 || k === NU - 1 ? 0 : 1)); if (i < N && k < NU - 1) { const a = o + i * NU + k; ix.push(a, a + NU, a + 1, a + 1, a + NU, a + NU + 1); } }); } }; camada(0); camada(6);
    const g = this.guarda(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('f', new THREE.Float32BufferAttribute(f, 1)); g.setIndex(ix);
    const V = 'attribute float f; varying float vf; varying vec2 vu; void main(){ vf=f; vu=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', cor = K(this.clima.neblina), sh = (frag, extra = {}) => this.guarda(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: this.tempo, c: { value: cor }, ...extra }, vertexShader: V, fragmentShader: `varying float vf; varying vec2 vu; uniform float uT; uniform vec3 c; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float r(vec2 p){ vec2 i=floor(p),q=fract(p); q=q*q*(3.-2.*q); return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y); } ${frag}` }));
    const n = new THREE.Mesh(g, sh('void main(){ vec2 q=vu*5.+vec2(uT*.03,uT*.02); float m=r(q)*.55+r(q*2.3+4.)*.3+r(q*5.)*.15; gl_FragColor=vec4(mix(c,vec3(1.),.35)*1.05,vf*smoothstep(.28,.68,m)*.8); #include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'.replace(/ #include <tone/, '\n#include <tone'))); n.renderOrder = 3; n.frustumCulled = false; this.cena.add(n);
    const agua = sh('void main(){ float a=r(vec2(vu.x*14.,vu.y*9.+uT*2.6)), b=r(vec2(vu.x*34.,vu.y*22.+uT*4.)), k=smoothstep(.5,.15,abs(vu.x-.5)*(1.1+.5*a)); gl_FragColor=vec4(vec3(.93,.96,.98)*(.8+.25*b),k*(.45+.5*a)); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'), q0 = t.largada + 70, dq = (t.chegada - q0 - 60) / 3;
    for (let k = 0; k < 4; k++) { const z = q0 + dq * k; if (t.abre0(z) < 0.9) continue; const col = u => t.altura(t.centro(z) + u, z); let u = -44, alvo = col(-86) - 3; while (u > -92 && col(u) < alvo) u -= 1; let ub = u; while (ub < -40 && col(ub) > alvo - 40) ub += 1; // desce rente à parede
      const w = 2.2 + (k % 2) * 1.4, P = [], U = [], F = [], I = [], M = 14; for (let i = 0; i <= M; i++) { const e = i / M, uu = lerp(u, ub, e), y = Math.max(col(uu), lerp(alvo + 1, alvo - 40, e)) + 0.3; for (const s of [-1, 1]) { P.push(t.centro(z) + uu + 1.4, y, z + s * w * (0.7 + e * 0.6)); U.push(s * 0.5 + 0.5, 1 - e); F.push(1); } if (i < M) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const gg = this.guarda(new THREE.BufferGeometry()); gg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); gg.setAttribute('f', new THREE.Float32BufferAttribute(F, 1)); gg.setIndex(I); const m = new THREE.Mesh(gg, agua); m.renderOrder = 2; this.cena.add(m); }
  }

  // estacas com bandeirola marcando o caminho, jangadas e cataventos de energia
  #praia(cil, cubo, bota, casca) {
    const { t } = this, r = sorteio(t.def.semente * 3), tri = (a, b, c) => { const g = this.guarda(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3)); g.computeVertexNormals(); return g; };
    const pano = this.guarda(new THREE.MeshStandardMaterial({ color: '#ff5a14', roughness: 0.7, side: THREE.DoubleSide, emissive: '#7a2200', emissiveIntensity: 0.4 })), vela = this.guarda(new THREE.MeshStandardMaterial({ color: '#f1ead8', roughness: 0.8, side: THREE.DoubleSide })), branco = this.guarda(new THREE.MeshStandardMaterial({ color: '#f2f4f4', roughness: 0.5 })), band = tri([0, 0, 0], [0, 0.42, 0], [0.75, 0.21, 0.1]);
    for (let z = t.largada + 26, l = 1; z < t.chegada - 8; z += 21, l = -l) { const x = t.centro(z) + l * (t.meia(z) + 0.9), y = t.altura(x, z); if (y < t.nivelAgua(x, z) + 0.1) continue; bota(cil, casca, [x, y + 0.8, z], [0.028, 2, 0.028]); bota(band, pano, [x, y + 1.36, z], [1, 1, 1], [0, 0.5 + r() * 0.4, 0]); }
    if (t.def.praia) { const cores = ['#c8432e', '#2f6fa8', '#e0b23a', '#3d8a5c']; for (let k = 0; k < 8; k++) { const mar = k % 2, z = t.largada + 34 + (t.chegada - t.largada - 50) * (k + r() * 0.5) / 8, x = t.centro(z) + (mar ? -40 - r() * 60 : t.meia(z) + 1.8 + r() * 1.5), y = mar ? t.mar : t.altura(x, z); if (!mar && (y < t.mar + 0.5 || t.trecho(z).t === 'duna')) continue;
      const G = new THREE.Group(), casco = this.guarda(new THREE.MeshStandardMaterial({ color: cores[k % 4], roughness: 0.6 })), po = (g, m, p, s, q = [0, 0, 0]) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.scale.set(...s); o.rotation.set(...q); o.castShadow = o.receiveShadow = true; G.add(o); }; G.position.set(x, y, z); G.rotation.y = mar ? r() * 6.28 : 1.3 + r() * 0.5;
      po(cubo, casco, [0, 0.24, 0], [1.5, 0.3, 4.4]); po(cubo, casco, [0, 0.34, 2.45], [1.1, 0.24, 0.7], [-0.3, 0, 0]); po(cubo, casca, [0, 0.41, 0], [1.36, 0.05, 4.3]); po(cubo, casca, [0, 0.62, -1.3], [1.1, 0.06, 0.4]); po(cil, casca, [0, 2.6, 0.8], [0.05, 4.6, 0.05], [-0.06, 0, 0]); if (mar || k % 4 === 0) po(tri([0, 0.75, 0.75], [0, 4.8, 0.55], [0.5, 0.95, -2.9]), vela, [0, 0, 0], [1, 1, 1]); else po(cil, vela, [0, 1.05, -0.7], [0.1, 3.4, 0.1], [1.5, 0, 0]); this.cena.add(G); } }
    const liso = (cor, ru = 0.8) => this.guarda(new THREE.MeshStandardMaterial({ color: cor, roughness: ru })), bola = this.guarda(new THREE.SphereGeometry(1, 14, 10));
    if (t.def.salinas) { // montes de sal esperando o caminhão, do lado da terra
      const sal = this.guarda(new THREE.MeshStandardMaterial({ color: '#f6f2e8', roughness: 0.75, emissive: '#fff1dc', emissiveIntensity: 0.2 })), monte = [0, 1].map(q => { const g = this.guarda(new THREE.ConeGeometry(1, 1, 26, 7)), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 1 + 0.1 * ruido(Math.atan2(z, x) * 2 + 9, y * 4 + q * 7, 5) * Math.min(1, Math.abs(Math.atan2(z, x)) < 3 ? 1 : 0); p.setXYZ(i, x * f, y > 0.42 ? 0.42 : y, z * f); } g.computeVertexNormals(); return g; });
      for (let k = 0; k < t.def.salinas; k++) { const z = t.largada + 20 + (t.chegada - t.largada) * (k + r() * 0.6) / t.def.salinas, x0 = t.centro(z) + 27 + r() * 22; for (let q = 0; q < 3; q++) { const x = x0 + q * 6.5 + r() * 2, zz = z + (r() - 0.5) * 9, h = 3.2 + r() * 3.4; bota(monte[q % 2], sal, [x, t.altura(x, zz) + h * 0.5 - 0.35, zz], [h * 1.45, h, h * 1.45 * (1 + r() * 0.5)], [0, r() * 6.28, 0]); } } }
    if (t.def.farol) { const z = t.chegada + 26, x = t.centro(z) + 21, y = t.altura(x, z), verm = liso('#b5362a', 0.6), vidro = liso('#2b3a40', 0.2); bota(this.guarda(new THREE.CylinderGeometry(0.72, 1, 1, 20)), branco, [x, y + 6.4, z], [2, 13.6, 2]); for (const h of [3.4, 8.2]) bota(this.guarda(new THREE.CylinderGeometry(1 - (h + 0.4) / 13.6 * 0.28 + 0.012, 1 - (h - 1.8) / 13.6 * 0.28 + 0.012, 1, 20)), verm, [x, y + h, z], [2, 2.2, 2]); bota(cil, branco, [x, y + 13.3, z], [1.95, 0.22, 1.95]); bota(cil, vidro, [x, y + 14.2, z], [0.95, 1.6, 0.95]); bota(this.guarda(new THREE.ConeGeometry(1, 1, 16)), verm, [x, y + 15.5, z], [1.25, 1, 1.25]); bota(cubo, casca, [x, y + 1, z - 1.93], [0.9, 2, 0.12]); }
    if (t.def.dromedarios) { // dromedários de passeio, com manta colorida, sempre fora da pista
      const casco = (...a) => this.#casco(...a);
      const tronco = [[1.5, -1.0, 0.03, 0.03, 0.03], [1.5, -0.92, 0.2, 0.2, 0.22], [1.52, -0.66, 0.31, 0.3, 0.3, 0.15], [1.52, -0.38, 0.35, 0.42, 0.34, 0.35], [1.5, -0.1, 0.38, 0.72, 0.4, 0.5], [1.5, 0.12, 0.38, 0.68, 0.43, 0.48], [1.5, 0.4, 0.35, 0.38, 0.45, 0.3], [1.5, 0.66, 0.29, 0.29, 0.4, 0.15], [1.52, 0.86, 0.17, 0.2, 0.26], [1.54, 0.96, 0.03, 0.03, 0.03]];
      const gT = casco(tronco, { reto: 1 }), gM = casco(tronco.slice(2, 8), { reto: 1, de: -0.15, ate: Math.PI + 0.15, folga: 0.022 });
      const gP = casco([[1.62, 0.62, 0.17, 0.2, 0.26], [1.46, 0.96, 0.135, 0.16, 0.19], [1.5, 1.24, 0.105, 0.13, 0.15], [1.74, 1.44, 0.09, 0.11, 0.125], [2.05, 1.52, 0.08, 0.1, 0.11], [2.3, 1.57, 0.08, 0.1, 0.1], [2.43, 1.68, 0.095, 0.105, 0.11], [2.43, 1.84, 0.08, 0.08, 0.095], [2.38, 1.98, 0.062, 0.055, 0.075], [2.35, 2.06, 0.055, 0.045, 0.06], [2.34, 2.1, 0.01, 0.01, 0.01]]);
      const perna = (z, tr) => [-1, 1].map(l => casco(tr ? [[1.6, z - 0.02, 0.08, 0.16, 0.16], [1.3, z, 0.12, 0.17, 0.19], [1.02, z + 0.05, 0.075, 0.1, 0.1], [0.8, z - 0.1, 0.058, 0.075, 0.08], [0.7, z - 0.13, 0.055, 0.07, 0.07], [0.4, z - 0.07, 0.04, 0.045, 0.045], [0.12, z - 0.03, 0.045, 0.05, 0.05], [0.03, z, 0.085, 0.11, 0.09], [0, z, 0.085, 0.11, 0.09]] : [[1.6, z, 0.08, 0.15, 0.15], [1.25, z + 0.02, 0.1, 0.125, 0.125], [0.95, z, 0.066, 0.075, 0.075], [0.76, z, 0.064, 0.075, 0.07], [0.68, z, 0.052, 0.055, 0.055], [0.4, z - 0.01, 0.04, 0.042, 0.042], [0.12, z, 0.045, 0.05, 0.05], [0.03, z + 0.02, 0.085, 0.1, 0.11], [0, z + 0.02, 0.085, 0.1, 0.11]], { x0: l * 0.19 }));
      const gL = [...perna(0.58), ...perna(-0.64, 1)], gR = casco([[1.6, -0.94, 0.03, 0.03, 0.03], [1.35, -1.03, 0.022, 0.022, 0.022], [1.08, -1.02, 0.02, 0.02, 0.02], [0.98, -1.01, 0.035, 0.035, 0.035], [0.86, -1.0, 0.006, 0.006, 0.006]]);
      const pelo = ['#b48a5a', '#a27448', '#c29d6d'].map(c => { const m = liso(c, 0.96); m.side = THREE.DoubleSide; return m; }), manta = ['#a83227', '#23608f', '#c98f26'].map(c => { const m = liso(c, 0.9); m.side = THREE.DoubleSide; return m; }), preto = liso('#1c1410', 0.35), onde = t.trechos.filter(s => s.t === 'lagoa' || s.t === 'livre'); let feitos = 0;
      for (let k = 0; k < 60 && feitos < t.def.dromedarios; k++) {
        const s = onde[(feitos + k) % onde.length], z = s.z0 + s.len * r(), l = r() < 0.5 ? -1 : 1, x = t.centro(z) + l * (t.meia(z) + 4.5 + r() * 6), y = t.altura(x, z); if (y < t.nivelAgua(x, z) + 0.25 || z < t.largada + 18) continue;
        const G = new THREE.Group(), m = pelo[feitos % 3], c = manta[feitos % 3], poeM = (g, mt, p = [0, 0, 0], e = [1, 1, 1], q = [0, 0, 0]) => { const o = new THREE.Mesh(g, mt); o.position.set(...p); o.scale.set(...e); o.rotation.set(...q); o.castShadow = o.receiveShadow = true; G.add(o); };
        G.name = 'dromedario'; G.position.set(x, y - 0.03, z); G.rotation.y = r() * 6.28; G.scale.setScalar(0.92 + r() * 0.16);
        for (const g of [gT, gP, gR, ...gL]) poeM(g, m); poeM(gM, c);
        for (const a of [-1, 1]) { poeM(bola, m, [a * 0.085, 2.53, 1.6], [0.022, 0.06, 0.032], [-0.3, 0, a * -0.35]); poeM(bola, preto, [a * 0.082, 2.46, 1.76], [0.012, 0.017, 0.022]); poeM(cil, casca, [a * 0.27, 1.98, -0.02], [0.022, 0.8, 0.022], [Math.PI / 2, 0, 0]); }
        for (const b of [-0.4, 0.36]) { poeM(cil, casca, [0, 1.98, b], [0.022, 0.56, 0.022], [0, 0, Math.PI / 2]); for (const a of [-1, 1]) poeM(cil, casca, [a * 0.13, 2.12, b], [0.02, 0.38, 0.02], [0, 0, a * 0.75]); }
        this.cena.add(G); feitos++;
      }
    }
    this.pas = []; for (let k = 0; k < (t.def.eolicas || 0); k++) { const z = t.largada + 60 + k * (t.chegada - t.largada) / t.def.eolicas, x = t.centro(z) + 105 + r() * 60, y = t.altura(x, z), G = new THREE.Group(); G.position.set(x, y, z); G.rotation.y = -1.9; const T = new THREE.Mesh(this.guarda(new THREE.CylinderGeometry(0.7, 1.5, 62, 10)), branco); T.position.y = 31; const n = new THREE.Mesh(cubo, branco); n.scale.set(2, 2, 6); n.position.set(0, 62.5, 0); const h = new THREE.Group(); h.position.set(0, 62.5, 3.6); for (let q = 0; q < 3; q++) { const b = new THREE.Mesh(this.guarda(new THREE.CylinderGeometry(0.16, 0.85, 27, 5)), branco); b.scale.z = 0.25; const a = q * 2.0944; b.position.set(-Math.sin(a) * 14, Math.cos(a) * 14, 0); b.rotation.z = a; h.add(b); } h.rotation.z = r() * 6; G.add(T, n, h); this.pas.push(h); this.cena.add(G); }
  }

  #chuva() {
    const N = 1100, p = new Float32Array(N * 6), q = new Float32Array(N * 2), r = sorteio(2);
    for (let i = 0; i < N; i++) { const x = r() * 26, y = r() * 14, z = r() * 26; p.set([x, y, z, x, y, z], i * 6); q[i * 2 + 1] = 1; }
    const g = this.guarda(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('q', new THREE.BufferAttribute(q, 1));
    this.olho = { value: new THREE.Vector3() };
    const m = this.guarda(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: this.tempo, o: this.olho, k: this.caiu }, vertexShader: 'attribute float q; uniform float uT; uniform vec3 o; varying float a; void main(){ vec3 b=vec3(26.,14.,26.); vec3 p=mod(position+vec3(uT*1.5,-uT*17.,0.)-o,b)-b*.5+o; p+=q*vec3(-.05,.5,0.); vec4 v=viewMatrix*vec4(p,1.); a=smoothstep(.6,3.,-v.z)*(1.-q*.7); gl_Position=projectionMatrix*v; }', fragmentShader: 'varying float a; uniform float k; void main(){ gl_FragColor=vec4(.8,.87,.9,a*.34*k); }' }));
    const l = new THREE.LineSegments(g, m); l.frustumCulled = false; l.renderOrder = 5; this.cena.add(l);
  }

  // o tempo vira durante a trilha: céu, sol, neblina e chão vão mudando aos poucos
  vira(nome) {
    const c = this.clima, a = nome === 'limpa' ? c : nome === 'fumaca' ? { ...c, meio: '#c9b394', baixo: '#c9a77e', neblina: '#c2a27c', forca: c.forca * 0.72, perto: 9, longe: 95 } : nome === 'chuva' ? { ...CLIMAS.chuva, perto: 12, longe: Math.min(c.longe, 115) } : { ...c, topo: '#a9b4b8', meio: '#bcc5c6', baixo: '#c6cdcc', neblina: '#bfc8c8', sol: '#e4e6e0', forca: c.forca * 0.3, perto: 3, longe: 38, nuvem: 1, exp: c.exp * 0.96 }, u = this.ceu.material.uniforms, f = this.cena.fog;
    this.virando = { k: 0, dura: nome === 'fumaca' || nome === 'limpa' ? 5 : nome === 'chuva' ? 16 : 13, chuva: nome === 'chuva', de: { cor: ['a', 'b', 'c', 's', 'f'].map(q => u[q].value.clone()), n: u.n.value, perto: f.near, longe: f.far, forca: this.sol.intensity, exp: this.exp ?? c.exp, molha: this.molha.value, umido: this.umido.value }, para: { cor: [a.topo, a.meio, a.baixo, a.sol, a.neblina].map(K), n: a.nuvem, perto: a.perto, longe: a.longe, forca: a.forca, exp: a.exp } };
  }
  raio() { this.clarao = 1; }
  #tempoVira(dt) {
    const v = this.virando; v.k = Math.min(1, v.k + dt / v.dura); const q = passo(0, 1, v.k), { de, para } = v, u = this.ceu.material.uniforms; ['a', 'b', 'c', 's', 'f'].forEach((n, i) => u[n].value.lerpColors(de.cor[i], para.cor[i], q)); u.n.value = lerp(de.n, para.n, q);
    const f = this.cena.fog; f.color.copy(u.f.value); this.cena.background.copy(u.f.value); f.near = lerp(de.perto, para.perto, q); f.far = lerp(de.longe, para.longe, q); this.sol.color.copy(u.s.value); this.forca = lerp(de.forca, para.forca, q); this.sol.intensity = this.forca; this.exp = lerp(de.exp, para.exp, q);
    if (v.chuva) { this.caiu.value = passo(0.35, 0.9, v.k); this.molha.value = lerp(de.molha, Math.max(de.molha, 0.35), passo(0.4, 1, v.k)); this.umido.value = lerp(de.umido, 0.6, passo(0.4, 1, v.k)); } if (v.k === 1) this.virando = null;
  }

  anda(dt, alvo, cam) {
    if (this.virando) this.#tempoVira(dt); if (this.clarao) { this.clarao = Math.max(0, this.clarao - dt * 3.2); this.cena.environmentIntensity = this.clima.luz * 1.15 * (1 + 2.2 * this.clarao ** 2 * (this.clarao > 0.55 && this.clarao < 0.7 ? 0.2 : 1)); }
    this.tempo.value += dt; if (this.pas) for (const p of this.pas) p.rotation.z += dt * 1.1; this.ceu.position.copy(cam.position); this.serras.position.set(cam.position.x, cam.position.y - 6, cam.position.z); this.olho?.value.copy(cam.position);
    // passo inteiro de textura para a sombra não tremer
    const g = 48 / 2048 * 8, x = Math.round(alvo.x / g) * g, z = Math.round(alvo.z / g) * g;
    this.sol.target.position.set(x, alvo.y, z); this.sol.position.set(x, alvo.y, z).addScaledVector(this.dirSol, 60);
    const L = this.clima.longe + 30; for (const m of this.moitas) m.im.visible = Math.abs(m.z - cam.position.z) < (m.baixo ? Math.min(L, 70) : L);
    for (const m of this.rochas) m.im.visible = Math.abs(m.z - cam.position.z) < (m.miuda ? 45 : L);
    if (this.indices) for (const q of this.pedacos) if (q.nl === this.LIN + 1) { const d = Math.abs(q.meio - cam.position.z), k = d < 45 ? 0 : d < 85 ? 1 : 2; if (k !== q.nivel) { q.nivel = k; q.g.setIndex(this.indices[k]); } }
    if (this.araras) this.#voa(dt, alvo); this.atualizaChao();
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
    tubo(a, b, ra, rb, c, N = 6, S = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.9))) {
      if (S > 1) { const em = f => [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * f); for (let i = 0; i < S; i++) this.tubo(em(i / S), em((i + 1) / S), ra + (rb - ra) * i / S, ra + (rb - ra) * (i + 1) / S, c, N, 1); return this; }
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), z = d.map(k => k / l), h = Math.abs(z[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
      let s = [h[1] * z[2] - h[2] * z[1], h[2] * z[0] - h[0] * z[2], h[0] * z[1] - h[1] * z[0]]; const m = Math.hypot(...s); s = s.map(k => k / m); const t = [z[1] * s[2] - z[2] * s[1], z[2] * s[0] - z[0] * s[2], z[0] * s[1] - z[1] * s[0]], o = this.p.length / 3;
      for (let i = 0; i <= N; i++) { const g = i / N * 6.2832, n = [0, 1, 2].map(k => s[k] * Math.cos(g) + t[k] * Math.sin(g)), u = 0.752 + 0.246 * Math.abs(1 - 2 * i / N), cc = c.map(k => k * 2.1); this.v(n.map((k, q) => a[q] + k * ra), n, [u, .498], cc); this.v(n.map((k, q) => b[q] + k * rb), n, [u, .254], cc); }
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
    // de longe: mesma silhueta com um décimo dos triângulos
    const q = new Malha(); q.tubo([0, -.3, 0], [0.1, H, 0], .32, .15, cs, 4, 1); for (const [y, N, R, sobe] of [[H - 2.1, 7, 3.3, 1.0], [H - 1, 7, 2.9, 1.05], [H - .1, 5, 1.7, 1.0], [H - 4.2, 3, 2.3, .5]]) for (let i = 0; i < N; i++) { const a = (i + r() * .5) / N * 6.283, c = Math.cos(a), s = Math.sin(a), e = 2.1 + r() * .5, g = .85 + r() * .3; q.carta([c * R * .85, y + sobe * .75 - .7, s * R * .85], [-s * e, 0, c * e], [c * .4, e * .7, s * .4], nor([c * .5, 1, s * .5]), 2, [g, g, g]); q.carta([c * R * .3, y + sobe * .4, s * R * .3], [-s * e, .1, c * e], [c * e, .5, s * e], nor([c * .5, 1, s * .5]), 2, [g, g, g]); }
    G.araucariaL = q.fim();
  }
  { // folhosa de mata atlântica
    const m = new Malha(), cs = [.17, .13, .095]; m.tubo([0, -.3, 0], [.15, 3.2, .1], .24, .16, cs, 7);
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + r(); m.tubo([.15, 3.1, .1], [Math.cos(a) * 1.5, 5 + r(), Math.sin(a) * 1.5], .11, .05, cs, 4); }
    for (let i = 0; i < 46; i++) { const y = 1 - (i + .5) / 46 * 1.55, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, R = .72 + r() * .4, d = [Math.cos(a) * q, y, Math.sin(a) * q], b = [d[0] * 2.35 * R, 5.5 + d[1] * 1.9 * R, d[2] * 2.35 * R], e = 1.7 + r() * .7, g = r() * 6.28, L = [Math.cos(g) * e, (r() - .5) * .6, Math.sin(g) * e], A = nor([-Math.sin(g) * .7 * (r() - .3), 1, Math.cos(g) * .7 * (r() - .3)]).map(k => k * e), f = .62 + .45 * (y * .5 + .5) + r() * .12;
      m.carta(b.map((k, q) => k - A[q] / 2), L, A, nor([d[0], d[1] + .5, d[2]]), 0, [f, f, f * .95]); }
    // cipós pendurados da copa
    for (let i = 0; i < 5; i++) { const a = r() * 6.28, q = 1 + r() * 1.3, x = Math.cos(a) * q, z = Math.sin(a) * q, b = 2.1 + r() * 1.4; m.tubo([x, 4.9, z], [x + .15, b, z + .1], .014, .012, [.1, .1, .05], 3, 1); }
    G.folhosa = m.fim();
    const l = new Malha(); l.tubo([0, -.3, 0], [.1, 4.4, 0], .24, .12, cs, 4, 1); for (let i = 0; i < 17; i++) { const y = 1 - (i + .5) / 17 * 1.6, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, R = .75 + r() * .3, d = [Math.cos(a) * q, y, Math.sin(a) * q], e = 2.7 + r() * .7, g = a + 1.57 + (r() - .5), f = .55 + .45 * (y * .5 + .5) + r() * .12; l.carta([d[0] * 2.1 * R, 5.5 + d[1] * 1.8 * R - e / 2, d[2] * 2.1 * R], [Math.cos(g) * e, 0, Math.sin(g) * e], [d[0] * .3, e, d[2] * .3], nor([d[0], d[1] + .5, d[2]]), 0, [f, f, f * .95]); }
    G.folhosaL = l.fim(); for (const k of ['', 'L']) for (const [n, R] of [['ipe', [4.6, 1.75, 0.3]], ['piuva', [4.4, 0.72, 5.6]]]) { const g = G[n + k] = G['folhosa' + k].clone(), u = g.attributes.uv, c = g.attributes.color; for (let i = 0; i < c.count; i++) if (u.getX(i) < 0.5) c.setXYZ(i, c.getX(i) * R[0], c.getY(i) * R[1], c.getZ(i) * R[2]); }
  }
  { // taquara: colmos que se curvam para +x (o lado do caminho)
    const m = new Malha(); for (let i = 0; i < 8; i++) { const z0 = (r() - .5) * 1.1, x0 = (r() - .5) * .8, k = .6 + r() * .9, H = 4.4 + r() * 2.2, dz = (r() - .5) * 1.6, P = f => [x0 + k * 2.3 * f ** 2.4, H * (f - .16 * f ** 3 * k), z0 + dz * f], cc = [.13 + r() * .05, .19 + r() * .04, .06]; let a = [x0, -.2, z0]; for (const f of [.35, .7, 1]) { const b = P(f); m.tubo(a, b, .035 * (1.1 - f * .5), .035 * (.9 - f * .5), cc, 4, 1); a = b; }
      for (let q = 0; q < 8; q++) { const f = .36 + q * .09, b = P(f), g = r() * 6.28, e = .95 + r() * .4, t = .7 + r() * .35; m.carta([b[0], b[1] - e * .7, b[2]], [Math.cos(g) * e, 0, Math.sin(g) * e], [.1, e, 0], nor([.3, 1, Math.sin(g) * .4]), 8, [t, t, t * .85], 0, 1); } }
    G.taquara = m.fim();
  }
  { // tronco caído com musgo, broto e samambaia em cima
    const m = new Malha(); m.tubo([-2.6, .12, 0], [2.4, .3, .2], .2, .14, [.12, .12, .06], 9); m.tubo([1.2, .3, .1], [2, 1.1, .6], .08, .04, [.13, .11, .07], 4, 1); for (let i = 0; i < 7; i++) { const a = r() * 6.28, x = -2.2 + i * .7, e = .6 + r() * .35; m.carta([x, .2, 0], [Math.cos(a) * e, 0, Math.sin(a) * e], [(r() - .5) * .3, e * .8, (r() - .5) * .5], [0, 1, 0], i % 2 ? 1 : 0, [.75, .85, .7]); }
    G.caida = m.fim();
  }
  const frondes = (m, y, N, L, larg, cai, c0) => { for (let i = 0; i < N; i++) { const a = (i + r() * .5) / N * 6.283, c = Math.cos(a), s = Math.sin(a), l = L * (.8 + r() * .35), g = c0 * (.8 + r() * .4), w = [-s * larg, 0, c * larg], p1 = [c * .05, y, s * .05], v1 = [c * l * .5, l * .36, s * l * .5], v2 = [c * l * .52, -l * cai, s * l * .52], n = nor([c * .5, 1, s * .5]); m.carta(p1, w, v1, n, 1, [g, g, g], 0, .5); m.carta(p1.map((k, q) => k + v1[q]), w, v2, n, 1, [g, g, g], .5, 1); } };
  { const m = new Malha(); m.tubo([0, -.2, 0], [.08, 2.3, 0], .19, .15, [.09, .06, .045], 7); frondes(m, 2.3, 12, 2.6, 1.05, .16, 1.05); frondes(m, 2.35, 6, 1.7, .8, -.1, 1.2); G.xaxim = m.fim(); }
  { const m = new Malha(); frondes(m, 0, 8, 1.15, .5, .2, 1); G.samambaia = m.fim(); }
  { const m = new Malha(); for (let i = 0; i < 4; i++) { const a = i * .785 + r() * .3; m.carta([0, -.03, 0], [Math.cos(a) * .95, 0, Math.sin(a) * .95], [0, .72, 0], [0, 1, 0], 3); } G.capim = m.fim(); }
  { // coqueiro: tronco fino que sobe torto e coroa de palha
    const m = new Malha(), cs = [.27, .23, .18], P = f => [1.5 * Math.max(0, f) ** 1.8, 6.6 * f, .2 * Math.sin(f * 3)]; for (let i = 0; i < 7; i++) m.tubo(P(i / 7 - (i ? 0 : .04)), P((i + 1) / 7), .17 - i * .011, .16 - i * .011, cs, 7, 1); const T = P(1);
    for (let i = 0; i < 19; i++) { const a = i * 2.39996, sobe = 1.05 - i / 19 * 1.75, c = Math.cos(a), s = Math.sin(a), L = 2.9 + r() * .7, w = [-s * 1.15, 0, c * 1.15], g = .8 + r() * .35 - (i > 15 ? .1 : 0), cc = i > 16 ? [1.5, 1.05, .6] : [g, g, g * .9]; let b = T.slice(), inc = sobe; for (let q = 0; q < 4; q++) { const l = L / 4, v = [c * Math.cos(inc) * l, Math.sin(inc) * l, s * Math.cos(inc) * l]; m.carta(b, w, v, nor([c * .4 - v[1] * c * .3, 1, s * .4]), 9, cc, q / 4, (q + 1) / 4); b = b.map((k, z) => k + v[z]); inc -= .42; } }
    for (let i = 0; i < 6; i++) { const a = i * 1.05, x = T[0] + Math.cos(a) * .2, z = T[2] + Math.sin(a) * .2; m.tubo([x, T[1] - .12, z], [x, T[1] - .36, z], .1, .09, [.13, .15, .05], 5, 1); } G.coqueiro = G.coqueiroL = m.fim();
  }
  { // carnaúba: tronco reto e bola de leques
    const m = new Malha(); m.tubo([0, -.3, 0], [0, 6.4, 0], .15, .1, [.36, .32, .25], 7); for (let i = 0; i < 26; i++) { const y = 1 - (i + .5) / 26 * 1.7, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, d = [Math.cos(a) * q, y, Math.sin(a) * q], e = 1.15 + r() * .25, g = i > 21 ? .75 : .85 + r() * .3; m.carta([d[0] * .25, 6.5 + d[1] * .25, d[2] * .25], [-Math.sin(a) * e, 0, Math.cos(a) * e], d.map(k => k * 1.45), nor([d[0], d[1] + .5, d[2]]), 10, i > 21 ? [1.3, 1, .6] : [g, g, g]); } G.carnauba = G.carnaubaL = m.fim();
  }
  const seca = (nome, N, R, H, cor, torto) => { const m = new Malha(), cs = [.2, .165, .125], B = [torto * 1.1, H * .5, 0]; m.tubo([0, -.3, 0], [torto * .5, H * .28, .05], .2, .15, cs, 6, 1).tubo([torto * .5, H * .28, .05], B, .15, .12, cs, 6, 1); for (let i = 0; i < 5; i++) { const a = i * 1.257 + r(); m.tubo(B, [B[0] + torto * .8 + Math.cos(a) * R * .6, H * (.72 + r() * .16), Math.sin(a) * R * .6], .08, .03, cs, 4, 1); }
    for (let i = 0; i < N; i++) { const a = i * 2.39996, q = Math.sqrt((i + .5) / N), e = 1.25 + r() * .5, x = B[0] + torto * (.8 + q * .5) + Math.cos(a) * q * R, z = Math.sin(a) * q * R, y = H * (.94 - .22 * q * q) - torto * (x - B[0]) * .1, g = r() * 6.28, f = .8 + r() * .35; m.carta([x, y - e * .55, z], [Math.cos(g) * e, 0, Math.sin(g) * e], [(r() - .5) * .4, e, (r() - .5) * .4], nor([Math.cos(a) * q, 1.1, Math.sin(a) * q]), nome === 'preguica' ? 0 : i % 5 ? 11 : 0, cor.map(k => k * f)); } G[nome] = G[nome + 'L'] = m.fim(); };
  seca('juazeiro', 26, 1.9, 4, [1.75, 1.2, .85], .3); seca('preguica', 34, 2, 3.1, [.95, .95, .75], 1.25); // a segunda é a árvore deitada pelo vento de Jericoacoara
  { const m = new Malha(), cc = [.1, .15, .075]; m.tubo([0, -.2, 0], [.03, 2.9, 0], .13, .1, [.12, .14, .08], 7); for (let i = 0; i < 6; i++) { const a = i * 1.047 + r() * .4, y = .9 + r() * 1, q = .32 + r() * .3, c = Math.cos(a) * q, s = Math.sin(a) * q; m.tubo([0, y, 0], [c, y + .16, s], .07, .085, cc, 6, 1).tubo([c, y + .1, s], [c * 1.08, y + 1.1 + r() * 1.3, s * 1.08], .09, .07, cc, 7, 2); } G.mandacaru = G.mandacaruL = m.fim(); }
  { const m = new Malha(); for (let i = 0; i < 3; i++) { const a = i * 1.047; m.carta([0, -.05, 0], [Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5], [0, 1.4, 0], [0, 1, 0], 11, [1.3, 1.15, .9]); } G.galhos = m.fim(); }
  const tufo = (k, N, R, H, E) => { const m = new Malha(); for (let i = 0; i < N; i++) { const a = i * 2.4, q = Math.sqrt(i / N) * R, d = [Math.cos(a) * q, H * (1 - (q / R) ** 2 * .6), Math.sin(a) * q], e = E * (.85 + r() * .3), g = r() * 6.28, f = .75 + r() * .35; m.carta([d[0], d[1] - e * .5, d[2]], [Math.cos(g) * e, 0, Math.sin(g) * e], [d[0] * .3, e, d[2] * .3], nor([d[0], 1, d[2]]), k, [f, f, f]); } return m.fim(); };
  { const m = new Malha(); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = Math.sqrt(i / 9) * .75, g = r() * 6.28, h = 1.5 + r() * .7, f = .7 + r() * .35; m.carta([Math.cos(a) * q, 0, Math.sin(a) * q], [Math.cos(g) * .8, 0, Math.sin(g) * .8], [Math.cos(a) * .25, h, Math.sin(a) * .25], nor([Math.cos(a) * .4, 1, Math.sin(a) * .4]), 3, [f * .95, f * 1.05, f * .7]); if (i % 2) m.tubo([Math.cos(a) * q, h * .4, Math.sin(a) * q], [Math.cos(a) * q * 1.2, h + .3, Math.sin(a) * q * 1.2], .008, .008, [.2, .22, .08], 3, 1).tubo([Math.cos(a) * q * 1.2, h + .22, Math.sin(a) * q * 1.2], [Math.cos(a) * q * 1.24, h + .48, Math.sin(a) * q * 1.24], .022, .02, [.17, .085, .035], 5, 1); } G.junco = m.fim(); }
  { // pinus: tronco reto e pelado, copa só em cima
    const H = 14, cs = [.2, .12, .08], copa = (m, N, S, e0) => { for (let q = 0; q < S; q++) { const f = q / (S - 1), y = 7.6 + f * (H - 7.7), R = (2.5 - 2.1 * f) * (q % 2 ? .85 : 1); for (let i = 0; i < N; i++) { const a = (i + (q % 2) * .5 + r() * .3) / N * 6.283, c = Math.cos(a), s = Math.sin(a), e = e0 * (1 - f * .55), g = .55 + r() * .25; m.carta([c * R * .5, y - .5, s * R * .5], [-s * e, 0, c * e], [c * R * .75, .55, s * R * .75], nor([c * .6, 1, s * .6]), 2, [g * .9, g, g * .95]); if (N > 4) m.carta([c * R * .55, y - .75, s * R * .55], [c * R, .3, s * R], [0, 1.1, 0], nor([-s * .3 + c * .5, .8, c * .3 + s * .5]), 2, [g * .9, g, g * .95]); } } };
    const m = new Malha(); m.tubo([0, -.3, 0], [.06, H, 0], .19, .05, cs, 7); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 3 + i * .5; m.tubo([0, y, 0], [Math.cos(a) * .7, y + .12, Math.sin(a) * .7], .022, .01, cs, 3, 1); } copa(m, 6, 8, 2); G.pinus = m.fim();
    const l = new Malha(); l.tubo([0, -.3, 0], [.06, H, 0], .19, .05, cs, 4, 1); copa(l, 4, 5, 2.9); G.pinusL = l.fim(); }
  // ---- Amazônia
  const copa = (m, N, c, R, e0, tons, k = 0) => { for (let i = 0; i < N; i++) { const y = 1 - (i + .5) / N * 1.6, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996 + r() * .4, s = .75 + r() * .4, d = [Math.cos(a) * q, y, Math.sin(a) * q], e = e0 * (.8 + r() * .4), g = a + 1.57 + (r() - .5), f = (.5 + .5 * (y * .5 + .5) + r() * .13), b = [c[0] + d[0] * R[0] * s, c[1] + d[1] * R[1] * s, c[2] + d[2] * R[0] * s]; m.carta([b[0] - d[0] * .15, b[1] - e / 2, b[2] - d[2] * .15], [Math.cos(g) * e, (r() - .5) * .5, Math.sin(g) * e], [d[0] * .5, e * .85, d[2] * .5], nor([d[0], d[1] + .5, d[2]]), k, tons.map(t => t * f)); if (i % 2) m.carta([b[0] - e / 2, b[1], b[2]], [Math.cos(g) * e, .1, Math.sin(g) * e], [-Math.sin(g) * e * .8, .25, Math.cos(g) * e * .8], nor([d[0] * .4, 1, d[2] * .4]), k, tons.map(t => t * f * 1.08)); } };
  { // buriti: tronco alto e liso, coroa de leque grande, folha seca pendurada e cacho cor de cobre
    const m = new Malha(), H = 9.2; m.tubo([0, -.3, 0], [.06, H, 0], .21, .17, [.33, .31, .27], 8); for (let i = 0; i < 30; i++) { const y = 1 - (i + .5) / 30 * 1.75, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, d = [Math.cos(a) * q, y, Math.sin(a) * q], e = 2 + r() * .4, g = .8 + r() * .35, sec = i > 24, b = [.06 + d[0] * .9, H + d[1] * .8, d[2] * .9]; if (!sec) m.tubo([.06, H, 0], b, .025, .018, [.3, .34, .14], 3, 1); m.carta(b, [-Math.sin(a) * e, 0, Math.cos(a) * e], d.map(k => k * 1.9), nor([d[0], d[1] + .6, d[2]]), 10, sec ? [1.35, .95, .55] : [.72 * g, 1.02 * g, .62 * g]); }
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + .5, x = Math.cos(a), z = Math.sin(a); for (let q = 0; q < 5; q++) m.tubo([.06 + x * (.3 + q * .1), H - .3 - q * .24, z * (.3 + q * .1)], [.06 + x * (.36 + q * .1), H - .55 - q * .24, z * (.36 + q * .1)], .11, .08, [.3, .1, .04], 4, 1); } G.buriti = G.buritiL = m.fim(); }
  for (const L of ['', 'L']) { // árvore torta do cerrado: galho em cotovelo, casca grossa e tufo de folha só na ponta
    const m = new Malha(), cs = [.2, .16, .125], N = L ? 4 : 7, pt = [[0, -.3, 0], [.12, .8, .05], [-.22, 1.5, .12], [.1, 2.1, -.1]]; for (let i = 0; i < 3; i++) m.tubo(pt[i], pt[i + 1], .17 - i * .025, .145 - i * .025, cs, N, 1);
    [[2, 0.4, 1.5, 1.2], [2, 3.3, 1.7, .9], [3, 1.6, 1.5, 1.3], [3, 4.6, 1.6, 1], [3, 5.7, .8, 1.6]].forEach(([o, a, q, h]) => { const b = pt[o], c = Math.cos(a), s = Math.sin(a), j1 = [b[0] + c * q * .6, b[1] + h * .15, b[2] + s * q * .6], j2 = [b[0] + c * q * .7 - s * .25, b[1] + h * .7, b[2] + s * q * .7 + c * .25], f = [b[0] + c * q, b[1] + h, b[2] + s * q]; m.tubo(b, j1, .085, .065, cs, N - 2, 1).tubo(j1, j2, .065, .05, cs, N - 2, 1).tubo(j2, f, .05, .03, cs, N - 2, 1);
      for (let k = 0; k < (L ? 3 : 7); k++) { const y = r() * 1.4 - .4, w = r() * 6.283, z = Math.sqrt(Math.max(0, 1 - y * y)), d = [Math.cos(w) * z, y, Math.sin(w) * z], e = L ? 1.7 : 1.15 + r() * .35, g = .85 + r() * .4; m.carta([f[0] + d[0] * .45, f[1] + d[1] * .35 - e * .4, f[2] + d[2] * .45], [-Math.sin(w) * e, 0, Math.cos(w) * e], [d[0] * .3, e * .85, d[2] * .3], nor([d[0], d[1] + .8, d[2]]), 0, [1.55 * g, 1.08 * g, .72 * g]); } }); G['torta' + L] = m.fim(); }
  // sapopema: raiz em tábua, alta junto do tronco e fina no chão
  const sapopema = (m, N, H, R, r0, c) => { for (let i = 0; i < N; i++) { const a = (i + r() * .5) / N * 6.283, co = Math.cos(a), si = Math.sin(a), h = H * (.75 + r() * .45), l = R * (.75 + r() * .5), n = [-si, .15, co], cc = c.map(k => k * (1.7 + r() * .5)), T = 5; for (let q = 0; q < T; q++) { const P = f => [co * (r0 * .7 + l * f), h * (1 - f) ** 2.1, si * (r0 * .7 + l * f)], A = P(q / T), B = P((q + 1) / T), uv = (x, y) => [.752 + .246 * x, .256 + .24 * y], v = [m.v([A[0], -.5, A[2]], n, uv(q / T, 1), cc), m.v([B[0], -.5, B[2]], n, uv((q + 1) / T, 1), cc), m.v(B, n, uv((q + 1) / T, 1 - B[1] / h), cc), m.v(A, n, uv(q / T, 1 - A[1] / h), cc)]; m.i.push(v[0], v[1], v[2], v[0], v[2], v[3]); } } };
  const cipo = (m, N, R, y1, y0) => { for (let i = 0; i < N; i++) { const a = r() * 6.28, q = R * (.4 + r() * .6), x = Math.cos(a) * q, z = Math.sin(a) * q; m.tubo([x, y1, z], [x + (r() - .5) * .5, y0 + r() * 2, z + (r() - .5) * .5], .02, .015, [.1, .09, .05], 3, 2); } };
  { const cs = [.25, .225, .18], H = 21, faz = (N, S, l) => { const m = new Malha(); m.tubo([0, -.4, 0], [.2, H * .6, .1], .78, .52, cs, S).tubo([.2, H * .6, .1], [.1, H, 0], .52, .3, cs, S); sapopema(m, l ? 5 : 8, 3.4, 2.6, .8, cs); for (let i = 0; i < 6; i++) { const a = i * 1.05; m.tubo([.1, H * (.8 + (i % 3) * .06), 0], [Math.cos(a) * 5, H + 1.2 + (i % 2), Math.sin(a) * 5], .2, .07, cs, 4, 1); } copa(m, N, [0, H + 1.6, 0], [6.4, 2.3], l ? 4 : 2.9, [.92, 1, .8]); if (!l) cipo(m, 4, 1.4, H * .8, 5); return m.fim(); }; G.sumauma = faz(74, 14); G.sumaumaL = faz(26, 6, 1); }
  { const cs = [.19, .15, .115], H = 15, faz = (N, S, l) => { const m = new Malha(); m.tubo([0, -.4, 0], [.1, H, 0], .44, .3, cs, S); for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3; m.tubo([.1, H - .8 + (i % 3) * .3, 0], [Math.cos(a) * 2.7, H + 1.2 + (i % 2) * .7, Math.sin(a) * 2.7], .14, .05, cs, 4, 1); } copa(m, N, [0, H + 1.9, 0], [3.7, 2.1], l ? 3.2 : 2.3, [.85, .98, .72]); return m.fim(); }; G.castanheira = faz(46, 10); G.castanheiraL = faz(17, 5, 1); }
  { const cs = [.27, .24, .2], H = 9.2, faz = (N, S, l) => { const m = new Malha(); m.tubo([0, -.3, 0], [.25, H, .1], .27, .15, cs, S, l ? 1 : 3); if (!l) { sapopema(m, 4, 1, .8, .25, cs); for (let i = 0; i < 4; i++) { const a = i * 1.57 + .4; m.tubo([.2, H - 1.2, .1], [Math.cos(a) * 1.7, H + .8, Math.sin(a) * 1.7], .09, .04, cs, 4, 1); } cipo(m, 3, .8, H - .5, 2.5); for (let i = 0; i < 5; i++) { const a = r() * 6.28, y = 1 + r() * 4.5; m.carta([Math.cos(a) * .2, y, Math.sin(a) * .2], [-Math.sin(a) * .8, 0, Math.cos(a) * .8], [Math.cos(a) * .4, .65, Math.sin(a) * .4], nor([Math.cos(a), .6, Math.sin(a)]), i % 2 ? 0 : 1, [.7, .85, .6]); } } copa(m, N, [.2, H + 1.1, .1], [2.5, 2.2], l ? 2.9 : 1.95, [.8, .95, .75]); return m.fim(); }; G.alta = faz(38, 8); G.altaL = faz(14, 4, 1); }
  { // embaúba: tronco claro e anelado, galho em candelabro e folha em mão aberta
    const cs = [.4, .39, .35], m = new Malha(); m.tubo([0, -.3, 0], [.15, 5.4, 0], .12, .08, cs, 7); for (let y = .5; y < 5.2; y += .5) m.tubo([.028 * y, y, 0], [.028 * y, y + .035, 0], .128 - y * .007, .128 - y * .007, [.26, .25, .21], 7, 1); const P = [[.15, 6.5, 0]]; for (let i = 0; i < 5; i++) { const a = i * 1.257, y = 4.3 + (i % 3) * .4, q = [Math.cos(a) * 1.25, y + 1.35, Math.sin(a) * 1.25]; m.tubo([.13, y, 0], [q[0] * .8, y + .35, q[2] * .8], .05, .04, cs, 4, 1).tubo([q[0] * .8, y + .35, q[2] * .8], q, .04, .03, cs, 4, 1); P.push(q); } m.tubo([.15, 5.4, 0], P[0], .07, .04, cs, 5, 1);
    for (const p of P) for (let i = 0; i < 6; i++) { const a = i * 1.047 + r() * .4, c = Math.cos(a), s = Math.sin(a), e = 1.2 + r() * .3, y = .1 + r() * .25, g = .8 + r() * .4; m.carta([p[0] + c * .1, p[1] + y - .1, p[2] + s * .1], [-s * e, 0, c * e], [c * e * .95, -.12 - r() * .4, s * e * .95], nor([c * .3, 1, s * .3]), 12, [g, g, g * .9]); } G.embauba = G.embaubaL = m.fim(); }
  const palma = (m, T, N, L, w0, sobe0, cai, k, cor, pe = 1) => { for (let i = 0; i < N; i++) { const a = i * 2.39996 + r() * .3, sobe = sobe0 - i / N * cai, c = Math.cos(a), s = Math.sin(a), l0 = L * (.85 + r() * .25), w = [-s * w0, 0, c * w0], g = .75 + r() * .4; let b = T.slice(), inc = sobe; for (let q = 0; q < 3; q++) { const l = l0 / 3, v = [c * Math.cos(inc) * l, Math.sin(inc) * l, s * Math.cos(inc) * l]; m.carta(b, q ? w : w.map(k => k * pe), v, nor([c * .4 - v[1] * c * .3, 1, s * .4]), k, cor.map(q => q * g), q / 3, (q + 1) / 3); b = b.map((q, z) => q + v[z]); inc -= .4; } } };
  { // açaí: touceira de troncos finos e tortos, palha pendente e cacho roxo
    const m = new Malha(), cs = [.3, .28, .24]; for (let i = 0; i < 4; i++) { const a = i * 1.6 + r(), H = [7.6, 6.2, 5, 3][i], q = [Math.cos(a) * .2, -.3, Math.sin(a) * .2], M = [Math.cos(a) * .5, H * .55, Math.sin(a) * .5], T = [Math.cos(a) * (.75 + r() * .5), H, Math.sin(a) * (.75 + r() * .5)]; m.tubo(q, M, .075, .062, cs, 6, 1).tubo(M, T, .062, .05, cs, 6, 1).tubo(T, [T[0], T[1] + .75, T[2]], .062, .045, [.2, .25, .08], 6, 1); palma(m, [T[0], T[1] + .7, T[2]], 9, 2.1, .8, .75, 1.1, 9, [.85, .95, .75]); if (i < 2) for (let b = 0; b < 5; b++) { const g = b * 1.25; m.tubo([T[0], T[1] - .05, T[2]], [T[0] + Math.cos(g) * .3, T[1] - .6, T[2] + Math.sin(g) * .3], .022, .03, [.06, .035, .05], 3, 1); } } G.acai = G.acaiL = m.fim(); }
  { // babaçu: palha comprida em pé, feito espanador
    const m = new Malha(), cs = [.27, .22, .16]; m.tubo([0, -.3, 0], [.05, 4.6, 0], .23, .2, cs, 8); for (let i = 0; i < 9; i++) { const a = i * 2.4; m.tubo([Math.cos(a) * .17, 3.3 + i * .14, Math.sin(a) * .17], [Math.cos(a) * .42, 3.75 + i * .14, Math.sin(a) * .42], .07, .04, [.24, .19, .12], 4, 1); } palma(m, [.05, 4.5, 0], 24, 5.4, .95, 1.45, 1.2, 9, [.55, .7, .48], .45); G.babacu = G.babacuL = m.fim(); }
  G.moita = tufo(0, 9, .6, .75, 1.1); G.hortensia = tufo(5, 11, .7, .8, .95);
  { const m = new Malha(); m.tubo([0, -.2, 0], [.05, 1.9, 0], .15, .1, [.3, .33, .15], 7); for (let i = 0; i < 8; i++) { const a = i * 2.4 + r() * .4, c = Math.cos(a), s = Math.sin(a), l = 1.9 + r() * .7, w = [-s * .75, 0, c * .75], v1 = [c * l * .3, l * .55, s * l * .3], v2 = [c * l * .6, -.1 - r() * .5, s * l * .6], n = nor([c * .6, 1, s * .6]), p1 = [0, 1.8, 0]; m.carta(p1, w, v1, n, 6, [1, 1, 1], 0, .5); m.carta(p1.map((k, q) => k + v1[q]), w, v2, n, 6, [1, 1, 1], .5, 1); } G.bananeira = m.fim(); }
  return G;
}
