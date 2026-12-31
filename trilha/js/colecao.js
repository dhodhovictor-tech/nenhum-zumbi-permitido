// Coleção de importados: os carros que não vêm inteiros nem com endereço. A Blazer está em três pedaços, um em cada estado, e cada pedaço conta onde está o próximo.
// O Cherokee Chief só tem uma foto de 1979: leva a foto nas trilhas, compara, e o lugar vai aparecendo. Só regras, sem tela.
import { JIPES } from './jipes.js';
import { cabeNo } from './fretes.js';
const G = 9.81;

// ---- em pedaços: d.pedacos[v] é quantos já estão na oficina. O da vez, já pago e não entregue, fica em d.perdidos[v]
export const pedacosDe = v => JIPES.find(j => j.id === v)?.resgate?.pedacos || null;
export const quantos = (d, v) => d.pedacos?.[v] || 0;
export const daVez = (d, v) => pedacosDe(v)?.[quantos(d, v)] || null;
export const custoPedacos = v => (pedacosDe(v) || []).reduce((s, p) => s + p.preco, 0);
// chegou no fim da trilha com o pedaço. fim: era o último, o carro está completo
export function entregaPedaco(d, v) {
  const L = pedacosDe(v), n = quantos(d, v) + 1, q = L[n - 1], fim = n >= L.length; delete d.perdidos?.[v]; if (fim) delete d.pedacos?.[v]; else (d.pedacos ||= {})[v] = n; return { q, fim, segue: L[n] || null };
}
// o carro com a peça amarrada na caçamba: mais pesado, com o peso atrás e em cima
export function comPeca(e, b) {
  const v = cabeNo(e.id), m = e.massa + b.kg, hc = (v.leito ? v.leito.y : 1.05) + (e.dy || 0) + b.tam[1] * 0.42, folga0 = e.massa * G / 4 / e.mola;
  return { massa: m, cg: (e.massa * e.cg + b.kg * hc) / m, folga0, mola: Math.max(e.mola * (1 + 0.55 * b.kg / e.massa), m * G / 4 / (folga0 + 0.055)), bagagem: { id: 'tralha', tipo: 'leve', item: 'tralha', ng: 0, n: 0, tam: [0.4, 0.5, 0.42], peca: { item: b.item, tam: b.tam } }, numeros: { ...e.numeros, massa: e.numeros.massa + b.kg } };
}

// ---- a foto antiga. d.foto = { leva, vistos: [trilhas em que comparou], achou }
export const FOTO = { v: 'chief', t: 'igatu', perto: 13 };
export const fotoDe = d => d.foto ||= { leva: false, vistos: [], achou: false };
// o que está escrito atrás: a tinta desbotou, e cada linha só se entende depois de rodar um pouco com ela na mão
const VERSO = ['“Casa de Bené, garimpo velho. Agosto de 1979.”', '“Todo mundo aqui procura diamante. O jipe ficou na sombra da gameleira.”', '“Depois de Andaraí, ladeira de pedra acima. Chapada Diamantina, Bahia.”'], PASSOS = [0, 2, 5];
export const verso = d => VERSO.filter((_, i) => fotoDe(d).vistos.length >= PASSOS[i]);
export const faltaLer = d => { const n = PASSOS.find(p => p > fotoDe(d).vistos.length); return n ? n - fotoDe(d).vistos.length : 0; };
const RUMO = Object.fromEntries(Object.entries({ S: 'SC PR RS', SE: 'SP RJ ES', MG: 'MG', CO: 'MS MT GO DF', N: 'AM PA AC RO RR AP TO', NE: 'CE RN PB PE AL SE PI MA', BA: 'BA' }).flatMap(([r, l]) => l.split(' ').map(u => [u, r])));
const DIZ = {
  S: 'Nada a ver. Aqui é barro escuro e araucária, e a foto tem sol de rachar e pedra clara.', SE: 'Não é aqui. A mata é fechada e úmida demais: na foto o mato é baixo e seco.', MG: 'A serra de pedra até lembra, e garimpo aqui também teve. Mas aqui a serra é verde e fria, e na foto o capim está dourado.',
  CO: 'A luz é parecida, mas falta a pedra: na foto tem laje clara no meio da estrada, ladeira acima.', N: 'Longe. A mata aqui passa do telhado, e na foto não tem uma árvore alta.', NE: 'O sol bate, a casinha de porta azul também! Mas a pedra da foto é rosada. Está na região certa.', BA: 'É esta serra! A pedra tem a mesma cor. Falta achar a ladeira de garimpo e a casa de porta azul.',
};
// t: a trilha, z: onde o carro parou, zc: onde a foto foi tirada. calor de 0 a 4
export function compara(d, t, z, zc) {
  const f = fotoDe(d); if (!f.vistos.includes(t.id)) f.vistos.push(t.id); const r = RUMO[t.uf];
  if (t.id !== FOTO.t) return { calor: r === 'BA' ? 2 : r === 'NE' ? 1 : 0, diz: DIZ[r] || 'Nada parecido por aqui.' };
  const q = zc - z; if (Math.abs(q) <= FOTO.perto) return { calor: 4, diz: 'É AQUI! A casa de porta azul caiu, sobrou o oitão, e a gameleira subiu na parede. E aquele monte de cipó do lado tem formato de jipe…' };
  return { calor: 3, diz: `É esta ladeira! A pedra do chão é a mesma. A chapada do fundo está ${Math.abs(q) > 110 ? 'bem menor do que na foto' : 'quase do tamanho certo'}: ${q > 0 ? 'é mais para a frente' : 'ficou para trás'}.` };
}
