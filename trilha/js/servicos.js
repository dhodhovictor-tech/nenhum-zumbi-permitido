// Quadro de serviços da carreira: fretes e chamados de resgate que aparecem em algumas trilhas, ficam uns dias e somem. Sem tela: só regras, para dar para testar fora do navegador.
//   Cada volta para casa conta uma corrida (d.n). A cada corrida saem os vencidos e entram outros, de preferência em trilha já feita, para dar motivo de voltar.
//   item guardado em d.quadro: { k: número, q: 'frete' | 'resgate', t: trilha, ate: corrida em que vence, s: semente, p: com pressa, c: carga ou v: quem atolou }
import { aberta } from './carreira.js';
import { CARGAS, ESPECIAIS, GIGANTES, acheCarga, cabeNo, classeDe, deCarga, levaEspecial } from './fretes.js';
import { ROTA } from './rotas.js';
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
// frente: puxa com o guincho dianteiro, de cara para o atolado
export const guinchoDe = (e, frente) => frente ? e.guincho : doResgate(e);
export const puxada = (e, frente) => Math.min(guinchoDe(e, frente).forca * (e.patesca ? 1.9 : 1), e.massa * 19) || 0; // o que o guincho deste jipe faz
// 'guincho' tira direto; 'cava' só depois de cavar as rodas; no tranco da cinta um carro tira quem pesa até perto do peso dele
export const daConta = (t, r, e) => { const p = puxada(e, r.g); return p >= r.forca * 1.06 ? 'guincho' : p >= r.forca * (r.g ? 0.56 : 0.66) ? 'cava' : !r.g && e.massa * 11 >= r.forca ? 'cinta' : ''; };
export function resgateDe(t, item) {
  const j = JIPES.find(q => q.id === item.v), kg = PESO[item.v], forca = agarra(t, kg);
  return { q: 'resgate', chave: 'q' + item.k, v: item.v, nome: j.nome, kg, forca, urgente: !!item.p, valor: a50(t.premio * (0.56 + 0.53 * (kg / 1000) ** 0.85) * (item.p ? 1.4 : 1)) };
}
// ---- serviço de gigante: carga especial e socorro pesado. item com g: 1; no socorro, c é a carga que o atolado leva
// socorro pesado: caminhão carregado, enterrado no meio da estrada. A lama segura de 21 a 23 t: caminhão comum não chega lá nem cavando e com patesca, porque o peso dele não segura o cabo
const TOMBADOS = [['la1113', 'toras'], ['la1113', 'adubo'], ['la1113', 'telha'], ['u1300', 'adubo'], ['u1300', 'toras'], ['ee15', 'telha'], ['ee15', 'adubo']];
export function pesadoDe(t, i) {
  const j = JIPES.find(q => q.id === i.v), c = acheCarga(i.c), max = Math.floor(cabeNo(i.v).cap / c.un), n = Math.max(1, Math.min(max, c.n[1])), f = { ...c, n, kg: c.un * n, nome: `${n} ${c.t}` }, kg = PESO[i.v] + f.kg, forca = Math.round((21 + (i.s % 1000) / 500) * 9810);
  return { q: 'resgate', g: 1, chave: 'q' + i.k, v: i.v, nome: j.nome, com: f, kg, forca, urgente: !!i.p, valor: a50(t.premio * (0.56 + 0.53 * (kg / 1000) ** 0.85) * 1.25 * (i.p ? 1.4 : 1)) };
}
// trilha onde este gigante passa carregado (rotas.js saiu do piloto de teste)
export const passaCom = (id, t) => (ROTA[id] || '').split(' ').includes(t.id);
export const pesadoLivre = t => { const s = t.id.length * 7 + (t.premio / 50 | 0), [v, c] = TOMBADOS[s % TOMBADOS.length]; return { ...pesadoDe(t, { k: 'G' + t.id, v, c, s }), serve: true }; };
const gigantes = meus => meus.filter(id => GIGANTES.includes(id));
// um de cada por vez, com uns dias de folga entre um e outro; sem gigante na garagem, aparece de vez em quando, para dar vontade
function renovaPesado(d, l, meus, sorte) {
  const G = gigantes(meus), v = d.gig ||= {}; if (!G.length && l.length < 25) return;
  for (const q of ['frete', 'resgate']) {
    if (d.quadro.some(i => i.g && i.q === q)) { v[q] = 0; continue; } if (!v[q]) v[q] = d.n + (G.length ? 1 : 6) + (sorte() * 3 | 0); if (d.n < v[q] && !(v[q] > d.n + 12)) continue;
    const quem = escolhe(G.length ? G : GIGANTES, sorte), livres = l.filter(t => passaCom(quem, t) && t.id !== d.achado?.t && !d.quadro.some(i => i.t === t.id)); if (!livres.length) continue; v[q] = 0;
    const i = { k: ++d.serie, q, g: 1, t: escolhe(livres, sorte).id, ate: d.n + 5 + (sorte() * 5 | 0), s: sorte() * 1e6 | 0, p: sorte() < 0.15 ? 1 : 0 }; if (q === 'frete') i.c = escolhe(ESPECIAIS.filter(c => levaEspecial(quem, c)), sorte).id; else [i.v, i.c] = escolhe(TOMBADOS, sorte); d.quadro.push(i);
  }
}

