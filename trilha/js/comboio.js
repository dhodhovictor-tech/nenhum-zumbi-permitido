// O clube andando atrás de você. Quem segue não tem física: anda pela linha em que você passou, no passo da estrada. Atolou, vira um carro de verdade, e sai na sua cinta ou no seu guincho (reboque.js).
// Quando quem atola é você, o carro de trás amarra a cinta e puxa de ré: aí a física é do seu carro, com a força que o peso do outro aguenta.
import * as THREE from 'three';
import { ANDA } from './alonga.js';
import { atolam, montagemDe, nivel, puxaoDe } from './clube.js';
import { Duelo } from './duelo.js';
import { Jipe } from './fisica.js';
import { JIPES } from './jipes.js';
import { ModeloJipe } from './modelo.js';
import { monta } from './pecas.js';
import { acerta } from './reboque.js';
import { Pe, FUNDO } from './turma.js';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), CIMA = new THREE.Vector3(0, 1, 0), CINTA = 6.2, ATRAS = 8.5; // m do para-choque até a cinta esticar; m que a câmera precisa entre um carro e outro

class Vai {
  constructor(B, s, n, k) {
    const c = B.c, t = c.t, J = JIPES.find(j => j.id === s.jipe), esp = monta(J, montagemDe(s, n)); this.c = c; this.t = t; this.s = s; this.n = n; this.k = k; this.j = new Jipe(esp, t); this.pe = new Pe(this.j);
    const m = this.m = c.guarda(new ModeloJipe(esp, s.cor, this.j.cg)); m.farol.removeFromParent(); m.farol.target.removeFromParent(); m.suj.value = 0.15; m.sujRoda.value = 0.4; m.ambiente(c.m.refl, c.m.cena.environmentIntensity); c.m.cena.add(m.grupo);
    this.p = { z: 0, u: 0, v: 0 }; this.preso = null; this.passou = new Set();
  }
  get comp() { return this.j.e.comp; }
}
Vai.prototype.assenta = Duelo.prototype.assenta;

