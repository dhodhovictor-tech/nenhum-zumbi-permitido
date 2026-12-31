// O acervo: os sete importados que não se compram em loja. Com os sete na garagem e a obra de todos pronta, o jogo paga o prêmio uma vez
// e a exposição passa a render em toda trilha terminada, enquanto os sete estiverem lá.
import { JIPES } from './jipes.js';
export const ACERVO = ['f350', 'bronco', 'blazer', 'chief', 'scout', 'w200', 'classeg'], PREMIO = 150000, VISITA = 2000;
export const comoEsta = (d, id) => !d.meus.includes(id) ? 'falta' : d.rest?.[id] ? 'obra' : 'pronto';
export const prontos = d => ACERVO.filter(i => comoEsta(d, i) === 'pronto').length, completo = d => prontos(d) === ACERVO.length;
export const podeReceber = d => !d.livre && completo(d) && !d.acervo, visitas = d => !d.livre && d.acervo && completo(d) ? VISITA : 0;
export function recebe(d) { if (!podeReceber(d)) return 0; d.acervo = 1; d.din += PREMIO; return PREMIO; }
export const nomeDe = id => JIPES.find(j => j.id === id).nome;
