// Pelagem: junta as peças de um bicho numa malha só e pinta pelo, pena, lã ou escama por cima, com mancha, sujeira de barro na canela e casco escuro.
import * as THREE from 'three';

// cada pintura recebe p (lugar no corpo), n (para onde olha), t (textura de pelo) e mexe em c (cor), al (relevo) e ru (aspereza)
const PINTA = {
  boi: `float cupim=smoothstep(.98,1.32,p.y)*smoothstep(-.1,.35,p.z)*smoothstep(1.35,.8,p.z); c*=mix(vec3(1.),vec3(.52,.5,.5),cupim*.75); c*=mix(vec3(1.),vec3(.62,.6,.6),smoothstep(.2,-.5,n.y)*smoothstep(.95,.7,p.y)*.6);
    c*=mix(1.,.45,smoothstep(.05,.0,length(vec3(abs(p.x)-.1,p.y-1.375,p.z-1.15))-.02)); c=mix(c,vec3(.035,.03,.028),smoothstep(1.33,1.38,p.z+(t.b-.5)*.03)*smoothstep(1.2,1.16,p.y)); c*=mix(1.,.7,smoothstep(.03,.0,abs(p.y-.52))*step(p.y,.6)); lama=smoothstep(.62,.12,p.y+(t.b-.5)*.35); casco=step(p.y,.075);`,
  bufalo: `c=mix(c,vec3(.13,.1,.075),smoothstep(.45,.75,t.b)*.3); lama=smoothstep(.8,.3,p.y+(t.b-.5)*.5)*.8; casco=step(p.y,.07); ru=.62;`,
  ema: `al*=2.2; c*=mix(.55,1.35,t.b); c=mix(c,vec3(.62,.58,.52),smoothstep(-.1,-.7,n.y)*smoothstep(.6,.8,p.y)*.6);`,
  lobo: `c=mix(c,c*vec3(.45,.4,.4),smoothstep(.78,.9,p.y)*smoothstep(.45,.1,p.z)*smoothstep(.055,.0,abs(p.x))*.8); c=mix(c,vec3(.55,.42,.28),smoothstep(-.2,-.8,n.y)*smoothstep(.55,.7,p.y)*.5);`,
  jacare: `vec2 q=vec2(p.z*30.,atan(p.x,p.y-.02)*9.); q.x+=step(1.,mod(q.y,2.))*.5; vec2 f=abs(fract(q)-.5); f+=(t.xy-.5)*.16; float es=smoothstep(.52,.3,max(f.x,f.y)+hh(floor(q)).x*.08); al=0.; c*=mix(.38,1.25,es)*(.8+.4*t.b); c=mix(c,c*.45,smoothstep(.4,.5,abs(fract(p.z*3.1+t.b*.2)-.5))*.7); c=mix(c,vec3(.4,.36,.2),smoothstep(.0,-.6,n.y)); ru=mix(.35,.6,es);`,
  tuiuiu: `al*=1.4; c*=mix(.82,1.08,t.b); c=mix(c,c*vec3(.75,.74,.76),smoothstep(.1,-.7,n.y));`,
  ovelha: `vec3 w=p*21.; float la=sin(w.x+sin(w.y*1.7+w.z))*sin(w.y*1.1+sin(w.z*1.3))*sin(w.z+sin(w.x*1.9)); al=0.; if(c.r>.12){ c*=.78+.4*smoothstep(-.6,.7,la); c=mix(c,c*vec3(.72,.62,.48),smoothstep(.2,-.6,n.y)*.8); lan=la; }`,
  capivara: `al*=2.4; c*=mix(.62,1.3,t.b); c=mix(c,vec3(.3,.2,.11),smoothstep(-.1,-.7,n.y)*.5); lama=smoothstep(.2,.02,p.y)*.7;`,
  onca: `{ vec2 q=vec2(p.z*10.,p.y>.44?atan(p.y-.58,abs(p.x))*2.1+9.:p.y*12.), k=floor(q); float d=9.; for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){ vec2 o=vec2(float(i),float(j)); d=min(d,length(k+o+.25+hh(k+o)*.5-q)); }
    float pe=smoothstep(.42,.34,p.y)+smoothstep(.6,.66,p.z), an=mix(smoothstep(.2,.26,d)*(1.-smoothstep(.36,.43,d)),1.-smoothstep(.2,.28,d),clamp(pe,0.,1.)); c=mix(c,vec3(.62,.5,.36),max(smoothstep(.46,.3,p.y)*.3,smoothstep(-.1,-.7,n.y)*.8)); c*=mix(.86,1.1,t.b); c=mix(c,vec3(.018,.012,.008),an*.92); }`,
  dromedario: `al*=1.5; c*=mix(.74,1.14,t.b); c*=mix(1.,.72,smoothstep(1.95,2.5,p.y)*smoothstep(.5,.1,abs(p.z))); lama=0.;`,
};

