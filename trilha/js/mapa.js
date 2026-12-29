// Tela do mapa: Brasil por estado e as trilhas de cada um.
import { ESTADOS, VISTA_BR } from './estados.js';
import { TRILHAS } from './trilhas.js';
const $ = i => document.getElementById(i);
export const estado = uf => ESTADOS.find(e => e.uf === uf), pronto = uf => TRILHAS.some(t => t.uf === uf);

export class Mapa {
  // cartao(trilha): botão da trilha; aoEstado(): redesenha o painel
  constructor(uf, cartao, aoEstado) {
    this.uf = uf; this.cartao = cartao; this.aoEstado = aoEstado; const s = $('brasil'); s.setAttribute('viewBox', VISTA_BR);
    if (ESTADOS.every(e => pronto(e.uf))) document.getElementById('mpLeg').innerHTML = `<i class="ab"></i><span>${ESTADOS.length} estados, ${TRILHAS.length} trilhas</span>`; // o Brasil inteiro aberto
    s.innerHTML = ESTADOS.map(e => `<path data-uf="${e.uf}" class="${pronto(e.uf) ? 'aberto' : ''}" d="${e.d}" role="button" tabindex="0" aria-label="${e.nome}${pronto(e.uf) ? '' : ', em breve'}"/>`).join('') + '<path id="brSel"/>' + ESTADOS.map(e => `<text x="${e.s[0]}" y="${e.s[1] + 5}" class="${pronto(e.uf) ? 'aberto' : ''}${Math.hypot(e.s[0] - e.c[0], e.s[1] - e.c[1]) > 16 ? ' fora' : ''}">${e.uf}</text>`).join('') + '<g id="brServ"/>';
    // estado pequeno é difícil de acertar com o dedo: vale o nome ou o centro mais perto do toque
    s.addEventListener('click', ev => { const m = s.getScreenCTM().inverse(), p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m), dist = e => Math.min(Math.hypot(e.c[0] - p.x, e.c[1] - p.y) + 6, Math.hypot(e.s[0] - p.x, e.s[1] - p.y)); const perto = ESTADOS.reduce((a, b) => dist(b) < dist(a) ? b : a), em = ev.target.dataset?.uf; this.escolhe(dist(perto) < 14 || !em ? (dist(perto) < 45 ? perto.uf : null) : em); });
    s.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.dataset?.uf) { ev.preventDefault(); this.escolhe(ev.target.dataset.uf); } });
  }
  escolhe(uf) { if (!uf) return; this.uf = uf; this.aoEstado(uf); }
  // quadro = serviços abertos: o estado que tem algum ganha uma bolinha com a conta
  desenha(quadro = []) {
    const n = {}; for (const i of quadro) { const u = TRILHAS.find(t => t.id === i.t)?.uf; n[u] = (n[u] || 0) + 1; }
    $('brServ').innerHTML = Object.entries(n).map(([u, q]) => { const s = estado(u).s; return `<g transform="translate(${s[0] + 15} ${s[1] - 13})"><circle r="10"/><text y="4.500">${q}</text></g>`; }).join('');
    const e = estado(this.uf), l = TRILHAS.filter(t => t.uf === e.uf); $('brSel').setAttribute('d', e.d);
    document.querySelectorAll('#brasil [data-uf]').forEach(p => p.setAttribute('aria-pressed', p.dataset.uf === e.uf));
    $('mpNome').textContent = e.nome; $('mpTipo').textContent = e.tipo; $('mpSolo').textContent = `${e.solo} ${e.onde}.`; $('mpBreve').hidden = !!l.length;
    $('trilhas').innerHTML = l.map(this.cartao).join('');
  }
}
