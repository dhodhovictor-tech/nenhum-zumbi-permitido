// Receitas de preparo por nível, montando em cada jipe só o que cabe de verdade. nivel: 0 original, 1 pneu 33, 2 pneu 35 a 37 com motor mexido, 3 monstro de pneu 40
import { montagemOriginal, peca, listaDe, preco } from '../js/pecas.js'; import { encaixa } from '../js/encaixe.js';
const DE_LAMA = d => listaDe('pneu').filter(p => p.d <= d && p.barro >= 1.3).sort((a, b) => b.d - a.d || b.barro + b.pedra - a.barro - a.pedra).map(p => p.id);
const BASE = [['guincho', ['gu2']], ['bloqT', ['bl2', 'bl6']], ['bloqD', ['bl2']], ['snorkel', ['sn1']], ['assoalho', ['as3', 'as2', 'as1']], ['rodas', ['ro3']], ['compressor', ['co1']], ['radiador', ['ra2']], ['amortecedor', ['am3', 'am2', 'am1']], ['semieixo', ['se1']]];
const NIVEL = {
  1: [['altura', ['al4', 'al2']], ...BASE, ['pneu', DE_LAMA(33)], ['relacao', [4.88, 4.56, 4.1]]],
  2: [['dianteiro', ['dana60', 'dana44']], ['traseiro', ['dana60', 'dana44']], ['altura', ['al6', 'al4', 'al2']], ...BASE, ['embreagem', ['emb2', 'emb1']], ['turbo', ['tb1']], ['bomba', ['bo2', 'bo1']], ['bicos', ['bc1']], ['intercooler', ['ic1']], ['preparo', ['pr3']], ['miolo', ['mi1']], ['pneu', DE_LAMA(37)], ['relacao', [7.1, 5.38, 5.29, 5.13, 4.88, 4.56]]],
  3: [['altura', ['al6', 'al4']], ['dianteiro', ['dana60']], ['traseiro', ['dana60', 'dana70']], ...BASE, ['motor', ['dura28', 'p5at', 'v8302', 'gm41']], ['cambio', ['nv4500', 'eaton4405', 'clark240']], ['caixa', ['atlas5', 'atlas38', 'np205']], ['embreagem', ['emb3']], ['escape', ['es1']], ['bomba', ['bo3', 'bo2']], ['bicos', ['bc3']], ['intercooler', ['ic1']], ['preparo', ['pr3']], ['miolo', ['mi2']], ['guincho', ['gu3']], ['pneu', DE_LAMA(42).filter(i => peca('pneu', i).d >= 38)], ['relacao', [7.1, 6.17, 5.86, 5.38, 5.13]]],
};
// caminhão tem a prateleira dele
const PESADO = {
  1: [['snorkel', ['sn1']], ['assoalho', ['as3']], ['rodas', ['ro3']], ['compressor', ['co1']], ['guincho', ['gu7']], ['bloqT', ['bl7', 'bl2']], ['bloqD', ['bl7', 'bl2']], ['radiador', ['ra2']], ['pneu', ['xzl-43', 'xzl-411']]],
  2: [['motor', ['om366a']], ['embreagem', ['emb3']], ['snorkel', ['sn1']], ['assoalho', ['as3']], ['rodas', ['ro3']], ['compressor', ['co1']], ['guincho', ['gu7']], ['bloqT', ['bl7', 'bl2']], ['bloqD', ['bl7', 'bl2']], ['radiador', ['ra2']], ['pneu', ['xzl-43', 'xzl-411']]],
  3: [['altura', ['al4']], ['dianteiro', ['portal435']], ['traseiro', ['portal435']], ['motor', ['om366a']], ['embreagem', ['emb3']], ['bomba', ['bo1']], ['bicos', ['bc2']], ['intercooler', ['ic1']], ['escape', ['es1']], ['miolo', ['mi2']], ['snorkel', ['sn1']], ['assoalho', ['as3']], ['rodas', ['ro3']], ['compressor', ['co1']], ['guincho', ['gu9']], ['bloqT', ['bl7', 'bl2']], ['bloqD', ['bl7', 'bl2']], ['radiador', ['ra2']], ['pneu', ['ogro-44', 'xzl-464', 'xzl-43', 'xzl-411']]],
};
// caminhonete pesada: já vem com eixo e motor de sobra
const GRANDE = {
  1: [['altura', ['al4', 'al2']], ...BASE, ['guincho', ['gu7', 'gu2']], ['pneu', DE_LAMA(35)], ['relacao', [4.56]]],
  2: [['altura', ['al4']], ...BASE, ['guincho', ['gu7', 'gu2']], ['embreagem', ['emb3']], ['bomba', ['bo2', 'bo1']], ['bicos', ['bc1']], ['miolo', ['mi1']], ['pneu', DE_LAMA(38.5)], ['relacao', [4.88, 4.56]]],
  3: [['altura', ['al6']], ...BASE, ['dianteiro', ['dana60', 'dana70']], ['traseiro', ['dana80', 'dana70']], ['caixa', ['atlas5', 'atlas38']], ['guincho', ['gu7', 'gu2']], ['embreagem', ['emb3']], ['escape', ['es1']], ['bomba', ['bo3', 'bo1']], ['bicos', ['bc3']], ['miolo', ['mi2']], ['pneu', DE_LAMA(42)], ['relacao', [5.38, 5.13, 4.88, 4.56]]],
};
export function receita(j, nivel) {
  let m = montagemOriginal(j); const o = m; if (!nivel) return m;
  for (let volta = 0; volta < 2; volta++) for (const [c, ids] of (j.cam ? PESADO : j.gr ? GRANDE : NIVEL)[nivel]) for (const id of ids) { if (m[c] === id) break; if (c !== 'relacao' && !listaDe(c)?.some(p => p.id === id)) continue; if ((c === 'dianteiro' || c === 'traseiro') && (peca(c, id).cap <= peca(c, m[c]).cap || (peca(c, m[c]).sobe && !peca(c, id).sobe))) continue; if (c === 'pneu' && peca(c, id).d < peca(c, o.pneu).d) break; const q = encaixa(j, m, c, id); if (q.n < 2) { m = q.m; break; } }
  return m;
}
export const custo = (j, m) => { const o = montagemOriginal(j); return Object.keys(o).reduce((s, c) => s + (listaDe(c) && m[c] !== o[c] ? preco(c, m[c]) || 0 : 0), 0); };
// preparo de época, o máximo que cabe na categoria Clássicos
import { deEpoca, MOTORES } from '../js/antigos.js'; import { monta } from '../js/pecas.js';
export function epoca(j) {
  let m = { ...montagemOriginal(j), ...j.epoca }; const poe = (c, id) => { const q = encaixa(j, m, c, id); if (q.n < 2 && deEpoca(j, q.m)) { m = q.m; return true; } return false; };
  poe('altura', 'al2'); const cv = x => monta(j, x).numeros.kgfm; for (const id of MOTORES) { const a = m; if (poe('motor', id) && cv(m) <= cv(a)) m = a; }
  for (const [c, l] of [['bloqT', ['bl6', 'bl4', 'bl3', 'bl1']], ['bloqD', ['bl6', 'bl4', 'bl3', 'bl1']], ['embreagem', ['emb2', 'emb1']], ['amortecedor', ['am1']], ['guincho', ['gu2', 'gu1']], ['snorkel', ['sn1']], ['radiador', ['ra2']], ['pneu', DE_LAMA(33.6)], ['relacao', [5.38, 4.88, 4.56]]]) for (const id of l) if (m[c] === id || poe(c, id)) break;
  return m;
}
