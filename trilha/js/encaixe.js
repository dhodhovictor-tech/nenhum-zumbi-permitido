// O que cabe de verdade em cada jipe. Roda no Node, sem desenho.
// confere() lista o que a montagem exige: n: 1 = dá com adaptação (cobra p e pesa kg), n: 2 = não cabe (t explica por quê).
// Medidas de encaixe em centímetros. São aproximadas; os limites de pneu e as relações vêm das fichas técnicas.
import { peca, PECAS, montagemOriginal } from './pecas.js';
import { ANO } from './jipes.js';
const curto = p => p.nome.split(',')[0];
const POL = 0.0254, CORTE = 28, SOBRA = 22; // quanto dá para encurtar um eixo e quanto ele pode passar da bitola

export const carda = (j, m) => Math.round(j.entre * 100 - 25 - peca('motor', m.motor).c - peca('cambio', m.cambio).c - peca('caixa', m.caixa).c);
const relacoes = m => { const a = peca('dianteiro', m.dianteiro).rel, b = peca('traseiro', m.traseiro).rel; return [Math.max(a[0], b[0]) - 0.02, Math.min(a[1], b[1]) + 0.02]; };
const folga = (j, m, corte = 0) => { // pneu que cabe no para-lama, em metros de raio
  const portal = Math.min(peca('dianteiro', m.dianteiro).sobe || 0, peca('traseiro', m.traseiro).sobe || 0); const p0 = Math.min(peca('dianteiro', j.orig.dianteiro).sobe || 0, peca('traseiro', j.orig.traseiro).sobe || 0); return peca('pneu', j.orig.pneu).d * POL / 2 + 0.018 + (j.folgaR || 0) + (peca('altura', m.altura).sobe * POL + portal - p0) * 0.62 + corte + 0.001;
};

