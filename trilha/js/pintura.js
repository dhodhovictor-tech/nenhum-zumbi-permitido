// Acabamento de tudo que é do jipe: lama que sobe pela lataria, poeira e sombra nos cantos (oclusão).
// A lama usa uma textura com mipmap: de longe ela vira cor lisa em vez de granulado.
import * as THREE from 'three';

let RUIDO; // r = manchas, g = respingos, ba = relevo
export function ruido() {
  if (RUIDO) return RUIDO; const n = 256; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, soma = l => { const a = new Float32Array(n * n); for (const [g, f] of l) { const p = Float32Array.from({ length: g * g }, r); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x / n * g, Y = y / n * g, i = X | 0, j = Y | 0; let u = X - i, v = Y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const q = (a, b) => p[(b % g) * g + a % g]; a[y * n + x] += f * ((q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v); } } return a; };
  const A = soma([[4, .42], [9, .28], [21, .18], [47, .12]]), B = new Float32Array(n * n), H = soma([[14, .5], [33, .35], [70, .15]]), d = new Uint8Array(n * n * 4);
  for (let k = 0; k < 520; k++) { const x = r() * n, y = r() * n, R = 1.2 + r() ** 3 * 9; for (let j = -R | 0; j <= R; j++) for (let i = -R | 0; i <= R; i++) { const q = 1 - Math.hypot(i, j) / R; if (q > 0) { const p = ((y + j + n | 0) % n) * n + (x + i + n | 0) % n; B[p] = Math.max(B[p], Math.min(1, q * 2.2)); } } }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, h = (a, b) => H[((y + b + n) % n) * n + (x + a + n) % n] + B[((y + b + n) % n) * n + (x + a + n) % n] * .25; d.set([A[i] * 255, B[i] * 255, 128 + Math.max(-1, Math.min(1, (h(1, 0) - h(-1, 0)) * 3)) * 127, 128 + Math.max(-1, Math.min(1, (h(0, 1) - h(0, -1)) * 3)) * 127], i * 4); }
  RUIDO = new THREE.DataTexture(d, n, n); RUIDO.wrapS = RUIDO.wrapT = THREE.RepeatWrapping; RUIDO.magFilter = THREE.LinearFilter; RUIDO.minFilter = THREE.LinearMipmapLinearFilter; RUIDO.generateMipmaps = true; RUIDO.anisotropy = 8; RUIDO.needsUpdate = true; return RUIDO;
}

// Volume de ocupação do jipe: uma maquete de cubinhos de uns 3 cm. A luz ambiente que não passa por eles escurece os cantos.
export function maquete(malhas, caixa) {
  const D = [64, 64, 128], t = caixa.getSize(new THREE.Vector3()).toArray(), c = Math.max(t[0] / 60, t[1] / 60, t[2] / 124), o = caixa.getCenter(new THREE.Vector3()).toArray().map((v, i) => v - D[i] * c / 2), d = new Uint8Array(D[0] * D[1] * D[2]), passo = c * 0.75;
  for (const { g, m } of malhas) {
    const P = g.attributes.position, I = g.index, n = I ? I.count : P.count, v = new THREE.Vector3(), q = new Float32Array(9);
    for (let i = 0; i < n; i += 3) {
      for (let k = 0; k < 3; k++) { v.fromBufferAttribute(P, I ? I.getX(i + k) : i + k); if (m) v.applyMatrix4(m); q[k * 3] = (v.x - o[0]) / c; q[k * 3 + 1] = (v.y - o[1]) / c; q[k * 3 + 2] = (v.z - o[2]) / c; }
      const e = (a, b) => Math.hypot(q[a] - q[b], q[a + 1] - q[b + 1], q[a + 2] - q[b + 2]), N = Math.min(160, Math.ceil(Math.max(e(0, 3), e(3, 6), e(0, 6)) * c / passo)) || 1;
      for (let a = 0; a <= N; a++) for (let b = 0; b <= N - a; b++) { const u = a / N, w = b / N, s = 1 - u - w, x = q[0] * s + q[3] * u + q[6] * w | 0, y = q[1] * s + q[4] * u + q[7] * w | 0, z = q[2] * s + q[5] * u + q[8] * w | 0; if (x >= 0 && y >= 0 && z >= 0 && x < D[0] && y < D[1] && z < D[2]) d[(z * D[1] + y) * D[0] + x] = 255; }
    }
  }
  const T = new THREE.Data3DTexture(d, ...D); T.format = THREE.RedFormat; T.type = THREE.UnsignedByteType; T.minFilter = THREE.LinearMipmapLinearFilter; T.magFilter = THREE.LinearFilter; T.generateMipmaps = true; T.unpackAlignment = 1; T.needsUpdate = true;
  return { T, o: new THREE.Vector3(...o), t: new THREE.Vector3(...D.map(q => q * c)), c };
}
export const nadaAO = () => { const T = new THREE.Data3DTexture(new Uint8Array(1), 1, 1, 1); T.format = THREE.RedFormat; T.needsUpdate = true; return T; };

