// A turma: sete jipeiros fixos, cada um com seu carro e seu jeito. Sem tela: só regras, para dar para testar no Node.
// Aparecem nos encontros e desafiam para um duelo numa trilha já aberta, valendo dinheiro ou peça. Ganhou quatro de um deles, o quinto vale o carro.
//   d.turma[id] = { v: vitórias suas, p: derrotas, levou: 1 depois de ganhar o carro, fugiu: desafios que venceram }
//   d.melhor3 = { v, p: corridas da série com o Zé Bruno, volta: corrida em que ele topa de novo } (vendeu o carro? foi o próprio Zé Bruno quem comprou, e ele topa outra)
//   d.rival = { id, t: trilha, cat, din } ou { ..., peca, casa } (casa = o que você põe na mesa), ate: vence quando d.n chegar aqui, final: 1 }
import { solto } from './nivel.js';
import { TRILHAS } from './trilhas.js';
import { JIPES } from './jipes.js';
import { listaDe, nomeLista, montagemOriginal } from './pecas.js';
import { encaixa } from './encaixe.js';
import { guardaPerdido } from './antigos.js';
import { ANDA, CAT, categorias, dado, poolDe } from './encontro.js';
const a50 = v => Math.round(v / 50) * 50, lim = (v, a, b) => Math.max(a, Math.min(b, v));

