// Expedição: atravessar um estado em 4 ou 5 etapas com combustível, peças e dinheiro contados. Sem tela: só regras, para dar para testar fora do navegador.
// Uma viagem (x) guarda tudo o que vai junto: tanque e galões em litros, peças por kit, caixa em reais e o estrago do carro. Cada noite tem horas contadas, e de manhã se escolhe o caminho.
import { TRILHAS } from './trilhas.js';
import { conserto, LEI, aberta, MED, daEstreia } from './carreira.js';
import { cabeNo } from './fretes.js';
import { buscaDe, diaMec } from './buscas.js';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), a50 = v => Math.round(v / 50) * 50, G = 9.81;
const dado = (s, k) => { let h = (s * 7919 + k * 104729 + 12345) >>> 0; h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d) >>> 0; h = Math.imul(h ^ h >>> 12, 0x297a2d39) >>> 0; return ((h ^ h >>> 15) >>> 0) / 4294967296; };

// ---- o que se leva. cura = quais quebras aquele kit resolve
export const KITS = [
  { k: 'eixo', nome: 'Semieixo e homocinética', kg: 22, preco: 650, cura: /semieixo|homocin/ },
  { k: 'susp', nome: 'Amortecedor e mola', kg: 26, preco: 700, cura: /amortecedor|coilover|mola|braço/ },
  { k: 'dir', nome: 'Barra de direção e ponta de eixo', kg: 24, preco: 900, cura: /direção|ponta de eixo/ },
  { k: 'rad', nome: 'Radiador e mangueiras', kg: 14, preco: 600, cura: /radiador/ },
  { k: 'mot', nome: 'Kit de motor: juntas, óleo e bronzina', kg: 20, preco: 1100, cura: /junta|pist|biela|cárter|marcha/ },
], kitDe = q => KITS.find(k => k.cura.test(q)) || KITS[4];
export const GALAO = { l: 20, kg: 19, preco: 90 }, ENVELOPE = [500, 1000, 2000, 3500], VERBA = 6000, SOBRA = 0.6; // VERBA: quanto se tem para gastar no modo livre; SOBRA: quanto volta do kit que não usou
export const maxGaloes = e => ({ jipe: 3, camionete: 6, caminhao: 10 })[cabeNo(e.id).classe];
export const tanque = e => ({ jipe: () => lim(Math.round(e.numeros.massa / 28 / 5) * 5, 40, 70), camionete: () => e.numeros.massa > 2600 ? 100 : 76, caminhao: () => e.numeros.massa > 5000 ? 200 : 150 })[cabeNo(e.id).classe]();
export const peso = x => x.galoes * GALAO.kg + KITS.reduce((s, k) => s + (x.pecas[k.k] || 0) * k.kg, 0) + 35; // 35: barraca, panela e ferramenta
export const custoLargada = (e, q) => ({ tanque: Math.round(tanque(e) * LEI.litro), galoes: q.galoes * (GALAO.preco + Math.round(GALAO.l * LEI.litro)), pecas: KITS.reduce((s, k) => s + (q.pecas[k.k] || 0) * k.preco, 0), envelope: q.envelope });
export const somaLargada = (e, q) => Object.values(custoLargada(e, q)).reduce((a, b) => a + b, 0);
// bagagem no carro: pesa atrás e em cima, como um frete leve, mas não se perde
export function carregado(e, x) {
  // a peça comprada na mecânica vai junto, do dia dela até em casa
  const b = x.busca?.tem ? buscaDe(x.busca.v, x.busca.et) : null, kp = b ? b.kg : 0, kt = peso(x), kg = kt + kp, v = cabeNo(e.id), m = e.massa + kg, dy = e.dy || 0, piso = v.leito ? v.leito.y : 1.05, hc = piso + dy + (kt * 0.3 + kp * (b ? b.tam[1] * 0.42 : 0)) / kg, folga0 = e.massa * G / 4 / e.mola, caixas = KITS.reduce((s, k) => s + (x.pecas[k.k] || 0), 0);
  return { ...e, vazio: e.massa, massa: m, cg: (e.massa * e.cg + kg * hc) / m, folga0, mola: Math.max(e.mola * (1 + 0.55 * kg / e.massa), m * G / 4 / (folga0 + 0.055)), bagagem: { id: 'tralha', tipo: 'leve', item: 'tralha', ng: x.galoes, n: Math.ceil(x.galoes / 2) + caixas + 1, tam: [0.4, 0.5, 0.42], peca: b && { item: b.item, tam: b.tam } }, numeros: { ...e.numeros, massa: e.numeros.massa + kg } };
}

