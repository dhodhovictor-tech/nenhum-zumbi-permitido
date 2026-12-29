// Eventos de trilha: o que pode acontecer em cada lugar, sorteado a cada largada. Sem tela: só regras, para dar para testar fora do navegador.
//   árvore caída (ou gigante, na Amazônia), barreira (deslizamento), porteira fechada, bicho na pista, areia nova na estrada, queimada, alguém atolado pedindo ajuda, chuvarada, cerração e vento de lado
export const LUGAR = {
  rancho: 'porteira boi atolado chuvarada', nono: 'porteira boi arvore atolado chuvarada', cascata: 'arvore barreira atolado chuvarada', rio: 'arvore barreira atolado chuvarada', pedreira: 'arvore barreira atolado cerracao', serra: 'arvore barreira atolado cerracao', banhado: 'arvore atolado cerracao',
  corvo: 'boi barreira atolado cerracao', rastro: 'arvore atolado vento', rocinha: 'arvore barreira atolado',
  canoa: 'vento atolado', jeri: 'vento atolado', funil: 'vento atolado', galinhos: 'vento atolado', genipabu: 'vento atolado', sertao: 'porteira boi atolado', serido: 'porteira boi atolado', cabugi: 'boi atolado',
  campos: 'porteira ovelha atolado cerracao vento', mirim: 'capivara atolado chuvarada vento', tainhas: 'porteira arvore barreira atolado cerracao', canion: 'barreira atolado cerracao vento',
  realzinha: 'porteira boi atolado chuvarada', canastra: 'porteira boi atolado chuvarada', cipo: 'porteira boi atolado chuvarada', vocoroca: 'barreira atolado chuvarada',
  pinus: 'arvore atolado chuvarada cerracao', puruna: 'porteira ovelha atolado cerracao', itupava: 'arvore barreira atolado cerracao', corte: 'arvore atolado cerracao',
  transp: 'porteira jacare boi atolado chuvarada', corixo: 'porteira jacare boi atolado chuvarada', jofre: 'jacare atolado chuvarada', cheia: 'jacare atolado',
  careiro: 'gigante capivara onca atolado chuvarada', tupana: 'gigante onca jacare atolado chuvarada', igapo: 'gigante jacare capivara atolado cerracao', meio: 'gigante onca atolado',
  altamira: 'porteira boi atolado chuvarada', medici: 'arvore gigante boi atolado chuvarada', travessao: 'gigante onca atolado chuvarada', inverno: 'gigante onca atolado',
  lameirao: 'boi atolado cerracao', escadaria: 'boi atolado', perdida: 'onca capivara atolado',
  mangue: 'vento atolado', igatu: 'boi arvore atolado chuvarada', guine: 'barreira atolado vento', cafe: 'porteira boi atolado chuvarada', castelhanos: 'arvore barreira atolado chuvarada', volta: 'arvore barreira atolado',
  amaro: 'vento atolado', pequenos: 'vento atolado', cheias: 'vento atolado', lua: 'porteira boi ema atolado queimada', pireneus: 'porteira boi atolado chuvarada', almas: 'barreira boi atolado',
  maua: 'porteira boi arvore atolado chuvarada', orgaos: 'arvore barreira atolado cerracao', cunha: 'arvore barreira atolado',
  leque: 'boi jacare capivara chuvarada', nheco: 'porteira boi ema onca atolado', manga: 'boi jacare atolado', cariri: 'porteira boi atolado', mateus: 'porteira boi vento atolado', bravo: 'vento atolado',
  capivara: 'porteira boi atolado vento', viana: 'porteira boi atolado', confusoes: 'boi atolado vento',
  catimbau: 'porteira boi atolado vento', cocos: 'porteira boi atolado', engenho: 'porteira boi atolado', pedraazul: 'porteira boi atolado chuvarada cerracao', pontoes: 'porteira boi atolado chuvarada', teresa: 'arvore barreira atolado',
  lavrado: 'porteira boi ema atolado queimada', tepequem: 'barreira atolado chuvarada', uiramuta: 'boi atolado',
  foz: 'vento atolado', xingo: 'vento boi atolado', barriga: 'porteira boi atolado', saramem: 'vento atolado', angico: 'porteira boi atolado', betume: 'boi atolado',
  azul: 'porteira boi ema atolado queimada', bartolomeu: 'porteira boi atolado chuvarada', fercal: 'arvore barreira atolado', forte: 'jacare capivara atolado chuvarada', mamore: 'arvore gigante atolado chuvarada', linha: 'gigante boi atolado',
  geoglifos: 'porteira boi atolado chuvarada', xapuri: 'arvore gigante onca atolado chuvarada', feijo: 'gigante atolado', curiau: 'bufalo jacare atolado chuvarada', navio: 'arvore gigante barreira atolado chuvarada', oiapoque: 'gigante onca atolado',
  // picadas.js
  baturite: 'arvore barreira atolado chuvarada', ibiapaba: 'arvore barreira atolado', pauferro: 'arvore barreira atolado chuvarada', bananeiras: 'arvore barreira atolado',
  triunfo: 'arvore barreira atolado chuvarada', murici: 'arvore barreira atolado chuvarada', itabaiana: 'arvore barreira atolado chuvarada', junco: 'arvore barreira atolado',
  jussaral: 'arvore barreira atolado', coruripe: 'arvore barreira atolado', martins: 'porteira boi atolado', saotome: 'porteira boi atolado',
  pedroii: 'porteira boi atolado', cabruca: 'arvore barreira atolado', conduru: 'arvore barreira atolado cerracao', mantiqueira: 'arvore barreira atolado',
  brigadeiro: 'arvore barreira atolado cerracao', caparao: 'arvore barreira atolado', matilde: 'arvore barreira atolado cerracao', macae: 'arvore barreira atolado',
  pamonha: 'arvore barreira atolado', maquine: 'arvore barreira atolado', rolante: 'arvore barreira atolado cerracao', bocaina: 'arvore atolado chuvarada cerracao',
  tijucas: 'arvore atolado chuvarada', dourada: 'porteira boi arvore atolado chuvarada', caiapo: 'porteira boi arvore atolado', brazlandia: 'porteira boi arvore atolado chuvarada',
  maranhao: 'porteira boi arvore atolado', guimaraes: 'porteira boi arvore atolado chuvarada', bodoquena: 'porteira boi arvore atolado chuvarada', maracaju: 'porteira boi arvore atolado',
  lajeado: 'porteira boi arvore atolado chuvarada', mesas: 'porteira boi arvore atolado chuvarada', urucui: 'porteira boi arvore atolado', juina: 'gigante arvore onca atolado',
  cantao: 'gigante arvore onca atolado', gurupi: 'gigante arvore onca atolado', croa: 'gigante arvore onca atolado chuvarada', jurua: 'gigante arvore onca atolado',
  figueiredo: 'gigante arvore onca atolado chuvarada', purus: 'gigante arvore onca atolado', carajas: 'gigante arvore onca atolado chuvarada', machadinho: 'gigante arvore onca atolado chuvarada',
  pacaas: 'gigante arvore onca atolado', caroebe: 'gigante arvore onca atolado chuvarada', mucajai: 'gigante arvore onca atolado', cupixi: 'gigante arvore onca atolado',
  jari: 'gigante arvore onca atolado', mambucaba: 'arvore barreira atolado', graciosa: 'arvore barreira atolado', serrapelada: 'gigante onca atolado',
  mateiros: 'ema boi areial atolado', ferve: 'ema lobo areial queimada atolado', espirito: 'vento atolado', velha: 'ema lobo areial queimada atolado',
};
const BICHO = ['boi', 'bufalo', 'jacare', 'ovelha', 'capivara', 'onca', 'ema', 'lobo'], CEU = ['chuvarada', 'cerracao', 'vento', 'queimada'];
// quanto o evento atrasa quem resolve sem enrolar: esse tempo entra na meta das medalhas
export const FOLGA = { arvore: 22, gigante: 34, barreira: 8, porteira: 10, bicho: 9, atolado: 0, chuvarada: 20, cerracao: 10, vento: 4, areial: 9, queimada: 6 };
export const AJUDA = 45, SOCORRO = 120; // só para quem para e puxa o outro

