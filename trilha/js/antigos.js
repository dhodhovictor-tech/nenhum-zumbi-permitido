// Jipes e picapes antigos: achado de rancho, restauração por etapas, placa preta e o que é "de época". Sem tela: só regras, para dar para testar fora do navegador.
//   d.achado = { v: carro, t: trilha, ate: corrida em que some, s: semente, pago: já é seu mas ficou na trilha }   um por vez
//   d.rest[carro] = { motor, lataria, pintura, interior }: 1 = pronto. Quem não está aqui está inteiro
//   d.perdidos[caminhão] = 1: já pagou por ele, mas ainda está no mato (os de j.resgate, que não se compram)
//   d.obra[carro] = { et: etapa que a oficina está fazendo, falta: dias } : uma etapa por vez em cada carro. Cada volta para casa conta um dia; viagem conta os dias dela
//   d.placa[carro] = 1: passou na vistoria e está de placa preta
import { solto, travaCarro } from './nivel.js';
import { comDefeitos } from './defeitos.js';
import { buscaDe, trouxe } from './buscas.js';
import { JIPES, ANO } from './jipes.js';
import { GRUPOS, peca, monta, montagemOriginal } from './pecas.js';
import { aberta } from './carreira.js';
import { daVez } from './colecao.js';
const a50 = v => Math.round(v / 50) * 50;

export { ANO };
export const antigo = j => ANO[j.id] || 0;

// ---- cores de época, por carro: a de fábrica do jogo vem sempre primeiro
const V = ['#5d6b3a', 'verde oliva'], A = ['#c9c3ae', 'areia'], B = ['#e9e4d2', 'branco antigo'], AC = ['#6f9bb0', 'azul claro'], VM = ['#8e2a1f', 'vermelho colonial'], AM = ['#d9ae4a', 'amarelo ouro'], VC = ['#7d9a86', 'verde água'], C = ['#8b8f8e', 'cinza'], BG = ['#c4a878', 'bege'], AZ = ['#2f6680', 'azul médio'], AE = ['#24405c', 'azul noite'], VE = ['#2f4a35', 'verde garrafa'], P = ['#8f9699', 'prata'], VN = ['#5a1f22', 'vinho'], PR = ['#1f2422', 'preto'], LR = ['#c8672a', 'laranja'], MR = ['#5b3a28', 'marrom café'];
const DELES = { classeg: [['#ecece6', 'branco papiro'], ['#c9b98a', 'bege deserto'], ['#5d6a4a', 'verde agave'], ['#2f4a6d', 'azul nautico'], ['#8f2a22', 'vermelho inca'], ['#4a4d4f', 'cinza antracite'], ['#c9a227', 'amarelo colorado']], scout: [['#b4582c', 'terracota'], ['#d9a42c', 'amarelo solar'], ['#4d7a86', 'azul geleira'], ['#3d5f43', 'verde grenoble'], ['#e8e4d8', 'branco inverno'], ['#6a4630', 'marrom dakota'], ['#b3241c', 'vermelho fogo']], w200: [['#b3201a', 'vermelho bombeiro'], ['#2f62a0', 'azul medalhão'], ['#d98a1f', 'laranja safári'], ['#e8e6dc', 'branco'], ['#3f6b4a', 'verde bosque'], ['#c9a66a', 'dourado deserto'], PR], f350: [['#a62a1c', 'vermelho candy'], ['#e6e3d8', 'branco wimbledon'], ['#3d6f8f', 'azul bahama'], VE, ['#c9a25a', 'ouro medium'], MR, PR], blazer: [['#23282b', 'preto e branco'], ['#8e2a1f', 'vermelho cardeal'], ['#2f5f86', 'azul marinheiro'], ['#c9a25a', 'dourado colonial'], ['#4d6b4a', 'verde mata'], MR, P], chief: [['#e9e6da', 'branco alpino'], ['#c4661f', 'laranja sunshine'], ['#a62a1c', 'vermelho firecracker'], ['#d9ae4a', 'amarelo palha'], ['#2f4a35', 'verde floresta'], ['#7a5636', 'marrom mocha'], ['#2b4a70', 'azul brilhante']], bronco: [['#2c5f8f', 'azul acapulco'], ['#c75b28', 'laranja'], ['#6d8a4c', 'verde grabber'], AM, VM, PR, ['#7a5636', 'marrom']], cinquentao: [AM, V, VM, B, AC, LR], f75: [AZ, B, VC, V, BG, VM], bandeira: [BG, B, V, AC, C, VM], samuca: [B, VM, PR, AZ, P], defender: [VE, B, V, AE, VM, BG], engesa: [V, B, A, AE], javali: [V, B, A, VM], carajas: [B, A, V, P, VM], f1000: [AE, P, VN, B, PR, VE], d20: [B, P, VN, AE, PR], c303: [['#56614a', 'verde militar'], A, B], u406: [V, B, LR, C], u1300: [V, A, B, LR], la1113: [AC, B, VM, V, AM], ee15: [V, A, B], rural: [['#2f77b8', 'azul e branco'], VM, VC, V, BG, C], bandpic: [['#3f8fce', 'azul celeste'], B, BG, V, C, VM], niva: [['#dfe1de', 'branco gelo'], VM, BG, AE, V, AM], baja: [['#d8452a', 'laranja queimado'], AM, AZ, VC, B, PR] };
export const coresDe = j => { const l = DELES[j.id] || [], o = l.find(c => c[0] === j.cor) || [j.cor, 'de fábrica']; return [[o[0], o[1]], ...l.filter(c => c[0] !== j.cor)]; };
export const FAIXAS = [['fx0', 'Lisa'], ['fx1', 'Saia e blusa'], ['fx2', 'Saia baixa'], ['fx3', 'Faixa larga'], ['fx4', 'Faixa dupla'], ['fx5', 'Duas cores de fábrica', 'rural'], ['fx6', 'Super Série de fábrica', 'f1000']], CORES_FAIXA = [B, PR, VM, ['#c4121a', 'vermelho vivo'], AM, AZ, V, C, LR];