// forte e fraco: tipos de trecho em que a pessoa anda mais ou menos que os outros. prova = a prova de encontro em que ela é boa
const BARRO = ['atoleiro', 'melado', 'lamacal', 'banhado', 'facao'], PEDRA = ['pedras', 'lajedo', 'matacoes', 'laje', 'leito', 'degraus', 'calcada', 'ovos'], AGUA = ['rio', 'lagoa', 'ponte'], TORTO = ['valeta', 'lateral', 'vocoroca', 'troncos', 'tocos', 'cava', 'pinguela'], LISO = ['livre', 'cascalho', 'costela', 'areiao', 'asfalto', 'concreto'];
export const TURMA = [
  { id: 'polaco', nome: 'Polaco', jipe: 'bandeira', cor: '#4f6a45', cats: ['original', 'classico'], prova: 'raid', forte: AGUA, fraco: BARRO, m: {}, epoca: { quebra: 'qm1' },
    jeito: 'Cronômetro no pescoço e térmica no banco. Não corre, não para e não erra.', bom: 'Bom de rio e de regularidade, sofre no barro.',
    cara: { pele: '#e2b594', cabelo: '#b98d3f', bigode: 1, chapeu: 'bone', corH: '#c9482a', camisa: '#3c5a7d', olho: '#5b86a8' },
    f: { chama: 'Pressa é de quem saiu atrasado. Vamos ver o seu relógio?', final: 'Você me ganhou quatro vezes. Então ponho o Bandeirante na mesa. Sem choro.', larga: 'Boa viagem. Eu espero lá na frente.', passa: 'Com licença. Tenho horário.', cede: 'Pode ir. A trilha é comprida.', ganha: 'Dentro do previsto.', perde: 'Vou ter que rever essa planilha.', enc: 'Está tudo anotado aqui.', encP: 'Você chegou na frente. Anotei também.' } },
  { id: 'tatu', nome: 'Tatu', jipe: 'samuca', cor: '#c7b13a', cats: ['original', 'preparado'], prova: 'subida', forte: TORTO, fraco: BARRO, m: { altura: 'al2', pneu: 'mamute2-31', bloqT: 'bl2' },
    jeito: 'Leve, baixinho e entra em qualquer buraco. Fala mais do que o rádio.', bom: 'Bom de valeta e de subida, sofre no barro.',
    cara: { pele: '#b77f58', cabelo: '#2a1d16', chapeu: 'lenco', corH: '#b23a2a', camisa: '#c7792c', olho: '#2d2018', sorriso: 1 },
    f: { chama: 'Meu Samuca cabe onde o teu nem olha! Bora, valendo?', final: 'Tá, tá, você é bom. Mas agora é o Samuca que está valendo. Treme aí!', larga: 'Fui! Come poeira, come!', passa: 'Bi-bi! Passando a tartaruga!', cede: 'Vai, vai, deixei porque estou bonzinho!', ganha: 'Eu avisei! Avisei ou não avisei?', perde: 'Foi o pedal, juro. Escorregou o pé!', enc: 'Baixinho, mas na sua frente, hein?', encP: 'Hoje você deu sorte. Amanhã eu falo mais.' } },
  { id: 'ferrugem', nome: 'Ferrugem', jipe: 'rural', cor: '#a8552d', cats: ['original', 'classico'], prova: 'trilhao', forte: LISO, fraco: PEDRA, m: {}, epoca: {}, sucata: 1,
    jeito: 'Tem um ferro-velho no quintal e aposta peça, nunca dinheiro.', bom: 'Bom de estrada corrida, sofre na pedra.',
    cara: { pele: '#c98f66', cabelo: '#b5592a', barba: 1, chapeu: 'bone', corH: '#7a4a2c', camisa: '#4a5560', olho: '#3c5a3c' },
    f: { chama: 'Dinheiro eu não tenho, mas tenho uma peça que serve no seu. Topa?', final: 'Acabaram as peças do quintal. Só sobrou a Rural. Vai ela, então.', larga: 'Se cair alguma coisa da Rural, me avisa.', passa: 'Ela range, mas anda!', cede: 'Passa, que eu ouvi um barulho novo.', ganha: 'Quem diria, a velha ainda empurra.', perde: 'Leva, leva. Cuida bem dela, que era boa.', enc: 'Com peça usada e tudo, viu?', encP: 'Tem peça boa aí. Depois me vende a que tirar.' } },
  { id: 'marreta', nome: 'Marreta', jipe: 'f75', cor: '#33507a', cats: ['preparado', 'classico', 'original'], prova: 'atoleiro', forte: BARRO, fraco: PEDRA, m: { altura: 'al2', pneu: 'mamute-33', bloqT: 'bl2' }, epoca: { pneu: 'mamute2-31' },
    jeito: 'Uma marcha, um pedal, nenhuma dúvida. O que quebrar ele solda no caminho.', bom: 'Bom de barro, sofre na pedra.',
    cara: { pele: '#8f5f41', cabelo: '#17120f', barba: 1, bigode: 1, chapeu: 'nada', camisa: '#7d2f27', olho: '#1d1512', grosso: 1 },
    f: { chama: 'Barro não se contorna. Se atravessa. Vem ou não vem?', final: 'Quatro a zero na conta. Chega. A F-75 contra o seu bolso.', larga: 'Pé embaixo!', passa: 'Sai da frente que não tem freio!', cede: 'Hm. Passa.', ganha: 'Barro é meu.', perde: 'Bah. Quebrou alguma coisa aqui.', enc: 'Fundo? Nem senti.', encP: 'Você tem braço. Respeito.' } },
  { id: 'doutor', nome: 'Doutor', jipe: 'rubicon', cor: '#1c1f24', cats: ['original', 'preparado', 'monstro'], prova: 'trial', forte: PEDRA, fraco: AGUA, rico: 1.6, m: { altura: 'al2', pneu: 'mamute-35' }, bruto: { altura: 'al4', pneu: 'mamute-37' },
    jeito: 'Carro lavado, equipamento da capa da revista e aposta alta.', bom: 'Bom de pedra, tem medo de molhar o carro.',
    cara: { pele: '#dcae8d', cabelo: '#3a2c24', oculos: 1, chapeu: 'nada', camisa: '#e9e6dc', olho: '#3a2c24', topete: 1 },
    f: { chama: 'Meu tapete custou mais que o seu carro. Mas aceito a sua aposta.', final: 'Impossível. De novo. Desta vez vale o Rubicon, e eu não perco o Rubicon.', larga: 'Tente não riscar o meu para-choque.', passa: 'Com licença, tenho reserva para o jantar.', cede: 'O meu carro está em amaciamento.', ganha: 'O equipamento certo faz diferença.', perde: 'Vou reclamar com a concessionária.', enc: 'Foi quase um passeio.', encP: 'O regulamento desta prova é discutível.' } },
  { id: 'jurema', nome: 'Dona Jurema', jipe: 'la1113', cor: '#2c5f8a', cats: ['caminhao'], prova: 'trilhao', forte: [...LISO, ...BARRO], fraco: TORTO, m: { pneu: 'xzl-43' },
    jeito: 'Quarenta anos de boleia. Chama todo mundo de menino e nunca pediu trator.', bom: 'Boa de estrada e de barro, sofre em valeta.',
    cara: { pele: '#a9714d', cabelo: '#c9c5bd', coque: 1, brinco: 1, oculos: 2, chapeu: 'nada', camisa: '#8a3f5c', olho: '#3b2719' },
    f: { chama: 'Aprendeu a dirigir com quem, criatura? Vem cá que eu mostro.', final: 'Olha, eu já estava pensando em me aposentar. Se ganhar, o Mercedes é seu.', larga: 'Devagar e sempre, sem judiar da máquina.', passa: 'Encosta aí, que mercadoria não espera!', cede: 'Vai com Deus, apressadinho.', ganha: 'Boleia não se aprende em vídeo.', perde: 'Mas olha só! Gostei. Gostei mesmo.', enc: 'E ainda parei para o café.', encP: 'Muito bem. Agora desce e verifica o óleo.' } },
  { id: 'carcara', nome: 'Carcará', jipe: 'gaiola', cor: '#8a2f22', cats: ['monstro'], prova: 'subida', forte: [...PEDRA, ...TORTO], fraco: AGUA, m: {},
    jeito: 'Fala pouco e soldou a própria gaiola. Dizem que nunca desceu de ré.', bom: 'Bom de pedra e de subida. No rio, vai com cuidado.',
    cara: { pele: '#7d523a', cabelo: '#111', chapeu: 'palha', corH: '#8a6a3a', camisa: '#22262b', olho: '#111', cicatriz: 1 },
    f: { chama: 'Você e eu. Sem conversa.', final: 'A gaiola eu fiz com as mãos. Se me ganhar outra vez, é sua.', larga: '...', passa: 'Devagar.', cede: 'Vai.', ganha: 'Volta quando estiver pronto.', perde: 'Certo.', enc: 'Hm.', encP: 'Bom.' } },
];
// ---- fora da turma: gente que não vende o carro por preço nenhum, mas põe o documento na mesa numa melhor de três
export const DONOS = [
  { id: 'zebruno', nome: 'Zé Bruno', jipe: 'bronco', cor: '#5e6f78', cats: ['original', 'classico', 'preparado'], forte: PEDRA, fraco: BARRO, m: { altura: 'al2' }, epoca: {},
    jeito: 'Comprou o Bronco no porto em 1976 e nunca deixou ninguém mais dirigir.', bom: 'Bom de pedra e de subida, sofre no barro.',
    cara: { pele: '#c98f6a', cabelo: '#dcd8ce', bigode: 1, barba: 1, chapeu: 'palha', corH: '#c2a062', camisa: '#4a5f7a', olho: '#3c4a3c' },
    f: { chama: 'Vender? Nunca. Mas se me ganhar duas de três, o documento é seu.', larga: 'Cinquenta anos de trilha, eu e ele.', passa: 'Licença, que o velho está inteiro!', cede: 'Vai na frente, eu gosto da vista.', ganha: 'O V8 ainda tem lenha.', perde: 'É. Essa foi sua.', leva: 'Trato é trato. Toma o documento. Ele fuma, o teto vaza e a lataria pede socorro. Cuida dele por mim.', fica: 'Duas para mim. O Bronco volta para casa comigo.' } },
];
export const SERIE = { din: 15000, folga: 6, trilhas: [['mirim', 'barro', 1], ['pedreira', 'pedra', 4], ['canastra', 'subida', 3]] };
export const quem = id => TURMA.find(r => r.id === id) || DONOS.find(r => r.id === id), placar = (d, id) => (d.turma ||= {})[id] ||= { v: 0, p: 0 };
// o carro da pessoa montado para a categoria em que ela corre
export const montagemDele = (r, cat) => ({ ...montagemOriginal(JIPES.find(j => j.id === r.jipe)), cor: r.cor, ...(cat === 'original' ? {} : cat === 'classico' ? r.epoca : cat === 'monstro' ? r.bruto || r.m : r.m) });

