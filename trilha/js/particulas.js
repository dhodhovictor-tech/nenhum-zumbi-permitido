import * as THREE from 'three';
const N = 1800;
export class Particulas {
  constructor() {
    this.l = Array.from({ length: N }, () => ({ vida: 0 })); this.i = 0; this.resto = 0;
    const g = this.g = new THREE.BufferGeometry(); this.p = new Float32Array(N * 3); this.c = new Float32Array(N * 4); this.t = new Float32Array(N * 2); this.d = new Float32Array(N * 3); // d = para onde vai: o torrão estica no rumo do voo
    for (const [k, a, s] of [['position', this.p, 3], ['cor', this.c, 4], ['t', this.t, 2], ['vel', this.d, 3]]) { const b = new THREE.BufferAttribute(a, s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); }
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { alt: { value: 1 }, f: { value: new THREE.Color() }, n: { value: new THREE.Vector2(10, 100) } },
      vertexShader: `attribute vec4 cor; attribute vec2 t; attribute vec3 vel; varying vec4 c; varying float d,q; varying vec3 e; uniform vec2 n; uniform float alt;
        void main(){ vec4 v=modelViewMatrix*vec4(position,1.); c=cor; d=t.y; q=smoothstep(n.x,n.y,-v.z); gl_Position=projectionMatrix*v; e=vec3(1.,0.,1.);
          if(d>.5){ vec3 r=(modelViewMatrix*vec4(vel,0.)).xyz; vec2 s=r.xy-v.xy/v.z*r.z; float l=length(s); if(l>.01) e=vec3(s/l,1.+min(1.9,l*.2)); c.a*=smoothstep(1.2,2.6,-v.z); } // colado na câmera some, para não tapar a vista
          gl_PointSize=t.x*e.z*alt/max(.3,-v.z); }`,
      fragmentShader: `varying vec4 c; varying float d,q; varying vec3 e; uniform vec3 f;
        void main(){ vec2 p=gl_PointCoord*2.-1.; float a; vec3 k=c.rgb;
          if(d>.5){ vec2 o=vec2(p.x,-p.y), w=vec2(dot(o,e.xy),dot(o,vec2(-e.y,e.x))*e.z); float s=c.r*911.+c.g*1733., g=atan(w.y,w.x);
            float b=1.+.16*sin(g*2.+s)+.13*sin(g*3.+s*1.7)+.09*sin(g*5.+s*2.3)+.06*sin(g*9.+s*3.1), r=length(w)*b*(1.+.3*max(0.,-w.x)); if(r>1.) discard; a=smoothstep(1.,.8,r);
            float h=sin(w.x*4.+s)*sin(w.y*5.+s*1.3)+.5*sin(w.x*9.-w.y*7.+s*2.1); k*=.5+.7*smoothstep(-.6,.7,o.y*e.z*.7+h*.3); k+=vec3(.05,.047,.043)*smoothstep(.75,1.15,o.y*e.z*.6+h*.75); }
          else { float r=dot(p,p); if(r>1.) discard; a=(1.-r)*(1.-r); }
          gl_FragColor=vec4(mix(k,f,q),c.a*a);
          #include <colorspace_fragment>
        }` });
    this.malha = new THREE.Points(g, this.m); this.malha.frustumCulled = false; this.malha.renderOrder = 4;
    this.malha.onBeforeRender = (r, s, cam) => { this.m.uniforms.alt.value = r.domElement.height * cam.projectionMatrix.elements[5]; };
  }
  limpa(f, a, b, cor) { if (cor) this.m.uniforms.f.value.copy(cor); else { for (const q of this.l) q.vida = 0; this.m.uniforms.f.value.set(f); } this.m.uniforms.n.value.set(a, b); }
  // n pode ser fração: vira chance
  solta(n, f) { let k = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0); while (k-- > 0) { const q = f(); q.max = q.vida *= 0.7 + Math.random() * 0.6; this.l[this.i = (this.i + 1) % N] = q; } }
  anda(dt, ter) {
    for (let i = 0; i < N; i++) { const q = this.l[i]; if (q.vida <= 0) { this.t[i * 2] = 0; this.p[i * 3 + 1] = -999; continue; }
      q.vida -= dt; q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.cresce) q.tam += q.cresce * dt;
      if (q.duro && q.vy < 0 && q.y < ter.altura(q.x, q.z)) q.vida = 0;
      this.p.set([q.x, q.y, q.z], i * 3); this.c.set([...q.cor, q.a * Math.min(1, q.vida / q.max * (q.duro ? 5 : 1.6))], i * 4); this.t[i * 2] = q.tam; this.t[i * 2 + 1] = q.duro || 0; if (q.duro) { this.d[i * 3] = q.vx; this.d[i * 3 + 1] = q.vy; this.d[i * 3 + 2] = q.vz; } }
    for (const k of ['position', 'cor', 't', 'vel']) this.g.attributes[k].needsUpdate = true;
  }
}