// ---- o que é de época
const CAMPOS = GRUPOS.flatMap(g => g.campos.map(c => c[0]));
const SOLTO = ['cinta', 'patesca', 'prancha', 'hilift', 'bateria', 'vedacao', 'bagageiro', 'galao', 'compressor', 'quebra', 'faixaP', 'retro', 'volante', 'banco', 'adesivo'], TOLERA = { parachoque: ['pc3'], rodas: ['ro4'], guincho: ['gu0', 'gu1', 'gu6', 'gu10'], guinchoT: ['gu0', 'gu10'], luz: ['lu0', 'lu1', 'lu3'], teto: ['te0', 'te2'], frente: ['fr0', 'fr1'] };
// placa preta: o que tira a originalidade. Devolve os nomes do que está fora
// o que saiu da fábrica no ano do carro: num antigo que ganha motor novo na obra, não é o que ele tem de série no jogo
const deFabrica = j => ({ ...montagemOriginal(j), ...j.epoca });
export function foraDaPlaca(j, m) {
  const o = deFabrica(j), l = CAMPOS.filter(c => m[c] !== o[c] && !SOLTO.includes(c) && !TOLERA[c]?.includes(m[c])).map(c => peca(c, m[c]).nome);
  if (m.marchas || m.reduzida) l.push('marcha sob medida'); if (!coresDe(j).some(c => c[0] === m.cor)) l.push('cor fora da época'); if (m.corRoda !== o.corRoda) l.push('roda de outra cor'); return l;
}
// clássico: antigo com preparo de época. Motor e freio de mão de obra antiga, pneu até 33", nada de eletrônica nem de coilover
export const MOTORES = ['v302w', 'fe360', 'gm350', 'amc360', 'ih345', 'la360', 'm110', 'om617', 'bf161', 'ohc23', 'g13', 'g16', 'ap18', 'ap20', 'gm41', 'gm151', 'gm250s', 'v8302', 'ford49', 'om324', 'om314', 'om364', 't14b', 'mwm229', 'q20b', 'cbt301', 'mwm229t', 's4t', 'tdi300', 'b30', 'om352', 'om352u'];
const PODE = { altura: ['al0', 'al2'], amortecedor: ['am0', 'am1'], rodas: ['ro0', 'ro1', 'ro4'], direcao: ['di0'], turbo: ['tb0'], bomba: ['bo0', 'bo1'], intercooler: ['ic0'], luz: ['lu0', 'lu1', 'lu3'], pedal: ['pe0'] };
export function deEpoca(j, m) {
  if (!ANO[j.id] || j.cam) return false; const o = deFabrica(j); if (m.motor !== o.motor && !MOTORES.includes(m.motor)) return false; if (m.pneu !== o.pneu && peca('pneu', m.pneu).d > 33.6) return false;
  if (['bloqD', 'bloqT'].some(c => m[c] !== o[c] && peca(c, m[c]).liga)) return false; return Object.entries(PODE).every(([c, l]) => m[c] === o[c] || l.includes(m[c]));
}

