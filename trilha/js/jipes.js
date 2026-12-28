// Os jipes de base. Para adicionar um modelo: copie um bloco, troque as medidas e as peças originais (ids de pecas.js).
// Medidas em metros, massa em kg (com as peças originais montadas).
export const JIPES = [
  {
    id: 'cinquentao', nome: 'Cinquentão', base: 'Willys CJ-5 nacional', tipo: 'classico', cor: '#5d6b3a', preco: 0,
    desc: 'Capô chato, sem porta e sem frescura. Seis cilindros a gasolina e três marchas.',
    massa: 1150, entre: 2.05, bitola: 1.32, larg: 1.5, comp: 3.3, livre: 0.46, raio0: 0.39, mola: 26000, boca: 1.0, cobicos: 1,
    orig: { motor: 'bf161', cambio: 't90', caixa: 'dana18', dianteiro: 'dana27', traseiro: 'dana44', relacao: 4.89, pneu: 'mil28', embreagem: 'emb0' },
  },
  {
    id: 'bandeira', nome: 'Bandeirante', base: 'Toyota Bandeirante 14B', tipo: 'longo', cor: '#c9c3ae', preco: 0,
    desc: 'Diesel pesado e comprido. Torque em baixa, primeira curta e eixo parrudo, mas enterra mais.',
    massa: 1750, entre: 2.6, bitola: 1.42, larg: 1.64, comp: 4.0, livre: 0.52, raio0: 0.43, mola: 38000, boca: 1.05,
    orig: { motor: 't14b', cambio: 'band5', caixa: 'cxband', dianteiro: 'eband', traseiro: 'eband', relacao: 4.11, pneu: 'mil31', embreagem: 'emb0' },
  },
  {
    id: 'samuca', nome: 'Samuca', base: 'Suzuki Samurai 1.3', tipo: 'leve', cor: '#d8842a', preco: 0,
    desc: 'Levinho: flutua no barro e vira em qualquer lugar. Motor pequeno que gosta de giro.',
    massa: 960, entre: 2.03, bitola: 1.3, larg: 1.46, comp: 3.3, livre: 0.45, raio0: 0.37, mola: 21500, boca: 0.95,
    orig: { motor: 'g13', cambio: 'suz5', caixa: 'cxsuz', dianteiro: 'esuz', traseiro: 'esuz', relacao: 3.73, pneu: 'at27', embreagem: 'emb0' },
  },
];
