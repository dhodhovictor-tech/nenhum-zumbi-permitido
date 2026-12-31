// Nível de jipeiro, carteira de caminhão e a caçada dos especiais. Sem tela: só regras, para dar para testar fora do navegador.
//   d.xp: experiência (sem ela, a garagem é de antes do nível ou é de teste, e nada fica trancado). d.ja: todo carro que já foi seu, que nunca mais tranca. d.cart: { leve, pesada, gigante }
//   d.pistas: especiais de que você já ouviu falar. d.fez: { res: resgates, fre: fretes entregues inteiros, placa: placas pretas ao mesmo tempo }. d.mon: Só Monstro que já estava aberta antes do nível
import { TRILHAS } from './trilhas.js';
import { JIPES } from './jipes.js';
import { aberta } from './carreira.js';
import { listaDe, camposDe, montagemOriginal } from './pecas.js';
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), J = id => JIPES.find(j => j.id === id), T = id => TRILHAS.find(t => t.id === id);

export const NIVEIS = [
  { nome: 'Novato', xp: 0, abre: 'F-75, Rural, Cinquentão, Niva e os outros simples' },
  { nome: 'Trilheiro', xp: 250, abre: 'Bandeirante, Hilux 98, Troller 2.8, Engesa e os da mesma faixa' },
  { nome: 'Jipeiro', xp: 900, abre: 'picapes grandes, Marruá e Defender, bloqueio e pneu de 35" para cima' },
  { nome: 'Casca-grossa', xp: 2300, abre: 'caminhão leve, Rubicon e Ram, eixo Dana 60, pneu de 38" para cima e a caçada dos especiais' },
  { nome: 'Mestre do barro', xp: 4800, abre: 'Unimog, EE-15, gaiola, os primeiros gigantes e as trilhas Só Monstro' },
  { nome: 'Lenda', xp: 8500, abre: 'Brucutu, Tatra 813 e HEMTT' },
];
const POR = { 2: 'bandeira hilux cherokee jimny ranger30 l200 bandpic engesa s10v troller d20', 3: 'frontier40 f1000 triton troller30 marrua defender hilux30 ranger f250 troller32 s10n frontier23 tritonS marrua300', 4: 'f4000 la1113 daily c303 rubicon ram2500 bronco blazer scout chief w200', 5: 'u406 u1300 ee15 gaiola tatra805 lmtv f350 classeg', 6: 'brucutu tatra813 hemtt' };
const DE = Object.fromEntries(Object.entries(POR).flatMap(([n, l]) => l.split(' ').map(i => [i, +n])));
export const nivelDoCarro = id => DE[id] || 1, MONSTRO = 5;
export const semNivel = d => d.livre || d.xp === undefined;
export const nivelDe = xp => { let n = 1; for (let i = 1; i < NIVEIS.length; i++) if (xp >= NIVEIS[i].xp) n = i + 1; return n; };
export const nivel = d => semNivel(d) ? NIVEIS.length : nivelDe(d.xp);
// quanto do caminho até o próximo: { n, nome, k de 0 a 1, falta, prox }
export function andamento(xp) { const n = nivelDe(xp), a = NIVEIS[n - 1], b = NIVEIS[n]; return { n, nome: a.nome, k: b ? (xp - a.xp) / (b.xp - a.xp) : 1, falta: b ? b.xp - xp : 0, prox: b?.nome || '' }; }

// ---- de onde vem a experiência: da trilha, e trilha difícil ensina mais. O que se faz no caminho soma em cima dela
const base = t => Math.min(160, t.premio / 100), MED = { ouro: 0.25, prata: 0.1 }, VALE = { frete: 0.4, resgate: 0.7, duelo: 0.5, chamado: 1, metade: 0.4 };
export const pontosDe = (t, { medalha, primeira, fez = [] } = {}) => Math.round(base(t) * ((primeira ? 1.5 : 0.6) + (MED[medalha] || 0) + fez.reduce((s, q) => s + (VALE[q] || 0), 0)));
export const daMetade = t => Math.round(base(t) * 0.35); // a água fechou, mas alguém saiu de lá
export const daProva = k => ({ 1: 60, 2: 40, 3: 25 })[k] || 12;
export function ganha(d, v) { if (semNivel(d) || !(v > 0)) return null; const antes = nivelDe(d.xp); d.xp += Math.round(v); const a = andamento(d.xp); return { ...a, v: Math.round(v), subiu: a.n > antes ? NIVEIS.slice(antes, a.n).map(q => q.abre) : null }; }