// ---- quem aparece no encontro: fica no lugar de até três dos sete, e corre na frente na prova em que é bom
export function comTurma(rv, tipo, cat, ed) {
  const l = TURMA.filter(r => r.cats.includes(cat)), r = dado(ed * 53 + tipo.length * 7 + cat.length), bons = l.filter(q => q.prova === tipo), out = rv.slice(), livres = [1, 2, 3, 4, 5].filter(i => i < rv.length); let k = 0;
  for (const q of [...bons, ...l.filter(q => !bons.includes(q)).sort(() => r() - 0.5)].slice(0, 3)) { const i = bons.includes(q) && !k ? 0 : livres.splice(r() * Math.min(4, livres.length) | 0, 1)[0]; k++; out[i] = { ...out[i], id: q.id, nome: q.nome, jipe: q.jipe }; }
  return out;
}
// quem comenta o resultado: o da turma que ficou mais perto de você, na frente ou atrás
export function comenta(l) { const eu = l.findIndex(q => q.eu), p = l.map((q, i) => ({ q, i })).filter(x => x.q.id).sort((a, b) => Math.abs(a.i - eu) - Math.abs(b.i - eu))[0]; if (!p) return ''; const r = quem(p.q.id); return `${r.nome}: “${p.i < eu ? r.f.enc : r.f.encP}”`; }

