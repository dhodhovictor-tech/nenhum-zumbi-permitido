// O que um carro de leilão pode esconder, e em que etapa da reforma isso vai pesar. et = etapa da obra; custo e dias somam nela
export const DEFEITOS = [
  { id: 'chassi', nome: 'Chassi', olha: 'Deitar no chão e olhar as longarinas', bom: 'Longarina reta, com a tinta de fábrica.', ruim: 'Trinca soldada por cima, perto do braço da frente', et: 'lataria', custo: 16000, dias: 3, p: [0.05, 0.47] },
  { id: 'batida', nome: 'Frente', olha: 'Passar o ímã nos para-lamas', bom: 'O ímã gruda em tudo.', ruim: 'Massa plástica dos dois lados: já bateu de frente', et: 'lataria', custo: 12000, dias: 2, p: [1.62, 1.02] },
  { id: 'corrente', nome: 'Motor', olha: 'Girar o motor na chave e escutar', bom: 'Gira solto e redondo.', ruim: 'A corrente bate na capa: comando e guia para trocar', et: 'motor', custo: 17000, dias: 2, p: [1.1, 1.26] },
  { id: 'caixa', nome: 'Caixa de transferência', olha: 'Tirar o bujão e cheirar o óleo', bom: 'Óleo limpo, sem limalha no ímã.', ruim: 'Óleo com cheiro de queimado e limalha no bujão', et: 'eixos', custo: 13000, dias: 2, p: [0.35, 0.62] },
  { id: 'bloqueio', nome: 'Bloqueios', olha: 'Puxar as duas alavancas dos bloqueios', bom: 'As duas luzes acendem.', ruim: 'A de trás não acende: cilindro travado de ferrugem', et: 'eixos', custo: 8000, dias: 1, p: [-1.2, 0.42] },
  { id: 'chicote', nome: 'Parte elétrica', olha: 'Abrir a tampa de trás do painel', bom: 'Chicote inteiro, com as etiquetas em alemão.', ruim: 'Rato fez ninho no chicote', et: 'interior', custo: 9000, dias: 2, p: [0.28, 1.36] },
];
// soma na lista de obra o que o carro tem de escondido
export const comDefeitos = (L, ids) => !ids?.length ? L : L.map(e => { const D = DEFEITOS.filter(q => q.et === e.id && ids.includes(q.id)); return D.length ? { ...e, custo: e.custo + D.reduce((s, q) => s + q.custo, 0), dias: e.dias + D.reduce((s, q) => s + q.dias, 0), diz: `${e.diz}. E mais: ${D.map(q => q.ruim.charAt(0).toLowerCase() + q.ruim.slice(1)).join('; ')}` } : e; });
