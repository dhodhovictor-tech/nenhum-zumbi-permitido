// Peças da obra dos caminhões de resgate: nenhuma se compra na cidade. Cada uma está com alguém no meio de uma trilha, a 2 ou 3 dias de casa. Só regras, sem tela.
// rota: um item por dia. Dia com duas trilhas deixa escolher o caminho; o dia de uma trilha só é o da mecânica. preco: o que o dono cobra pela peça (a montagem é o resto do custo da etapa, em jipes.js)
import { cabeNo } from './fretes.js';
export const PECAS = { // tam: largura, altura e comprimento em metros, para saber em que caçamba cabe
  motor: [0.95, 1.0, 1.1], motorzinho: [0.7, 0.68, 0.72], cambio: [0.7, 0.74, 1.1], eixos: [1.25, 0.72, 1.05], pneus: [1.56, 1.88, 1.56], chapa: [1.2, 1.05, 0.75], tambor: [1.15, 0.72, 0.8], caixa: [0.64, 0.56, 0.6],
};
const BUSCAS = {
  tatra805: {
    motor: { peca: 'V8 a ar refeito', item: 'motorzinho', preco: 16000, kg: 210, uf: 'SC', placa: ['MOTOR A AR', 'só aqui na serra'], quem: 'Um mecânico de avião agrícola aposentado, no alto da serra catarinense', fala: 'Mexi nesse motor o inverno inteiro. Leva com carinho.', rota: [['serra', 'corvo'], ['rastro'], ['pedreira', 'rocinha']] },
    freios: { peca: 'Cilindros, lonas e bloqueios', item: 'caixa', preco: 9500, kg: 130, uf: 'RS', placa: ['FERRO-VELHO', 'caminhão do exército'], quem: 'Um ferro-velho de caminhão do exército, perto do Morro do Rolante', fala: 'Isso veio de um leilão em 1974. Ninguém nunca quis.', rota: [['tainhas', 'maquine'], ['rolante']] },
    lataria: { peca: 'Chapas da cabine, batidas na mão', item: 'chapa', preco: 11000, kg: 140, uf: 'MG', placa: ['FUNILARIA', 'chapa batida na mão'], quem: 'Um funileiro que ainda bate chapa no martelo, na Mantiqueira', fala: 'Chapa redonda assim, só no martelo. Não amassa na volta!', rota: [['canastra', 'vocoroca'], ['mantiqueira']] },
  },
  brucutu: {
    motor: { peca: 'Deutz de seis cilindros retificado', item: 'motor', preco: 40000, kg: 520, uf: 'PA', placa: ['MECÂNICA', 'km 120 da Transamazônica'], quem: 'Uma mecânica de caminhão no meio da Transamazônica, onde os madeireiros largavam os Magirus', fala: 'Esse Deutz não tem água para ferver. Vai te enterrar e continuar funcionando.', rota: [['altamira', 'carajas'], ['travessao'], ['medici', 'inverno']] },
    eixos: { peca: 'Cubos redutores e bloqueios', item: 'eixos', preco: 48000, kg: 640, uf: 'AM', placa: ['DESMANCHE', 'Trecho do Meio, BR-319'], quem: 'Um cemitério de caminhão no Trecho do Meio da BR-319', fala: 'Tirei de três caminhões para fazer estes. Pesa, viu?', rota: [['careiro', 'figueiredo'], ['meio'], ['igapo', 'purus']] },
    lataria: { peca: 'Portas e teto da cabine', item: 'chapa', preco: 18000, kg: 190, uf: 'TO', placa: ['OFICINA', 'solda e lanterna'], quem: 'Uma oficina de beira de rio, no caminho do Cantão', fala: 'A cabine doadora ficou aqui na sombra. Quase sem podre.', rota: [['lajeado', 'ferve'], ['cantao']] },
    frente: { peca: 'Guincho de tambor', item: 'tambor', preco: 29000, kg: 380, uf: 'MT', placa: ['SERRARIA', 'guincho e cabo de aço'], quem: 'Uma serraria parada em Juína, que arrastava tora com ele', fala: 'Já puxou tora de vinte toneladas. Teu caminhão não é nada.', rota: [['jofre', 'guimaraes'], ['juina']] },
    pneu: { peca: 'Quatro pneus 18.4-30 com roda', item: 'pneus', preco: 62000, kg: 780, uf: 'MS', placa: ['TRATOR USADO', 'pneu e roda agrícola'], quem: 'Um desmanche de trator na Serra de Maracaju', fala: 'Os quatro iguais, sem remendo. Amarra bem isso aí.', rota: [['nheco', 'bodoquena'], ['maracaju']] },
  },
  lmtv: {
    motor: { peca: 'Bomba, bicos e módulo do Caterpillar', item: 'motor', preco: 56000, kg: 480, uf: 'AC', placa: ['DIESEL PESADO', 'BR-364'], quem: 'Um mecânico de máquina pesada da BR-364, que guardou um motor inteiro', fala: 'Módulo original, do mesmo ano. Achei que ninguém ia vir buscar.', rota: [['xapuri', 'geoglifos'], ['feijo'], ['croa', 'jurua']] },
    cambio: { peca: 'Conversor e discos do Allison', item: 'cambio', preco: 43000, kg: 420, uf: 'RR', placa: ['CÂMBIO AUTOMÁTICO', 'ônibus e caminhão'], quem: 'Uma oficina de garimpo em Roraima, que vivia de consertar Allison de ônibus', fala: 'Sete marchas e nenhum pedal. Coisa de americano.', rota: [['lavrado', 'tepequem'], ['mucajai'], ['caroebe', 'uiramuta']] },
    freios: { peca: 'Compressor, cuícas e autoblocante', item: 'eixos', preco: 22000, kg: 260, uf: 'RO', placa: ['FREIO A AR', 'Linha C-70'], quem: 'Um borracheiro da Linha C-70, em Rondônia', fala: 'Freio a ar eu tenho. Estrada é que falta.', rota: [['mamore', 'machadinho'], ['linha']] },
    interior: { peca: 'Chicote elétrico e bancos com ar', item: 'caixa', preco: 10000, kg: 110, uf: 'AP', placa: ['ELÉTRICA', 'peça da Guiana'], quem: 'Um eletricista no caminho do Oiapoque, que traz peça pela fronteira', fala: 'Fio por fio, com a etiqueta em inglês. Boa sorte!', rota: [['navio', 'cupixi'], ['oiapoque']] },
  },
};
export const buscaDe = (v, et) => { const b = BUSCAS[v]?.[et]; return b ? { ...b, v, et, tam: PECAS[b.item], dias: b.rota.length } : null; };
export const TODAS = Object.entries(BUSCAS).flatMap(([v, l]) => Object.keys(l).map(et => buscaDe(v, et)));
// o dia em que se passa na mecânica
export const diaMec = b => b.rota.findIndex(l => l.length === 1);
// por que a peça não vai neste carro ('' = vai). Jipe fechado só leva o que passa pela porta de trás
export function naoCabe(id, b) {
  const { cap, leito } = cabeNo(id), [w, , l] = b.tam; if (cap < b.kg) return `leva até ${cap} kg`; if (!leito) return w > 0.66 || l > 0.66 ? 'a peça não passa na porta' : ''; return leito.a - leito.b < l || leito.hw * 2 < w ? 'a peça não cabe na caçamba' : '';
}
export const trouxe = (d, v, et) => !!d.trouxe?.[v]?.[et];