// devolve [{ t, z, l, bicho? }], cada um num trecho livre diferente, em ordem
export function sorteia(def, { sorte = Math.random, calouro = false, forca = null, chamado = null } = {}) {
  const pode = (LUGAR[def.id] || '').split(' ').filter(Boolean), PRE = def.areia ? 130 : 24; let z = PRE; const vagas = [];
  for (const s of def.secoes) { if (s.t === 'livre' && s.len >= 18 && !s.curvas && !s.corte && Math.abs(s.sobe || 0) < s.len * 0.2 && z > PRE + 10) vagas.push([z, s.len]); z += s.len; } vagas.pop(); // a última é a chegada
  let quais = forca || (calouro ? pode.filter(t => t === 'porteira') : null);
  if (!quais) {
    const n = (def.estrelas || 0) < 5 ? 1 + (sorte() < 0.55) : 2 + (sorte() < 0.45), mistura = pode.map(t => [sorte() + (t === 'atolado' ? 0.3 : 0), t]).sort((a, b) => a[0] - b[0]).map(q => q[1]); quais = [];
    for (const t of mistura) if (quais.length < n && !(CEU.includes(t) && quais.some(q => CEU.includes(q))) && !(BICHO.includes(t) && quais.some(q => BICHO.includes(q)))) quais.push(t);
  }
  const sai = []; if (chamado) { // quem chamou fica no miolo da trilha, e o resto do caminho vem mais calmo
    quais = quais.filter(t => t !== 'atolado').slice(0, forca ? 9 : 1); if (!vagas.length) { let q = PRE; for (const s of def.secoes) { if (s.t === 'livre' && s.len >= 16 && q > PRE + 10) vagas.push([q, s.len]); q += s.len; } if (vagas.length > 1) vagas.pop(); }
    const n = vagas.length, k = n > 2 ? Math.round(n * (0.35 + sorte() * 0.35)) : n - 1; if (n) { const [z0, len] = vagas.splice(Math.min(n - 1, k), 1)[0]; sai.push({ t: 'socorro', ...chamado, z: z0 + len / 2 + 1, l: sorte() < 0.5 ? -1 : 1 }); } }
  for (const t of quais) { if (!vagas.length) break;
    // o céu muda na primeira metade, para a trilha sentir
    const L = CEU.includes(t) ? Math.max(1, Math.ceil(vagas.length / 2)) : vagas.length, [z0, len] = vagas.splice(sorte() * L | 0, 1)[0];
    sai.push({ t: BICHO.includes(t) ? 'bicho' : t, bicho: BICHO.includes(t) ? t : undefined, z: z0 + 11 + sorte() * Math.max(0, len - 19), l: sorte() < 0.5 ? -1 : 1 }); }
  return sai.sort((a, b) => a.z - b.z);
}
// a trilha do dia: mesma trilha, com os eventos dentro e a meta ajustada
// Igarapé (rio com varia: [de, até]) amanhece com outra fundura e outro lado raso; ponte com desvio pode ter caído na cheia.
export const doRio = (def, { sorte = Math.random, forca = null } = {}) => def.secoes.map(s => s.varia ? { ...s, fundo: +(s.varia[0] + sorte() * (s.varia[1] - s.varia[0])).toFixed(2), raso: sorte() < 0.5 ? -1 : 1 } : s.desvio ? { ...s, caida: forca ? forca.includes('caida') : sorte() < 0.4 } : s);
export const doDia = (def, op = {}) => { const eventos = sorteia(def, { ...op, forca: op.forca && op.forca.filter(t => t !== 'caida') }), secoes = doRio(def, op), f = eventos.reduce((s, e) => s + (FOLGA[e.t] || 0), 0) + secoes.reduce((s, q) => s + (q.caida ? 8 : q.varia ? 5 : 0), 0); return { ...def, secoes, eventos, medalhas: def.medalhas.map(m => m + f) }; };
export const recompensa = def => Math.max(150, Math.round(def.premio * 0.2 / 50) * 50);