// O que a lataria, o vidro e o cromo enxergam em volta: o céu do dia, a silhueta do mato no horizonte e o chão escuro.
// É a linha entre o claro e o escuro correndo pela chapa que faz a gente ler a curva do carro.
export function reflexo(render, ceu, { mato = '#28331c', chao = '#4d3a28', alto = 0.3 } = {}) {
  // chão um pouco lavado: no cromo de verdade ele aparece mais cinza do que visto de cima
  { const q = new THREE.Color(chao), l = (q.r + q.g + q.b) / 3 * 1.25; chao = q.lerp(new THREE.Color(l, l, l), 0.5); alto *= 0.72; }
  const c = new THREE.Scene(), G = []; if (ceu.isMesh) c.add(new THREE.Mesh(ceu.geometry, ceu.material)); else c.background = new THREE.Color(ceu);
  const poe = (g, m) => { G.push(g, m); c.add(new THREE.Mesh(g, m)); }, B = o => new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false, ...o });
  { const n = 180, p = [], k = [], R = 60, C = new THREE.Color(mato), D = C.clone().lerp(new THREE.Color(chao), 0.35), h = i => { const a = i / n * Math.PI * 2; return R * alto * (0.55 + 0.2 * Math.sin(a * 3 + 1) + 0.14 * Math.sin(a * 11) + 0.1 * Math.sin(a * 29 + 2) + 0.09 * Math.sin(a * 67)); }, P = (i, y) => [Math.cos(i / n * Math.PI * 2) * R, y, Math.sin(i / n * Math.PI * 2) * R];
    for (let i = 0; i < n; i++) { p.push(...P(i, -6), ...P(i + 1, -6), ...P(i, h(i)), ...P(i + 1, -6), ...P(i + 1, h(i + 1)), ...P(i, h(i))); for (const q of [0, 0, 1, 0, 1, 1]) { const w = q ? C : D; k.push(w.r, w.g, w.b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(k, 3)); poe(g, B({ vertexColors: true })); }
  { const g = new THREE.CircleGeometry(62, 48); g.rotateX(-Math.PI / 2); g.translate(0, -3, 0); poe(g, B({ color: chao })); }
  const pm = new THREE.PMREMGenerator(render), rt = pm.fromScene(c, 0, 0.5, 1000); pm.dispose(); for (const x of G) x.dispose(); return rt;
}

// u = { suj, uPo, uInv, tAO, uA0, uA1, uAc } compartilhados pelo jipe. modo: roda (suja por inteiro), kit (metal por vértice), lente (friso do plástico)
export function acaba(m, u, suj, { roda = false, kit = false, lente = false, vidro = false, tinta = false, velho = false, amassa = null } = {}) { // tinta: chapa do carro, com faixa de época; velho: enferruja e desbota (carro achado em rancho)
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uSuj: suj, uPo: u.uPo, uInv: u.uInv, tAO: u.tAO, uA0: u.uA0, uA1: u.uA1, uAc: u.uAc, uCo: u.uCo, uCr: u.uCr, uFx: u.uFx, uFc: u.uFc, uFy: u.uFy, uVe: u.uVe, tRu: { value: ruido() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vL, vLn, vA, vAn; uniform mat4 uInv;${kit ? ' attribute vec2 mr; varying vec2 vMr;' : ''}`)
      .replace('#include <project_vertex>', `vL=${amassa ? 'position' : 'transformed'}; vLn=objectNormal; vA=(uInv*modelMatrix*vec4(transformed,1.)).xyz; vAn=mat3(uInv)*(mat3(modelMatrix)*objectNormal);${kit ? ' vMr=mr;' : ''}\n#include <project_vertex>`);
    // pneu amassado: dn = para onde fica o chão no giro da roda, dn.z = distância do eixo ao chão, dn.w = quanto cedeu. O que passaria do chão fica plano e a lateral estufa
    if (amassa) { s.uniforms.uAm = amassa; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uAm;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ float bx=dot(transformed.yz,uAm.xy), pas=max(0.,bx-uAm.z); transformed.yz-=uAm.xy*pas; float ra=length(position.yz)/(uAm.z+uAm.w), es=smoothstep(.25,.95,bx/uAm.z)*smoothstep(.52,.72,ra)*(1.-.55*smoothstep(.86,1.,ra)); transformed.x+=sign(position.x)*es*uAm.w*.95; }'); }
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vL, vLn, vA, vAn; uniform float uSuj, uPo, uAc, uCr; uniform vec4 uCo; uniform sampler2D tRu; uniform highp sampler3D tAO; uniform vec3 uA0, uA1; uniform vec3 uFc, uVe; uniform vec4 uFy; uniform float uFx; float lama, gasto; vec3 dL;${kit ? ' varying vec2 vMr;' : ''}
      vec4 tri(vec3 p, vec3 w){ return texture2D(tRu,p.zy)*w.x+texture2D(tRu,p.xz)*w.y+texture2D(tRu,p.xy)*w.z; }${tinta ? `
      float cx(float x,float a,float b,float w){ return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x)); }
      // faixa da F-1000 Super Série: filete vivo, banda cinza que contorna os para-lamas e o nome vazado. y desce da cintura, z é o do carro
      vec4 superS(vec3 p,float y,vec3 cor){ float w=max(fwidth(y),.0012), wz=max(fwidth(p.z),.0012), arc=min(length(vec2((abs(p.z)-1.55)/.575,(y+.935)/.585)),9.), fa=max(fwidth(arc),.002);
        float fil=cx(y,-.24,-.185,w)*step(p.z,2.14), ban=cx(y,-.515,-.262,w)*smoothstep(1.-fa,1.+fa,arc)*step(p.z,2.14);
        float u=(p.x>0.?.96-p.z:p.z+.8)/1.06, v=-.31-y, wu=wz/1.06, alto=cx(v,0.,.04,w), fen=cx(v,.055,.095,w), pe=cx(v,.055,.2,w), L=0.;
        L=max(L,cx(u,0.,.35,wu)*max(alto,cx(u,0.,.29,wu)*fen)); L=max(L,cx(u,0.,.09,wu)*pe); L=max(L,cx(u,.42,.5,wu)*fen); L=max(L,cx(u,.565+max(0.,.04-v)*1.1,.735,wu)*alto); L=max(L,cx(u,.655,.735,wu)*pe);
        for(int i=0;i<3;i++){ float a=.8+float(i)*.3, c=max(0.,.03-v); L=max(L,cx(u,a+c,a+.25-c,wu)*alto); L=max(L,(cx(u,a,a+.08,wu)+cx(u,a+.17,a+.25,wu))*pe); }
        float t=clamp((-.262-y)/.253,0.,1.); vec3 cz=mix(vec3(.12,.128,.132),vec3(.27,.283,.288),smoothstep(0.,.85,t)); cz=mix(cz,vec3(.045,.048,.05),L*(1.-smoothstep(.05,.19,v))*.92); return vec4(mix(cz,cor,fil),max(fil,ban)*step(.915,abs(p.x))); }` : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      ${roda ? '' : '// lataria recortada: some o que ficaria dentro do pneu gigante (y, z, raio e lado de dentro)\n if(uCo.z>0.&&abs(vA.x)>uCo.w){ float rc=length(vec2(vA.y-uCo.x,abs(vA.z)-uCo.y)); if(rc<uCo.z&&rc>uCr) discard; }'}
      vec3 pw=pow(abs(normalize(vLn)),vec3(4.)); pw/=pw.x+pw.y+pw.z; vec4 n1=tri(vL*1.3,pw), n2=tri(vL*4.1+.37,pw); float nl=n1.r*.6+n2.r*.4, seca=smoothstep(.35,.7,n1.r); lama=0.; dL=vec3(0.);
      if(uSuj>.001){ ${roda ? 'lama=smoothstep(.0,.16,uSuj*1.15-nl*.95);' : 'float alt=max(vA.y+.35,0.); lama=smoothstep(0.,.09,uSuj*1.9-alt*1.15-nl*.95); lama=max(lama,smoothstep(.0,.12,uSuj*1.25-alt*.45-1.0+n2.g*.62));'}
        vec2 gx=(texture2D(tRu,vL.zy*4.1+.37).ba-.5)*pw.x, gy=(texture2D(tRu,vL.xz*4.1+.37).ba-.5)*pw.y, gz=(texture2D(tRu,vL.xy*4.1+.37).ba-.5)*pw.z; dL=vec3(gy.x+gz.x,gx.y+gz.y,gx.x+gy.y); }
      float po=uPo*${roda ? (amassa ? 'uPo*.04' : '.06') : 'smoothstep(.6,.0,vA.y+.4)*.12'}*(.4+n1.r);
      ${lente ? `vec3 vo=normalize(transpose(mat3(viewMatrix)*mat3(1.))*-vViewPosition); vec2 ql=vec2(dot(vL,pw.x>.5?vec3(0.,0.,1.):vec3(1.,0.,0.)),vL.y)*74.-vo.xy*.55; vec2 cl=abs(fract(ql)-.5); float fk=1.-smoothstep(.2,.7,max(fwidth(ql.x),fwidth(ql.y))), pr=max(cl.x,cl.y); diffuseColor.rgb*=mix(1.,.62+.85*smoothstep(.5,.05,pr)*(.82+.36*step(.5,fract(floor(ql.x)*.5+floor(ql.y)*.5)))-.35*smoothstep(.44,.49,pr),fk);` : ''}
      gasto=0.;
      ${tinta ? `if(uFx>5.5){ vec4 sf=superS(vA,vA.y-uFy.x,uFc); diffuseColor.rgb=mix(diffuseColor.rgb,sf.rgb,sf.a*smoothstep(.45,.75,abs(normalize(vAn).x))); }
      else if(uFx>.5){ float yf=vA.y, lt=smoothstep(.45,.75,abs(normalize(vAn).x)), aa=max(fwidth(yf),.0012), q=0., b=uFy.x; // faixa de época, medida da linha da cintura para baixo
        if(uFx<1.5) q=smoothstep(-aa,aa,yf-(b-.13)); else if(uFx<2.5) q=1.-smoothstep(-aa,aa,yf-(b-uFy.y*.62)); else if(uFx>4.5){ q=1.-smoothstep(-aa,aa,yf-(b-uFy.z)); float w=.046+.075*clamp((yf-b+.445)/.21,0.,1.)+.22*pow(clamp((yf-b+.24)/.045,0.,1.),2.); if(vA.z>uFy.w) q*=smoothstep(-aa,aa,abs(vA.x)-w); } else if(uFx<3.5) q=lt*smoothstep(-aa,aa,yf-(b-.31))*(1.-smoothstep(-aa,aa,yf-(b-.13)));
        else q=lt*max(smoothstep(-aa,aa,yf-(b-.18))*(1.-smoothstep(-aa,aa,yf-(b-.12))),smoothstep(-aa,aa,yf-(b-.235))*(1.-smoothstep(-aa,aa,yf-(b-.21))));
        diffuseColor.rgb=mix(diffuseColor.rgb,uFc,q); }` : ''}
      ${tinta || velho ? `if(uVe.x+uVe.y>.001){ // x = ferrugem, y = primer, z = desbotado
        vec4 r1=tri(vA*.55+.13,pw), r2=tri(vA*1.9+.61,pw), r3=tri(vA*7.3,pw); float cinz=dot(diffuseColor.rgb,vec3(.3,.5,.2));
        vec3 velha=mix(diffuseColor.rgb,vec3(cinz)*1.1+.05,.38)*(.72+.5*r1.r); velha=mix(velha,velha*.6,smoothstep(.45,.75,r2.r)*.5); diffuseColor.rgb=mix(diffuseColor.rgb,velha,uVe.z);
        float bx=smoothstep(.45,-.35,vA.y-uFy.x+.45), cm=smoothstep(.55,.95,normalize(vAn).y), nf=r1.r*.5+r2.r*.32+r3.g*.18; float f=smoothstep(.52,.58,nf+bx*.13+cm*.07)*uVe.x, halo=smoothstep(.45,.54,nf+bx*.13+cm*.07)*uVe.x;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.09,.045),halo*.5); diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.075,.027,.014),vec3(.2,.072,.03),r3.r*.75+r2.g*.35),f);
        float pr=uVe.y; vec3 fundo=mix(vec3(.36,.345,.33),vec3(.24,.1,.075),smoothstep(.56,.61,r1.r*.7+r2.r*.3)*.85); fundo*=.93+.12*r3.r; diffuseColor.rgb=mix(diffuseColor.rgb,fundo,pr); gasto=max(max(f,halo*.6),max(pr*.92,uVe.z*.62)); }` : ''}
      ${tinta ? 'float vz=abs(dot(normalize(vNormal),normalize(vViewPosition))); diffuseColor.rgb*=mix(1.,.62+.5*vz,metalness*1.6);' : ''}
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.17,.1),po);
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.1,.045,.022),vec3(.2,.1,.052),nl*.7+seca*.35),lama*.97);`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(${kit ? 'vMr.y' : 'roughness'}+po*.6+gasto*.5,.36+seca*.45+nl*.15,lama);`).replace('#include <metalnessmap_fragment>', `float metalnessFactor=${kit ? 'vMr.x' : 'metalness'}*(1.-lama)*(1.-gasto*.9);`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal-(viewMatrix*vec4(transpose(mat3(uInvF))*dL,0.)).xyz*lama*.9);')
      .replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>\n#ifdef USE_CLEARCOAT\n clearcoatNormal=normal;\n#endif')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\n material.clearcoat*=(1.-lama)*(1.-min(1.,gasto*1.25));\n#endif')
      .replace('#include <aomap_fragment>', `if(uAc>0.){ vec3 na=normalize(vAn)*(gl_FrontFacing?1.:-1.); float oc=0.,d=uAc*1.9; for(int i=0;i<4;i++){ float s=textureLod(tAO,(vA+na*d-uA0)/uA1,float(i)*.8).r; oc+=(1.-oc)*min(1.,s*(.55+float(i)*.35)); d*=2.; }
        float ao=1.-.82*oc; reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao; reflectedLight.directDiffuse*=mix(1.,ao,.3);
        #ifdef USE_CLEARCOAT
        clearcoatSpecularIndirect*=ao;
        #endif
      }`).replace('uniform vec3 uA0, uA1;', 'uniform vec3 uA0, uA1; uniform mat4 uInv;').replace('uInvF', 'uInv');
    if (vidro) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float br=max(max(totalSpecular.r,totalSpecular.g),totalSpecular.b), al=clamp(diffuseColor.a+br*(1.-diffuseColor.a),0.,1.); gl_FragColor=vec4((totalDiffuse*diffuseColor.a+totalSpecular+totalEmissiveRadiance*diffuseColor.a)/max(al,.001),al);');
  };
  m.customProgramCacheKey = () => 'acaba5' + velho + roda + kit + lente + vidro + tinta + !!amassa; return m;
}