// ---- combustível
export const porLitro = e => Math.max(3.5, 11 - e.numeros.massa / 500 - e.numeros.cv / 60); // o mesmo do recibo da trilha
const kmReal = km => km > 100 ? 100 + (km - 100) * 0.3 : km; // estradão comprido da Amazônia tem balsa e posto no meio
export const daTrilha = (t, e) => kmReal(t.km) / (porLitro(e) * 0.75), daLigacao = (km, e) => km / porLitro(e);
export const patinando = (e, acel, dt) => dt / 60 * (0.25 + 1.5 * acel * (e.numeros.cv / 100) ** 0.8); // por fora do caminho: gás que não virou estrada
export const preve = (op, e) => { const t = TRILHAS.find(q => q.id === op.t); return { lig: daLigacao(op.km, e), tri: daTrilha(t, e) + 4.5 * patinando(e, 0.5, 60) }; };
export const litros = x => x.tanque + x.galoes * GALAO.l;
// tira do tanque; quando seca, na estrada boa o galão entra sozinho (na trilha quem vira é o jogador)
export function gasta(x, l, vira) { x.tanque -= l; while (vira && x.tanque < 0 && x.galoes > 0) { x.galoes--; x.tanque += GALAO.l; } const falta = Math.max(0, -x.tanque); x.tanque = Math.max(0, x.tanque); return falta; }
export const viraGalao = x => { if (!x.galoes) return false; x.galoes--; x.tanque = Math.min(x.cap, x.tanque + GALAO.l); return true; };