// ---- desafios. Cada vitória sua deixa a pessoa mais rápida; depois da quarta, ela põe o carro na mesa
export const LEVA = 4, DURA = 5, valeCarro = r => { const p = JIPES.find(j => j.id === r.jipe).preco; return { preco: p, casa: a50(p * 0.2) }; };
export const servemPara = (cat, T) => poolDe(cat, T).filter(t => !t.canion && !t.paredao && !t.aterro && !t.taipa && !t.arenal && !t.amazonia && !t.costao && !t.tepui && t.clima !== 'noite' && !t.monstro);
const DAPECA = ['guincho', 'amortecedor', 'bloqT', 'bloqD', 'altura', 'compressor', 'snorkel', 'assoalho', 'luz', 'hilift', 'prancha', 'parachoque', 'bateria', 'direcao'];
const ROTULO = { guincho: 'Guincho ', amortecedor: 'Amortecedor ', bloqT: 'Bloqueio ', bloqD: 'Bloqueio ', parachoque: 'Para-choque ', direcao: 'Direção ' }, nomeCheio = (c, n) => ROTULO[c] && !n.toLowerCase().startsWith(ROTULO[c].slice(0, 5).toLowerCase()) ? ROTULO[c] + n[0].toLowerCase() + n.slice(1) : n;
// uma peça que serve no carro, é melhor que a montada e vale perto do prêmio da trilha
export function pecaPara(j, m, premio, sorte) {
  const l = DAPECA.flatMap(c => { const tem = listaDe(c).find(p => p.id === m[c])?.preco || 0; return listaDe(c).filter(p => p.preco > tem && p.preco >= premio * 0.4 && p.preco <= premio * 2 && !p.antigo && encaixa(j, m, c, p.id).n !== 2).map(p => ({ k: nomeLista(c) + ':' + p.id, nome: nomeCheio(c, p.nome), preco: p.preco })); });
  return l.length ? l[sorte() * l.length | 0] : null;
}
// meus: [{ j, esp, m }] dos seus carros que andam
export function novoDesafio(d, T, meus, sorte = Math.random) {
  const cats = {}; for (const c of meus) for (const k of categorias(c.j, c.esp)) (cats[k] ||= []).push(c);
  const ult = d.rivalUlt, l = TURMA.filter(r => r.cats.some(c => cats[c])), pode = l.filter(r => r.id !== ult); const r = (pode.length ? pode : l)[sorte() * (pode.length || l.length) | 0]; if (!r) return null;
  const cs = r.cats.filter(c => cats[c]), cat = cs[sorte() * cs.length | 0], P = servemPara(cat, T).filter(t => t.estrelas <= T); if (!P.length) return null;
  const p = placar(d, r.id), q = Math.min(4, p.v) * 0.1, alvo = P.sort((a, b) => a.premio - b.premio).slice(Math.floor(P.length * q), Math.max(3, Math.ceil(P.length * (q + 0.6)))) /* começa nas trilhas mansas e vai subindo */, t = alvo[sorte() * alvo.length | 0], base = { id: r.id, t: t.id, cat, ate: d.n + DURA };
  if (p.v >= LEVA && !p.levou) { const v = valeCarro(r); return { ...base, final: 1, din: v.casa }; }
  if (r.sucata) { const c = cats[cat][sorte() * cats[cat].length | 0], q = pecaPara(c.j, c.m, t.premio, sorte); if (q) return { ...base, peca: q.k, nome: q.nome, vale: q.preco, din: a50(q.preco * 0.5) }; }
  return { ...base, din: a50(t.premio * (0.6 + 0.12 * Math.min(4, p.v)) * (r.rico || 1)) };
}
// roda a cada corrida: vence o que passou do prazo e, de vez em quando, alguém chama
export function renovaRival(d, T, meus, sorte = Math.random) {
  if (d.rival && (d.n >= d.rival.ate || !quem(d.rival.id) || !TRILHAS.some(t => t.id === d.rival.t))) { const p = placar(d, d.rival.id); p.fugiu = (p.fugiu || 0) + 1; d.rivalUlt = d.rival.id; d.rival = null; d.rivalEm = d.n + 1; }
  if (!d.rival && d.n >= 3 && d.n >= (d.rivalEm || 0) && sorte() < 0.55) d.rival = novoDesafio(d, T, meus, sorte);
  return d.rival;
}
// fim do duelo: mexe no dinheiro e no placar e devolve as linhas da conta. g = garagem
export function acertaDuelo(d, D, ganhou, g) {
  if (D.serie) return acertaSerie(d, D, ganhou);
  const r = quem(D.id), p = placar(d, D.id), linhas = []; let carro = null, peca = null; d.rivalUlt = D.id; d.rival = null; d.rivalEm = d.n + 2;
  if (ganhou) {
    p.v++; if (D.final) { p.levou = 1; const v = valeCarro(r); if (d.meus.includes(r.jipe)) { const x = a50(v.preco * 0.5); d.din += x; linhas.push([`${r.nome} pagou o valor do carro, que você já tem um igual`, x]); } else { d.meus.push(r.jipe); for (const o of [d.tem, d.rest, d.placa]) if (o) delete o[r.jipe]; const j = JIPES.find(q => q.id === r.jipe); d.m.carreira[r.jipe] = { ...montagemDele(r, D.cat), guincho: 'gu0' }; carro = j.nome; } }
    else if (D.peca) { g?.guardaPeca(D.peca, 1); peca = D.nome; linhas.push([`${D.nome}, que era de ${r.nome}, foi para o galpão`, 0]); } else { d.din += D.din; linhas.push([`Aposta ganha de ${r.nome}`, D.din]); }
  } else { p.p++; const x = Math.min(d.din, D.din); d.din -= x; linhas.push([`Aposta perdida para ${r.nome}`, -x]); }
  return { linhas, carro, peca };
}
// a melhor de três: barro, pedra e subida, uma corrida por vez. Só aparece com as três trilhas abertas. aberta: (trilha) => bool
export function serieDe(d, aberta) {
  const r = DONOS[0], s = d.melhor3 || { v: 0, p: 0 }; if (d.livre || d.meus.includes(r.jipe) || !solto(d, r.jipe)) return null; const T = SERIE.trilhas.map(([id]) => TRILHAS.find(t => t.id === id)); if (!T.every(aberta)) return null;
  const i = s.v + s.p, [t, tipo, v] = SERIE.trilhas[i]; return { r, v: s.v, p: s.p, i, t, tipo, aperto: v, din: SERIE.din, espera: Math.max(0, (s.volta || 0) - d.n) };
}
function acertaSerie(d, D, ganhou) {
  const r = quem(D.id), s = d.melhor3 = { v: 0, p: 0, ...d.melhor3 }, linhas = []; s[ganhou ? 'v' : 'p']++;
  if (s.v === 2) { d.melhor3 = { v: 0, p: 0, volta: d.n + SERIE.folga + 1 }; guardaPerdido(d, r.jipe); return { linhas: [[`Duas de três: o documento do ${JIPES.find(j => j.id === r.jipe).nome} é seu`, 0]], carro: JIPES.find(j => j.id === r.jipe).nome, obra: 1, peca: null, fala: r.f.leva }; }
  if (s.p === 2) { const x = Math.min(d.din, D.din); d.din -= x; d.melhor3 = { v: 0, p: 0, volta: d.n + SERIE.folga + 1 }; return { linhas: [[`Duas de três para ${r.nome}`, -x]], carro: null, peca: null, fala: r.f.fica }; }
  linhas.push([`Melhor de três: você ${s.v}, ${r.nome} ${s.p}`, 0]); return { linhas, carro: null, peca: null };
}
export const oQueVale = D => D.final ? `o ${JIPES.find(j => j.id === quem(D.id).jipe).nome} de ${quem(D.id).nome}` : D.peca ? D.nome : '';

