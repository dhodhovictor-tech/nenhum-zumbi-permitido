import * as THREE from 'three';
const N = 700;
export class Particulas {
  constructor() {
    this.l = Array.from({ length: N }, () => ({ vida: 0 })); this.i = 0; this.resto = 0;
    const g = this.g = new THREE.BufferGeometry(); this.p = new Float32Array(N * 3); this.c = new Float32Array(N * 4); this.t = new Float32Array(N * 2);
    for (const [k, a, s] of [['position', this.p, 3], ['cor', this.c, 4], ['t', this.t, 2]]) { const b = new THREE.BufferAttribute(a, s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); }
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { alt: { value: 1 }, f: { value: new THREE.Color() }, n: { value: new THREE.Vector2(10, 100) } },
      vertexShader: 'attribute vec4 cor; attribute vec2 t; varying vec4 c; varying float d,q; uniform vec2 n; uniform float alt; void main(){ vec4 v=modelViewMatrix*vec4(position,1.); c=cor; d=t.y; q=smoothstep(n.x,n.y,-v.z); gl_Position=projectionMatrix*v; gl_PointSize=t.x*alt/max(.3,-v.z); }',
      fragmentShader: 'varying vec4 c; varying float d,q; uniform vec3 f; void main(){ vec2 p=gl_PointCoord*2.-1.; if(d>.5){ float g=atan(p.y,p.x); p*=1.12+.2*sin(g*3.+c.r*90.)+.13*sin(g*5.+c.g*140.); } float r=dot(p,p); if(r>1.) discard; float a=mix((1.-r)*(1.-r),smoothstep(1.,.6,r),d); vec3 k=c.rgb*(d>.5?.95-.7*(p.y*.5+.5)+.5*smoothstep(.35,.0,length(p-vec2(-.25,-.4))):1.); gl_FragColor=vec4(mix(k,f,q),c.a*a); \n#include <colorspace_fragment>\n}' });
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
      this.p.set([q.x, q.y, q.z], i * 3); this.c.set([...q.cor, q.a * Math.min(1, q.vida / q.max * (q.duro ? 5 : 1.6))], i * 4); this.t[i * 2] = q.tam; this.t[i * 2 + 1] = q.duro || 0; }
    for (const k of ['position', 'cor', 't']) this.g.attributes[k].needsUpdate = true;
  }
}
