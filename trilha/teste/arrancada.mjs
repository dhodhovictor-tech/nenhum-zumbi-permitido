// 0 a 40 km/h na estrada de chão e ficha de cada jipe:  node trilha/teste/arrancada.mjs
import { JIPES } from '../js/jipes.js'; import { monta, peca, montagemOriginal } from '../js/pecas.js'; import { Terreno } from '../js/terreno.js'; import { Jipe } from '../js/fisica.js';
const pista = () => new Terreno({ semente: 3, molhado: 0.05, curva: 0, clima: 'sol', mata: { araucaria: 1, folhosa: 0, xaxim: 0 }, lados: [0, 0], secoes: [{ t: 'livre', len: 500, sobe: 0 }] });
for (const b of JIPES) for (const extra of [{}, { turbo: 'tb1', bicos: 'bc1', embreagem: 'emb1' }]) {
  const o = montagemOriginal(b), fab = peca('motor', o.motor).fab, e = monta(b, { ...o, ...extra, ...(extra.turbo && fab ? { turbo: 'tb2', pressao: 1.6 } : {}) }), t = pista(), j = new Jipe(e, t); j.poe(30); let T = 0; const m = {}; const seq = [];
  while (T < 40 && j.p[2] < 500) { const dx = t.centro(j.p[2] + 6) - j.p[0]; j.anda(1 / 60, { gas: 1, re: 0, vira: Math.max(-1, Math.min(1, dx * 0.3 - j.Z[0] * 2)) }); T += 1 / 60; const v = j.frente * 3.6; for (const k of [20, 40, 60]) if (v > k && !m[k]) m[k] = T.toFixed(1); if (seq.at(-1) !== j.g) seq.push(j.g); }
  const n = e.numeros; console.log(b.id.padEnd(10), n.cv.toFixed(0) + 'cv', n.kgfm.toFixed(1) + 'kgfm', n.massa.toFixed(0) + 'kg', 'crawl', n.crawl.toFixed(0), 'final', n.final.toFixed(0), '| 0-20', m[20], '0-40', m[40], '0-60', m[60], 'marchas', seq.join(''), 'temp', j.temp.toFixed(0), e.avisos.map(a => a[1]).join(' / '));
}
