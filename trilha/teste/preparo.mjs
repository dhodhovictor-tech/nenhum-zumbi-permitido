// Confere quem passa em cada trilha dura, com o trator valendo como no jogo; só o preparado usa guincho, porque a receita dele inclui um: node trilha/teste/preparo.mjs [ids separados por vírgula]
import { JIPES } from '../js/jipes.js'; import { monta } from '../js/pecas.js'; import { TRILHAS } from '../js/trilhas.js'; import { degrau, limite, falta } from '../js/preparo.js';
import { encaixa } from '../js/encaixe.js'; import { pilota } from './piloto.mjs'; import { receita } from './receitas.mjs';
const so = process.argv[2]?.split(','), j = id => JIPES.find(b => b.id === id); let ruim = 0;
for (const t of TRILHAS) if (degrau(t) && (!so || so.includes(t.id))) {
  const monte = (t, id, n) => { const m = receita(j(id), n); return t.areia && n ? encaixa(j(id), m, 'pneu', n > 1 ? 'geo-348' : 'at980-33').m || m : m; }, passa = (id, n) => pilota(t, monta(j(id), monte(t, id, n)), { trator: limite(t), umavez: !limite(t), guincho: n > 1 }).fim, q = (ids, n) => ids.filter(id => passa(id, n));
  const fab = q(['f75'], 0), meio = t.monstro ? q(['f75', 'troller', 'hilux'], 1) : [], pre = q(['f75', 'troller', 'cinquentao'], t.monstro ? 3 : 2);
  const ok = !fab.length && !meio.length && pre.length >= 2; if (!ok) ruim++;
  console.log(`${ok ? 'ok  ' : 'RUIM'} ${t.nome} (degrau ${degrau(t)}): original ${fab.length ? 'PASSOU' : 'ficou'}${t.monstro ? `, pneu 33 ${meio.length ? 'PASSOU ' + meio : 'ficou'}` : ''}, preparado passou ${pre.length} de 3`);
  if (!falta(t, monta(j('f75'), receita(j('f75'), 0))).length || falta(t, monta(j('f75'), monte(t, 'f75', degrau(t)))).length) { ruim++; console.log('     aviso de preparo errado:', falta(t, monta(j('f75'), monte(t, 'f75', degrau(t))))); }
}
console.log(ruim ? ruim + ' problema(s)' : 'tudo certo'); process.exitCode = ruim ? 1 : 0;