// ---- estados e etapas
export const doEstado = (uf, est, livre) => TRILHAS.filter(t => t.uf === uf && !t.monstro && (livre || aberta(t, est))).sort((a, b) => a.estrelas - b.estrelas || a.premio - b.premio);
export const etapasDe = l => l.length >= 7 ? 5 : 4;
export function abreEm(uf, est, livre) { const l = doEstado(uf, {}, true); return livre || doEstado(uf, est).length >= 4 ? 0 : l[3].estrelas; } // estrelas para ter as quatro primeiras
export const selecao = (uf, est, livre) => { const l = doEstado(uf, est, livre); return l.slice(-Math.max(etapasDe(l) + 2, 0)); }; // quem já abriu muita coisa não passa pelas mais fáceis
export const paga = t => a50(t.premio * 1.35);
// viagem atrás de uma peça de obra: rota certa de 2 ou 3 dias, sem prêmio nenhum. O dinheiro da peça vai separado e volta se ela não vier
export function parteBusca(b, e, m, q, sem) { const x = nova(b.uf, e, m, q, b.rota.length, [], { livre: false, sem }); x.busca = { v: b.v, et: b.et, preco: b.preco, tem: 0 }; x.ops = opcoes(x); return x; }
export const ehMec = x => !!x.busca && x.etapa === diaMec(buscaDe(x.busca.v, x.busca.et));
export function parte(uf, e, m, q, { est, livre, sem }) { const pool = selecao(uf, est, livre), x = nova(uf, e, m, q, etapasDe(pool), pool, { livre, sem }); x.ops = opcoes(x); return x; }
function nova(uf, e, m, q, n, pool, { livre, sem }) {
  return { uf, id: e.id, m: structuredClone(m), livre: !!livre, sem, n, pool: pool.map(t => t.id), etapa: 0, feitas: [], caixa: q.envelope + (livre ? VERBA - somaLargada(e, q) : 0), cap: tanque(e), tanque: tanque(e), galoes: q.galoes, pecas: { ...q.pecas }, est: null, furos: 0, onde: 'partida', horas: 0, comprou: 0, km: 0, tratores: 0, feito: [] };
}
// de manhã: dois caminhos. Um mais comprido, por estrada boa, que dorme em lugar com recurso; outro curto e duro, que dorme no mato
export function opcoes(x) {
  const T = id => TRILHAS.find(t => t.id === id), falta = x.n - x.etapa, ult = x.pool.at(-1), l = x.pool.filter(i => i !== ult && !x.feitas.some(f => f.t === i)), r = k => dado(x.sem, x.etapa * 10 + k); if (falta < 1) return [];
  const longe = Math.round((85 + r(1) * 75) / 5) * 5, curto = Math.round((22 + r(2) * 28) / 2) * 2;
  if (x.busca) { const d = buscaDe(x.busca.v, x.busca.et).rota[x.etapa], fim = falta === 1; return [{ t: d[0], km: longe, via: 'asfalto', onde: fim ? 'chegada' : r(3) < 0.5 ? 'vila' : 'rancho' }, { t: d.at(-1), km: curto, via: 'atalho', onde: fim ? 'chegada' : r(4) < 0.7 ? 'mato' : 'rancho' }]; }
  if (falta === 1) return [{ t: ult, km: longe, via: 'asfalto', onde: 'chegada' }, { t: ult, km: curto, via: 'atalho', onde: 'chegada' }];
  const sobra = l.length - (falta - 1), a = l[0], b = l.length > 1 ? l[Math.min(l.length - 1, 1 + sobra)] : a; // não deixa a escolha gastar as trilhas que faltam
  return [{ t: a, km: longe, via: 'asfalto', onde: r(3) < 0.6 ? 'vila' : 'rancho' }, { t: b, km: curto, via: 'atalho', onde: r(4) < 0.7 ? 'mato' : 'rancho' }].map(o => (T(o.t), o));
}
export const NOITE = {
  partida: { nome: 'Véspera da partida', horas: 0, litro: LEI.litro, max: 999, oficina: 1.25 },
  mato: { nome: 'Acampado no mato', horas: 6, litro: 12, max: 20 },
  rancho: { nome: 'Pouso num rancho', horas: 7, litro: 9, max: 40 },
  vila: { nome: 'Dormindo na vila', horas: 9, litro: LEI.litro, max: 999, oficina: 1.25 },
};
// sai para a etapa: paga a ligação em combustível, e o atalho judia da suspensão. Devolve quantos litros faltaram (0 = saiu)
export function sai(x, i, e) {
  const op = x.ops[i], l = daLigacao(op.km, e); if (litros(x) < l) return l - litros(x); gasta(x, l, true); x.km += op.km; x.vai = op; x.descanso = x.horas; if (op.via === 'atalho') { x.est ||= inteiro(); x.est.dano = x.est.dano.map(v => v + 0.18); } return 0;
}
// a meta da medalha cresce com as horas dormidas: 2% cada
export const meta = x => 1 + 0.02 * Math.min(6, x.descanso || 0);
// chegou no pouso. c: { tempo, medalha, resgates, furos, quebras, rebocado }; est = jipe.estrago()
export function chega(x, c, est) {
  const t = TRILHAS.find(q => q.id === x.vai.t), mec = ehMec(x), pg = c.rebocado || x.busca ? 0 : paga(t) + a50(t.premio * ([0.4, 0.2, 0.1][MED.indexOf(c.medalha)] || 0)); x.km += t.km; x.etapa++; x.feitas.push({ t: t.id, s: Math.round(c.tempo), m: c.medalha || null, r: c.resgates, p: pg, x: !!c.rebocado }); x.furos += c.furos; x.tratores += c.resgates; x.est = est; x.est.fritou = 0;
  if (x.est.quebras.some(q => /biela/.test(q))) x.est.junta = Math.max(1, x.est.junta); // motor calçado não volta sozinho
  x.onde = x.vai.onde; x.vai = null; x.horas = NOITE[x.onde]?.horas || 0; x.comprou = 0; x.feito = []; x.acabou = x.etapa >= x.n || mec && !x.busca.tem; // sem a peça não tem por que seguir
  x.ops = x.acabou ? [] : opcoes(x); return pg;
}