// ---- carteira: dinheiro não basta. Quem tem a maior dirige as menores, e quem já é dono de caminhão já tem a dele
export const CLASSES = ['leve', 'pesada', 'gigante'], CARTA = {
  leve: { nome: 'leve', nivel: 4, carros: ['f4000', 'daily', 'la1113'], v: 'f4000', t: 'realzinha', prazo: 1.25, c: { id: 'racao9', tipo: 'pesada', t: 'sacos de ração', item: 'saco', un: 40, tam: [0.5, 0.18, 0.74], n: [28, 28], sens: 1, tom: 32, agua: 1, b: 0, pano: '#c9a13a' }, voz: ['Dinheiro compra o caminhão. Não compra o jeito de frear ele na descida.', 'Leva a F-4000 do pátio carregada até o fim e me traz ela inteira. Aí a gente conversa.'] },
  pesada: { nome: 'pesada', nivel: 5, carros: ['u406', 'u1300', 'ee15'], v: 'ee15', t: 'castelhanos', prazo: 1.15, c: { id: 'cimento9', tipo: 'pesada', t: 'sacos de cimento', item: 'saco', un: 50, tam: [0.5, 0.16, 0.7], n: [44, 44], sens: 1, tom: 30, agua: 1, b: 0, pano: '#b9b4a8' }, voz: ['Caminhão pesado não perdoa. Quando ele começa a escorregar, já escorregou faz tempo.', 'O EE-15 está carregado. Marcha antes da subida, e mão leve no freio.'] },
  gigante: { nome: 'dos gigantes', nivel: 5, carros: ['tatra805', 'lmtv', 'brucutu', 'tatra813', 'hemtt'], v: 'lmtv', t: 'altamira', prazo: 1.4, mais: { guincho: 'gu7' }, c: { id: 'ferro9', tipo: 'pesada', t: 'caixas de peça de trator', item: 'ferro', un: 90, tam: [0.62, 0.36, 0.5], n: [30, 30], sens: 1, tom: 28, b: 0 }, voz: ['Esse aqui é de quartel. Emprestaram porque eu pedi, e eu não peço duas vezes.', 'Ele é largo, alto e não cabe em lugar nenhum. Passa sem quebrar nada, que a carteira é sua.'] },
};
export const cartaDo = id => CLASSES.find(k => CARTA[k].carros.includes(id)) || null;
export const temCarta = (d, k) => semNivel(d) || CLASSES.slice(CLASSES.indexOf(k)).some(q => d.cart?.[q] || CARTA[q].carros.some(i => d.meus.includes(i) || d.ja?.[i]));
// a que dá para tirar agora, ou nada: uma de cada vez, da menor para a maior
export const proximaCarta = d => { if (semNivel(d)) return null; const k = CLASSES.find(q => !temCarta(d, q)); return k && nivel(d) >= CARTA[k].nivel ? k : null; };
// a prova conta pontos perdidos, como no Detran: com 3 está fora. r = { guinchos, resgates, quebras, tombou, vida, tempo, chegou }
export const LIMITE = 3;
export function erros(k, r, prazo) {
  const l = [], poe = (t, n) => n && l.push([t, n]); poe('Precisou do trator', r.resgates ? 3 : 0); poe('Capotou', r.tombou ? 3 : 0); poe(r.quebras > 1 ? `Quebrou ${r.quebras} coisas` : 'Quebrou uma coisa', Math.min(3, r.quebras * 2)); poe(r.guinchos > 1 ? `Guinchou ${r.guinchos} vezes` : 'Guinchou uma vez', r.guinchos > 2 ? 2 : r.guinchos ? 1 : 0);
  poe(`Carga ${Math.round(r.vida)}% inteira`, r.vida < 50 ? 3 : r.vida < 70 ? 2 : r.vida < 88 ? 1 : 0); poe('Passou do tempo', r.tempo > prazo * 1.25 ? 3 : r.tempo > prazo ? 1 : 0); return { linhas: l, n: l.reduce((s, q) => s + q[1], 0) };
}

