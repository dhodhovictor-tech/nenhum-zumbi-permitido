// As duas missões de confiança da coleção, sem tela: os cinco favores de seu Osório (Scout II) e o último chamado da Dodge dos bombeiros.
//   d.favor = { n: favores feitos } desde a conversa no galpão. Dodge: vale d.salvos.c (chamados completos da Defesa Civil); d.ultimoEm guarda quando dá para tentar outra vez
import { TRILHAS } from './trilhas.js';
import { cabeNo, classeDe, deCarga } from './fretes.js';
import { resgateDe } from './servicos.js';
import { solto } from './nivel.js';
const POR = (jipe, camionete, caminhao) => ({ jipe, camionete, caminhao });

export const OSORIO = { cara: { pele: '#c08a63', cabelo: '#e4e0d6', bigode: 1, chapeu: 'palha', corH: '#3a2f28', camisa: '#7c8b95', olho: '#3b4a3c' } };
// a conversa na porta do galpão: o não de sempre, e o que vem depois dele
export const CONVERSA = ['Não vendo. Já veio paulista de carreta fechada, já veio colecionador de gravata. Comprei zero em 77 e ela só sai daqui comigo dentro.', 'Se quer ajudar, ajude. Aqui sempre falta uma mão, e serviço bem-feito eu não esqueço.'];
export const SCOUT = 'scout', FAZENDA = 'campos', FAVORES = [
  { t: 'campos', tit: 'O sal do gado', pede: 'O peão faltou hoje, e o gado está sem sal lá no fundo do campo. Leva para mim? Se molhar, derrete tudo.', como: 'Chegue com pelo menos 60% do sal seco e inteiro.', q: 'frete', min: 60, por: POR(8, 24, 60), c: { id: 'sal', tipo: 'pesada', t: 'sacos de sal', item: 'saco', un: 25, tam: [0.44, 0.15, 0.66], sens: 1, tom: 34, agua: 1, b: 0, pano: '#e6e3da' }, fez: '“O gado agradece. Café tem, conversa de carro não.”', nao: 'O sal chegou quase todo perdido. Seu Osório tem mais no galpão: “Vai de novo, e devagar no rio.”' },
  { t: 'mirim', tit: 'A Rural do compadre', pede: 'Meu compadre afundou a Rural no banhado e está lá desde ontem, com vergonha de chamar o trator. Tira ele de lá, e não conta que fui eu que avisei.', como: 'Desatole a Rural e chegue até o fim da trilha.', q: 'resgate', v: 'rural', fez: '“Ele me ligou elogiando o serviço. Você contou que fui eu, não contou?”', nao: 'A Rural ficou no banhado. O compadre continua lá, esperando.' },
  { t: 'corvo', tit: 'Dona Iolanda vai ao médico', pede: 'Minha irmã opera da coluna semana que vem, e tem consulta do outro lado da serra. Não pode sacudir. Se ela chegar reclamando, quem ouve sou eu.', como: 'Leve com calma: o conforto dela tem de chegar em 80% ou mais.', q: 'frete', min: 80, por: POR(1, 1, 1), c: { id: 'iolanda', tipo: 'pessoas', t: 'dona Iolanda', item: 'gente', un: 62, um: 1, sens: 1.9, tom: 28, b: 0, traje: 'passeio' }, fez: '“Ela dormiu na viagem. A Iolanda, que não dorme nem em casa! Você tem mão boa.”', nao: 'Dona Iolanda desceu calada, e isso é pior que reclamar. Ela dá outra chance, com mais calma.' },
  { t: 'tainhas', tit: 'A vacina que não espera', pede: 'O caminhão da cooperativa quebrou com a vacina do gado dentro. O gelo não aguenta a tarde. Corre, mas corre direito.', como: 'Chegue no tempo de prata, com pelo menos 60% das doses boas.', q: 'frete', min: 60, prazo: 1, por: POR(3, 8, 16), c: { id: 'vacina', tipo: 'leve', t: 'caixas de vacina', item: 'isopor', un: 9, tam: [0.46, 0.34, 0.36], sens: 1, tom: 30, agua: 1, b: 0 }, fez: '“Chegou com gelo ainda. Vou te confessar uma coisa: ontem eu fui no galpão e tirei a lona dela.”', nao: 'O gelo derreteu antes. A cooperativa manda mais: “Dessa vez, sem parar para olhar a paisagem.”' },
  { t: 'canion', tit: 'A Scout atolou', pede: 'Botei bateria nova e fui sozinho até o cânion, onde pedi a finada em casamento em 1978. Na volta ela afundou. Só confio em você para isso.', como: 'Desatole a Scout e chegue até o fim da trilha.', q: 'resgate', v: 'scout', fez: '“Vinte anos guardando, e ela me levou lá outra vez. Carro é para andar, e eu já não ando. A chave é tua. Dinheiro eu tenho: o que me faltava era com quem contar.”', nao: 'A Scout ficou no cânion, e seu Osório não sai de perto dela.' },
];
export const feitos = d => Math.min(FAVORES.length, d.favor?.n || 0), conversou = d => !!d.favor;
// o favor da vez, ou nada
export const daVezF = d => d.livre || !d.favor || d.meus.includes(SCOUT) ? null : FAVORES[d.favor.n] || null;
export const trilhaDoFavor = d => daVezF(d)?.t || null;
// o serviço pronto para o carro escolhido: mesma forma dos do quadro, sem pagamento e sem vencimento
export function favorEm(d, t, id) {
  const F = daVezF(d); if (!F || F.t !== t.id || !id) return null; const chave = 'favor' + d.favor.n, base = { favor: 1, chave, valor: 0, urgente: false };
  if (F.q === 'resgate') return { ...resgateDe(t, { k: 0, v: F.v }), ...base, serve: true };
  const classe = classeDe(id), n = F.por[classe], v = cabeNo(id), serve = F.c.tipo === 'pessoas' ? v.lugares >= 1 : v.cap >= F.c.un * 2; return { ...deCarga({ ...t, estrelas: 0 }, { ...F.c, classe, n: [n, n], ...(F.prazo ? { prazo: 1 } : {}) }, id, 1, false, chave), q: 'frete', ...base, serve };
}
// chegou ao fim da trilha: cumpriu? r = { vida, noPrazo } na carga, { salvou } no resgate
export const cumpriu = (F, r) => F.q === 'resgate' ? !!r.salvou : r.vida >= F.min && (!F.prazo || !!r.noPrazo);
export function entregaFavor(d) { const F = FAVORES[d.favor.n]; d.favor.n++; return { F, n: d.favor.n, fim: d.favor.n >= FAVORES.length, segue: FAVORES[d.favor.n] || null }; }

// ---- a Dodge: oito chamados completos com o seu carro, e o nono com ela
// farda: o equipamento do quartel, que ela usa no chamado e que fica lá quando ela dá baixa
export const ULTIMO = { v: 'w200', t: 'rio', precisa: 8, espera: 2, farda: { guincho: 'gu10', snorkel: 'sn1', pneu: 'km3-328', bloqT: 'bl1' } };
export const completos = d => Math.min(ULTIMO.precisa, d.salvos?.c || 0);
export const chamou = d => !d.livre && !d.meus.includes(ULTIMO.v) && solto(d, ULTIMO.v) && (!!d.pistas?.[ULTIMO.v] || completos(d) >= ULTIMO.precisa);
export const podeUltimo = d => chamou(d) && d.n >= (d.ultimoEm || 0);
export const trilhaDoUltimo = () => TRILHAS.find(t => t.id === ULTIMO.t);