export class Comboio {
  // g: { jipe(), corrida(), fala, ocupa, som, ganhou(s) }
  constructor(cenas, C, gente, semente) {
    this.c = cenas; this.t = cenas.t; this.g = cenas.g; this.hist = []; this.l = gente.map((s, k) => new Vai(this, s, nivel(C, s), k)); this.puxou = {}; this.ajudou = {}; this.ajuda = null; this.parado = 0; this.T = 0;
    const J = this.g.jipe(); this.l.forEach((v, k) => { v.p.z = Math.max(5, J.p[2] - (J.e.comp + v.comp) / 2 - ATRAS); v.p.u = this.l.length > 1 ? (k ? -2 : 2) : 0; v.assenta(0); });
    this.plano = atolam(this.t.trechos, this.l.map(v => ({ nivel: v.n, massa: v.j.e.massa })), semente);
    this.corda = new THREE.Mesh(cenas.cil, cenas.cor('#e0701c', 0.8)); this.corda.visible = false; this.corda.castShadow = true; cenas.m.cena.add(this.corda);
  }
  get gente() { return this.l.map(v => v.s); }
  // quem está mais perto, para o ronco
  get perto() { const z = this.g.jipe().p[2]; return this.l.filter(v => !v.preso).sort((a, b) => Math.abs(a.p.z - z) - Math.abs(b.p.z - z))[0]; }
  // ---- alguém ficou: vira evento de atolado, com o mesmo cabo, a mesma cinta e a mesma pá
  atola(v, q) {
    const { t, c } = this, j = v.j, e = v.preso = { t: 'atolado', socio: v, z: v.p.z, u: v.p.u, l: v.p.u > 0 ? 1 : -1, hw: t.meia(v.p.z), larg: j.e.larg, comp: v.comp, forca: q.forca, dito: 1, j, modelo: v.m, nome: v.s.nome };
    j.v = [0, 0, 0]; j.o = [0, 0, 0]; j.solto = true; for (let k = 0; k < 50; k++) j.anda(1 / 60, { gas: 0, re: 0, vira: 0, mao: true }); j.v = [0, 0, 0]; j.o = [0, 0, 0]; e.z0 = j.p[2]; v.p.v = 0; v.m.suj.value = Math.max(v.m.suj.value, 0.75); v.m.sujRoda.value = 1;
    const L = v.comp / 2 - 0.75; e.corpo = [-L, 0, L].map(d => ({ x: 0, z: 0, r: Math.min(0.9, j.e.larg / 2), e: null, d, dono: j })); acerta(e); t.obst.push(...e.corpo);
    e.corda = new THREE.Mesh(c.cil, this.corda.material); e.corda.visible = false; c.m.cena.add(e.corda); v.m.mostra(j, 0); t.eventos.push(e);
    this.g.som.buzina(); this.g.fala(`${v.s.nome}: “${v.s.f.atola}”`, 5);
  }
  // saiu: volta a seguir de onde está
  soltou(e) {
    const v = e.socio, { t } = this; v.preso = null; v.passou.add(e.trecho); t.eventos.splice(t.eventos.indexOf(e), 1); for (const b of e.corpo) t.obst.splice(t.obst.indexOf(b), 1); e.corda.removeFromParent(); v.j.solto = false; t.def.medalhas = t.def.medalhas.map(m => m + 35);
    v.p.z = v.j.p[2]; v.p.u = v.j.p[0] - t.centro(v.p.z); v.p.v = 0.5; v.u0 = v.z0 = v.y = v.Q = v.h = undefined; v.fundo = 0; this.puxou[v.s.id] = (this.puxou[v.s.id] || 0) + 1; this.g.fala(`${v.s.nome}: “${v.s.f.solto}” A meta ganhou 35 segundos.`, 4.5);
  }
  anda(dt) {
    if (!(dt > 0)) return; const { t } = this, J = this.g.jipe(), C = this.g.corrida(), zJ = J.p[2]; this.T += dt; const i = Math.floor(zJ); for (let q = i; q >= 0 && this.hist[q] === undefined; q--) this.hist[q] = J.p[0] - t.centro(zJ);
    let frente = zJ - J.e.comp / 2 - (this.c.cambao ? this.c.cambao.j.e.comp + 2.4 : 0), vF = J.frente, z0 = this.ajuda ? CINTA - 0.4 : ATRAS;
    for (const v of this.l) {
      const p = v.p; if (v.preso) { v.m.grupo.visible = Math.abs(p.z - zJ) < 110; p.z = v.j.p[2]; frente = Math.min(frente, p.z - v.comp / 2); vF = 0; z0 = 3; continue; } if (this.ajuda?.l.includes(v)) { frente = p.z - v.comp / 2; vF = p.v; z0 = 2; v.assenta(dt); continue; }
      const alvo = Math.max(5, frente - z0 - Math.max(0, vF) * 0.7 - v.comp / 2), falta = alvo - p.z, tr = t.trecho(p.z + 2); if (falta < -14) { p.z = alvo; p.v = 0; v.y = v.Q = v.h = v.u0 = v.z0 = undefined; } // o trator levou você para trás dele
      const max = (ANDA[tr.t] || 3.5) * (falta > 22 ? 1.75 : 1.3), quer = C.valendo || falta < -1 ? lim(falta * 0.7, -2.6, max) : 0; p.v += lim(quer - p.v, -5 * dt, 2.6 * dt); if (Math.abs(p.v) < 0.03 && !quer) p.v = 0;
      const novo = p.z + p.v * dt; const q = this.plano.find(q => q.k === v.k && !q.foi && p.z < q.z && novo >= q.z); p.z = novo; const h = this.hist[Math.floor(p.z)] ?? 0, m = Math.max(0.3, t.meia(p.z) - 0.2); if (p.z + v.comp / 2 < frente - 0.5) p.u += lim(lim(h, -m, m) - p.u, -Math.abs(p.v) * dt * 0.35, Math.abs(p.v) * dt * 0.35); v.assenta(dt); v.pe.anda(dt, Math.abs(p.v), v.j.Z[1], (FUNDO[tr.t] || 0) / 0.16); v.m.grupo.visible = Math.abs(p.z - zJ) < 110; if (FUNDO[tr.t]) { v.m.suj.value = Math.min(1, v.m.suj.value + dt * 0.03); v.m.sujRoda.value = Math.min(1, v.m.sujRoda.value + dt * 0.1); }
      if (q) { q.foi = 1; this.atola(v, q); v.preso.trecho = q.s; } frente = p.z - v.comp / 2; vF = p.v; z0 = 4;
    }
    this.sente(dt, J); if (this.ajuda) this.puxa(dt, J);
  }
  // ---- você ficou: pé no fundo e o carro não anda
  sente(dt, J) {
    const c = this.g.ctrl(), tenta = c.gas > 0.3 || c.re > 0.3, z = J.p[2]; if (this.ondeP === undefined || Math.hypot(J.p[0] - this.ondeP[0], z - this.ondeP[1]) > 1.6) { this.ondeP = [J.p[0], z]; this.parado = 0; } else if (tenta && Math.abs(J.frente) < 0.5) this.parado += dt;
  }
  livres() { const z = this.g.jipe().p[2]; return this.l.filter(v => !v.preso && z - v.p.z < 45 && z > v.p.z); }
  acao() {
    const J = this.g.jipe(); if (this.ajuda) return ['Soltar a cinta', () => this.larga('Cinta solta.')]; if (J.capotado || J.guincho || this.g.corrida().puxando || this.parado < 2) return null; const l = this.livres(); if (!l.length) return null;
    return [`Pedir puxão: ${l[0].s.nome}`, () => { if (Math.abs(J.frente) > 1.2) return this.g.fala('Para o jipe primeiro.', 2.5); this.g.ocupa(6, `${l[0].s.nome}: “${l[0].s.f.puxa}”`, () => this.engata([l[0]])); }];
  }
  engata(l) {
    const J = this.g.jipe(), v = l[0]; v.p.z = J.p[2] - J.e.comp / 2 - v.comp / 2 - CINTA + 0.3; v.p.v = 0; v.p.u = J.p[0] - this.t.centro(J.p[2]); v.y = v.Q = v.h = v.u0 = v.z0 = undefined; v.assenta(0); this.ajuda = { l, z0: J.p[2], x0: J.p[0], t: 0, trava: 0, F: 0 }; J.solto = true;
  }
  puxa(dt, J) {
    const a = this.ajuda, v = a.l[0], max = a.l.reduce((s, q) => s + puxaoDe(q.j.e), 0), A = J.mundo(0, -0.1, -J.e.comp / 2), B = v.j.mundo(0, -0.1, v.comp / 2), D = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], d = Math.hypot(...D) || 1, vr = -(J.v[0] * D[0] + J.v[1] * D[1] + J.v[2] * D[2]) / d - v.p.v; a.t += dt;
    const F = a.F = lim((d - CINTA) * 26000 + vr * 2600, 0, max); if (F) for (let k = 0; k < 3; k++) J.v[k] += D[k] / d * F / J.e.massa * dt; J.solto = !(this.g.ctrl().re > 0.2); // dando ré junto ajuda
    const cheio = F > max * 0.97, forte = F > max * 0.85; v.p.v += lim((cheio ? 0 : -1.5) - v.p.v, -1.6 * dt, 6 * dt); v.p.z = Math.max(4.5, v.p.z + v.p.v * dt); for (const q of a.l.slice(1)) q.p.z = Math.max(4, v.p.z - v.comp / 2 - q.comp / 2 - 2.2); a.trava = forte && Math.abs(J.frente) < (a.l.length > 1 ? 0.1 : 0.4) ? a.trava + dt : Math.max(0, a.trava - dt);
    const c = this.corda, folga = Math.max(0, CINTA - d) * 0.2; c.visible = true; c.position.set((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - folga, (A[2] + B[2]) / 2); c.scale.set(0.022, d, 0.022); c.quaternion.setFromUnitVectors(CIMA, new THREE.Vector3(...D).divideScalar(d));
    const andou = Math.hypot(J.p[0] - a.x0, J.p[2] - a.z0), fora = !J.rodas.some(r => r.fundo > 0.05 || r.barro > 0.08); if (andou > 11 || andou > 3.5 && fora || v.p.z <= 4.6) { for (const q of a.l) this.ajudou[q.s.id] = (this.ajudou[q.s.id] || 0) + 1; return this.larga(`${v.s.nome}: “Pronto. Tenta por outra linha, com mais embalo.”`); }
    if (a.trava > 3 || a.t > 50) { const outro = this.livres().find(q => !a.l.includes(q)); a.trava = 0; if (outro) { a.l.push(outro); this.g.fala(`Só um não deu. ${outro.s.nome} engatou junto!`, 4); } else this.larga(`${v.s.nome}: “Não vem! Meu carro está patinando.” Tenta o guincho, a prancha ou o trator.`); }
  }
  larga(texto) { const J = this.g.jipe(); J.solto = false; this.ajuda = null; this.corda.visible = false; this.parado = 0; this.ondeP = undefined; if (texto) this.g.fala(texto, 4.5); }
  // para o medidor de quem puxa
  medida() { const a = this.ajuda; if (!a) return null; const J = this.g.jipe(), max = a.l.reduce((s, q) => s + puxaoDe(q.j.e), 0), f = a.F / max; return { falta: Math.max(0, 11 - Math.hypot(J.p[0] - a.x0, J.p[2] - a.z0)), l: [[a.l.length > 1 ? 'Os dois' : a.l[0].s.nome, f, f > 0.95 ? 'mau' : f > 0.6 ? 'meio' : 'bom']] }; }
  // na chegada: quem está perto chegou; atolado ou longe ficou
  fim(z) { const ok = v => !v.preso && z - v.p.z < 140; return { chegaram: this.l.filter(ok).map(v => v.s.id), ficaram: this.l.filter(v => !ok(v)).map(v => v.s.id), puxou: this.puxou, ajudou: this.ajudou }; }
}
