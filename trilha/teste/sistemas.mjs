// Confere um por um os sistemas de quebra, calibragem, auto-resgate e preparação: node trilha/teste/sistemas.mjs
import { TRILHAS } from '../js/trilhas.js';
import { JIPES } from '../js/jipes.js';
import { monta, montagemOriginal, PECAS, peca, curva as motor, vista } from '../js/pecas.js';
import { confere, encaixa } from '../js/encaixe.js';
import { Terreno } from '../js/terreno.js';
import { Jipe } from '../js/fisica.js';
let ruins = 0; const ok = (n, v, x = '') => { if (!v) ruins++; console.log(v ? 'ok   ' : 'FALHA', n, x); };
const faz = (id, mt = {}, secoes = [{ t: 'livre', len: 120 }], z = 40, mais = {}) => { const b = JIPES.find(j => j.id === id), t = new Terreno({ ...TRILHAS[0], curva: 0, molhado: 0, pocas: 0, raizes: 0, pedra: 0, regos: 0, secoes, ...mais }), e = monta(b, { ...montagemOriginal(b), ...mt }), j = new Jipe(e, t); j.poe(z); anda(j, 1.5, { mao: true }); return j; };
const anda = (j, s, c = {}, f) => { for (let k = 0; k < s * 60; k++) { j.anda(1 / 60, { gas: 0, re: 0, vira: 0, mao: false, ...(typeof c === 'function' ? c(k / 60) : c) }); if (f?.(j)) return k / 60; } return s; };
const curva = (mt, libras) => { const j = faz('troller', mt); j.libras = libras; anda(j, 14, t => ({ gas: 0.9, vira: t < 3 ? 0 : Math.sin(t * 1.3) > 0 ? 1 : -1 }), q => q.pneuFora || q.capotado); return j; };
{ const R = JIPES.filter(j => confere(j, montagemOriginal(j)).some(a => a.n === 2) || monta(j, { ...montagemOriginal(j), snorkel: 'sn1' }).m.snorkel !== 'sn1'); ok('todo carro de fábrica passa na regra de encaixe e aceita peça', !R.length, R.map(j => j.id).join()); }
{ const g = JIPES.find(j => j.gaiola), t = JIPES.find(j => j.id === 'troller'), G = monta(g, montagemOriginal(g)), T = monta(t, montagemOriginal(t)); ok('gaiola é mais frágil que o Troller de fábrica na suspensão, no eixo e no bico', G.aguenta < T.aguenta && G.capD < T.capD && G.capT < T.capT && G.aguentaFrente < T.aguentaFrente); }
// curva dos motores: a original tem de bater com a ficha, e turbo de fábrica não é aspirado
{ const o = montagemOriginal(JIPES[0]), c = (id, mais) => motor({ ...o, motor: id, ...mais }), longe = PECAS.motor.filter(M => { const k = c(M.id); return Math.abs(k.cv - M.cv) > M.cv * 0.01 || Math.abs(k.kgfm - M.kgfm) > 0.1 || Math.abs(k.rcv - M.rCv) > 60 || Math.abs(k.rkg - M.rT) > 60; }).map(M => M.id);
  ok('todo motor original dá a potência e o torque da ficha, no giro certo', !longe.length, longe.join(' '));
  const cheio = M => { const k = c(M.id); let n = M.lenta; while (k.T(n) < M.kgfm * 0.9) n += 10; return n / M.rCv; }, T = PECAS.motor.filter(M => M.fab), D = T.filter(M => M.comb === 'd'), G = PECAS.motor.filter(M => M.comb === 'g' && !M.fab);
  ok('turbodiesel tem 90% do torque antes de 1.600 rpm', D.every(M => cheio(M) * M.rCv <= 1600), D.filter(M => cheio(M) * M.rCv > 1600).map(M => M.id + ' ' + Math.round(cheio(M) * M.rCv)).join()); ok('turbo mostra pressão e aspirado não', T.every(M => c(M.id).bar >= 0.6) && G.every(M => !c(M.id).bar));
  ok('nome da turbina acompanha o motor', vista('turbo', peca('turbo', 'tb0'), 'mwm28').nome === 'Turbina de fábrica' && vista('turbo', peca('turbo', 'tb0'), 't14b').nome === 'Sem turbo');
  const a = c('mwm28'), p = c('mwm28', { turbo: 'tb1', pressao: 1, bicos: 'bc2' }), g = c('mwm28', { turbo: 'tb3', pressao: 2.4, bicos: 'bc2' });
  ok('turbina grande dá mais em cima e menos embaixo', g.cv > a.cv * 1.3 && g.T(1500) < a.T(1500), `${a.cv.toFixed(0)} e ${g.cv.toFixed(0)} cv`); ok('turbina menor que a de fábrica avisa', p.fraca && !g.fraca); }