// trilha leve chama por carro leve; caminhão atolado é para quem já tem estrada
const vitimas = t => JIPES.filter(j => !j.resgate && PESO[j.id] < ((t.estrelas || 0) < 4 ? 2000 : (t.estrelas || 0) < 8 ? 3000 : 9e9));

// ---- o quadro. meus = lista de veículos da garagem
export function renova(d, trilhas, meus, sorte = Math.random) {
  const l = trilhas.filter(t => aberta(t, d.est) && !t.monstro), alvo = quantos(l.length), classes = [...new Set(meus.map(classeDe))], Q = (d.quadro ||= []);
  d.quadro = Q.filter(i => i.ate > d.n && l.some(t => t.id === i.t) && (i.q === 'frete' ? acheCarga(i.c) : PESO[i.v])); d.serie ||= 0; if (!l.length) return d.quadro;
  const servem = () => d.quadro.filter(i => i.q === 'frete' && !i.g && classes.includes(CARGAS.find(c => c.id === i.c).classe)).length;
  for (const q of ['frete', 'resgate']) for (let faltam = alvo[q] - d.quadro.filter(i => i.q === q && !i.g).length; faltam > 0; faltam--) {
    const livres = l.filter(t => t.id !== d.achado?.t && !d.quadro.some(i => i.t === t.id)); if (!livres.length) break;
    const feitas = livres.filter(t => d.feitas[t.id]), t = escolhe(feitas.length && sorte() < 0.62 ? feitas : livres, sorte), i = { k: ++d.serie, q, t: t.id, ate: d.n + 4 + (sorte() * 6 | 0), s: sorte() * 1e6 | 0, p: sorte() < 0.2 ? 1 : 0 };
    if (q === 'resgate') i.v = escolhe(vitimas(t), sorte).id;
    else { const minha = !classes.length ? 'jipe' : servem() < alvo.frete * 0.6 || sorte() < 0.6 ? escolhe(classes, sorte) : escolhe(['jipe', 'camionete', 'caminhao'], sorte); i.c = escolhe(CARGAS.filter(c => c.classe === minha && (!c.so || c.so.some(v => meus.includes(v)))), sorte).id; }
    d.quadro.push(i);
  }
  renovaPesado(d, l, meus, sorte); return d.quadro;
}
// o serviço que está nesta trilha, já com as contas feitas para o veículo escolhido. serve: a classe leva
const PADRAO = { jipe: 'troller', camionete: 'hilux30', caminhao: 'la1113' };
export function servicoDe(d, t, id) {
  const i = (d.quadro || []).find(q => q.t === t.id); if (!i) return null; const dias = i.ate - d.n;
  if (i.g) { if (i.q === 'resgate') return { ...pesadoDe(t, i), dias, serve: GIGANTES.includes(id) }; const c = acheCarga(i.c), serve = !!id && levaEspecial(id, c); return { ...deCarga(t, c, serve ? id : GIGANTES.find(q => levaEspecial(q, c)), i.s, i.p), q: 'frete', g: 1, chave: 'q' + i.k, dias, serve }; }
  if (i.q === 'resgate') return { ...resgateDe(t, i), dias, serve: true };
  const c = CARGAS.find(q => q.id === i.c), serve = id && classeDe(id) === c.classe && (!c.so || c.so.includes(id)); return { ...deCarga(t, c, serve ? id : c.so?.[0] || PADRAO[c.classe], i.s, i.p), q: 'frete', chave: 'q' + i.k, dias, serve };
}
export const feito = (d, chave) => { d.quadro = (d.quadro || []).filter(i => 'q' + i.k !== chave); };
// quem pode fazer: o próprio escolhido, ou outro da garagem
export const quemFaz = (d, s, meus) => s.g ? s.q === 'resgate' ? gigantes(meus) : meus.filter(id => levaEspecial(id, s)) : s.q === 'resgate' ? meus : meus.filter(id => classeDe(id) === s.classe && (!s.so || s.so.includes(id)));
// o que vai para o sorteio da trilha: tamanho e força de quem atolou
export const chamadoDe = s => { const e = MEDIDA[s.v]; return { v: s.v, comp: e.comp, larg: e.larg, forca: s.forca, valor: s.valor, nome: s.nome, com: s.com, g: s.g, favor: s.favor }; };