// ---- restauração: quanto cada etapa custa do preço do carro e quantos dias de oficina leva (caminhão leva um a mais). Lataria vem antes da pintura
export const ETAPAS = [['motor', 'Motor', 'Desmonta, retifica e volta a andar', 0.14, 3], ['lataria', 'Lataria', 'Solda, lanterna e deixa no primer', 0.12, 3], ['pintura', 'Pintura', 'Tinta nova, na cor que você escolher', 0.08, 2], ['interior', 'Interior', 'Bancos, painel e forração', 0.06, 1]];
// os de resgate têm a própria lista de obra em jipes.js. Aqui tudo vira { id, nome, diz, custo, dias, depois, poe, forca, freio }
export const etapasDe = (j, d) => j.resgate ? comDefeitos(j.resgate.obra.map(([id, nome, diz, custo, x]) => ({ id, nome, diz, custo, busca: buscaDe(j.id, id), ...x })), d?.defeitos?.[j.id]) : ETAPAS.map(([id, nome, diz, k, n]) => ({ id, nome, diz, custo: a50(j.preco * k), dias: n + (j.cam ? 1 : 0), depois: id === 'pintura' ? 'lataria' : undefined }));
export const custoEtapa = (j, e, d) => etapasDe(j, d).find(q => q.id === e).custo, precoAchado = j => a50(j.preco * (j.cam ? 0.22 : 0.18)), VISTORIA = 900, PLACA = 0.3;
export const cru = j => j?.resgate ? Object.fromEntries(etapasDe(j).map(e => [e.id, 0])) : { motor: 0, lataria: 0, pintura: 0, interior: 0 };
export const falta = r => r ? Object.keys(r).filter(e => !r[e]) : [];
// o que falta na obra pesa no volante: motor cansado, câmbio patinando, freio fraco
export const manco = (j, r) => { let cansado = 1, freia = 1; if (r && j.resgate) for (const e of etapasDe(j)) if (!r[e.id]) { cansado *= e.forca || (e.id === 'motor' ? 0.5 : 1); freia = Math.min(freia, e.freio || 1); } return { cansado: Math.max(0.45, cansado), freia }; };
export const temMotor = (d, id) => d.livre || !d.rest?.[id] || !!d.rest[id].motor;
// a etapa que a oficina está fazendo neste carro, ou nada
export const naOficina = (d, id) => d.livre ? null : d.obra?.[id] || null;
// sai da oficina? Carro com etapa em andamento está desmontado e fica. Achado de rancho anda com o motor feito; caminhão de resgate só com a obra inteira. Se não sobrou outro carro que ande, o motor basta: senão não há como juntar o dinheiro da obra
const inteiro = (d, id) => temMotor(d, id) && !naOficina(d, id) && (d.livre || !d.serv?.[id]) && !(d.rest?.[id] && !d.livre && JIPES.find(j => j.id === id)?.resgate);
export const anda = (d, id) => inteiro(d, id) || temMotor(d, id) && !d.meus.some(i => inteiro(d, i));
// quanto a restauração por fazer tira do valor de venda (a etapa em andamento já está paga)
export const desconto = (d, j) => d.livre ? 0 : falta(d.rest?.[j.id]).filter(e => naOficina(d, j.id)?.et !== e).reduce((s, e) => s + (custoEtapa(j, e, d) - (trouxe(d, j.id, e) ? buscaDe(j.id, e).preco : 0)) * 1.34, 0);
// quanto a placa preta aumenta o valor de venda: caminhão de coleção é mais difícil de vender
export const valePlaca = j => j.cam ? 0.1 : 0.25;