// ---- quanto a pessoa do duelo demora. A conta sai dos trechos da trilha (o tempo de ouro tem folga demais numas e de menos noutras) e do ritmo que você mostra em cada categoria:
// quem te desafia sabe como você anda e vem com o carro à altura. O tempo fica marcado antes da largada e não muda no caminho: errou, perdeu
export const BASE = { original: 0.95, preparado: 0.92, monstro: 0.85, caminhao: 1.3, classico: 0.98 }, APERTO = [1.1, 1.07, 1.045, 1.025, 1.005]; // BASE: ritmo de quem dirige bem, para quando ainda não se conhece o seu; APERTO: por vitórias contra a pessoa
export const referencia = t => t.secoes.reduce((s, q) => s + q.len / (ANDA[q.t] || 3.5), 0) ** 0.65 * (0.66 * t.medalhas[0]) ** 0.35;
const crua = t => TRILHAS.find(q => q.id === t.id) || t, atraso = t => Math.max(0, t.medalhas[0] - crua(t).medalhas[0]) * 0.7; // o que os eventos do dia comem de tempo
// guarda as seis últimas corridas da categoria; vale a média das três melhores, para ninguém andar devagar de propósito e ganhar aposta
export function anotaRitmo(d, cat, t, s) { const q = (s - atraso(t)) / referencia(crua(t)); if (q > 0.3 && q < 4) (d.ritmo ||= {})[cat] = [...(d.ritmo[cat] || []), +q.toFixed(3)].slice(-6); }
export function seuRitmo(d, cat, recordes = {}) { // sem corrida na categoria, olha os recordes que já existem
  const b = BASE[cat], R = Object.entries(recordes).map(([id, r]) => [TRILHAS.find(t => t.id === id), r?.t]).filter(([t, s]) => t && !t.monstro && s > 0).map(([t, s]) => s / referencia(t)).sort((x, y) => x - y), p0 = R.length > 2 ? lim(R[R.length >> 2] / BASE.preparado, 0.65, 1.15) * b : b;
  const L = (d.ritmo?.[cat] || []).slice().sort((x, y) => x - y).slice(0, 3), n = L.length; return lim((L.reduce((x, y) => x + y, 0) + p0 * 0.4) / (n + 0.4), b * 0.55, b * 1.6);
}
export const tempoDele = (t, cat, v, final, p = BASE[cat]) => referencia(crua(t)) * p * (final ? APERTO.at(-1) : APERTO[Math.min(APERTO.length - 1, v)]) + atraso(t);
export function ritmo(T, r, total) { // T = Terreno montado
  const a = T.largada + 3, passo = 1, L = [0]; for (let z = a; z < T.chegada + 14; z += passo) { const t = T.trecho(z).t; L.push(L.at(-1) + passo / ((ANDA[t] || 3.5) * (r.forte.includes(t) ? 1.35 : r.fraco.includes(t) ? 0.68 : 1))); }
  const f = Math.min(L.length - 1, (T.chegada - a) / passo), i0 = Math.min(L.length - 2, f | 0), k = total / (L[i0] + (L[i0 + 1] - L[i0]) * (f - i0));
  const hora = z => { const q = lim((z - a) / passo, 0, L.length - 1), i = Math.min(L.length - 2, q | 0); return k * (L[i] + (L[i + 1] - L[i]) * (q - i)); };
  const onde = t => { const x = t / k; let lo = 0, hi = L.length - 1; if (x <= 0) return a; if (x >= L[hi]) return a + hi * passo; while (hi - lo > 1) { const m = lo + hi >> 1; L[m] <= x ? lo = m : hi = m; } return a + (lo + (x - L[lo]) / (L[hi] - L[lo])) * passo; };
  return { hora, onde, total };
}

