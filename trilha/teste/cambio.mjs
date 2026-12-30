// Conta-giros e troca de marcha na mão: node trilha/teste/cambio.mjs
import { escala, pede } from '../js/cambio.js'; import { JIPES } from '../js/jipes.js'; import { monta, montagemOriginal } from '../js/pecas.js'; import { TRILHAS } from '../js/trilhas.js'; import { Terreno } from '../js/terreno.js'; import { Jipe } from '../js/fisica.js';
let ruim = 0; const ok = (n, c, x = '') => { if (!c) { ruim++; console.log('FALHA', n, x); } };
for (const j of JIPES) { const e = monta(j, montagemOriginal(j)), q = escala(e.curva), cv = e.curva; ok(j.id + ' mostrador', q.fim >= cv.corte * 1.04 && q.fim <= cv.corte * 1.04 + 500 && q.nums.length >= 3 && q.nums.length <= 9 && q.forca[0] < q.forca[1] && q.forca[1] <= q.verm && q.verm < cv.corte, JSON.stringify(q)); }
for (const id of ['f75', 'f4000', 'troller32']) {
  const b = JIPES.find(q => q.id === id), J = new Jipe(monta(b, montagemOriginal(b)), new Terreno(TRILHAS[0])), n = J.e.marchas.length, anda = (s, c = { gas: 1, re: 0, vira: 0 }) => { for (let i = 0; i < s * 60; i++) J.anda(1 / 60, c); };
  J.poe(20); J.manual = true; J.g = 1; anda(2.5); ok(id + ' fica na 1ª', J.g === 1, J.g);
  ok(id + ' sobe', J.sobe() && J.g === 2 && J.troca > 0.4); ok(id + ' sobe de novo no meio da troca', J.sobe() && J.g === 3); ok(id + ' e volta', J.desce() && J.g === 2);
  anda(0.9); ok(id + ' engatou', J.troca === 0 && J.g === 2, J.troca); while (J.sobe()); ok(id + ' para na última', J.g === n); while (J.desce()); ok(id + ' para na 1ª', J.g === 1);
  J.troca = 0; J.acel = 1; J.motor = 1; J.giro = J.e.curva.corte * 0.97; ok(id + ' pede para subir', pede(J) === 1); J.g = 3; J.giro = J.e.curva.lenta * 1.05; ok(id + ' pede para reduzir', pede(J) === -1);
  J.g = -1; ok(id + ' na ré não troca', !J.sobe() && !J.desce() && pede(J) === 0);
}
console.log(ruim ? ruim + ' falhas' : 'tudo certo'); process.exit(ruim ? 1 : 0);
