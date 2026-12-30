// Quadro de serviços da carreira: fretes e chamados de resgate que aparecem em algumas trilhas, ficam uns dias e somem. Sem tela: só regras, para dar para testar fora do navegador.
//   Cada volta para casa conta uma corrida (d.n). A cada corrida saem os vencidos e entram outros, de preferência em trilha já feita, para dar motivo de voltar.
//   item guardado em d.quadro: { k: número, q: 'frete' | 'resgate', t: trilha, ate: corrida em que vence, s: semente, p: com pressa, c: carga ou v: quem atolou }
import { aberta } from './carreira.js';
import { CARGAS, classeDe, deCarga } from './fretes.js';
import { JIPES } from './jipes.js';
import { monta, montagemOriginal } from './pecas.js';
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), G = 9.81, a50 = v => Math.round(v / 50) * 50;

export const quantos = abertas => ({ frete: Math.min(Math.ceil(abertas * 0.35), 2 + Math.round(abertas / 11), 12), resgate: Math.min(Math.floor(abertas * 0.16), 1 + Math.round(abertas / 28), 5) });
const escolhe = (l, sorte) => l[Math.min(l.length - 1, sorte() * l.length | 0)];

// ---- resgate: quem atolou, quanto está preso e quanto paga
const MEDIDA = Object.fromEntries(JIPES.map(j => { const e = monta(j, montagemOriginal(j)); return [j.id, { massa: Math.round(e.massa), comp: e.comp, larg: e.larg }]; })), PESO = Object.fromEntries(JIPES.map(j => [j.id, MEDIDA[j.id].massa]));
export const agarra = (t, kg) => kg * G * Math.min(1.45, 0.85 + (t.estrelas || 0) * 0.03); // força (N) para tirar do lugar: atolado até o eixo segura perto do peso do carro, e na trilha pesada bem mais
// guincho que puxa um carro atolado: o de trás, se tiver e não for bem mais fraco que o da frente (o cabo sai reto, sem passar por baixo)
export const doResgate = e => e.guinchoT?.forca && e.guinchoT.forca >= e.guincho.forca * 0.6 ? e.guinchoT : e.guincho;
export const puxada = e => Math.min(doResgate(e).forca * (e.patesca ? 1.9 : 1), e.massa * 19) || 0; // o que o guincho deste jipe faz
// 'guincho' tira direto; 'cava' só depois de cavar as rodas; no tranco da cinta um carro tira quem pesa até perto do peso dele
export const daConta = (t, r, e) => puxada(e) >= r.forca * 1.06 ? 'guincho' : puxada(e) >= r.forca * 0.66 ? 'cava' : e.massa * 11 >= r.forca ? 'cinta' : '';
export function resgateDe(t, item) {
  const j = JIPES.find(q => q.id === item.v), kg = PESO[item.v], forca = agarra(t, kg);
  return { q: 'resgate', chave: 'q' + item.k, v: item.v, nome: j.nome, kg, forca, urgente: !!item.p, valor: a50(t.premio * (0.56 + 0.53 * (kg / 1000) ** 0.85) * (item.p ? 1.4 : 1)) };
}
// trilha leve chama por carro leve; caminhão atolado é para quem já tem estrada
const vitimas = t => JIPES.filter(j => !j.resgate && PESO[j.id] < ((t.estrelas || 0) < 4 ? 2000 : (t.estrelas || 0) < 8 ? 3000 : 9e9));

// ---- o quadro. meus = lista de veículos da garagem
export function renova(d, trilhas, meus, sorte = Math.random) {
  const l = trilhas.filter(t => aberta(t, d.est) && !t.monstro), alvo = quantos(l.length), classes = [...new Set(meus.map(classeDe))], Q = (d.quadro ||= []);
  d.quadro = Q.filter(i => i.ate > d.n && l.some(t => t.id === i.t) && (i.q === 'frete' ? CARGAS.some(c => c.id === i.c) : PESO[i.v])); d.serie ||= 0; if (!l.length) return d.quadro;
  const servem = () => d.quadro.filter(i => i.q === 'frete' && classes.includes(CARGAS.find(c => c.id === i.c).classe)).length;
  for (const q of ['frete', 'resgate']) for (let faltam = alvo[q] - d.quadro.filter(i => i.q === q).length; faltam > 0; faltam--) {
    const livres = l.filter(t => t.id !== d.achado?.t && !d.quadro.some(i => i.t === t.id)); if (!livres.length) break;
    const feitas = livres.filter(t => d.feitas[t.id]), t = escolhe(feitas.length && sorte() < 0.62 ? feitas : livres, sorte), i = { k: ++d.serie, q, t: t.id, ate: d.n + 4 + (sorte() * 6 | 0), s: sorte() * 1e6 | 0, p: sorte() < 0.2 ? 1 : 0 };
    if (q === 'resgate') i.v = escolhe(vitimas(t), sorte).id;
    else { const minha = !classes.length ? 'jipe' : servem() < alvo.frete * 0.6 || sorte() < 0.6 ? escolhe(classes, sorte) : escolhe(['jipe', 'camionete', 'caminhao'], sorte); i.c = escolhe(CARGAS.filter(c => c.classe === minha && (!c.so || c.so.some(v => meus.includes(v)))), sorte).id; }
    d.quadro.push(i);
  }
  return d.quadro;
}
// o serviço que está nesta trilha, já com as contas feitas para o veículo escolhido. serve: a classe leva
const PADRAO = { jipe: 'troller', camionete: 'hilux30', caminhao: 'la1113' };
export function servicoDe(d, t, id) {
  const i = (d.quadro || []).find(q => q.t === t.id); if (!i) return null; const dias = i.ate - d.n;
  if (i.q === 'resgate') return { ...resgateDe(t, i), dias, serve: true };
  const c = CARGAS.find(q => q.id === i.c), serve = id && classeDe(id) === c.classe && (!c.so || c.so.includes(id)); return { ...deCarga(t, c, serve ? id : c.so?.[0] || PADRAO[c.classe], i.s, i.p), q: 'frete', chave: 'q' + i.k, dias, serve };
}
export const feito = (d, chave) => { d.quadro = (d.quadro || []).filter(i => 'q' + i.k !== chave); };
// quem pode fazer: o próprio escolhido, ou outro da garagem
export const quemFaz = (d, s, meus) => s.q === 'resgate' ? meus : meus.filter(id => classeDe(id) === s.classe && (!s.so || s.so.includes(id)));
// o que vai para o sorteio da trilha: tamanho e força de quem atolou
export const chamadoDe = s => { const e = MEDIDA[s.v]; return { v: s.v, comp: e.comp, larg: e.larg, forca: s.forca, valor: s.valor, nome: s.nome }; };