// ---- noite: o que dá para fazer, com quantas horas e por quanto
export const inteiro = () => ({ quebras: [], torta: 0, furouRad: false, furouOleo: false, amassou: 0, raspou: 0, dano: [0, 0], cedeu: [0, 0], junta: 0, fritou: 0, rodas: [0, 1, 2, 3].map(() => [false, 0]) });
const HORAS = [[/ponta de eixo/, 3], [/biela|pist|junta/, 4], [/marcha|cárter/, 3], [/radiador/, 1], [/./, 2]], horasDe = q => HORAS.find(h => h[0].test(q))[1];
const curto = q => q.replace(/^[oa]s? |[,:].*$/g, '');
// desgaste que ainda não quebrou: 0 novo, 1 quase quebrando
export const cansaco = s => !s ? 0 : Math.max(...s.dano.map((v, i) => v - s.cedeu[i]), ...s.rodas.map(r => r[0] ? 0 : r[1]), s.furouRad ? 0 : s.amassou, s.furouOleo ? 0 : s.raspou, s.junta < 1 ? s.junta : 0, 0);
export function tarefas(x) {
  const l = [], N = NOITE[x.onde], s = x.est, of = N?.oficina; if (!N || !s) return l;
  for (const q of new Set(s.quebras)) {
    const k = kitDe(q), h = Math.max(1, horasDe(q) - (of ? 1 : 0)), tem = x.pecas[k.k] || 0, preco = of ? a50(conserto(q) * of) : 0;
    l.push({ id: q, nome: `Trocar ${curto(q)}`, h: x.onde === 'partida' ? 0 : h, com: tem ? 'kit' : of ? 'oficina' : null, k: k.k, preco: tem ? 0 : preco, diz: tem ? `Usa o seu kit (${tem})` : of ? 'A oficina da vila tem a peça' : `Sem ${k.nome.toLowerCase()} na bagagem` });
    if (!tem) l.push({ id: q, gamb: 1, nome: `Remendar ${curto(q)}`, h: horasDe(q) + 1, com: 'gamb', preco: 0, diz: 'Solda de bateria, arame e fé. Quebra de novo com facilidade' });
  }
  if (x.furos) l.push({ id: 'furo', nome: x.furos > 1 ? `Remendar ${x.furos} pneus` : 'Remendar o pneu', h: x.furos, com: 'livre', preco: of ? 40 * x.furos : 0, diz: 'Sem estepe bom, trocar pneu na trilha leva o dobro' });
  if (cansaco(s) > 0.25 && !x.feito.includes('revisao')) l.push({ id: 'revisao', nome: 'Reapertar tudo', h: 2, com: 'livre', preco: 0, diz: `Desgaste em ${Math.round(Math.min(1, cansaco(s)) * 100)}%. Cai para menos da metade` });
  return l.map(q => ({ ...q, pode: !!q.com && q.h <= x.horas && q.preco <= Math.max(0, x.caixa) }));
}
export function faz(x, tarefa) {
  const s = x.est, q = tarefa.id, g = tarefa.gamb ? 0.55 : 0; if (!tarefa.pode) return false; x.horas -= tarefa.h; x.caixa -= tarefa.preco; if (tarefa.com === 'kit') x.pecas[tarefa.k]--; x.feito.push(tarefa.nome);
  if (q === 'furo') { x.furos = 0; return true; } if (q === 'revisao') { s.dano = s.dano.map((v, i) => s.cedeu[i] + (v - s.cedeu[i]) * 0.35); s.rodas.forEach(r => { r[1] *= 0.35; }); s.amassou *= 0.35; s.raspou *= 0.35; if (s.junta < 1) s.junta *= 0.35; x.feito.push('revisao'); return true; }
  s.quebras = s.quebras.filter(a => a !== q); const ei = /traseir/.test(q) ? 1 : 0;
  if (/semieixo|homocin/.test(q)) { const n = s.rodas.length / 2; for (let i = 0; i < n; i++) s.rodas[i + ei * n] = [false, g]; }
  else if (/amortecedor|coilover|mola|braço|ponta de eixo/.test(q)) { if (!s.quebras.some(a => /amortecedor|coilover|mola|braço/.test(a) && /traseir/.test(a) === !!ei)) { s.cedeu[ei] = 0; s.dano[ei] = g; } else s.cedeu[ei] = Math.min(s.cedeu[ei], 2); }
  else if (/direção/.test(q)) s.torta = 0; else if (/radiador/.test(q)) { s.furouRad = false; s.amassou = g; } else if (/cárter/.test(q)) { s.furouOleo = false; s.raspou = g; }
  else if (/junta|pist|biela/.test(q)) { if (!s.quebras.some(a => /junta|pist|biela/.test(a))) s.junta = g; }
  return true;
}
export const impede = x => x.est?.quebras.some(q => /ponta de eixo/.test(q)) ? 'Com a roda arrancada ninguém sai daqui. Troque ou remende a ponta de eixo.' : '';
// compra combustível em lotes de 10 litros; devolve quantos entraram
export function abastece(x, l = 10) { const N = NOITE[x.onde], q = Math.min(l, N.max - x.comprou, x.cap - x.tanque, Math.floor(Math.max(0, x.caixa) / N.litro)); if (q < 1) return 0; x.caixa -= Math.round(q * N.litro); x.tanque += q; x.comprou += q; return q; }
// sem litros para a ligação e sem como comprar: alguém busca, cobra caro e pendura na conta. Assim ninguém fica preso no pouso
export const FIADO = 15; export function fiado(x, falta) { const l = Math.ceil(falta / 5) * 5 + 5; x.caixa -= l * FIADO; x.tanque = Math.min(x.cap, x.tanque + l); x.horas = Math.max(0, x.horas - 2); return l; }