// ---- onde está cada um no duelo. A pessoa larga VANT segundos antes, e quem faz no menor tempo ganha
export const FUNDO = { atoleiro: 0.16, melado: 0.14, lamacal: 0.16, banhado: 0.16, facao: 0.1 }; // quanto o carro dela some no barro
export const VANT = 5;

// só a conta de onde está cada um, sem desenho: roda no Node
export class Passo {
  constructor(t, r, total, larg) { this.t = t; this.r = ritmo(t, r, total); this.larg = larg; this.s = Math.max(VANT, this.r.hora(t.largada + 15)); this.sobra = this.s - VANT; this.z = this.r.onde(this.s); this.u = 0; this.v = 0; this.atraso = 0; this.espera = 0; this.modo = ''; this.lado = 1; this.fim = 0; this.hist = []; }
  cabe(z, u) { const t = this.t, q = t.trecho(z).t; return q !== 'pinguela' && q !== 'ponte' && !t.vazio(z, u, 0.6); }
  // eu = { z, u, v, larg }; T = tempo da pessoa no relógio (com multa). Devolve o que aconteceu: 'cede', 'passa', 'livre' ou ''
  anda(dt, eu, T, valendo) {
    const t = this.t, antes = this.z; let quer = 0, ev = ''; const alvo = T + VANT + this.sobra, dz = this.z - eu.z, junto = (this.larg + eu.larg) / 2, sep = Math.abs(this.u - eu.u) - junto;
    if (!valendo) return '';
    if (alvo - this.s > 25) { this.s = alvo - 2; this.z = Math.max(this.z, this.r.onde(this.s)); } // o trator demorou um minuto: enquanto isso o outro foi embora
    let k = this.s < alvo - 0.05 ? 1.22 : 1; const vq = (this.r.onde(this.s + 0.5) - this.r.onde(this.s)) / 0.5 || 1;
    if (this.modo === 'cede') { k = 0.45; if (dz < -4.5 || dz > 22) { this.modo = ''; ev = 'livre'; } }
    else if (this.modo === 'passa') { k = Math.min(1.5, k + 0.25); if (sep < 0.12 && Math.abs(dz) > 3.8) k = this.falta > 5 ? k : 0; this.falta += dt; if (dz > 5.5) { this.modo = ''; this.falta = 0; ev = 'livre'; } else if (dz < -16) { this.modo = ''; this.falta = 0; } }
    else if (dz > 0 && dz < 12 && (eu.v > vq * k + 0.2 || dz < 7) && eu.v > 1 && this.cabe(this.z + 4, 0)) { this.modo = 'cede'; ev = 'cede'; this.lado = eu.u > 0 ? -1 : 1; }
    else if (dz < 0 && dz > -9 && !this.fim) { k = Math.min(k, lim((-dz - 6.2) * 0.5 + Math.max(0, eu.v), 0, 9) / vq); this.espera += dt; if (this.espera > 1.6 && eu.v < vq && this.cabe(this.z + 3, 0) && this.cabe(eu.z, 0)) { this.modo = 'passa'; this.falta = 0; ev = 'passa'; this.lado = eu.u > 0 ? -1 : 1; this.espera = 0; } }
    else this.espera = Math.max(0, this.espera - dt);
    this.s = Math.min(alvo, this.s + dt * k); if (this.s < this.r.total) this.z = Math.max(this.z, this.r.onde(this.s)); else { if (!this.fim) this.fim = T; this.z = Math.min(t.chegada + 13, this.z + dt * 3); }
    this.atraso = Math.max(0, alvo - this.s); for (let q = Math.floor(this.z); q >= 0 && this.hist[q] === undefined; q--) this.hist[q] = this.r.hora(q) + this.atraso - this.sobra; // a que horas passou em cada metro
    if (this.modo) quer = lim(eu.u + this.lado * (junto + 0.55), -t.meia(this.z) - 0.35, t.meia(this.z) + 0.35); if (this.fim) quer = t.meia(this.z) + 0.6;
    this.u += lim(quer - this.u, -dt * 1.9, dt * 1.9); this.v = (this.z - antes) / Math.max(dt, 1e-3); return ev;
  }
  // tempo da pessoa na chegada (ou o previsto), e quantos segundos você está na frente (negativo: atrás) no ponto z da trilha
  get total() { return this.fim ? this.fim + VANT : this.r.total + this.atraso - this.sobra; }
  frente(z, T) { return (this.hist[Math.floor(z)] ?? this.r.hora(z) + this.atraso - this.sobra) - T; }
}

