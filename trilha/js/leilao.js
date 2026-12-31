// O leilão do Classe G: pátio da Receita em Corumbá, no fim da trilha do Porto da Manga. Sem tela: só regras, para dar para testar no Node.
// Quem chega mais cedo tem mais tempo de olhar o carro antes do martelo. Defeito visto pode ser dito em voz alta, e os rivais baixam o que pagariam;
// defeito que ninguém viu aparece na oficina, e entra na conta da reforma.
//   d.leilao = { n: edição, volta: corrida em que o carro vai a leilão de novo }     d.defeitos[id] = o que ele tem de escondido, já com o carro em casa
import { solto } from './nivel.js';
import { TURMA } from './turma.js';
import { TRILHAS } from './trilhas.js';
import { DEFEITOS } from './defeitos.js';

export const LOTE = 'classeg', PATIO = 'manga', ABRE = 40000, VOLTA = 3, FALAS = 3;
export const LEILOEIRO = { nome: 'Leiloeiro', cara: { pele: '#c98f6a', cabelo: '#2b2622', bigode: 1, oculos: 1, chapeu: 'nada', camisa: '#2b3448', olho: '#2d2018', topete: 1 } };
const dado = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, mil = v => Math.round(v / 1000) * 1000;
const mistura = (l, r) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const patio = () => TRILHAS.find(t => t.id === PATIO);
// tem leilão marcado? Só na carreira, e só enquanto o carro não é seu
export const marcado = d => !d.livre && !d.meus.includes(LOTE) && solto(d, LOTE), faltaVoltar = d => Math.max(0, (d.leilao?.volta || 0) - d.n), temHoje = d => marcado(d) && !faltaVoltar(d);
// o tempo da trilha vira tempo de pátio: ouro olha quatro coisas, quem se arrastou olha uma
export const olhadas = (t, seg) => { const i = t.medalhas.findIndex(m => seg <= m); return i < 0 ? 1 : 4 - i; };
// cada edição sorteia dois, três ou quatro defeitos dos seis
export const sorteia = n => { const r = dado(n * 7919 + 131); return mistura(DEFEITOS.map(q => q.id), r).slice(0, 2 + Math.floor(r() * 3)); };

