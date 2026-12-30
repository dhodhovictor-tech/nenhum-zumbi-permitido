// O carro de quem te desafiou, andando na mesma trilha. Não tem física: segue a estrada no ritmo que turma.js calculou, com as quatro rodas no chão. O giro do motor (Pe) sai dessa velocidade, e js/som.js toca (vizinho).
// Relógio do duelo: a pessoa larga VANT segundos antes. Vale o tempo de cada um, então estar logo atrás já é estar ganhando.
import * as THREE from 'three';
import { JIPES } from './jipes.js';
import { monta } from './pecas.js';
import { Jipe } from './fisica.js';
import { ModeloJipe } from './modelo.js';
import { FUNDO, Passo, Pe, VANT, montagemDele, quem } from './turma.js';
export { VANT };
const lim = (v, a, b) => Math.max(a, Math.min(b, v));

export class Duelo {
  constructor(c, D, total) { // c = Cenas
    const r = this.quem = quem(D.id), J = JIPES.find(j => j.id === r.jipe), esp = monta(J, montagemDele(r, D.cat)); this.c = c; this.t = c.t; this.p = new Passo(c.t, r, total, esp.larg); this.j = new Jipe(esp, c.t); this.pe = new Pe(this.j);
    const m = this.m = c.guarda(new ModeloJipe(esp, esp.m.cor, this.j.cg)); m.farol.removeFromParent(); m.farol.target.removeFromParent(); m.suj.value = 0.25; m.sujRoda.value = 0.6; m.ambiente(c.m.refl, c.m.cena.environmentIntensity); c.m.cena.add(m.grupo);
    this.bate = [-1, 0, 1].map(k => ({ x: 0, z: -999, r: Math.min(0.85, esp.larg / 2), e: null, k: k * (esp.comp / 2 - 0.75) })); c.t.obst.push(...this.bate); this.assenta(0);
  }
  assenta(dt) {
    const { t, j, p } = this, z = p.z, e = j.e, b = e.bitola / 2, q = e.entre / 2, tg = Math.atan2(t.centro(z + 2) - t.centro(z - 2), 4) + lim((p.u - (this.u0 ?? p.u)) / Math.max(0.05, z - (this.z0 ?? z - 1)), -0.3, 0.3), h = this.h = this.h === undefined || !dt ? tg : this.h + (tg - this.h) * Math.min(1, dt * 5), x = t.centro(z) + p.u, sx = Math.sin(h), cx = Math.cos(h), y = (l, f) => t.altura(x + cx * l * b + sx * f * q, z - sx * l * b + cx * f * q);
    const A = y(1, 1), B = y(-1, 1), C = y(1, -1), D = y(-1, -1), Z = new THREE.Vector3(sx, (A + B - C - D) / 4 / q, cx).normalize(), X = new THREE.Vector3(cx, lim((A - B + C - D) / 4 / b, -0.24, 0.24), -sx).normalize(), Y = new THREE.Vector3().crossVectors(Z, X).normalize(); X.crossVectors(Y, Z); const Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)), O = this.Q ||= Q.clone(), fund = FUNDO[t.trecho(z).t] || 0; this.fundo = (this.fundo || 0) + (fund - (this.fundo || 0)) * Math.min(1, dt * 2);
    O.slerp(Q, dt ? Math.min(1, dt * 9) : 1); const alto = (A + B + C + D) / 4 + j.cg - 0.04 - this.fundo; this.y = this.y === undefined || !dt ? alto : this.y + (alto - this.y) * Math.min(1, dt * 11); j.p = [x, this.y, z]; j.q = [O.x, O.y, O.z, O.w]; j.eixos();
    [A, B, C, D].forEach((g, i) => { const w = j.rodas[i], l = i % 2 ? -1 : 1, f = i < 2 ? 1 : -1, chao = this.y + j.X[1] * l * b + j.Z[1] * f * q - j.cg + 0.04 + this.fundo; w.comp = j.solta - (j.cg - e.raio) + lim(g - chao, -0.14, 0.12); w.giro += p.v * dt / e.raio; w.ar = false; }); j.vira = lim((tg - h) * 1.6, -0.5, 0.5); this.u0 = p.u; this.z0 = z;
    this.m.mostra(j, dt); this.m.grupo.visible = true;
  }
  anda(dt, jipe, T, valendo) {
    const t = this.t, eu = { z: jipe.p[2], u: jipe.p[0] - t.centro(jipe.p[2]), v: jipe.frente, larg: jipe.e.larg }, ev = this.p.anda(dt, eu, T, valendo), p = this.p, longe = Math.abs(p.z - eu.z); this.assenta(dt); this.pe.anda(dt, p.v, this.j.Z[1], (FUNDO[t.trecho(p.z).t] || 0) / 0.16);
    this.m.grupo.visible = longe < 130; const solido = p.z - eu.z > 2.5 && p.modo !== 'passa'; for (const o of this.bate) if (solido) { o.x = this.j.p[0] + Math.sin(this.h) * o.k; o.z = p.z + Math.cos(this.h) * o.k; } else o.z = -999;
    const tr = t.trecho(p.z).t, part = this.c.g.part?.(); if (part && p.v > 1.2 && longe < 45) { const nv = t.nivelAgua(this.j.p[0], p.z), agua = nv > this.y - this.j.cg + 0.06, barro = FUNDO[tr]; if (agua || barro) for (const w of [2, 3]) { const l = w % 2 ? -1 : 1, X = this.j.X, Z = this.j.Z, q = this.j.e.entre / 2, x = this.j.p[0] + X[0] * l * 0.7 - Z[0] * q, z = p.z + X[2] * l * 0.7 - Z[2] * q, y = agua ? nv : this.y - this.j.cg + 0.1; part.solta(dt * 60 * (agua ? 0.9 : 3), () => ({ x, y, z, vx: X[0] * l * Math.random() - Z[0] * (1 + Math.random() * 2), vy: 1 + Math.random() * (agua ? 2 : 3.2), vz: X[2] * l * Math.random() - Z[2] * (1 + Math.random() * 2), tam: agua ? 0.05 + Math.random() * 0.08 : 0.014 + Math.random() ** 3 * 0.08, cor: agua ? [0.5, 0.5, 0.44] : [0.2, 0.12, 0.07], a: agua ? 0.5 : 1, vida: agua ? 0.7 : 1.1, g: agua ? 7 : 9.8, duro: agua ? 0 : 1 })); } }
    if (FUNDO[tr]) { this.m.suj.value = Math.min(1, this.m.suj.value + dt * 0.03); this.m.sujRoda.value = Math.min(1, this.m.sujRoda.value + dt * 0.1); } return ev;
  }
}