// O pé e o câmbio da pessoa, para o ronco do carro dela: giro preso à roda, marcha que sobe e desce, e quanto gás a subida, o barro e a arrancada pedem. j = Jipe
export class Pe {
  constructor(j) { this.j = j; this.giro = j.e.curva.lenta; this.g = 1; this.acel = 0; this.turbo = 0; this.v = 0; this.troca = 0; this.espera = 0; this.t = 0; }
  anda(dt, v, sobe, barro) { // v em m/s, sobe = seno da subida, barro de 0 a 1
    if (!(dt > 0)) return; const { j } = this, e = j.e, cv = e.curva, n = e.marchas.length, ant = this.v; this.t += dt; this.v += (v - this.v) * Math.min(1, dt * 3.5); this.troca = Math.max(0, this.troca - dt); this.espera = Math.max(0, this.espera - dt);
    const patina = barro * (0.3 + 0.22 * Math.sin(this.t * 1.7) + 0.13 * Math.sin(this.t * 4.3)), roda = this.v * (1 + patina) / e.raio * 9.5493, preso = roda * j.reducao(this.g - 1);
    const pede = lim((this.v - ant) / dt, -3, 3) + 9.81 * sobe + 0.35 + barro * 2.4, tem = cv.T(Math.max(this.giro, cv.lenta)) * 9.81 * j.reducao(this.g - 1) * 0.78 / e.raio / e.massa, quer = this.troca || v < 0.15 ? 0 : lim(pede / Math.max(0.1, tem) + 0.06, 0, 1);
    this.acel += lim(quer - this.acel, -4 * dt, 2.4 * dt); const alvo = this.troca ? cv.lenta + (this.giro - cv.lenta) * 0.8 : Math.max(preso, cv.lenta * (1 + 0.45 * this.acel)); this.giro += (lim(alvo, cv.lenta * 0.92, cv.corte) - this.giro) * Math.min(1, dt * (this.troca ? 5 : 10));
    if (!this.troca && !this.espera) { const sobeEm = cv.rkg + (cv.rcv - cv.rkg) * (0.15 + 0.7 * this.acel), k = this.g < n && preso > sobeEm && barro < 0.5 ? 1 : this.g > 1 && preso < Math.max(cv.lenta * 1.25, cv.rkg * (0.42 + 0.2 * this.acel)) ? -1 : 0; if (k && (k < 0 || preso * j.reducao(this.g) / j.reducao(this.g - 1) > cv.lenta * 1.4)) { this.g += k; this.troca = e.cam ? 0.5 : 0.3; this.espera = 1.3; } }
    this.turbo += ((cv.bar ? cv.pressao(this.giro) * (0.2 + 0.8 * this.acel) : 0) - this.turbo) * Math.min(1, dt * 3);
  }
}