// calibragem
ok('10 libras sem beadlock destalona na curva forçada', curva({}, 10).pneus[0] === 'destalonou'); ok('10 libras com beadlock não destalona', !curva({ rodas: 'ro3' }, 10).pneuFora); ok('18 libras não destalona', !curva({}, 18).pneuFora);
// o poço é irregular: a média de vários pontos é que vale
{ const L = [32, 18, 10].map(p => { let s = 0, n = 0; for (const semente of [3, 7, 11, 23]) for (const z of [55, 62, 69, 76, 83]) { const j = faz('troller', {}, [{ t: 'livre', len: 20 }, { t: 'atoleiro', len: 60, fundo: 0.6, w: 1, larg: 8 }, { t: 'livre', len: 20 }], z, { semente }); j.libras = p; anda(j, 6, { gas: 0.5 }, q => { s += q.rodas.reduce((a, r) => a + r.fundo, 0) / 4; n++; }); } return s / n; }); ok('menos libras afunda menos', L[0] > L[1] && L[1] > L[2], L.map(v => v.toFixed(3)).join(' > ')); }
// quebra
{ const força = (v, z) => { const j = faz('l200', { bloqD: 'bl2', bloqT: 'bl2', pneu: 'razr-328', altura: 'al4' }, [{ t: 'livre', len: 20 }, { t: 'pedras', len: 60, alt: 0.45 }, { t: 'livre', len: 20 }], z); j.marcha = 'baixa'; j.trava = true; let mx = 0; anda(j, 7, t => ({ gas: 1, re: 0, vira: v }), q => { mx = Math.max(mx, q.rodas[0].carga, q.rodas[1].carga); }); return mx; }, media = v => [44, 47, 50, 53, 56].reduce((x, z) => x + força(v, z) / 5, 0), a = media(0), b = media(1); ok('homocinética sofre mais com a roda virada', b > a * 1.15, `${a.toFixed(2)} e ${b.toFixed(2)}`); }
// embreagem
{ const j = faz('hilux', {}); j.guincho = null; for (let k = 0; k < 600; k++) { j.anda(1 / 60, { gas: 1, re: 0, vira: 0 }); j.v = [0, 0, 0]; for (const r of j.rodas) r.w = 0; } ok('embreagem frita segurando o carro no pé', j.fritou > 0.6, j.fritou.toFixed(2)); }
// guincho e bateria
const puxa = (mt, s, gas = 0) => { const j = faz('bandeira', mt); j.guincho = { A: [j.p[0], j.p[1], j.p[2] + 25], L: 24, tensao: 0, raio: 0.3 }; let mx = 0; const z = j.p[2]; anda(j, s, { gas, mao: true }, q => { q.p[2] = z; q.v = [0, 0, 0]; if (q.guincho) mx = Math.max(mx, q.guincho.tensao); }); return { j, mx }; };
{ const a = puxa({ guincho: 'gu2', parachoque: 'pc1' }, 60).j, b = puxa({ guincho: 'gu6', parachoque: 'pc1' }, 60).j, c = puxa({ guincho: 'gu2', parachoque: 'pc1', bateria: 'bt1' }, 25).j, d = puxa({ guincho: 'gu2', parachoque: 'pc1' }, 25).j; ok('guincho elétrico arria a bateria', a.semBat || a.bat < 0.25, a.bat.toFixed(2)); ok('mecânico não usa bateria', b.bat > 0.99); ok('bateria dupla dura mais', c.bat > d.bat + 0.15, `${d.bat.toFixed(2)} e ${c.bat.toFixed(2)}`); }
{ const j = faz('bandeira', {}); j.bat = 0; j.semBat = true; anda(j, 12, { gas: 1, mao: true }); ok('acelerar em neutro recarrega', j.bat > 0.2 && Math.abs(j.frente) < 0.5, j.bat.toFixed(2)); }
{ const j = faz('cinquentao', { patesca: 'pt1' }), a = j.engata(), b = j.engata(), d = j.guincho?.dupla, c = j.engata(); ok('patesca entra no segundo toque', a === true && b === 'dupla' && d && c === false && !j.guincho); }
// pranchas e Hi-Lift tiram do atoleiro
{ const S = [{ t: 'livre', len: 20 }, { t: 'atoleiro', len: 60, fundo: 0.5, w: 1, larg: 8 }, { t: 'livre', len: 20 }], tira = f => { const j = faz('hilux', {}, S, 65); j.marcha = 'baixa'; anda(j, 5, { gas: 1 }); anda(j, 1); const z = j.p[2]; f(j); anda(j, 4, { gas: 0.6 }); return j.p[2] - z; }, n = tira(() => {}), p = tira(j => j.poePranchas()), h = tira(j => j.calca()); ok('prancha ajuda a sair', p > n + 0.2, `${n.toFixed(2)} m, com prancha ${p.toFixed(2)} m`); ok('Hi-Lift ajuda a sair', h > n + 0.2, h.toFixed(2) + ' m'); }
// água
const agua = (id, mt, fundo) => { const j = faz(id, mt, [{ t: 'livre', len: 20 }, { t: 'rio', len: 30, fundo }, { t: 'livre', len: 30 }], 58); anda(j, 4, { gas: 0.3 }); return j; };
ok('água na admissão dá calço hidráulico', agua('hilux', {}, 1.3).calco); ok('snorkel evita o calço', !agua('hilux', { snorkel: 'sn1' }, 1.3).calco);
{ const a = agua('cinquentao', { snorkel: 'sn1' }, 1.15), b = agua('cinquentao', { snorkel: 'sn1', vedacao: 'vd1' }, 1.15); ok('distribuidor sem vedação falha na água', !a.motor && !a.calco && b.motor); }
// diesel
const pico = (id, mt) => { const b = JIPES.find(j => j.id === id); return monta(b, { ...montagemOriginal(b), ...mt }); };
{ const a = pico('hilux', {}), b = pico('hilux', { bomba: 'bo1' }); ok('bomba aberta dá torque', b.curva.T(1500) > a.curva.T(1500) * 1.12, `${a.curva.T(1500).toFixed(1)} e ${b.curva.T(1500).toFixed(1)} kgfm a 1.500 rpm`);
  const q = mt => { const j = faz('hilux', mt); for (let k = 0; k < 60 * 60; k++) { j.anda(1 / 60, { gas: 1, re: 0, vira: 0 }); j.p[2] = 40; j.giro = 3800; } return j; }, x = q({ bomba: 'bo1' }), y = q({}); ok('bomba aberta sem turbina superaquece o escape', x.egt > 800 && y.egt < 800, `${y.egt.toFixed(0)} e ${x.egt.toFixed(0)} graus`); }
{ const j = JIPES.find(q => q.id === 'marrua'), h = JIPES.find(q => q.id === 'hilux'), m = montagemOriginal(j); ok('remap só no eletrônico, bomba só no mecânico', encaixa(j, m, 'bomba', 'bo2').n === 0 && encaixa(j, m, 'bomba', 'bo1').n === 2 && encaixa(h, montagemOriginal(h), 'bomba', 'bo2').n === 2); const s2 = encaixa(j, m, 'bomba', 'bo3'); ok('Stage 2 leva o escape junto', s2.n === 0 && s2.m.escape === 'es1' && !confere(j, s2.m).some(a => a.n === 2)); }
// pé no fundo não pode ser o jeito certo: correndo quebra, na calma chega inteiro
{ const { pilota } = await import('./piloto.mjs'), b = JIPES.find(j => j.id === 'f75'), e = monta(b, montagemOriginal(b));
  for (const id of ['rancho', 'nono']) { const d = TRILHAS.find(q => q.id === id), t = new Terreno(d), j = new Jipe(e, t); j.poe(t.largada - 6); for (let k = 0; k < 60 * 90 && j.p[2] < t.chegada && !j.caiu; k++) { const a = j.p[2] + 4 + Math.abs(j.frente) * 0.5, x = t.centro(a) - j.p[0], z = a - j.p[2]; j.anda(1 / 60, { gas: 1, re: 0, vira: Math.max(-1, Math.min(1, 2.2 * Math.atan2(x * j.X[0] + z * j.X[2], x * j.Z[0] + z * j.Z[2]))) }); }
    ok('F-75 com o pé no fundo não termina: ' + id, j.p[2] < t.chegada && j.quebras.length > 2, `${Math.round(j.p[2])} de ${Math.round(t.chegada)} m, ${j.quebras.length} quebras`); const c = pilota(d, e, { guincho: false }); ok('F-75 na calma termina: ' + id, c.fim && c.resets < 2 && c.onde.split('!').length < 3, `${c.T} s ${c.onde}`); } }
console.log(ruins ? ruins + ' falha(s)' : 'tudo certo'); process.exit(ruins ? 1 : 0);