// ---- o que tranca. Devolve nada (pode) ou { nivel } ou { carta }
export function travaCarro(d, id) { if (semNivel(d) || d.ja?.[id] || d.meus.includes(id)) return null; const n = nivelDoCarro(id), k = cartaDo(id); return nivel(d) < n ? { nivel: n } : k && !temCarta(d, k) ? { carta: k } : null; }
const LIVRES = new Set(['bl0', 'bl4', 'bl6', 'bl9']); // aberto, soldado e os dois de época não são bloqueio de comprar no nível 3
export const nivelDaPeca = (l, p) => l === 'pneu' ? p.d >= 38 ? 4 : p.d >= 35 ? 3 : 1 : l === 'bloqueio' ? LIVRES.has(p.id) ? 1 : 3 : l === 'eixo' ? p.cap >= 19000 && p.id !== 'evw' ? 4 : 1 : 1;
// peça que veio de fábrica num carro que é ou já foi seu não tranca
export function travaPeca(d, l, p) { if (semNivel(d)) return null; const n = nivelDaPeca(l, p); if (nivel(d) >= n) return null; const cs = camposDe(l); return JIPES.some(j => (d.ja?.[j.id] || d.meus.includes(j.id)) && cs.some(c => montagemOriginal(j)[c] === p.id)) ? null : { nivel: n }; }
export const diz = q => q.nivel ? `Abre no nível ${q.nivel}, ${NIVEIS[q.nivel - 1].nome}` : `Pede a carteira de caminhão ${CARTA[q.carta].nome}`;
export const trilhaOk = (d, t) => !t.monstro || nivel(d) >= MONSTRO || !!d.mon?.includes(t.id);

// ---- a caçada: um especial de cada vez. Cada um pede uma façanha que combina com ele, e só depois alguém conta onde ele está
const duras = t => !!t.preparo, feitasEm = d => new Set(Object.keys(d.feitas || {}).map(i => T(i)?.uf).filter(Boolean)).size;
const SEIS = ['f350', 'bronco', 'blazer', 'chief', 'scout', 'w200'];
export const ESPECIAIS = [
  { v: 'bronco', pede: [['Vencer 5 pessoas diferentes da turma em duelo', 5, d => Object.values(d.turma || {}).filter(p => p.v > 0).length]], quem: 'tonho', voz: ['Fiquei sabendo que você andou limpando a turma. Tem um que ainda não correu com você.', 'Zé Bruno. Um Bronco de 76, de único dono. Ele não vende, mas aposta.'], diz: 'Zé Bruno e o Bronco estão em Encontros, em melhor de três.' },
  { v: 'blazer', pede: [['Completar trilhas em 12 estados', 12, feitasEm]], quem: 'lia', voz: ['Você roda o Brasil inteiro, né? Então presta atenção nos ferros-velhos.', 'Uma Blazer K5 da embaixada foi vendida em pedaços. O primeiro eu sei onde está.'], diz: 'O endereço do primeiro pedaço está na loja, na Blazer. Cada pedaço conta onde está o próximo.' },
  { v: 'scout', pede: [['Entregar 15 fretes com 80% ou mais da carga inteira', 15, d => d.fez?.fre || 0]], quem: 'rosa', voz: ['Falam que carga na sua mão chega do jeito que saiu. Isso é raro.', 'Nos Campos de Cima da Serra, seu Osório tem uma Scout num galpão. Vender ele não vende. Mas gente de confiança, ele escuta.'], diz: 'O galpão fica na trilha Campos de Cima da Serra. Pare lá e puxe conversa.' },
  { v: 'chief', pede: [['Ter 2 carros com placa preta', 2, d => d.fez?.placa || 0]], quem: 'ines', voz: ['Quem põe placa preta em dois carros cuida bem de coisa velha. Acho que isto aqui é seu.', 'Era do meu avô: uma foto de 1979, um Cherokee Chief e uma casa de pedra. Ninguém lembra onde fica.'], diz: 'A foto já está no porta-luvas. Pare em qualquer trilha para comparar com o lugar.' },
  { v: 'w200', pede: [['Completar 8 chamados da Defesa Civil', 8, d => d.salvos?.c || 0], ['Pelo menos 3 deles em trilha que pede carro preparado', 3, d => d.salvos?.p || 0]], quem: 'bombeiro', voz: ['No quartel todo mundo já conhece o ronco do seu carro.', 'A nossa Dodge vai dar baixa. Antes disso ela tem mais um chamado, e a tropa quer você no volante.'], diz: 'O último chamado da Dodge está em Serviços.' },
  { v: 'f350', pede: [['Fazer 10 resgates de carro atolado', 10, d => d.fez?.res || 0], ['Ter a carteira dos gigantes', 1, d => +temCarta(d, 'gigante')]], quem: 'zeze', voz: ['Dez carros você já tirou do barro. Quer tentar um que está debaixo da água desde 1985?', 'É uma F-350, no fundo de um açude no Cariri. Nem trator arrancou. Só caminhão gigante.'], diz: 'O açude fica na Estrada de Cabaceiras, na Paraíba. Vá com um caminhão gigante e guincho forte.' },
  { v: 'classeg', pede: [['Ter os outros seis especiais reformados', 6, d => SEIS.filter(i => d.meus.includes(i) && !d.rest?.[i]).length]], quem: 'gringo', voz: ['Seis. Eu não conheço ninguém que tenha os seis.', 'Falta um. A Receita vai leiloar um Classe G que está quarenta anos debaixo de uma mangueira.'], diz: 'O leilão é no fim da trilha Porto da Manga na Cheia. Vá com dinheiro no bolso.' },
];
export const especial = v => ESPECIAIS.find(e => e.v === v) || null;
// { feitos, total, ok } de cada façanha
export const facanhas = (d, v) => (especial(v)?.pede || []).map(([t, n, f]) => { const q = Math.min(n, f(d)); return { t, n, q, ok: q >= n }; });
const missao = v => !!especial(v), GIG = CARTA.gigante.carros;
// já dá para ir atrás dele? Vale para os especiais e para os caminhões abandonados
export function solto(d, v) { if (semNivel(d) || d.ja?.[v] || d.pistas?.[v]) return true; if (missao(v)) return false; return GIG.includes(v) ? !!d.perdidos?.[v] || !travaCarro(d, v) : true; }
export const cacada = d => semNivel(d) ? [] : ESPECIAIS.filter(e => d.pistas?.[e.v] && !d.meus.includes(e.v) && !d.ja?.[e.v]);
// a próxima pista: só quando não tem outra caçada aberta
export const pistaNova = d => semNivel(d) || cacada(d).length ? null : ESPECIAIS.find(e => !d.pistas?.[e.v] && !d.ja?.[e.v] && !d.meus.includes(e.v) && nivel(d) >= nivelDoCarro(e.v) && facanhas(d, e.v).every(q => q.ok)) || null;