// ---- retrato: um desenho simples de cada um, em SVG
export function retrato(r) {
  const c = r.cara, l = c.grosso ? 21 : 18, e = [];
  e.push(`<path d="M6 80c2-15 13-20 34-20s32 5 34 20z" fill="${c.camisa}"/><path d="M33 52h14v11q-7 6-14 0z" fill="${c.pele}"/><path d="M33 56q7 6 14 0v4q-7 6-14 0z" fill="#0003"/>`);
  if (c.coque) e.push(`<circle cx="40" cy="11" r="8" fill="${c.cabelo}"/>`);
  if (c.chapeu !== 'lenco') e.push(`<path d="M${39 - l} 40V30Q${40 - l} 14 40 14T${41 + l} 30V40z" fill="${c.cabelo}"/>`);
  e.push(`<ellipse cx="40" cy="38" rx="${l}" ry="21" fill="${c.pele}"/><circle cx="${40 - l}" cy="39" r="3.6" fill="${c.pele}"/><circle cx="${40 + l}" cy="39" r="3.6" fill="${c.pele}"/>`);
  if (c.brinco) e.push(`<circle cx="${40 - l}" cy="45" r="1.8" fill="#e3b73c"/><circle cx="${40 + l}" cy="45" r="1.8" fill="#e3b73c"/>`);
  if (c.barba) e.push(`<path d="M${40 - l} 40q2 7 9 6 11-3 22 0 7 1 9-6 1 24-20 24T${40 - l} 40z" fill="${c.cabelo}"/>`);
  for (const s of [-1, 1]) e.push(`<ellipse cx="${40 + s * 7.5}" cy="37" rx="3" ry="2.3" fill="#f7f2e8"/><circle cx="${40 + s * 7.5}" cy="37" r="1.7" fill="${c.olho}"/><path d="M${40 + s * 3.5} ${c.grosso || c.cicatriz ? 33.5 : 32}q${s * 4}-3 ${s * 8.500} ${c.grosso || c.cicatriz ? -1.5 : 0.5}" stroke="${c.coque ? '#8d8880' : c.cabelo}" stroke-width="2.200" fill="none" stroke-linecap="round"/>`);
  e.push(`<path d="M40 38q-3 6 0.500 7" stroke="#0004" stroke-width="1.600" fill="none" stroke-linecap="round"/>`, `<path d="${c.sorriso ? 'M33 49q7 7 14 0z' : 'M35 51q5 2 10 0'}" fill="${c.sorriso ? '#fff' : 'none'}" stroke="#5a2a20" stroke-width="1.600" stroke-linecap="round"/>`);
  if (c.bigode) e.push(`<path d="M40 46q-7-2-10 3 6 2 10-1 4 3 10 1-3-5-10-3z" fill="${c.cabelo}"/>`);
  if (c.cicatriz) e.push(`<path d="M50 40l4 8" stroke="#c99" stroke-width="1.500"/>`);
  if (c.oculos) e.push(`<g fill="${c.oculos === 1 ? '#1b2a33e8' : '#ffffff30'}" stroke="${c.oculos === 1 ? '#111' : '#6b4a2a'}" stroke-width="1.600"><rect x="25.500" y="32" width="13" height="9.500" rx="4"/><rect x="41.500" y="32" width="13" height="9.500" rx="4"/><path d="M38.500 35.500h3"/></g>`);
  if (c.topete) e.push(`<path d="M22 28q2-17 20-17 17 0 17 16-7-7-15-7-12 0-22 8z" fill="${c.cabelo}"/>`); else if (c.coque) e.push(`<path d="M22 32q3-16 18-16t18 16q-8-9-18-9t-18 9z" fill="${c.cabelo}"/>`); else if (c.chapeu === 'nada') e.push(`<path d="M${40 - l} 32q0-19 ${l}-19t${l} 19q-8-8-${l}-8t-${l} 8z" fill="${c.cabelo}"/>`);
  if (c.chapeu === 'bone') e.push(`<path d="M21 28Q21 10 40 10t19 18z" fill="${c.corH}"/><path d="M20 27q20-6 42 1 6 2 4 4-22-6-46-1z" fill="${c.corH}"/><path d="M20 28q20-6 42 1" stroke="#0004" fill="none"/>`);
  if (c.chapeu === 'palha') e.push(`<path d="M27 25q0-16 13-16t13 16z" fill="${c.corH}"/><path d="M27 21h26v4H27z" fill="#2a1c12"/><ellipse cx="40" cy="26" rx="31" ry="5" fill="${c.corH}"/><path d="M12 27q28 7 56 0" stroke="#0004" fill="none"/>`);
  if (c.chapeu === 'lenco') e.push(`<path d="M20 31Q20 12 40 12t20 19q-20-7-40 0z" fill="${c.corH}"/><path d="M58 29l10 3-3 5-8-5z" fill="${c.corH}"/><g fill="#fff9"><circle cx="30" cy="22" r="1.500"/><circle cx="40" cy="18" r="1.500"/><circle cx="50" cy="22" r="1.500"/></g>`);
  return `<svg viewBox="0 0 80 80" class="cara" aria-hidden="true"><rect width="80" height="80" rx="8" fill="#2e5a3a"/>${e.join('')}</svg>`;
}
export const diz = (id, k) => { const r = quem(id); return `${r.nome}: “${r.f[k]}”`; }, nomeCat = c => CAT[c];
