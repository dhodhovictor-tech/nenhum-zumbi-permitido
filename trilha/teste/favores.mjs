// Favores de seu Osório (Scout II) e o último chamado (Dodge): node trilha/teste/favores.mjs
import { TRILHAS } from '../js/trilhas.js'; import { JIPES } from '../js/jipes.js'; import { monta, montagemOriginal } from '../js/pecas.js'; import { VEICULOS, acerto, carrega } from '../js/fretes.js'; import { chamadoDe, daConta } from '../js/servicos.js'; import { sorteia } from '../js/eventos.js'; import { recibo } from '../js/carreira.js';
import { confere } from '../js/encaixe.js'; import * as A from '../js/antigos.js'; import * as F from '../js/favores.js'; import * as D from '../js/defesa.js'; import { Garagem } from '../js/garagem.js'; import { pilota } from './piloto.mjs';
let ruim = 0; const ok = (n, v, x = '') => { if (!v) ruim++; console.log(v ? 'ok   ' : 'FALHA', n, v ? '' : x); }, J = i => JIPES.find(j => j.id === i), T = i => TRILHAS.find(t => t.id === i);
let sem = 11; const sorte = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
{ // a Dodge cansada termina o chamado antes de a água fechar, e com folga? O piloto não sabe serrar: a trilha vai sem as árvores
  const d = D.diaDaDefesa(T(F.ULTIMO.t), 'w200', sorte), j = J('w200'), m = { ...A.crua(j), ...F.ULTIMO.farda }, e = Object.assign(carrega(monta(j, m), D.passageiros(3)), { cansado: 0.92 }), r = pilota({ ...d, eventos: [] }, e, { trator: 6, guincho: true }), { T: agua, folga } = d.defesa; console.log('     ', JSON.stringify(r), 'água fecha em', agua, 'paradas', folga); ok('equipamento do quartel existe na vida real', !confere(j, m).some(a => a.n > 1), JSON.stringify(confere(j, m))); ok('a Dodge dá conta do chamado com folga', r.fim && r.T + folga < agua * 0.85, r.T + folga); ok('mas não é passeio', r.guincho >= 2);
}
const nova = d => { const s = { oficina: { livre: false, din: 9e5, meus: ['troller'], galpao: {}, ajuda: 99, est: {}, feitas: {}, n: 5, m: { livre: {}, carreira: {} }, ...d } }, g = { le: (k, v) => s[k] ?? v, poe: (k, v) => { s[k] = JSON.parse(JSON.stringify(v)); } }; return { s, g: new Garagem(g), abre: () => new Garagem(g) }; };
{ // Scout
  const q = nova(), d = q.g.d, faz = T(F.FAZENDA), a = A.perdidoEm(d, faz), onde = () => TRILHAS.filter(t => A.perdidoEm(d, t)?.v === 'scout').length;
  ok('está no galpão da fazenda, e é conversa', a?.v === 'scout' && a.conversa === 1 && !a.preco); ok('antes da conversa não tem favor', !F.daVezF(d) && !F.trilhaDoFavor(d)); d.favor = { n: 0 }; ok('depois da conversa sai do galpão', onde() === 0);
  ok('as trilhas abrem na ordem', F.FAVORES.every((f, i) => T(f.t) && !T(f.t).monstro && (!i || (T(f.t).estrelas || 0) >= (T(F.FAVORES[i - 1].t).estrelas || 0)))); ok('cinco favores em cinco trilhas', new Set(F.FAVORES.map(f => f.t)).size === 5);
  F.FAVORES.forEach((f, i) => {
    const t = T(f.t); ok(`${i + 1} ${f.tit}: só nessa trilha`, TRILHAS.filter(x => F.favorEm(d, x, 'troller')).map(x => x.id).join() === f.t);
    for (const id of Object.keys(VEICULOS)) { const s = F.favorEm(d, t, id); if (s.valor || s.dias || s.chave !== 'favor' + i || s.q === 'frete' && s.serve && (s.kg > VEICULOS[id][1] * 1.02 || !s.n)) ok(`${f.tit} no ${id}`, 0, JSON.stringify(s)); }
    ok('  quase todo carro serve', Object.keys(VEICULOS).filter(id => !F.favorEm(d, t, id).serve).length <= 2);
    const s = F.favorEm(d, t, 'troller'); if (f.q === 'resgate') { const c = chamadoDe(s); let n = 0; for (let k = 0; k < 40; k++) if (sorteia(t, { chamado: c, sorte }).some(e => e.t === 'socorro' && e.favor && e.v === f.v)) n++; ok('  o atolado aparece sempre', n === 40, n); ok('  jipe com guincho dá conta', daConta(t, s, monta(J('troller'), { ...montagemOriginal(J('troller')), guincho: 'gu2' })), s.forca); ok('  só vale se desatolar', F.cumpriu(f, { salvou: true }) && !F.cumpriu(f, { vida: 100, noPrazo: true })); }
    else { const p = v => { const r = acerto(s, v, true); return F.cumpriu(f, { vida: r.v, noPrazo: true }); }; ok('  vale do limite para cima', p(f.min) && p(100) && !p(f.min - 1)); ok('  prazo', F.cumpriu(f, { vida: 100, noPrazo: false }) === !f.prazo); ok('  não paga', acerto(s, 100, true).valor === 0); }
    q.g.salva(); ok('  o save lembra', F.feitos(q.abre().d) === i); const r = F.entregaFavor(d); ok('  entrega na ordem', r.F === f && r.n === i + 1 && r.fim === (i === 4) && (r.fim || r.segue === F.FAVORES[i + 1]));
  });
  A.guardaPerdido(d, 'scout'); ok('é sua, em obra, sem favor pendente', d.meus.includes('scout') && !d.favor && !q.g.anda(J('scout')) && !F.daVezF(d) && onde() === 0);
}
{ // Dodge
  const q = nova(), d = q.g.d, t = F.trilhaDoUltimo(); ok('a trilha recebe chamado e a Dodge leva gente', D.serveTrilha(t) && D.serveCarro('w200') && !t.monstro); ok('sem chamados, nada', !F.chamou(d)); ok('não está em trilha nenhuma', !TRILHAS.some(x => A.perdidoEm(d, x)?.v === 'w200'));
  d.salvos = { n: 5, g: 9, c: 3 }; ok('três não bastam', !F.chamou(d) && F.completos(d) === 3); d.salvos.c = 4; ok('quatro completos', F.podeUltimo(d)); d.ultimoEm = d.n + 2; q.g.salva(); ok('falhou: espera', !F.podeUltimo(q.abre().d) && F.chamou(d)); d.n += 2; ok('e tenta de novo', F.podeUltimo(d)); ok('no modo livre não existe', !F.chamou({ ...d, livre: true })); A.guardaPerdido(d, 'w200'); ok('é sua', d.meus.includes('w200') && !F.chamou(d) && !q.g.anda(J('w200')));
}
for (const i of ['scout', 'w200']) { const { g } = nova({ din: 9e5 }), j = J(i), d = g.d; ok(i + ': não se compra', !g.compraJipe(j)); A.guardaPerdido(d, i); const cru = g.valeJipe(j), obra = A.etapasDe(j).reduce((s, e) => s + e.custo, 0); for (const e of A.etapasDe(j)) d.rest[i][e.id] = 1; ok(i + ': vender não dá lucro', cru < 20000 && g.valeJipe(j) - obra < cru + 20000, [cru, g.valeJipe(j), obra]); }
console.log(ruim ? ruim + ' falha(s)' : 'tudo certo'); process.exit(ruim ? 1 : 0);
