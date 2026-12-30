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
  tatra813: {
    motor: { peca: 'Doze cilindros, cabeçotes e bombas do V12', item: 'motor', preco: 74000, kg: 560, uf: 'BA', placa: ['GUINDASTES', 'oficina do cais'], quem: 'Uma oficina de guindaste de porto escondida na Serra do Conduru, no sul da Bahia. Tinha um guindaste tcheco com o mesmo V12', fala: 'São doze panelas e nenhuma gota de água. Conta aí antes de amarrar!', rota: [['guine', 'cabruca'], ['conduru'], ['igatu', 'mangue']] },
    eixos: { peca: 'Oito semieixos e quatro bloqueios', item: 'eixos', preco: 54000, kg: 690, uf: 'ES', placa: ['PEDREIRA', 'peça de caminhão'], quem: 'Uma pedreira de granito em Matilde, no Espírito Santo, que usava Tatra para puxar bloco', fala: 'Aqui só caminhão sem chassi aguentava o carreador. Bom proveito.', rota: [['teresa', 'caparao'], ['matilde'], ['pontoes', 'pedraazul']] },
    freios: { peca: 'Compressor, cuícas e calibragem', item: 'caixa', preco: 32000, kg: 190, uf: 'PR', placa: ['TORA E CIA', 'freio a ar'], quem: 'O mecânico de uma serraria no Pinheiral de Tijucas, no Paraná', fala: 'Encher pneu de dentro da cabine? Só tcheco mesmo para inventar isso.', rota: [['puruna', 'itupava'], ['tijucas']] },
    lataria: { peca: 'Quatro portas e o para-brisa em duas folhas', item: 'chapa', preco: 30000, kg: 210, uf: 'SP', placa: ['MUSEU MILITAR', 'atrás do bananal'], quem: 'Um colecionador de carro militar do outro lado de Ilhabela, em São Paulo. Tem uma cabine de Kolos servindo de galinheiro', fala: 'As galinhas não gostaram, mas a cabine é tua. Fecha a porteira!', rota: [['bocaina', 'castelhanos'], ['volta']] },
    guincho: { peca: 'Tambor e tomada de força', item: 'tambor', preco: 27000, kg: 430, uf: 'RJ', placa: ['REBOQUE PESADO', 'serra de Cunha'], quem: 'Um reboquista da serra de Paraty a Cunha, no Rio de Janeiro, que vivia de tirar caminhão do barranco', fala: 'Vinte e duas toneladas no cabo. O problema é achar árvore que aguente.', rota: [['orgaos', 'macae'], ['cunha']] },
  },
  hemtt: {
    motor: { peca: 'Camisas, pistões, turbina e soprador', item: 'motor', preco: 104000, kg: 610, uf: 'CE', placa: ['DOIS TEMPOS', 'motor de barco'], quem: 'Um mecânico de rebocador que largou o mar e subiu a Ibiapaba, no Ceará. Detroit de dois tempos é com ele', fala: 'Se parar de pingar óleo, desconfia: é porque acabou.', rota: [['baturite', 'funil'], ['ibiapaba'], ['sertao', 'jeri']] },
    cambio: { peca: 'Conversor, discos e a caixa de duas marchas', item: 'cambio', preco: 70000, kg: 570, uf: 'RN', placa: ['SOBRA DE GUERRA', 'peça americana'], quem: 'A família que comprou o que os americanos deixaram na base de Parnamirim, no Rio Grande do Norte, e nunca parou de juntar', fala: 'Meu avô começou com um jipe. Agora nem sei o que tem no galpão.', rota: [['cabugi', 'martins'], ['saotome'], ['serido', 'genipabu']] },
    eixos: { peca: 'Coroas, balancins e bloqueio', item: 'eixos', preco: 61000, kg: 720, uf: 'PE', placa: ['USINA VELHA', 'eixo de treminhão'], quem: 'A oficina de uma usina de açúcar fechada, na Zona da Mata de Pernambuco', fala: 'Treminhão pesa mais que isso aí. Pode levar sem medo.', rota: [['triunfo', 'cocos'], ['engenho'], ['catimbau', 'jussaral']] },
    guindaste: { peca: 'Pistões do guindaste e guincho hidráulico', item: 'tambor', preco: 42000, kg: 470, uf: 'PI', placa: ['HIDRÁULICA', 'colheitadeira e guincho'], quem: 'Uma oficina de colheitadeira no Uruçuí, no sul do Piauí', fala: 'Troquei todos os retentores. Se vazar, é a mangueira, não sou eu.', rota: [['confusoes', 'pedroii'], ['urucui']] },
    freios: { peca: 'Compressor, secador e dezesseis lonas', item: 'caixa', preco: 29000, kg: 230, uf: 'PB', placa: ['LONA DE FREIO', 'ônibus e carreta'], quem: 'Um ex-motorista de ônibus que mora na subida de Bananeiras, na Paraíba', fala: 'Com dezoito toneladas, freio não é luxo não, viu?', rota: [['pauferro', 'mateus'], ['bananeiras']] },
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