// o que cada um diz quando dá lance, quando desiste e quando leva
const FALA = {
  polaco: ['Está dentro da planilha.', 'Passou da planilha. Parei.', 'Exatamente o que eu tinha anotado.'], tatu: ['Bota mais um meu aí!', 'Ih, acabou o dinheiro do Samuca.', 'É meu! É meu! Alguém me empresta uma carreta?'],
  ferrugem: ['Vendo umas peças e pago.', 'Isso aí é dinheiro novo demais para mim.', 'Vai fazer companhia para a Rural.'], marreta: ['Mais.', 'Chega.', 'Meu. Amanhã eu soldo.'],
  doutor: ['O meu contador cobre.', 'Pensando bem, a cor não combina.', 'Mandem lavar antes de entregar.'], jurema: ['Eu dou, menino. Pode anotar.', 'Por esse preço eu compro um caminhão.', 'Leva para casa, que ele está precisando de carinho.'], carcara: ['Eu.', 'Não.', 'Certo.'],
};
export class Pregao {
  // seg = tempo da trilha; din = quanto você tem; n = edição
  constructor({ n = 0, din = 0, olha = 1, defeitos }) {
    const r = this.r = dado(n * 104729 + 977); Object.assign(this, { n, din, olha, defeitos: defeitos || sorteia(n), vistos: {}, ditos: [], preco: 0, dono: null, t: 0, conta: 0, fase: 'patio', fim: null, prox: null });
    // três rivais, cada um com o limite dele. O Doutor é o que mais aguenta; cada um já viu um pedaço dos defeitos
    this.rivais = mistura(TURMA, r).slice(0, 3).map(s => { const sabe = this.defeitos.filter(() => r() < 0.28), base = (84 + r() * 38) * 1000 * (s.rico ? 1.14 : 1); return { id: s.id, nome: s.nome, cara: s.cara, sabe, max: mil(base - sabe.reduce((a, i) => a + this.pesa(i), 0)), fora: 0 }; });
  }
  pesa(i) { return DEFEITOS.find(q => q.id === i).custo * 0.95; }
  // olha um ponto do carro: true = tem defeito
  olhaPonto(i) { if (this.fase !== 'patio' || i in this.vistos || this.olha < 1) return null; this.olha--; return this.vistos[i] = this.defeitos.includes(i); }
  get achados() { return Object.keys(this.vistos).filter(i => this.vistos[i]); }
  get escondidos() { return this.defeitos.filter(i => !this.vistos[i]); }
  abre() { this.fase = 'pregao'; this.t = this.conta = 0; this.#marca(); }
  // o próximo lance: em cima de quanto, e de quanto
  minimo(passo = 5000) { return this.dono === null ? ABRE + (passo > 5000 ? passo : 0) : this.preco + passo; }
  pode(passo) { return this.fase === 'pregao' && this.dono !== 'eu' && this.minimo(passo) <= this.din; }
  lance(passo) { if (!this.pode(passo)) return false; this.#bate('eu', this.minimo(passo)); return true; }
  // conta o defeito para todo mundo ouvir: quem não sabia baixa o limite
  comenta(i) { if (this.fase !== 'pregao' || !this.vistos[i] || this.ditos.includes(i) || this.ditos.length >= FALAS) return false; this.ditos.push(i); for (const s of this.rivais) { if (!s.sabe.includes(i)) { s.sabe.push(i); s.max -= this.pesa(i); } else s.max -= this.pesa(i) * 0.15; s.max = mil(s.max); } this.t = Math.min(this.t, 1.5); this.#marca(); return true; }
  // sai da disputa: os outros resolvem entre eles
  sai() { if (this.fase === 'pregao') { this.saiu = 1; if (this.dono === 'eu') this.saiu = 0; } return !!this.saiu; }
  #bate(q, v) { this.preco = v; this.dono = q; this.t = this.conta = 0; this.#marca(); }
  // quem responde e quando. Perto do limite a pessoa pensa mais, às vezes até o "dou-lhe duas"
  #marca() {
    const v = this.dono === null ? ABRE : this.preco + 2000, l = this.rivais.filter(s => !s.fora && s.id !== this.dono && s.max >= v); this.prox = null; if (!l.length) return;
    const s = l[Math.floor(this.r() * l.length)], sobra = (s.max - v) / 1000, passo = this.dono === null ? 0 : sobra > 30 ? 4000 + Math.floor(this.r() * 5) * 1000 : sobra > 10 ? 2000 + Math.floor(this.r() * 4) * 1000 : 2000; this.prox = { s, v: Math.min(s.max, this.dono === null ? ABRE : this.preco + passo), em: this.t + (sobra < 6 ? 4.5 + this.r() * 5 : 1.1 + this.r() * 2.2) };
  }
  // anda o relógio e devolve o que aconteceu: { q: 'lance' | 'desiste' | 'uma' | 'duas' | 'vendido', ... }
  passo(dt) {
    if (this.fase !== 'pregao') return []; const L = []; this.t += dt;
    const v = this.dono === null ? ABRE : this.preco + 2000; for (const s of this.rivais) if (!s.fora && s.id !== this.dono && s.max < v && this.t > 0.7) { s.fora = 1; L.push({ q: 'desiste', s, voz: FALA[s.id][1] }); break; }
    if (this.prox && this.t >= this.prox.em) { const { s, v } = this.prox; this.#bate(s.id, v); L.push({ q: 'lance', s, v, voz: FALA[s.id][0] }); return L; }
    if (this.dono === null && this.t < 12) return L; const n = this.t > 12.5 ? 3 : this.t > 9 ? 2 : this.t > 5.5 ? 1 : 0;
    if (n > this.conta) { this.conta = n; if (n < 3) L.push({ q: n === 1 ? 'uma' : 'duas' }); else { this.fase = 'fim'; const s = this.rivais.find(q => q.id === this.dono); this.fim = { meu: this.dono === 'eu', preco: this.preco, s, voz: s && FALA[s.id][2] }; L.push({ q: 'vendido', ...this.fim }); } }
    return L;
  }
}
// marca na carreira que este leilão já foi: quem levou não aguenta a papelada, e o carro volta depois de algumas corridas
export function foiEmbora(d) { d.leilao = { n: (d.leilao?.n || 0) + 1, volta: d.n + VOLTA }; }
export function arremata(d, P) { d.din -= P.preco; (d.defeitos ||= {})[LOTE] = P.defeitos; delete d.leilao; return P.escondidos; }