// ---- caminhões abandonados: um lugar certo para cada um, que espera até você ir buscar
export const PERDIDOS = JIPES.filter(j => j.resgate), crua = j => ({ ...montagemOriginal(j), guincho: 'gu0', ...j.resgate.crua });
const OCA = 300, casca = j => ({ ...crua(j), teto: 'te1' }); // a casca da Blazer: sem motor e sem capota
const MEDE = Object.fromEntries(PERDIDOS.map(j => { const e = monta(j, j.resgate.pedacos ? casca(j) : crua(j)); return [j.id, { massa: Math.round(e.massa) - (j.resgate.pedacos ? OCA : 0), comp: e.comp, larg: e.larg }]; }));
export const montaPerdido = j => j.resgate.pedacos ? Object.assign(monta(j, casca(j)), { massa: MEDE[j.id].massa }) : monta(j, crua(j));
// em que trilha ele espera: o de pedaços muda de lugar a cada pedaço entregue
export const ondeEsta = (d, j) => j.resgate.jeito === 'favores' && d.favor ? null : j.resgate.pedacos ? daVez(d, j.id)?.t : j.resgate.t;
export const perdidoEm = (d, t) => {
  const j = !d.livre && t && PERDIDOS.find(q => !d.meus.includes(q.id) && solto(d, q.id) && ondeEsta(d, q) === t.id); if (!j) return null; const R = j.resgate, pago = d.perdidos?.[j.id], a = { v: j.id, cor: R.crua.cor, t: t.id, s: 77, resgate: R.jeito, diz: R.onde };
  if (!R.pedacos) return { ...a, nome: R.antes || j.nome, preco: pago ? 0 : R.preco, ...MEDE[j.id], ...(R.jeito === 'foto' && !d.foto?.achou ? { oculto: 1 } : {}), ...(R.jeito === 'favores' ? { conversa: 1, placa: ['NÃO VENDO', 'nem adianta insistir'] } : {}) };
  const p = daVez(d, j.id), b = { ...a, pedaco: p.id, nome: p.chama, preco: pago ? 0 : p.preco, diz: p.diz }; return p.item ? { ...b, resgate: 'peca', oficina: 1, item: p.item, tam: p.tam, kg: p.kg, placa: p.placa, fala: p.fala, comp: 4.4, larg: 3.6 } : { ...b, ...MEDE[j.id], resgate: 'cambao' };
};
// quem aguenta puxar: não pode pesar muito menos do que ele
export const puxaria = (massa, e) => !['cambao', 'foto'].includes(e.resgate) || e.massa <= massa * 1.15;
export function guardaPerdido(d, v) { const j = PERDIDOS.find(q => q.id === v); if (!d.meus.includes(v)) d.meus.push(v); d.m.carreira[v] = crua(j); delete d.tem[v]; (d.rest ||= {})[v] = cru(j); delete d.perdidos?.[v]; delete d.pedacos?.[v]; if (v === 'scout') delete d.favor; }