export function pelagem(guarda, tex) {
  const mats = {}, mat = nome => mats[nome] ||= (() => { const m = guarda(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide, envMapIntensity: 0.6 }));
    m.onBeforeCompile = s => { s.uniforms.tPelo = { value: tex }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 parte; varying vec2 vPa; varying vec3 vO, vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPa=parte; vO=position; vNo=normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPa; varying vec3 vO, vNo; uniform sampler2D tPelo; float ruP; vec3 nP; vec2 hh(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5); }')
        .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 p=vO, n=normalize(vNo), c=diffuseColor.rgb; float al=.35, ru=.95, lama=0., casco=0., lan=0.; vec4 t=texture2D(tPelo,vec2(p.z*1.9+p.x*.8,p.y*.75+p.x*.5)); vec2 g=t.xy*2.-1.; nP=vec3(0.); ruP=vPa.y;
          if(vPa.x<.5){ c*=.8+.42*t.b; ${PINTA[nome] || ''} c=mix(c,vec3(.16,.085,.045)*(.6+t.b),lama*.75); c=mix(c,vec3(.03,.026,.022),casco); nP=vec3(g.x*.5,g.y,g.x)*al; if(lan!=0.) nP=vec3(cos(p.x*21.),cos(p.y*23.),cos(p.z*21.))*.35*lan; ruP=ru; }
          c*=mix(.62,1.,smoothstep(-.9,.25,n.y)); diffuseColor.rgb=c; }`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=ruP;').replace('#include <normal_fragment_maps>', 'normal=normalize(normal+(viewMatrix*vec4(nP,0.)).xyz*smoothstep(16.,3.,length(vViewPosition)));'); };
    m.customProgramCacheKey = () => 'pelo' + nome; return m; })(), feitas = {};
  const cola = L => { const P = [], N = [], C = [], A = [], I = [], v = new THREE.Vector3(), M3 = new THREE.Matrix3(); for (const o of L) { o.updateMatrix(); const q = o.geometry, a = q.attributes.position, b = q.attributes.normal, base = P.length / 3, m = o.material, k = m.color, duro = m.userData.duro ? 1 : 0; M3.getNormalMatrix(o.matrix); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrix); P.push(v.x, v.y, v.z); v.fromBufferAttribute(b, i).applyMatrix3(M3).normalize(); N.push(v.x, v.y, v.z); C.push(k.r, k.g, k.b); A.push(duro, m.roughness); } if (q.index) for (const i of q.index.array) I.push(base + i); else for (let i = 0; i < a.count; i++) I.push(base + i); }
    const g = guarda(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('parte', new THREE.Float32BufferAttribute(A, 2)); g.setIndex(I); return g; };
  const ehPerna = o => { if (o.scale.x !== 1) return false; const g = o.geometry; g.boundingBox || g.computeBoundingBox(); const q = g.boundingBox; return q.min.y < 0.05 && q.max.y > 0.25 && q.max.z - q.min.z < 0.6; };
  // recebe o grupo de peças soltas e devolve o grupo com uma malha só; a mesma variação aproveita a geometria. Bicho que anda fica com as pernas soltas
  return (G, nome, chave, anda) => {
    const k = nome + chave + (anda ? 'a' : ''), gs = feitas[k] ||= anda ? [cola(G.children.filter(o => !ehPerna(o))), ...G.children.filter(ehPerna).map(o => cola([o]))] : [cola(G.children)];
    const R = new THREE.Group(); R.scale.copy(G.scale); R.position.copy(G.position); R.quaternion.copy(G.quaternion); R.name = G.name; for (const g of gs) { const o = new THREE.Mesh(g, mat(nome)); o.castShadow = o.receiveShadow = true; R.add(o); } return R; };
}