// ---- fim da viagem
const sobras = x => { const l = [], pc = Math.round(KITS.reduce((s, k) => s + (x.pecas[k.k] || 0) * k.preco, 0) * SOBRA), cx = Math.round(x.caixa); if (pc) l.push(['Peças que voltaram fechadas', pc]); if (cx) l.push([cx > 0 ? 'Troco do envelope' : 'Fiado no caminho', cx]); const q = [...new Set(x.est?.quebras || [])].reduce((s, a) => s + conserto(a), 0); if (q) l.push(['Conserto quando chegou em casa', -q]); return l; };
// busca de peça: nada a receber além da peça e do que sobrou do que era seu. Desistiu ou vendeu o caminhão: a peça volta para o dono, e o dinheiro para você
export function acertaBusca(x, vale = true) { const tem = !!x.busca.tem && x.acabou && vale, l = [...(tem ? [] : [['Dinheiro da peça, que voltou', x.busca.preco]]), ...sobras(x)]; return { linhas: l, total: l.reduce((s, a) => s + a[1], 0), tem }; }
// velho: já tem o selo; novas = trilhas que nunca tinha feito
// fama: chegou de Brucutu pronto, e todo mundo quer ver o caminhão
export function acerta(x, velho, novas = [], fama = false) {
  const T = i => TRILHAS.find(t => t.id === i), l = []; for (const f of x.feitas) l.push([`Etapa ${x.feitas.indexOf(f) + 1}: ${T(f.t).nome}${f.x ? ', no reboque' : ''}`, f.p]);
  const nv = x.feitas.filter(f => !f.x && novas.includes(f.t)).reduce((s, f) => s + daEstreia(T(f.t)), 0), soma = x.feitas.reduce((s, f) => s + f.p, 0), chegou = x.etapa >= x.n && !x.feitas.some(f => f.x);
  if (nv) l.push(['Trilhas que você fez pela primeira vez', nv]); if (chegou && !velho) l.push(['Primeira travessia deste estado', a50(soma * 0.25)]); if (chegou && !x.tratores) l.push(['Atravessou sem chamar trator', a50(soma * 0.1)]); if (chegou && fama) l.push(['O Brucutu virou atração no caminho', a50(soma * 0.2)]);
  l.push(...sobras(x));
  return { linhas: l, total: l.reduce((s, a) => s + a[1], 0), chegou };
}