// ---- onde o achado aparece
// trilha em que dá para sair com um carro no cambão: sem duna, cânion, cotovelo de concreto nem preparo pesado
export const daParaRebocar = t => !t.monstro && !t.preparo && !t.areia && !t.canion && !t.aterro && !t.taipa && !t.concreto && !t.gelo && !t.costao && !t.varzea && (t.estrelas || 0) < 40 && vaga(t) !== null;
// o rancho fica num trecho livre, de um terço à metade da trilha: o resto do caminho é com o carro atrás
export function vaga(def) {
  let z = def.areia ? 130 : 24; const total = def.secoes.reduce((s, q) => s + q.len, 0), l = []; for (const s of def.secoes) { if (s.t === 'livre' && s.len >= 18 && !s.curvas && !s.corte && !s.desvio && Math.abs(s.sobe || 0) < s.len * 0.13) l.push([z + s.len / 2, (z + s.len / 2 - 24) / total, s.len]); z += s.len; }
  const b = l.filter(q => q[1] > 0.22 && q[1] < 0.62).sort((p, q) => Math.abs(p[1] - 0.4) - Math.abs(q[1] - 0.4))[0]; return b ? b[0] : null;
}
const SOLTOS = Object.keys(ANO).filter(i => !JIPES.find(j => j.id === i)?.resgate);
export const DADOS = Object.fromEntries(SOLTOS.map(i => { const j = JIPES.find(q => q.id === i), e = monta(j, montagemOriginal(j)); return [i, { massa: Math.round(e.massa), comp: e.comp, larg: e.larg }]; }));
export const achadoDe = d => { const a = d.livre ? null : d.achado, j = a && JIPES.find(q => q.id === a.v); return a && { ...a, nome: j.nome, preco: a.pago ? 0 : precoAchado(j), ...DADOS[a.v], dias: a.ate - d.n }; };
export function renovaAchado(d, trilhas, sorte = Math.random) {
  if (d.livre) return d.achado || null; d.rest ||= {}; d.placa ||= {}; const a = d.achado, l = trilhas.filter(t => aberta(t, d.est) && daParaRebocar(t));
  if (a && (d.meus.includes(a.v) || !DADOS[a.v] || !l.some(t => t.id === a.t))) d.achado = null; else if (a && !a.pago && a.ate <= d.n) { d.achado = null; d.achadoEm = d.n + 2 + (sorte() * 3 | 0); }
  if (d.achado || (d.achadoEm || 0) > d.n || !l.length || !d.meus.length) return d.achado || null;
  // o carro que vai atrás não pode pesar mais do que o seu maior aguenta puxar
  const forte = Math.max(...d.meus.filter(i => anda(d, i)).map(i => { const j = JIPES.find(q => q.id === i); return j ? j.massa : 0; }), 0), vs = SOLTOS.filter(v => !d.meus.includes(v) && !travaCarro(d, v) && DADOS[v].massa <= forte * 1.15); if (!vs.length) return null;
  const L = l.filter(t => !(d.quadro || []).some(q => q.t === t.id) && !perdidoEm(d, t)); if (!L.length) return null; const feitas = L.filter(t => d.feitas[t.id]), T = feitas.length && sorte() < 0.6 ? feitas : L;
  const v = vs[sorte() * vs.length | 0], cs = coresDe(JIPES.find(j => j.id === v)); return d.achado = { v, cor: cs[sorte() * cs.length | 0][0], t: T[sorte() * T.length | 0].id, ate: d.n + 7, s: sorte() * 1e6 | 0 };
}
export function guardaAchado(d) { const { v, cor } = d.achado; if (!d.meus.includes(v)) d.meus.push(v); d.m.carreira[v] = { ...montagemOriginal(JIPES.find(j => j.id === v)), guincho: 'gu0', cor: cor || JIPES.find(j => j.id === v).cor }; delete d.tem[v]; (d.rest ||= {})[v] = cru(); d.achado = null; d.achadoEm = d.n + 3 + (d.n * 7 % 3); }
