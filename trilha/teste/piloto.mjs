// Piloto automático: roda as trilhas sem tela para conferir se dá para completar.
//   node trilha/teste/piloto.mjs [nono|rio|serra]
import { TRILHAS, JIPES } from '../js/trilhas.js';
import { Terreno } from '../js/terreno.js';
import { Jipe } from '../js/fisica.js';

export function pilota(def, esp, { marcha = 'baixa', murcho = true, guincho = true, embalo = 1, log = false } = {}) {
  const t = new Terreno(def), j = new Jipe(esp, t); j.poe(t.largada - 6);
  for (let k = 0; k < 200; k++) j.anda(1 / 60, { gas: 0, re: 0, vira: 0 });
  j.marcha = marcha; j.libras = murcho ? 0 : 1;
  let T = 0, preso = 0, usos = 0, resets = 0, zmax = 0; const onde = [];
  while (T < 900 && j.p[2] < t.chegada) {
    const alvo = j.p[2] + 4 + Math.abs(j.frente) * 0.5, dx = t.centro(alvo) - j.p[0], dz = alvo - j.p[2];
    const l = dx * j.X[0] + dz * j.X[2], f = dx * j.Z[0] + dz * j.Z[2];
    const tr = t.trecho(j.p[2] + 3).t, vq = { livre: 9, atoleiro: 9, rio: 4, pedras: 3, valeta: 4, lateral: 4, troncos: 4, pinguela: 3 }[tr] * embalo;
    const gas = Math.max(0, Math.min(1, (vq - j.frente) * 0.7));
    j.anda(1 / 60, { gas, re: 0, vira: Math.max(-1, Math.min(1, Math.atan2(l, f) * 2.2)) }); T += 1 / 60;
    if (!j.p.every(Number.isFinite)) throw Error('NaN em ' + T);
    if (j.p[2] > zmax + 0.4) { zmax = j.p[2]; preso = 0; } else preso += 1 / 60;
    if (preso > 3 && guincho && !j.guincho && usos < 60) { if (j.engata()) { usos++; onde.push(tr[0] + Math.round(j.p[2])); preso = 0; } }
    if (preso > 12) { resets++; onde.push('R' + tr[0] + Math.round(j.p[2])); j.poe(j.p[2] + (resets > 2 ? 6 : 3)); preso = 0; if (resets > 8) break; }
    if (log && Math.round(T * 60) % 60 === 0) console.log(T.toFixed(0), tr, 'z', j.p[2].toFixed(1), 'v', j.frente.toFixed(1), 'fundo', j.rodas.map(r => r.fundo.toFixed(2)).join(' '), 'pan', j.pancou.toFixed(2), 'pat', j.patina.toFixed(1), 'up', j.Y[1].toFixed(2), 'y', (j.p[1] - t.altura(j.p[0], j.p[2])).toFixed(2));
  }
  return { fim: j.p[2] >= t.chegada, T: Math.round(T), z: Math.round(j.p[2]), de: Math.round(t.chegada), guincho: usos, resets, onde: onde.join(' ') };
}
if (process.argv[1]?.endsWith('piloto.mjs')) {
  const so = process.argv[2]; // opcional: id de uma trilha só, para rodar em paralelo
  for (const d of TRILHAS) if (!so || d.id === so) for (const e of JIPES) for (const o of [{}, { marcha: 'alta', murcho: false }]) {
    const r = pilota(d, e, o); console.log(d.id, e.id, o.marcha ? 'alta/cheio ' : 'reduz/murcho', JSON.stringify(r));
  }
}