// ---- quem já vinha jogando: o nível sai da história, e nada do que é seu ou já começou se perde
export function historia(d) {
  let s = 0; for (const [i, n] of Object.entries(d.feitas || {})) { const t = T(i); if (t) s += base(t) * (1.5 + 0.6 * lim(n - 1, 0, 8) + ({ 3: 0.25, 2: 0.1 }[d.est?.[i]] || 0)); }
  s += Object.values(d.turma || {}).reduce((a, p) => a + 30 * (p.v || 0), 0) + 70 * (d.salvos?.c || 0) + 20 * Math.max(0, (d.salvos?.n || 0) - (d.salvos?.c || 0)) + 120 * Object.keys(d.selos || {}).length + Object.values(d.enc?.tro || {}).reduce((a, q) => a + daProva(q.m) + 40 * (q.v || 0), 0); return Math.round(s);
}
export function comeca(d, velho) {
  d.ja ||= {}; d.cart ||= {}; d.pistas ||= {}; d.fez = { res: 0, fre: 0, placa: 0, ...(d.fez || {}) }; if (d.xp !== undefined) return 0; if (!velho) { d.xp = 0; return 0; }
  d.xp = historia(d); d.fez.res = Math.min(6, d.n >> 3); d.fez.fre = Math.min(9, d.n / 6 | 0); d.fez.placa = Object.keys(d.placa || {}).length; d.mon = TRILHAS.filter(t => t.monstro && (aberta(t, d.est) || d.feitas[t.id])).map(t => t.id);
  const p = v => { d.pistas[v] = 1; }, m = d.melhor3; if (m && (m.v || m.p || m.volta)) p('bronco'); if (d.pedacos?.blazer) p('blazer'); if (d.favor) p('scout'); if (d.foto && (d.foto.leva || d.foto.achou || d.foto.vistos?.length)) p('chief'); if ((d.salvos?.c || 0) >= 4 || d.ultimoEm) p('w200'); if (d.leilao) p('classeg'); for (const v of Object.keys(d.perdidos || {})) p(v); lembra(d); return 1;
}
// a cada vez que o jogo guarda: carro que passou pela garagem fica na lista
export function lembra(d) { if (d.xp === undefined) return; for (const i of d.meus) d.ja[i] = 1; d.fez.placa = Math.max(d.fez.placa, Object.keys(d.placa || {}).length); }