export function confere(j, m) {
  const L = [], O = j.orig, V = j.vao, dir = (c, id) => O[c] === id || (j.direto?.[c] || []).includes(id);
  const nao = (campos, t) => L.push({ n: 2, campos, t }), ad = (k, campo, t, p, kg = 0) => L.push({ n: 1, k, campo, t, p, kg });
  const M = peca('motor', m.motor), C = peca('cambio', m.cambio), X = peca('caixa', m.caixa), pn = peca('pneu', m.pneu);
  // Gurgel e Fusca: o câmbio e o diferencial são uma peça só, atrás. Nada disso troca com os 4x4
  const T4 = `No ${j.nome} o câmbio e o diferencial são uma peça só, lá atrás, e a frente não tem tração: aqui só cabe conjunto de Volkswagen.`;
  if (j.tras) { for (const c of ['cambio', 'caixa', 'dianteiro', 'traseiro']) if (!dir(c, m[c])) nao([c], T4); if (m.bloqD !== 'bl0') nao(['bloqD'], 'A frente não tem diferencial para travar.'); if (!['bl0', 'bl6'].includes(m.bloqT)) nao(['bloqT'], 'Não existe bloqueio para o transeixo VW: o que existe é a alavanca de freio por roda, o Selectraction.'); }
  else { for (const c of ['cambio', 'caixa', 'dianteiro', 'traseiro']) if (peca(c, m[c]).tras) nao([c], 'Esta peça é de carro 4x2 com câmbio atrás: não serve em 4x4.'); for (const c of ['bloqD', 'bloqT']) if (m[c] === 'bl6') nao([c], 'O Selectraction são duas alavancas de freio, uma para cada roda de trás: só existe em carro de tração traseira.'); }
  if (C.auto && m.embreagem !== 'emb0') nao(['embreagem', 'cambio'], 'Câmbio automático não tem embreagem: quem liga o motor às rodas é o conversor de torque.');
  if (C.auto && ['gu6', 'gu9', 'gu10'].includes(m.guincho)) nao(['guincho', 'cambio'], 'Câmbio automático não tem tomada de força para o guincho mecânico.');
  if (C.auto && ['gu6', 'gu9', 'gu10'].includes(m.guinchoT)) nao(['guinchoT', 'cambio'], 'Câmbio automático não tem tomada de força para o guincho mecânico.');
  if (C.auto && !dir('cambio', C.id)) ad('modulo:' + C.id, 'cambio', 'módulo eletrônico e radiador de óleo para o automático', 3800, 5);
  // caminhão e jipe não trocam peça de ferro: o tamanho é outro
  for (const c of ['motor', 'cambio', 'caixa', 'dianteiro', 'traseiro', 'relacao', 'bloqD', 'bloqT', 'guincho', 'guinchoT']) { const p = peca(c, m[c]); if (dir(c, p.id)) continue;
    if (p.porte > j.massa) nao([c], `${p.nome}: peça de caminhonete grande, não cabe embaixo de um carro de ${j.massa.toLocaleString('pt-BR')} kg.`);
    if (p.cam && !j.cam && !(j.gr && p.id === 'gu7')) nao([c], c === 'relacao' ? 'Coroa e pinhão de eixo de caminhão.' : c.startsWith('bloq') ? 'Só existe para o eixo de pórtico do Unimog.' : `Peça de caminhão${p.massa ? `, ${p.massa} kg` : ''}: o chassi deste jipe não carrega.`);
    if (j.cam && !p.cam && ['caixa', 'dianteiro', 'traseiro'].includes(c)) nao([c], `Peça de jipe: não aguenta ${j.massa.toLocaleString('pt-BR')} kg de caminhão.`);
    if (j.unimog && ['cambio', 'caixa', 'dianteiro', 'traseiro'].includes(c)) nao([c], 'No Unimog o cardã corre dentro de um tubo que liga câmbio e eixo: o conjunto é um só, e só entra o do próprio modelo.'); }
  // Tatra: um tubo só vai de ponta a ponta, e câmbio, caixa e eixos são presos nele
  for (const c of ['cambio', 'caixa', 'dianteiro', 'traseiro']) if (!dir(c, m[c]) && (j.tubo || peca(c, m[c]).tubo)) nao([c], 'No Tatra não há chassi: câmbio, caixa e eixos são presos num tubo central. Só serve o conjunto dele, e só nele.');
  if (pn.so && ![pn.so].flat().includes(j.id)) nao(['pneu'], pn.soDiz || 'Pneu de caminhão 8x8: sozinho ele pesa mais que o cubo dos outros aguenta. Só no Tatra 813 e no HEMTT.');
  if (j.eixos) for (const c of ['dianteiro', 'traseiro']) if (!dir(c, m[c]) && !j.tubo) nao([c], 'No 8x8 são dois eixos em cada ponta, feitos em par: só serve o conjunto dele.'); else ; else for (const c of ['dianteiro', 'traseiro']) if (m[c] === 'oshk') nao([c], 'Eixo de caminhão 8x8: vem em par, com balancim, e não tem onde prender aqui.');
  // caminhonete pesada usa peça de ferro grosso, mas não a de caminhão de aro 20
  if (j.gr) { const kg = j.massa.toLocaleString('pt-BR');
    if (!dir('motor', M.id) && M.kgfm < 30) nao(['motor'], `${Math.round(M.kgfm)} kgfm não tira ${kg} kg do lugar.`);
    if (!dir('cambio', C.id) && C.seg < 45) nao(['cambio'], `Câmbio de jipe, para ${C.seg} kgfm: não segura ${kg} kg.`);
    if (!dir('caixa', X.id) && X.seg < 3800) nao(['caixa'], `Caixa de jipe: a corrente não aguenta ${kg} kg na reduzida.`);
    for (const c of ['dianteiro', 'traseiro']) { const e = peca(c, m[c]); if (!dir(c, e.id) && !e.cam && !e.ifs && e.cap < j.massa * 5.1) nao([c], `${e.nome}: eixo fino para ${kg} kg.`); }
    { const a = j.id === 'ram2500' ? 17 : Math.min(16, j.aro); if (pn.aro < a) nao(['pneu'], `O disco de freio é grande demais: roda menor que aro ${a} não entra.`); }
    if (pn.d < Math.min(31, peca('pneu', O.pneu).d)) nao(['pneu'], `Pneu de carro leve: não aguenta a carga de ${kg} kg.`); }
  if (j.cam && !dir('motor', M.id) && M.kgfm < 32) nao(['motor'], `${Math.round(M.kgfm)} kgfm não tira ${j.massa.toLocaleString('pt-BR')} kg do lugar.`);
  if (j.cam && !dir('cambio', C.id) && (C.seg < 60 || C.auto)) nao(['cambio'], 'Câmbio de jipe: o primeiro atoleiro com esse peso arranca os dentes.');
  if (j.cam && !j.unimog) { for (const c of ['cambio', 'caixa']) if (/^(ug|cxu)/.test(m[c])) nao([c], 'Peça do Unimog: o cardã sai dela dentro de um tubo, não serve em chassi comum.'); for (const c of ['dianteiro', 'traseiro']) if (!dir(c, m[c]) && peca(c, m[c]).cap < j.massa * 8) nao([c], `Eixo de Unimog pequeno: ${j.massa.toLocaleString('pt-BR')} kg é demais para ele.`); }
  // o C303: bloqueio e relação só servem no pórtico dele, e o tambor de 355 mm pede roda 16
  for (const [b, c] of [['bloqD', 'dianteiro'], ['bloqT', 'traseiro']]) { if (m[b] === 'bl8' && m[c] !== 'portalv') nao([b, c], 'Só existe para o eixo de pórtico do Volvo C303.'); if (m[b] === 'bl10' && m[c] !== 'emerg') nao([b, c], 'Só existe para o eixo do Mercedes Classe G.'); if ([5.99, 7.1].includes(+m.relacao) !== (m[c] === 'portalv')) nao(['relacao', c], m[c] === 'portalv' ? 'O pórtico do Volvo só tem 5,99 e 7,10.' : 'Relação do pórtico do Volvo C303.'); if (m[c] === 'portalv' && pn.aro < 16) nao(['pneu', c], 'O tambor do pórtico Volvo tem 355 mm: roda menor que aro 16 não entra.'); }
  for (const [b, c] of [['bloqD', 'dianteiro'], ['bloqT', 'traseiro']]) if (m[b] === 'bl7' && !peca(c, m[c]).sobe) nao([b, c], 'Só existe para o eixo de pórtico do Unimog.');
  // motor no cofre
  if (!dir('motor', M.id)) {
    if (M.massa > V.kg) nao(['motor'], `${M.massa} kg na frente: a suspensão e o chassi deste jipe vão até uns ${V.kg} kg.`);
    else if (M.c > V.max) nao(['motor'], `Tem ${M.c} cm de comprimento e o cofre aceita ${V.max}, mesmo recuando a parede corta-fogo.`);
    else if ((M.largo || 0) > V.larg) nao(['motor'], `V8 é largo demais: ${M.largo} cm para um cofre de ${V.larg}.`);
    else { ad('coxim:' + M.id, 'motor', 'coxim, escape e linha de combustível feitos sob medida', 3200, 10); if (M.c > V.c) ad('cofre:' + M.id, 'motor', `recuar parede corta-fogo e radiador para ganhar ${M.c - V.c} cm`, 2600, 6); }
  }
  if (m.turbo !== 'tb0' && M.carb) ad('injecao:' + M.id, 'turbo', 'trocar carburador por injeção programável', 2800, 3);
  { const T = peca('turbo', m.turbo); if (T.bi) { // conjunto de dois estágios é de diesel
    if (M.comb !== 'd') nao(['turbo', 'motor'], 'Biturbo de diesel: o escape de motor a gasolina passa de 900 graus e trava a válvula que troca de uma turbina para a outra.');
    else if (M.cv > T.ar) nao(['turbo', 'motor'], `Este motor original já passa dos ${T.ar} cv que essas duas turbinas alimentam.`);
    else ad('bitb:' + T.id + M.id, 'turbo', `coletor sob medida, canos entre as duas turbinas e comando ${M.elet ? 'da válvula no módulo' : 'a vácuo da válvula'}`, M.elet ? 2600 : 3400, 5); } }
  if (m.intercooler === 'ic1' && m.turbo === 'tb0' && !M.fab) nao(['intercooler'], 'Sem turbo não há ar quente para esfriar.');
  // preparação: bomba mecânica se abre na chave, motor eletrônico se remapeia
  if (m.bomba === 'bo1' && (M.comb !== 'd' || M.elet)) nao(['bomba', 'motor'], M.elet ? 'Este motor é eletrônico: não tem bomba para abrir, o caminho é o remap.' : 'Só motor a diesel com bomba injetora mecânica.');
  if ((m.bomba === 'bo2' || m.bomba === 'bo3') && !M.elet) nao(['bomba', 'motor'], M.comb === 'd' ? 'Motor de bomba mecânica não tem módulo: o caminho é abrir a bomba.' : 'Remap daqui é só para diesel eletrônico.');
  if (m.bomba === 'bo3' && m.escape !== 'es1') nao(['bomba', 'escape'], 'Stage 2 precisa do escapamento direto.');
  if (m.escape === 'es1' && m.turbo === 'tb0' && !M.fab) nao(['escape', 'turbo'], 'Downpipe é o cano que sai da turbina: motor aspirado não tem.');
  if (m.pedal === 'pe1' && !M.elet) nao(['pedal', 'motor'], 'Acelerador a cabo não tem atraso eletrônico para tirar.');
  if (m.vedacao === 'vd1' && !M.carb) nao(['vedacao', 'motor'], M.comb === 'd' ? 'Diesel não tem distribuidor nem vela.' : 'Este motor já tem ignição eletrônica protegida.');
  // câmbio no motor, caixa no câmbio, cardã no que sobra
  if (C.massa > V.cambio && !dir('cambio', C.id)) nao(['cambio'], `Câmbio de caminhão, ${C.massa} kg: não passa no túnel do assoalho.`);
  if (!M.casa.includes(C.id)) ad(`flange:${M.id}:${C.id}`, 'cambio', `flange e volante para casar ${curto(C)} com ${M.nome}`, 2200, 8);
  if (!C.casa.includes(X.id)) ad(`caixa:${C.id}:${X.id}`, 'caixa', X.solta ? 'cardã curto e travessa para a caixa separada' : `adaptador entre ${curto(C)} e ${X.nome}`, X.solta ? 1500 : 2400, X.solta ? 6 : 9);
  const s = carda(j, m); if (s < 16) nao(['caixa', 'cambio', 'motor'], `Motor, câmbio e caixa somados ficam compridos: sobra ${Math.max(0, s)} cm para o cardã traseiro, e o mínimo é 16.`); else if (s < 30) ad('junta', 'cambio', `cardã traseiro de ${s} cm precisa de junta dupla`, 1800, 2);
  // eixos
  const ed = peca('dianteiro', m.dianteiro), ifs = !!ed.ifs, sobeu = peca('altura', m.altura).sobe;
  for (const c of ['dianteiro', 'traseiro']) {
    const e = peca(c, m[c]); if (e.so && e.so !== c) { nao([c], e.ifs ? 'Este conjunto é da frente: leva homocinética para esterçar e fica preso no chassi.' : 'Eixo traseiro não esterça: não tem munhão nem homocinética.'); continue; }
    if (dir(c, e.id) || (e.cam && !j.cam) || (j.cam && !e.cam) || j.unimog) continue; const b = j.bitola * 100, teto = j.massa * 0.135;
    if (e.ifs) { nao([c], j.ifs ? 'A carcaça e as bandejas só encaixam no chassi da picape de origem.' : 'Suspensão independente não se adapta em chassi de eixo rígido: faltam torre, bandeja e berço do diferencial.'); continue; }
    if (e.massa > teto) { nao([c], `Eixo de ${e.massa} kg: a suspensão deste jipe controla até uns ${Math.round(teto)} kg.`); continue; }
    if (e.larg - (e.corte ?? CORTE) > b + SOBRA) { nao([c], `Tem ${e.larg} cm de bitola e não dá para encurtar: sobraria roda para fora.`); continue; }
    if (j.ifs && c === 'dianteiro') ad('rigido:' + e.id, c, j.rigido === e.id ? 'eixo rígido no lugar da independente, com feixe e suportes da versão antiga' : 'tirar bandejas e torres e soldar feixe para eixo rígido, com direção refeita', j.rigido === e.id ? 5200 : 9800, j.rigido === e.id ? 22 : 34);
    else ad(`suporte:${c}:${e.id}`, c, `suportes ${j.molas === 'heli' || (j.molas === 'mista' && c === 'dianteiro') ? 'de mola e braço' : 'de feixe'} soldados${c === 'dianteiro' ? ' e direção refeita' : ''}`, 2400, 6);
    if (e.corte !== 0 && e.larg > b + 6) ad(`encurta:${c}:${e.id}`, c, `encurtar ${Math.min(CORTE, Math.round(e.larg - b))} cm, com semieixo novo`, 1900); else if (e.larg < b - 6) ad(`espaca:${c}:${e.id}`, c, `espaçador de roda, eixo ${Math.round(b - e.larg)} cm mais estreito`, 700, 4);
  }
  if (!!peca('dianteiro', m.dianteiro).sobe !== !!peca('traseiro', m.traseiro).sobe) nao(['dianteiro', 'traseiro'], 'Pórtico só funciona nos dois eixos.');
  { const [a, b] = relacoes(m), r = +m.relacao; if (r < a || r > b) nao(['relacao', 'dianteiro', 'traseiro'], a > b ? 'Esses dois eixos não têm nenhuma coroa e pinhão em comum.' : `Não existe para estes eixos: vão de ${(a + 0.02).toFixed(2).replace('.', ',')} a ${(b - 0.02).toFixed(2).replace('.', ',')}.`); }
  if (m.semieixo === 'se1' && ![m.dianteiro, m.traseiro].some(id => peca('dianteiro', id).hd)) nao(['semieixo'], 'Ninguém fabrica semieixo cromo-moly para estes eixos.');
  // suspensão independente: a homocinética trabalha torta quando a picape sobe
  if (ifs) {
    if (sobeu > 4) nao(['altura', 'dianteiro'], 'Com suspensão independente vai até 4": acima disso a homocinética trabalha torta e quebra. Lift de 6" só com eixo rígido na frente.');
    else if (sobeu > 2) ad('rebaixa', 'altura', 'rebaixar o diferencial e trocar as mangas de eixo da suspensão independente', 5600, 24); else if (sobeu) ad('torcao', 'altura', j.molas ? 'calço na mola da frente e alinhamento' : 'reapertar a barra de torção e alinhar', 450);
    if (pn.d > 35.6) nao(['pneu', 'dianteiro'], `Pneu de ${Math.round(pn.d)}" com suspensão independente não dura: só com eixo rígido na frente.`);
    else if (pn.d > 33.6 && (sobeu < 4 || m.semieixo !== 'se1')) nao(['pneu', 'altura', 'semieixo', 'dianteiro'], `Pneu de ${Math.round(pn.d)}" com suspensão independente pede lift de 4" com diferencial rebaixado e homocinética de cromo-moly.`);
    if (m.direcao !== 'di0') nao(['direcao', 'dianteiro'], 'Hidráulica total empurra as duas rodas por uma barra só: precisa de eixo rígido na frente.');
  }
  // JPX: a alavanca de bloqueio só existe no diferencial dele
  for (const [b, c] of [['bloqD', 'dianteiro'], ['bloqT', 'traseiro']]) if (m[b] === 'bl9' && !m[c].startsWith('jpx')) nao([b, c], 'Só existe para o diferencial central do JPX Montez.');
  // gaiola: não tem lataria, então não há teto, bagageiro nem para-choque para trocar
  if (j.gaiola) { if (m.parachoque !== 'pc0') nao(['parachoque'], 'Na gaiola o para-choque é o próprio tubo do chassi.'); if (m.bagageiro !== 'ba0') nao(['bagageiro'], 'A gaiola não tem teto para segurar bagageiro.'); if (pn.d < 34) nao(['pneu'], `Pneu de ${Math.round(pn.d)}" some debaixo da gaiola: ela foi desenhada para 35" ou mais.`); }
  // roda: caminhão usa aro 20 em cubo de seis ou oito furos enormes
  if (pn.duplo && O.pneu !== pn.id) nao(['pneu'], 'Medida de caminhão com rodado duplo: só na F-4000.');
  if (!pn.duplo && peca('pneu', O.pneu).duplo) ad('simples', 'pneu', 'rodado simples atrás, com cubo deslocado (Super Single)', 4800, -58);
  if (pn.cam && j.gr === 2) ad('roda20', 'pneu', 'jogo de rodas aro 20 usinado para o cubo de oito furos', 7800); else if (pn.cam && !j.cam) nao(['pneu'], `Pneu de caminhão, aro ${pn.aro}: a roda não parafusa em cubo de jipe.`);
  if (j.cam && pn.aro < 20) { if (!j.unimog) nao(['pneu'], 'O tambor de freio tem mais de 40 cm: roda menor que aro 20 não entra.'); else if (pn.aro < 17 || pn.d < 38) nao(['pneu'], 'O pórtico não cabe dentro de roda pequena: aro 17 com pneu de 40" para cima, ou aro 20.'); else ad('roda17', 'pneu', 'jogo de rodas aro 17 usinado para o cubo do Unimog', 9800); }
  if (j.cam && pn.aro >= 20 && !pn.cam && pn.d < 40) nao(['pneu'], 'Pneu de caminhonete: não aguenta a carga do caminhão.');
  if (pn.agro && ![m.dianteiro, m.traseiro].every(id => peca('dianteiro', id).sobe || id === 'ee15' || id === 'ehl4' || id === 'eal3' || id === 'magirus')) nao(['pneu', 'dianteiro', 'traseiro'], 'Pneu de trator só em eixo de caminhão pesado.');
  if (j.cam && m.rodas === 'ro2') nao(['rodas'], 'Ninguém faz roda de liga leve para esse cubo de caminhão.');
  if (j.cam && m.amortecedor === 'am3') nao(['amortecedor'], 'Coilover de competição é feito para carro de até umas 2,5 toneladas.');
  // pneu no para-lama
  const r = pn.d * POL / 2, teto4 = (j.pneuCorte || j.pneuMax + 4) + 0.1, forte = [m.dianteiro, m.traseiro].every(id => peca('dianteiro', id).pn >= 38);
  const monstro = j.monstro && pn.d > (j.gaiola ? j.pneuMax + 0.6 : teto4) && pn.d <= j.monstro + 0.1; // pneu de 44 a 46: obra grande, em poucos carros
  if (monstro) {
    const fraco = c => { const q = peca(c, m[c]); return (m.semieixo === 'se1' && q.hd ? q.hd : q.pn) < 42; };
    if (!j.gaiola && peca('altura', m.altura).sobe < 6) nao(['pneu', 'altura'], `Pneu de ${Math.round(pn.d)}" pede lift de 6", além da lataria recortada.`);
    else if (fraco('dianteiro') || fraco('traseiro')) nao(['pneu', 'dianteiro', 'traseiro', 'semieixo'], `Pneu de ${Math.round(pn.d)}" torce semieixo comum: precisa de Dana 70 na frente e atrás, ou Dana 60 com semieixo de cromo-moly.`);
    else ad('monstro', 'pneu', j.gaiola ? 'braços mais compridos, eixo alargado com semieixo de 40 estrias e batente novo para o pneu gigante' : 'lataria recortada em volta das quatro rodas, eixo alargado e batente novo', j.gaiola ? 14800 : 16500, j.gaiola ? 22 : 6);
  } else if (pn.d > j.pneuMax + 0.6 && pn.d <= teto4) { // jipe cortado
    if (peca('altura', m.altura).sobe < 6 || !forte) nao(['pneu', 'altura', 'dianteiro', 'traseiro'], `Pneu de ${Math.round(pn.d)}" só em jipe cortado: precisa de lift de 6" e eixo de caminhonete, Toyota 9,5" ou Dana 60 na frente e atrás.`); else if (r > folga(j, m, 0.11)) nao(['pneu', 'altura'], 'Não cabe nem cortando a lataria.'); else ad('cortado:' + pn.id, 'pneu', 'jipe cortado: caixa de roda refeita na frente e atrás', 9500, -12);
  } else if (pn.d > j.pneuMax + 0.6) nao(['pneu'], `Acima de ${j.pneuMax}" o pneu pega no chassi ao esterçar.${teto4 > j.pneuMax + 0.6 ? ` Cortando a lataria vai até ${Math.floor(Math.max(teto4, j.monstro || 0))}".` : ''}${j.gaiola || j.cam ? '' : ' Maior que isso, só em gaiola ou caminhão.'}`);
  else if (r > folga(j, m, 0.028)) { const a = PECAS.altura.find(q => r <= folga(j, { ...m, altura: q.id }, 0.028)); nao(['pneu', 'altura'], a ? `Pneu de ${Math.round(pn.d)}" raspa no para-lama: precisa de lift de ${a.sobe}" ou mais.` : 'Não cabe no para-lama nem com o maior lift.'); }
  else if (r > folga(j, m)) ad('corta:' + pn.id, 'pneu', 'cortar a borda do para-lama', 900);
  // miudezas
  if (['gu2', 'gu3', 'gu5', 'gu6', 'gu7', 'gu8', 'gu9', 'gu10'].includes(m.guincho) && !dir('guincho', m.guincho) && !j.gaiola) if (['pc0', 'pc3'].includes(m.parachoque)) ad('base', 'guincho', 'base reforçada: o para-choque original não segura', 900, 9);
  if (['gu6', 'gu9', 'gu10'].includes(m.guincho) && !dir('guincho', m.guincho)) ad('tdf:' + C.id, 'guincho', `tomada de força no ${curto(C)} e cardã até a frente`, 1900, 12); if (['gu5', 'gu7'].includes(m.guincho) && !dir('guincho', m.guincho)) ad('bomba', 'guincho', 'bomba e mangueiras de alta pressão', 1300, 6);
  if (m.guinchoT !== 'gu0') { // atrás todo guincho pede base própria, presa nas longarinas
    if (!j.gaiola) ad('baseT', 'guinchoT', 'para-choque traseiro de aço com base, preso nas longarinas', 1200, 16);
    if (['gu6', 'gu9', 'gu10'].includes(m.guinchoT)) ad('tdfT:' + C.id, 'guinchoT', `tomada de força no ${curto(C)} e cardã até a traseira`, 2200, 15); if (['gu5', 'gu7'].includes(m.guinchoT)) ad('bombaT', 'guinchoT', 'mangueiras de alta pressão até a traseira', 1500, 8); }
  if (m.amortecedor === 'am3' && !dir('amortecedor', 'am3')) ad('4link', 'amortecedor', ifs ? `torre de coilover ${j.molas ? 'reforçada na frente' : 'no lugar da barra de torção'} e 4-link atrás` : j.molas === 'heli' ? 'torres e braços longos' : 'trocar feixe de mola por 4-link, com torres novas', j.molas === 'heli' ? 3200 : 6500, 15);
  if (m.direcao !== 'di0' && !j.gaiola && peca('altura', m.altura).sobe < 2) ad('pistao', 'direcao', 'reposicionar o pistão: com altura original ele pega no cárter', 800, 2);
  if (m.amortecedor === 'am2' && peca('altura', m.altura).sobe < 4) ad('torre', 'amortecedor', 'torre nova para caber o curso maior', 1100, 5);
  const teto = m.teto === 'te0' ? j.capota : m.teto; if (j.tetos && !j.tetos.includes(m.teto)) nao(['teto'], j.gaiola ? 'Gaiola não tem capota: é tubo e vento.' : 'A cabine é fechada de fábrica: o teto faz parte da lataria.');
  if (!ANO[j.id] || j.cam) for (const [c, id, t] of [['galao', 'gl1', 'O galão na lateral'], ['rodas', 'ro4', 'A calota de época'], ['parachoque', 'pc3', 'A lâmina cromada'], ['quebra', 'qm1', 'Este quebra-mato'], ['quebra', 'qm2', 'Este quebra-mato'], ['faixaP', 'fb1', 'A faixa branca'], ['retro', 're1', 'O retrovisor redondo'], ['volante', 'vo1', 'Este volante'], ['volante', 'vo2', 'Este volante'], ['banco', 'bc1', 'O banco xadrez'], ['banco', 'bc2', 'O banco caramelo'], ['guincho', 'gu10', 'Este guincho'], ['guinchoT', 'gu10', 'Este guincho']]) if (m[c] === id) nao([c], t + ' é só para jipe e caminhonete com mais de 30 anos.');
  if (m.quebra !== 'qm0' && m.parachoque === 'pc2') nao(['quebra', 'parachoque'], 'O para-choque tubular já tem quebra-mato.'); if (j.gaiola && m.adesivo !== 'ad0') nao(['adesivo'], 'A gaiola não tem vidro.');
  if (m.bagageiro !== 'ba0' && teto !== 'te3') nao(['bagageiro'], 'Bagageiro precisa de teto rígido.');
  return L;
}
// Peça que obriga outra a ir junto. Devolve o nome do que mudou.
export function ajusta(j, m, campo) {
  const foi = [], o = campo && montagemOriginal(j);
  if (campo === 'cambio' && peca('cambio', m.cambio).auto) { if (m.embreagem !== 'emb0') { m.embreagem = 'emb0'; foi.push('conversor de torque'); } for (const g of ['guincho', 'guinchoT']) if (['gu6', 'gu10'].includes(m[g])) { m[g] = 'gu2'; foi.push('guincho elétrico'); } }
  if (campo === 'dianteiro' || campo === 'traseiro') {
    const outro = campo === 'dianteiro' ? 'traseiro' : 'dianteiro', a = peca(campo, m[campo]), b = peca(outro, m[outro]);
    if (!!a.sobe !== !!b.sobe || (a.sobe && a.id !== b.id && [a.id, b.id].includes('portalv'))) { m[outro] = a.sobe ? a.id : peca(outro, o[outro]).sobe ? (a.so ? 'dana60' : a.id) : o[outro]; foi.push(outro); }
    for (const [q, c] of [['bloqD', 'dianteiro'], ['bloqT', 'traseiro']]) if ((m[q] === 'bl8' && m[c] !== 'portalv') || (m[q] === 'bl10' && m[c] !== 'emerg') || (m[q] === 'bl9' && !m[c].startsWith('jpx'))) { m[q] = 'bl0'; foi.push(q); }
    const [x, y] = relacoes(m), r = +m.relacao, vo = m.dianteiro === 'portalv', serve = q => q >= x && q <= y && [5.99, 7.1].includes(q) === vo; if (x <= y && !serve(r)) { m.relacao = PECAS.relacao.filter(q => j.cam || !q.cam).map(q => q.id).filter(serve).sort((p, q) => Math.abs(p - r) - Math.abs(q - r))[0]; foi.push('relacao'); }
    if (m.semieixo === 'se1' && ![m.dianteiro, m.traseiro].some(id => peca('dianteiro', id).hd)) { m.semieixo = 'se0'; foi.push('semieixo'); }
  }
  { const T = peca('turbo', m.turbo), Q = peca('motor', m.motor); if (campo === 'motor' && T.bi && (Q.comb !== 'd' || Q.cv > T.ar)) { m.turbo = 'tb0'; foi.push('turbo'); } }
  if ((campo === 'turbo' || campo === 'motor') && m.turbo === 'tb0' && m.intercooler === 'ic1' && !peca('motor', m.motor).fab) { m.intercooler = 'ic0'; foi.push('intercooler'); }
  const M = peca('motor', m.motor), zera = (c, v) => { if (m[c] !== v) { m[c] = v; foi.push(c); } };
  if (campo === 'bomba' && m.bomba === 'bo3' && m.escape !== 'es1' && (m.turbo !== 'tb0' || M.fab)) { m.escape = 'es1'; foi.push('escape'); }
  if (campo === 'motor' || campo === 'turbo') {
    if (m.bomba === 'bo1' ? M.comb !== 'd' || M.elet : m.bomba !== 'bo0' && !M.elet) zera('bomba', 'bo0'); if (!M.elet) zera('pedal', 'pe0'); if (!M.carb) zera('vedacao', 'vd0');
    if (m.turbo === 'tb0' && !M.fab) { zera('escape', 'es0'); if (m.bomba === 'bo3') zera('bomba', 'bo2'); }
  }
  if (campo === 'escape' && m.escape === 'es0' && m.bomba === 'bo3') zera('bomba', 'bo2');
  if (campo === 'teto' && m.bagageiro !== 'ba0' && (m.teto === 'te0' ? j.capota : m.teto) !== 'te3') { m.bagageiro = 'ba0'; foi.push('bagageiro'); }
  if (campo === 'parachoque' && m.parachoque === 'pc2' && m.quebra !== 'qm0') { m.quebra = 'qm0'; foi.push('quebra'); }
  return foi;
}
// Montagem salva que não existe na vida real: volta para a original só o que não cabe
export function repara(j, m, o) {
  for (let k = 0; k < 14; k++) { const p = confere(j, m).find(a => a.n === 2); if (!p) return m; const c = p.campos.find(q => m[q] !== o[q]); if (!c) break; m[c] = o[c]; if (c === 'dianteiro' || c === 'traseiro') ajusta(j, m, c); }
  if (confere(j, m).some(a => a.n === 2)) for (const c in o) if (!['cor', 'corRoda', 'frente'].includes(c)) m[c] = o[c]; return m;
}
// Pergunta da oficina: e se eu montar esta peça? {n, itens novos, m já ajustada, foi junto, custo das adaptações}
export function encaixa(j, m, campo, id, tem = () => false) {
  const N = { ...m, [campo]: id }, foi = ajusta(j, N, campo), L = confere(j, N), ruim = L.find(a => a.n === 2); if (ruim) return { n: 2, t: ruim.t };
  const ja = new Set(confere(j, m).map(a => a.k)), novo = L.filter(a => m[campo] === id ? a.campo === campo : !ja.has(a.k)); return { n: novo.length ? 1 : 0, itens: novo, m: N, foi, custo: novo.reduce((s, a) => s + (ja.has(a.k) || tem(a.k) ? 0 : a.p), 0) };
}
