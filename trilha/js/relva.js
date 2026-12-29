// Relva: grama miúda e mato rasteiro em pé, só em volta do jipe. Cada canteiro tem lugar fixo no mundo; quando o jipe anda, os que ficaram para trás viram os da frente.
import * as THREE from 'three';
import { DZ, ruido } from './terreno.js';

const S = 0.46, sorte = (x, z, k) => { const v = Math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

export class Relva {
  // zona(x, z) diz quanto ali é grama (1) e quanto é folha caída (0), igual ao desenho do chão
  constructor(t, { mat, geos, zona, cor, raio, guarda, cena }) {
    this.t = t; this.zona = zona; this.R = raio; const W = this.W = Math.ceil(raio * 2 / S), N = W * W; this.id = new Int32Array(N * 2).fill(1 << 30); this.cor = cor;
    this.uC = { value: new THREE.Vector3() }; const m = guarda(mat.clone()), base = mat.onBeforeCompile;
    m.onBeforeCompile = (s, r) => { base(s, r); s.uniforms.uC = this.uC; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uC;').replace('#include <begin_vertex>', `#include <begin_vertex>\n#ifdef USE_INSTANCING\n transformed.y*=1.-smoothstep(${(raio * 0.62).toFixed(1)},${(raio * 0.97).toFixed(1)},distance(instanceMatrix[3].xz,uC.xz)); transformed.x+=sin(uT*2.1+instanceMatrix[3].x*1.7+instanceMatrix[3].z)*position.y*.16;\n#endif`); };
    m.customProgramCacheKey = () => 'relva' + raio;
    this.lotes = geos.map(g => { const im = new THREE.InstancedMesh(g, m, N); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.instanceMatrix.array.fill(0); im.setColorAt(0, new THREE.Color(1, 1, 1)); im.instanceColor.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.receiveShadow = true; cena.add(im); guarda(im); return im; });
  }
  // aparelho sofrendo: primeiro sai o mato de folha larga, depois a relva toda
  alivia(n) { this.lotes[1].visible = n < 1; this.lotes[0].visible = n < 2; }
  anda(cx, cz) {
    this.uC.value.set(cx, 0, cz); const { W, id } = this, x0 = Math.round(cx / S - W / 2), z0 = Math.round(cz / S - W / 2); if (x0 === this.x0 && z0 === this.z0) return; this.x0 = x0; this.z0 = z0;
    let a = Infinity, b = -1;
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
      const gx = x0 + i, gz = z0 + j, k = ((gz % W + W) % W) * W + (gx % W + W) % W; if (id[k * 2] === gx && id[k * 2 + 1] === gz) continue; id[k * 2] = gx; id[k * 2 + 1] = gz; if (k < a) a = k; if (k > b) b = k;
      this.#planta(k, gx, gz);
    }
    if (b >= 0) for (const im of this.lotes) for (const [at, s] of [[im.instanceMatrix, 16], [im.instanceColor, 3]]) { at.addUpdateRange(a * s, (b - a + 1) * s); at.needsUpdate = true; }
  }
  #planta(k, gx, gz) {
    const { t } = this, [L0, L1] = this.lotes, x = (gx + sorte(gx, gz, 1)) * S, z = (gz + sorte(gx, gz, 2)) * S; for (const l of this.lotes) l.instanceMatrix.array.fill(0, k * 16, k * 16 + 16);
    if (z < 1 || z > t.fim - 1) return; const u = x - t.centro(z), v = Math.round(z / DZ) * t.m + t.coluna(u), fora = Math.abs(u) - t.meia(z); if (fora < -0.1 + sorte(gx, gz, 3) * 0.7 || t.P[v] || t.M0[v] > 0.04 || Math.abs(u) > 60) return;
    const y = t.altura(x, z), inc = Math.max(Math.abs(t.altura(x + 0.4, z) - y), Math.abs(t.altura(x, z + 0.4) - y)) / 0.4; if (inc > 1.25 || t.noRio(x, z, 0.05) || t.vazio(z, u, 0.2)) return;
    const g = this.zona(x, z), q = sorte(gx, gz, 4), erva = q > 0.86 - (1 - g) * 0.1; if (sorte(gx, gz, 5) > 0.16 + g * 0.9 && !erva || erva && sorte(gx, gz, 8) > 0.5) return;
    const im = erva ? L1 : L0, tufo = 0.62 + 0.75 * Math.max(0, ruido(x / 1.6, z / 1.6, 84) * 1.4 + 0.35), e = (0.6 + sorte(gx, gz, 6) * 0.7) * tufo * (0.62 + 0.38 * Math.min(1, fora / 1.5)) * (erva ? 0.8 : 1), a = sorte(gx, gz, 7) * 6.283, c = Math.cos(a) * e, s = Math.sin(a) * e, m = im.instanceMatrix.array, o = k * 16;
    m[o] = c; m[o + 2] = -s; m[o + 5] = e * (1.15 + g * 0.5); m[o + 8] = s; m[o + 10] = c; m[o + 12] = x; m[o + 13] = y - 0.03; m[o + 14] = z; m[o + 15] = 1;
    const f = (0.7 + sorte(gx, gz, 9) * 0.75) * (0.82 + tufo * 0.3); for (let i = 0; i < 3; i++) im.instanceColor.array[k * 3 + i] = erva ? f * (0.62 + 0.12 * this.cor[i]) : f * this.cor[i];
  }
}

// beira de barranco: onde a parede acaba e o mato começa, capim e raiz caem por cima do corte
export function beiras(t, poe) {
  for (let z = 6; z < t.fim - 6; z += 0.62) { const hw = t.meia(z); for (const l of [-1, 1]) { let pe = null, ant = t.altura(t.centro(z) + l * (hw - 0.2), z);
    for (let u = hw + 0.1; u < hw + 6.5; u += 0.3) { const x = t.centro(z) + l * u, y = t.altura(x, z), inc = (y - ant) / 0.3; if (inc > 1.35 && pe === null) pe = ant; else if (pe !== null && inc < 0.75) { const h = ant - pe; if (h > 0.55 && !t.P[Math.round(z / DZ) * t.m + t.coluna(l * u)] && !t.vazio(z, l * u, 0.3) && !t.noRio(x, z, 0.05)) poe(x - l * 0.2, ant, z, Math.min(1.25, 0.5 + h * 0.4), l > 0 ? -Math.PI / 2 : Math.PI / 2); break; } ant = y; } } }
}
