import * as THREE from 'three';
import { TRILHAS } from './trilhas.js';
import { JIPES, marcaDe } from './jipes.js';
import { monta, montagemOriginal } from './pecas.js';
import { Oficina } from './oficina.js';
import { Loja } from './loja.js';
import { Mapa, pronto } from './mapa.js';
import { buscaDe, naoCabe, diaMec } from './buscas.js';
import { ESTADOS as UFS } from './estados.js';
import { fretesDe, deCarga, especiaisDe, levaEspecial, GIGANTES, carrega, Carga, acerto, exige, peso, TIPO, CLASSE, AVISO } from './fretes.js';
import { renova, servicoDe, resgateDe, pesadoLivre, passaCom, daConta, chamadoDe, feito, quemFaz } from './servicos.js';
import { Conta, aperta } from './cambio.js';
import { aberta, total, estrelasDe, recibo, daEstreia, medalhaDe, MED, LEI, conserto } from './carreira.js';
import { degrau, limite, falta, pede, contaReboque, REBOQUE } from './preparo.js';
import { Estudio } from './estudio.js';
import { Terreno, lerp, DZ } from './terreno.js';
import { Jipe, PRESSOES } from './fisica.js';
import { Mundo } from './mundo.js';
import { ModeloJipe } from './modelo.js';
import { Particulas } from './particulas.js';
import { Nitidez, MODOS, DIZ } from './nitidez.js';
import { Som } from './som.js';
import { doDia } from './eventos.js';
import { Juiz, VALE } from './trial.js';
import * as ES from './estrada.js';
import { PROVAS, PROVA, CATS, CAT, DIZCAT, TENTA, categoria, categorias, data, agenda, edicao, jaFoi, arena, rivais, resultado, classifica, maior, livroDeBordo, perde, zeraTentativa, segueTentativa, SOLTAS } from './encontro.js';
import { Cenas } from './cenas.js';
import * as EX from './expedicao.js';
import * as TU from './turma.js';
import * as CL from './clube.js';
import { Comboio } from './comboio.js';
import * as SE from './semana.js';
import { Duelo, VANT } from './duelo.js';
import * as DC from './defesa.js';
import { Salvamento } from './salvamento.js';
import { montaPouso, limpa, lugar } from './pouso.js';
import { FOTO, comPeca, compara, entregaPedaco, faltaLer, fotoDe, verso } from './colecao.js';
import { RETRATO } from './retrato.js';
import * as FV from './favores.js';
import { renovaAchado, achadoDe, guardaAchado, guardaPerdido, perdidoEm, etapasDe, cru, crua, anda as funciona, PLACA, vaga } from './antigos.js';
import * as LE from './leilao.js';
import * as AC from './acervo.js';
import { Martelo } from './martelo.js';
import * as N from './nivel.js';
import * as SV from './salvos.js';
import { mergeGeometries } from '../lib/BufferGeometryUtils.js';

const $ = i => document.getElementById(i), lim = (v, a, b) => Math.max(a, Math.min(b, v));
const guarda = { le(k, d) { try { return JSON.parse(localStorage.getItem('barro.' + k)) ?? d; } catch { return d; } }, poe(k, v) { try { localStorage.setItem('barro.' + k, JSON.stringify(v)); } catch {} } };
const relogio = s => { s = Math.max(0, Math.round(s)); return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); };
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- cena ------------------------------------------------------------------
const render = new THREE.WebGLRenderer({ canvas: $('tela'), antialias: true, powerPreference: 'high-performance' });
render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFSoftShadowMap; render.toneMapping = THREE.ACESFilmicToneMapping;
// resolução: nitidez.js mede se o aparelho aguenta e sobe ou desce
const cel0 = matchMedia('(pointer: coarse)').matches, nit = new Nitidez(devicePixelRatio || 1, cel0);
const aplicaNitidez = () => { const { leveza } = nit.agora, s = mundo.sol.shadow, m = leveza > 1 ? 1024 : 2048; mundo.relva?.alivia(leveza); render.shadowMap.autoUpdate = !leveza; render.shadowMap.needsUpdate = true; if (s.mapSize.x !== m) { s.mapSize.set(m, m); s.map?.dispose(); s.map = null; } tamanho(); };
const cam = new THREE.PerspectiveCamera(58, 1, 0.1, 900);
const som = new Som(), part = new Particulas();

let escolha = guarda.le('escolha', { trilha: 'rancho', jipe: 'cinquentao' });
if (!TRILHAS.some(t => t.id === escolha.trilha)) escolha.trilha = 'rancho'; if (!JIPES.some(t => t.id === escolha.jipe)) escolha.jipe = 'cinquentao'; 
nit.troca(guarda.le('imagem', 'auto')); let recordes = guarda.le('recordes4', {}); // 4: as trilhas cresceram metade, tempo antigo não compara
SV.copia(guarda, new Date().toISOString().slice(0, 10)); // antes de a garagem mexer em qualquer coisa
const oficina = new Oficina(guarda, () => { abreJipe(); posiciona(); desenhaMenu(); if (naOficina()) { estudio.poe(modelo, jipe, esp); verBotoes(); } }, som);
if (!oficina.jipes.some(j => j.id === escolha.jipe) && oficina.jipes.length) escolha.jipe = oficina.jipes[0].id;
// ---- galpão da oficina: a câmera vai até a peça aberta
let estudio; const naOficina = () => document.body.classList.contains('of');
oficina.aoVer = c => { estudio?.original(false); estudio?.campo(c); verBotoes(); };
function verBotoes() { document.querySelectorAll('#ofVer button').forEach(b => { const v = b.dataset.v; if (v !== 'ronco') b.setAttribute('aria-pressed', v === 'erguer' ? !!estudio.qh : v === 'rodas' ? estudio.sem : v === 'original' ? !!estudio.vendo : v === 'amplo' ? document.body.classList.contains('amplo') : estudio.jeito === v); }); $('ofSelo').hidden = !estudio.vendo; }
function entraOficina() { estudio ||= new Estudio(render, cel0); if (!estudio.ligada) { estudio.ligada = 1; estudio.liga($('tela'), naOficina); } render.toneMappingExposure = 1.0; estudio.poe(modelo, jipe, esp); estudio.vista('carro'); verBotoes(); }
function saiOficina() { estudio.sai(); document.body.classList.remove('amplo'); mundo.cena.add(modelo.grupo); modelo.grupo.visible = true; modelo.ambiente(mundo.refl, mundo.cena.environmentIntensity); render.toneMappingExposure = mundo.clima.exp; posiciona(); tamanho(); }
// loja e oficina dividem o mesmo galpão: muda só o painel da esquerda
function vai(q, onde) {
  som.cala();
  const B = document.body, dentro = naOficina(); $('mapa').hidden = q !== 'mapa'; $('servicos').hidden = q !== 'servicos'; $('encontros').hidden = q !== 'encontros'; $('expedicao').hidden = q !== 'expedicao'; $('clube').hidden = q !== 'clube'; $('semana').hidden = q !== 'semana'; if (q === 'clube') desenhaClube(); if (q === 'semana') desenhaSemana(); if (q === 'servicos') desenhaServicos(); if (q === 'encontros') desenhaEncontros(); B.classList.toggle('mp', q === 'mapa'); $('oficina').hidden = q !== 'oficina'; $('loja').hidden = q !== 'loja'; B.classList.toggle('of', q === 'oficina' || q === 'loja');
  if (q === 'oficina' || q === 'loja') { estudio?.esquece(); abreJipe(); posiciona(); entraOficina(); if (q === 'oficina') { oficina.abre(base); $('ofSai').focus(); } else { loja.abre(base, onde); document.querySelector('#loja [data-vai=menu]').focus(); } oficina.faixa(esp); tamanho(); return; }
  if (dentro) { abreJipe(); saiOficina(); } if (q === 'expedicao') desenhaExp(); desenhaMenu(); if (q === 'mapa') $('mpSai').focus();
}
for (const b of document.querySelectorAll('[data-vai]')) b.addEventListener('click', e => { e.stopPropagation(); const de = b.closest('section').id; vai(b.dataset.vai); if (b.dataset.vai === 'menu') $(de === 'loja' ? 'abreLoja' : 'abreOf').focus(); });
const loja = new Loja(oficina, (j, m, campo, so) => { estudio.soMotor = so; estudio.esquece(); mostraJipe(j, m); estudio.poe(modelo, jipe, esp); estudio.vista('carro'); if (campo) estudio.campo(campo); oficina.faixa(esp); verBotoes(); }, j => { escolha.jipe = j.id; guarda.poe('escolha', escolha); abreJipe(); });
loja.som = () => som.x && som.nota([523, 659, 784]);
oficina.aoLoja = onde => vai('loja', onde); oficina.aoTrocar = j => { escolha.jipe = j.id; guarda.poe('escolha', escolha); estudio.esquece(); abreJipe(); oficina.j = base; estudio.poe(modelo, jipe, esp); estudio.vista('carro'); verBotoes(); };
$('ofVer').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const v = b.dataset.v; if (v === 'ronco') { som.demo ? som.cala() : som.mostra(esp); return; } if (v === 'erguer') { estudio.qh = estudio.qh ? 0 : 1; estudio.mudou = 9; } else if (v === 'rodas') { estudio.sem = !estudio.sem; estudio.mudou = 9; } else if (v === 'original') { if (!estudio.base) { const J = JIPES.find(q => q.id === esp.id), m = monta(J, oficina.original(J)), j = new Jipe(m, terreno); estudio.compara(new ModeloJipe(m, m.m.cor, j.cg), j, m); } estudio.original(!estudio.vendo); } else if (v === 'amplo') document.body.classList.toggle('amplo'); else estudio.vista(v); verBotoes(); });
function areaLivre() { const W = innerWidth, H = innerHeight, p = $($('loja').hidden ? 'oficina' : 'loja').getBoundingClientRect(), f = $('ofFaixa').getBoundingClientRect(); return p.top > 40 ? [0, Math.round(f.bottom), W, Math.max(80, Math.round(p.top - f.bottom + 12))] : [Math.round(p.right), 0, Math.max(80, Math.round(W - p.right)), Math.round(f.top) - 40]; }
let exame = null, defesa = null, duelo = null, viagem = null, pousando = false, pouso = null, segueV = null, prova = null, forca = null, cenas = null, base, def, esp, terreno, mundo, jipe, modelo, estado = 'menu', corrida, camModo = 0, orb = { a: 0, b: 0, t: 0 }, camPos = new THREE.Vector3(), camAlvo = new THREE.Vector3();
const CAMS = [{ nome: 'perto', d: 5.4, h: 2.1 }, { nome: 'longe', d: 8.6, h: 3.6 }, { nome: 'capô', d: 0, h: 0 }];

const claro = () => ['sol', 'praia', 'tarde', 'sertao', 'serra', 'cerrado', 'pantanal', 'amazonia', 'jalapao', 'geada', 'lencois'].includes(def.clima);
const emDuelo = () => duelo && !duelo.acabou, emDefesa = () => defesa && !defesa.acabou;
function abreTrilha() {
  if (pousando || viagem) return abreEtapa();
  // cada largada sorteia o que aconteceu na trilha; a primeira de todas traz só uma porteira
  if (emDefesa()) { def = DC.diaDaDefesa(TRILHAS.find(t => t.id === escolha.trilha), defesa.ultimo ? FV.ULTIMO.v : escolha.jipe); return montaMundo(); }
  if (emExame()) { const C = N.CARTA[exame.k], T0 = TRILHAS.find(t => t.id === C.t), P = Math.round(T0.medalhas[2] * C.prazo); def = { ...doDia(T0, { forca: [] }), medalhas: [P, P, P] }; exame.prazo = P; return montaMundo(); }
  const du = emDuelo(), ach = prova || du ? null : achadoEm(TRILHAS.find(t => t.id === escolha.trilha)), chamado = prova || du ? null : servicoDoDia(TRILHAS.find(t => t.id === escolha.trilha), 'resgate');
  def = prova ? pistaDaProva() : doDia(TRILHAS.find(t => t.id === escolha.trilha), { estrada: du ? null : estradaHoje(TRILHAS.find(t => t.id === escolha.trilha)), calouro: !Object.keys(oficina.d.feitas).length && !oficina.d.livre && escolha.trilha === 'rancho', forca: du ? [] : forca, chamado: chamado ? chamadoDe(chamado) : null, achado: ach && { ...ach, z: vaga(TRILHAS.find(t => t.id === escolha.trilha)) } }); def.chamado = chamado?.chave; def.achado = marcaA(ach); def.dia = oficina.d.n; montaMundo();
}
function montaMundo() {
  cenas?.descarta(); cenas = pouso = null; mundo?.descarta(); som.vento = 0;
  terreno = new Terreno(def); if (pousando) limpa(terreno); mundo = new Mundo(terreno, render, matchMedia('(pointer: coarse)').matches); aplicaNitidez(); render.toneMappingExposure = mundo.clima.exp;
  pranchas.length = 0; mundo.cena.add(part.malha); part.limpa(mundo.clima.neblina, mundo.clima.perto, mundo.clima.longe); if (modelo) mundo.cena.add(modelo.grupo, modelo.cabo, modelo.cinta);
  montaRota();
}
function abreJipe(comFrete) { const x = viagem || pousando && expd(); if (naSemana()) { base = prova.D.j; return mostraJipe(base, prova.D.m, null, null, 1); } if (emExame()) { const C = N.CARTA[exame.k]; base = JIPES.find(j => j.id === C.v); return mostraJipe(base, { ...montagemOriginal(base), cinta: 'ci1', ...C.mais }, comFrete ? { ...deCarga({ ...def, estrelas: 0 }, { ...C.c, classe: 'caminhao' }, C.v, 1, false, 'exame'), q: 'frete' } : null, null, 1); } if (x) { base = JIPES.find(j => j.id === x.id); return mostraJipe(base, x.m, null, x); } if (emDefesa() && defesa.ultimo) { base = JIPES.find(j => j.id === FV.ULTIMO.v); return mostraJipe(base, { ...crua(base), ...FV.ULTIMO.farda }, comFrete ? DC.remedios(def, base.id) : null, null, { velho: cru(base), cansado: 0.92 }); } base = JIPES.find(j => j.id === escolha.jipe); mostraJipe(base, oficina.montagem(base), emDefesa() ? comFrete ? DC.remedios(def, base.id) : null : comFrete && !prova && !emDuelo() ? servicoDoDia(def, 'frete') : null); }
// monta na cena um jipe qualquer, com qualquer montagem (a loja usa para provar peça)
function mostraJipe(j, m, frete, x, zero) { // zero: carro emprestado, sem o gasto do seu; pode trazer o estado dele
  esp = x ? EX.carregado(monta(j, m), x) : carrega(monta(j, m), frete); if (!zero) { Object.assign(esp, oficina.estado(j)); oficina.cansado(j, esp); } else if (zero.velho) Object.assign(esp, zero);
  if (modelo) { modelo.descarta(); mundo.cena.remove(modelo.grupo, modelo.cabo, modelo.cinta); }
  jipe = new Jipe(esp, terreno); modelo = new ModeloJipe(esp, esp.m.cor, jipe.cg);
  jipe.manual = guarda.le('manual', false); acendeModelo();
}
function acendeModelo() {
  modelo.farol.intensity = 2.2 * (def.clima === 'noite' ? 60 * esp.luz : claro() ? 0 : 9 * esp.luz); modelo.farol.angle = 0.5 + esp.luz * 0.08; modelo.M.farol.emissiveIntensity = claro() ? 0.5 : 2.5; modelo.M.lente.emissiveIntensity = claro() ? 0.12 : 1.6; modelo.ambiente(mundo.refl, mundo.cena.environmentIntensity); mundo.cena.add(modelo.grupo, modelo.cabo, modelo.cinta);
}
const botoes = () => { $('bTrava').hidden = !(esp.blD.liga || esp.blT.liga); $('bPrancha').hidden = !esp.prancha; $('bHilift').hidden = !esp.hilift; };
function posiciona() {
  jipe.poe(terreno.largada - 1); for (let k = 0; k < 90; k++) jipe.anda(1 / 60, { gas: 0, re: 0, vira: 0, mao: true });
  modelo.mostra(jipe, 0); cola();
}
const recua = () => { const e = jipe.e, r = estado === 'jogo' && camModo !== 2 && !corrida?.olhou ? cenas?.cambao : null, a = r ? (r.j.e.comp + 2.3) / CAMS[camModo].d * 0.92 : 0, h = r ? 0.9 + (r.j.e.teto || 0) * 1.4 : 0; return e.cam || e.olho ? [e.comp / 3.9 * (e.cam ? 0.95 : 0.92) + a, 0.1 + (e.teto || 0) * 2.1 + h] : [1 + a, h]; }; // caminhão: câmera mais longe e mais alta
function cola() { const { p, Z } = jipe, n = Math.hypot(Z[0], Z[2]) || 1, c = CAMS[camModo], [k, h] = recua(); camPos.set(p[0] - Z[0] / n * c.d * k, p[1] + c.h + h, p[2] - Z[2] / n * c.d * k); camAlvo.set(p[0], p[1] + 0.6, p[2]); }

// ---- menu ------------------------------------------------------------------
const real = v => 'R$\u00a0' + v.toLocaleString('pt-BR'), acesso = t => oficina.d.livre || aberta(t, oficina.d.est) && N.trilhaOk(oficina.d, t);
// serviços: na carreira estão no quadro e aparecem só em algumas trilhas; no modo livre toda trilha tem, sem dinheiro. escolha.serv guarda a chave do escolhido
// voltou para casa: a oficina andou com as obras, e o que ficou pronto sai na tela do fim
// o carro voltou da trilha: o que ela gastou nele. O que venceu agora sai na tela do fim
let venceu = ''; const rodou = () => { venceu = ''; if (oficina.d.livre || corrida.assumiu || !jipe || corrida.rodou) return; corrida.rodou = 1; const l = oficina.rodou(base, esp, jipe.uso, def.km || 20, corrida.t, corrida.partes); oficina.salva(); if (l.length) venceu = `Venceu no ${esp.nome}: ${junta(l.map(i => i.nome.toLowerCase()))}.`; };
let pronto1 = ''; const baixa1 = t => t[0].toLowerCase() + t.slice(1), emDias = n => n > 1 ? n + ' dias' : '1 dia', passaDia = n => { pronto1 = oficina.passaDia(Math.max(1, n || 1)).map(q => q.fim ? `O ${q.j.nome} está inteiro outra vez!` : `${oficina.nome(q.j)}, ${baixa1(q.nome)}: a oficina terminou.`).join(' '); }, contaPronto = () => { if (venceu) $('fAbriu').textContent = `${$('fAbriu').textContent} ${venceu}`.trim(); venceu = ''; if (pronto1) $('fAbriu').textContent = `${$('fAbriu').textContent} ${pronto1}`.trim(); pronto1 = ''; };
const etapaDe = j => { const o = oficina.naOficina(j), r = oficina.emRevisao(j); return r && !o ? `revisão pronta em ${emDias(r.falta)}` : `${baixa1(etapasDe(j).find(e => e.id === o.et).nome)} em ${emDias(o.falta)}`; };
const semDono = t => !perdidoEm(oficina.d, t) && t.id !== FV.trilhaDoFavor(oficina.d), renovaQuadro = () => { CL.renova(oficina.d, TRILHAS.filter(t => acesso(t) && semDono(t))); renova(oficina.d, TRILHAS.filter(semDono), oficina.d.meus.filter(i => funciona(oficina.d, i))); renovaAchado(oficina.d, TRILHAS.filter(t => semDono(t) || t.id === oficina.d.achado?.t)); if (!oficina.d.livre) TU.renovaRival(oficina.d, total(oficina.d.est), oficina.d.meus.filter(i => funciona(oficina.d, i)).map(i => { const j = JIPES.find(q => q.id === i), m = oficina.montagem(j); return { j, m, esp: monta(j, m) }; })); if (!oficina.d.livre) DC.renovaDefesa(oficina.d, oficina.d.meus.filter(i => funciona(oficina.d, i))); oficina.salva(); }; renovaQuadro();
const LIVRES = ['jimny', 'hilux30', 'la1113'], bonito = s => s && s[0].toUpperCase() + s.slice(1);
const achadoEm = t => { const p = perdidoEm(oficina.d, t); if (p) return servicoDoDia(t, 'resgate') ? null : p; const a = achadoDe(oficina.d); return a?.t === t.id && !servicoDoDia(t, 'resgate')?.favor ? a : null; }, marcaA = a => a ? a.v + a.preco + (a.pedaco || '') + (a.oculto ? '?' : '') : '';
// a estrada guarda o que passou por ela: só na carreira, e só depois da primeira trilha
const estradaHoje = t => { const d = oficina.d; return d.livre || !Object.keys(d.feitas).length ? null : ES.estadoDa(t, d.n, d.estrada[t.id]); };
const doQuadro = t => oficina.d.livre ? null : FV.favorEm(oficina.d, t, escolha.jipe) || servicoDe(oficina.d, t, escolha.jipe);
const ofertas = t => { if (oficina.d.livre) return [...(passaCom(escolha.jipe, t) ? [especiaisDe(t, escolha.jipe), pesadoLivre(t)] : []), ...fretesDe(t, 0, escolha.jipe), ...(t.monstro ? [] : [{ ...resgateDe(t, { k: 'L' + t.id, v: LIVRES[t.id.length % 3] }), serve: true }])]; const s = doQuadro(t); return s?.serve ? [s] : []; };
const servicoDoDia = (t, q) => ofertas(t).find(s => s.chave === escolha.serv && s.q === q) || null, escolhido = t => servicoDoDia(t, 'frete') || servicoDoDia(t, 'resgate');
const prazo = n => n <= 1 ? 'some depois da próxima corrida' : `fica mais ${n} corridas`;
// como cada serviço se chama no cartão; g = só para gigante
const rotulo = s => s.favor ? 'Favor para seu Osório' : s.q === 'resgate' ? s.g ? 'Socorro pesado' : 'Chamado de resgate' : s.g ? 'Carga especial' : TIPO[s.tipo], titulo = s => s.q === 'resgate' ? s.g ? `${s.nome} carregado fechou a estrada` : s.nome + ' atolado' : bonito(s.nome);
const nomes = l => l.map(id => JIPES.find(j => j.id === id).nome).join(', ').replace(/, ([^,]*)$/, ' ou $1'), quais = s => s.g ? nomes(GIGANTES.filter(id => s.q === 'resgate' || levaEspecial(id, s))) : CLASSE[s.classe];
const tons = N => (N / 9810).toFixed(1).replace('.', ',');
const detalhe = s => s.q === 'frete' ? [s.tipo === 'pessoas' ? '' : peso(s.kg), ...exige(s)].filter(Boolean).join(', ') : `${s.g ? `Leva ${s.com.nome}, ` : ''}${peso(s.kg)}${s.g ? ' ao todo' : ''}, pede ${tons(s.forca)} t de puxada`;
const seuGuincho = (t, s) => { const k = daConta(t, s, esp); if (s.g && !esp.guincho.forca) return 'Precisa de guincho na frente.'; return k === 'guincho' ? 'O seu guincho dá conta.' : k === 'cava' ? 'O seu guincho só tira se você cavar antes.' : k === 'cinta' ? 'O seu tira na cinta, com jeito.' : esp.guinchado ? `O seu guincho não chega lá${esp.patesca ? '.' : ': patesca dobra a força.'}` : 'O seu está sem guincho para isso.'; };
const cartaoServicos = t => {
  if (!oficina.meu(base)) return ''; const l = ofertas(t), sel = escolhido(t), fora = doQuadro(t);
  if (fora?.favor && !l.length) return `<div class="fretes"><h3>${rotulo(fora)}</h3><p>${FV.daVezF(oficina.d).tit}. O ${base.nome} não tem lugar para isso.</p></div>`;
  if (!l.length) return fora ? `<div class="fretes"><h3>${fora.g ? rotulo(fora) : `Frete só de ${CLASSE[fora.classe]}`}</h3><p>${titulo(fora)}, ${real(fora.valor)}. ${fora.g ? `É serviço para ${quais(fora)}. ` : ''}${quemFaz(oficina.d, fora, oficina.d.meus).length ? `Você tem ${fora.g ? 'um' : CLASSE[fora.classe]} na garagem: troque de veículo no menu.` : `${bonito(prazo(fora.dias))}.`}</p></div>` : '';
  return `<div class="fretes" role="group" aria-label="Serviços nesta trilha"><h3>${l[0].favor ? FV.daVezF(oficina.d).tit : oficina.d.livre ? 'Levar um serviço?' : `Tem serviço aqui${l[0].urgente ? ' <em>com pressa, paga mais</em>' : ''}`}</h3>${l.map(f => `<button data-f="${f.chave}" aria-pressed="${f.chave === sel?.chave}"><i>${rotulo(f)}</i><b>${titulo(f)}</b><strong>${oficina.d.livre || f.favor ? '' : real(f.valor)}</strong><span>${detalhe(f)}${f.q === 'resgate' ? `. ${seuGuincho(t, f)}` : ''}</span></button>`).join('')}<p>${l[0].favor ? `${FV.daVezF(oficina.d).como} ${l[0].chave === sel?.chave ? 'Já aceito.' : 'Toque para aceitar.'}` : oficina.d.livre ? 'No modo livre é só por diversão.' : `Toque para aceitar. ${bonito(prazo(l[0].dias))}.`}</p></div>`;
};
const junta = l => l.join(', ').replace(/, ([^,]*)$/, ' e $1');
const avisoPreparo = t => { const g = degrau(t); if (!g) return ''; const f = oficina.meu(base) ? falta(t, esp) : null; return `<span class="prep"><b>${g > 2 ? 'Sem trator: atolou, acabou.' : `O trator só volta ${limite(t)} vezes.`}</b> Pede ${pede(t)}.${!f ? '' : f.length ? ` No seu falta ${junta(f)}.` : ' O seu está pronto.'}</span>`; };
const selo = s => s?.favor ? `<span class="ped">Favor para seu Osório: ${baixa1(FV.daVezF(oficina.d).tit)}</span>` : s ? `<span class="ped">${s.g ? `${rotulo(s)}: ${s.nome}` : s.q === 'resgate' ? `Resgate: ${s.nome}` : `Frete${s.serve ? '' : ' de ' + CLASSE[s.classe]}: ${s.nome}`}, ${real(s.valor)}</span>` : '';
const seloA = t => { const a = achadoEm(t); return a?.oculto ? '' : a?.pedaco ? `<span class="ped ach">Pedaço da Blazer: ${a.nome}, ${a.preco ? real(a.preco) : 'já pago, falta trazer'}</span>` : a?.conversa ? `<span class="ped ach">No galpão da fazenda: ${a.nome}, e o dono não vende</span>` : a?.resgate ? `<span class="ped ach">${a.resgate === 'acude' ? 'Afundada no açude' : 'Abandonado no mato'}: ${a.nome}, ${a.preco ? `${real(a.preco)} para tirar de lá` : 'já pago, falta trazer'}</span>` : a ? `<span class="ped ach">Achado de rancho: ${a.nome}, ${a.preco ? `${real(a.preco)} no estado. ${bonito(prazo(a.dias))}` : 'já pago, falta trazer no cambão'}</span>` : ''; };
const chao = t => { const e = estradaHoje(t), c = [ES.conta(t, e), e?.paga >= 0.04 ? `Paga ${Math.round(e.paga * 100)}% a mais.` : ''].filter(Boolean).join(' '); return c ? `<span class="chao${e.ruim > 0.45 ? ' ruim' : ''}">${c}</span>` : ''; };
const cartao = t => {
  const d = oficina.d, r = recordes[t.id], ab = acesso(t), sel = t.id === escolha.trilha, e = d.est[t.id] || 0;
  const canto = !ab ? aberta(t, d.est) ? `Abre no nível ${N.MONSTRO}` : `Abre com ★ ${t.estrelas}` : d.livre ? (r ? relogio(r.t) : t.nivel) : `${t.nivel} <em aria-label="${e} de 3 estrelas">${'★'.repeat(e)}${'☆'.repeat(3 - e)}</em>`;
  return `<button role="radio" data-t="${t.id}" aria-checked="${t.id === escolha.trilha}" class="${ab ? '' : 'fechada'}${t.monstro ? ' monstro' : ''}"><b>${t.nome}</b><span class="n">${canto}</span><p>${t.desc}${r ? ` Seu melhor: ${relogio(r.t)}${r.m ? ', ' + r.m : ''}.` : ` Ouro em ${relogio(t.medalhas[0])}.`}${d.livre ? '' : ` Paga ${real(t.premio)}${d.feitas[t.id] ? '' : `, mais ${real(daEstreia(t))} na primeira vez`}.`}${avisoPreparo(t)}</p>${ab ? chao(t) : ''}${ab && !d.livre ? seloA(t) : ''}${ab && !d.livre && d.rival?.t === t.id ? `<span class="ped ach">Duelo com ${TU.quem(d.rival.id).nome}: aceite em Encontros</span>` : ''}${ab && !d.livre && d.defesa?.t === t.id ? '<span class="ped ach">Chamado da Defesa Civil: atenda em Serviços</span>' : ''}${ab && !sel && !d.livre ? selo(doQuadro(t)) : ''}</button>${ab && sel ? cartaoServicos(t) : ''}`;
};
const mapa = new Mapa(TRILHAS.find(t => t.id === escolha.trilha).uf, cartao, () => { const l = TRILHAS.filter(t => t.uf === mapa.uf); if (l.length && !l.some(t => t.id === escolha.trilha)) escolha.trilha = l[0].id; desenhaMapa(); });
function desenhaMapa() {
  mapa.desenha(oficina.d.livre ? [] : oficina.d.quadro || []); $('mpCeu').textContent = oficina.d.livre || !Object.keys(oficina.d.feitas).length ? '' : ES.tempo(mapa.uf, oficina.d.n); const g = $('largar'), t = TRILHAS.find(t => t.id === escolha.trilha), n = t.estrelas - total(oficina.d.est), tem = oficina.meu(base); g.hidden = !pronto(mapa.uf);
  const morto = tem && !oficina.anda(base); g.disabled = tem && !acesso(t); g.textContent = !tem ? 'Comprar um jipe na loja' : morto ? oficina.emRevisao(base) ? 'Na revisão: ir à oficina' : oficina.emObra(base) || oficina.naOficina(base) ? 'Em obra: ir à oficina' : 'Sem motor: ir à oficina' : acesso(t) ? (servicoDoDia(t, 'frete') ? 'Carregar e entrar' : servicoDoDia(t, 'resgate') ? 'Atender o chamado' : 'Entrar na trilha') : n < 1 ? `Abre no nível ${N.MONSTRO}, ${N.NIVEIS[N.MONSTRO - 1].nome}` : n === 1 ? 'Falta 1 estrela' : `Faltam ${n} estrelas`;
}
function desenhaMenu() {
  const d = oficina.d, meu = oficina.meu(base), js = oficina.jipes, n = oficina.soltas().reduce((s, q) => s + q.n, 0), S = (i, t, forte) => { $(i).querySelector('span').textContent = t; $(i).classList.toggle('forte', !!forte); };
  document.querySelectorAll('#modo button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.m === 'livre') === d.livre));
  $('caixa').hidden = d.livre; $('caixa').innerHTML = `<b>${real(d.din)}</b><span>★ ${total(d.est)} de ${TRILHAS.length * 3}</span>`;
  $('abreNv').hidden = d.livre; if (!d.livre) { const a = N.andamento(d.xp); $('abreNv').innerHTML = `<b>Nível ${a.n}, ${a.nome}</b><span>${a.falta ? `Faltam ${a.falta.toLocaleString('pt-BR')}` : 'O mais alto'}</span>${barra(a.k)}`; }
  if (modelo) modelo.grupo.visible = meu; $('jipeAtual').classList.toggle('so', js.length < 2);
  $('jNome').textContent = meu ? esp.nome : 'Garagem vazia'; $('jipeDesc').textContent = meu ? `${Math.round(esp.numeros.cv)} cv, ${esp.numeros.kgfm.toFixed(1).replace('.', ',')} kgfm, ${Math.round(esp.numeros.massa).toLocaleString('pt-BR')} kg, pneu de ${Math.round(esp.pn?.d || oficina.abreChave('pneu:' + esp.m.pneu).p.d)}"` : `Você tem ${real(d.din)}. Compre o primeiro jipe na loja.`;
  S('abreMapa', `${new Set(TRILHAS.map(t => t.uf)).size} estados, ${d.livre ? TRILHAS.length + ' trilhas' : `${TRILHAS.filter(acesso).length} de ${TRILHAS.length} trilhas abertas`}`, meu);
  { const n = d.livre ? 0 : (d.quadro || []).filter(i => quemFaz(d, servicoDe(d, TRILHAS.find(t => t.id === i.t), escolha.jipe), queAndam()).length).length; S('abreServ', d.livre ? 'Treino da Defesa Civil' : FV.podeUltimo(d) ? 'Os bombeiros querem falar com você' : d.defesa ? 'A Defesa Civil está chamando' : FV.daVezF(d) ? `Seu Osório: ${baixa1(FV.daVezF(d).tit)}` : (n ? `${n} para os seus veículos` : 'Nada para os seus veículos agora') + (N.proximaCarta(d) ? ', e prova de carteira' : '')); $('abreServ').classList.toggle('chama', !d.livre && (!!d.defesa || FV.podeUltimo(d))); $('abreServ').disabled = !meu; }
  const morto = meu && !oficina.anda(base);
  { const E = d.livre ? 4 : PROVAS.filter(p => data(p, d.n).aberta).length; S('abreEnc', d.livre ? 'Provas e duelos, sem dinheiro' : d.rival ? `${TU.quem(d.rival.id).nome} te desafiou` : serieAgora()?.espera === 0 ? 'Zé Bruno e o Bronco, em melhor de três' : `Desafio da semana e ${E} provas`); $('abreEnc').classList.toggle('chama', !d.livre && !!d.rival); $('abreEnc').disabled = !meu || morto; }
  if (morto) $('jipeDesc').textContent = oficina.naOficina(base) || oficina.emRevisao(base) ? `Na oficina: ${etapaDe(base)}` : oficina.emObra(base) ? 'Ainda em obra. Só anda depois de terminar todas as etapas na oficina.' : 'Achado de rancho: ainda sem motor. Restaure na oficina para andar.'; else if (meu && oficina.placaPreta(base)) $('jipeDesc').textContent += '. Placa preta';
  desenhaPortaExp(meu, morto); desenhaPortaClube();
  S('abreLoja', d.livre ? 'No modo livre tudo já é seu' : 'Veículos, peças e acessórios', !meu); $('abreLoja').disabled = $('ofLoja').hidden = d.livre; $('abreOf').disabled = !meu;
  const obra = d.livre ? null : Object.entries({ ...d.serv, ...d.obra }).sort((a, b) => a[1].falta - b[1].falta)[0], jo = obra && JIPES.find(j => j.id === obra[0]); S('abreOf', d.livre ? 'Monte com qualquer peça' : jo ? `${oficina.nome(jo)}: ${etapaDe(jo)}` : n ? `Montar e ver o galpão: ${n} ${n > 1 ? 'peças guardadas' : 'peça guardada'}` : 'Montar e ver o galpão'); if (expd()) { for (const i of ['abreMapa', 'abreClube', 'abreServ', 'abreEnc', 'abreLoja', 'abreOf']) { S(i, 'Na volta da expedição'); $(i).disabled = true; } } else $('abreMapa').disabled = false; desenhaMapa();
}
// ---- quadro de serviços: tudo o que está aberto agora, e em qual trilha
let filtro = 'meus'; const queAndam = () => oficina.d.meus.filter(i => funciona(oficina.d, i));
function desenhaServicos() {
  $('svFiltro').hidden = oficina.d.livre; if (oficina.d.livre) { $('svDiz').textContent = 'Fretes e resgates são da carreira; aqui eles se escolhem direto na trilha. A Defesa Civil treina com quem quiser.'; $('svLista').innerHTML = cartaoDefesa(); return; }
  const d = oficina.d, l = d.quadro.map(i => { const t = TRILHAS.find(q => q.id === i.t); return { t, s: servicoDe(d, t, escolha.jipe) }; }).map(q => ({ ...q, com: quemFaz(d, q.s, queAndam()) })), faz = l.filter(q => q.com.length), mostra = (filtro === 'meus' ? faz : l).sort((a, b) => (b.s.g || 0) - (a.s.g || 0) || (b.s.q === 'resgate') - (a.s.q === 'resgate') || a.s.dias - b.s.dias);
  $('svDiz').textContent = `Aparecem em algumas trilhas e somem com o tempo. A cada corrida o quadro muda.`; document.querySelectorAll('#svFiltro button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.q === filtro); b.querySelector('span').textContent = b.dataset.q === 'meus' ? faz.length : l.length; });
  $('svLista').innerHTML = cartaoAcervo() + cartaoCacada() + cartaoUltimo() + cartaoDefesa() + cartaoFavor() + cartaoLeilao() + cartaoCarta() + (mostra.map(({ t, s, com }) => `<button data-t="${t.id}" data-f="${s.chave}" class="${s.q}${s.g ? ' g' : ''}${com.length ? '' : ' fora'}"><i>${s.q === 'resgate' || s.g ? rotulo(s) : `Frete de ${CLASSE[s.classe]}`}${s.urgente ? ', com pressa' : ''}</i><b>${titulo(s)}</b><strong>${real(s.valor)}</strong><span>${t.nome}, ${t.uf}. ${t.nivel}${d.feitas[t.id] ? ', você já fez' : ', trilha nova para você'}.</span><span>${[detalhe(s), prazo(s.dias)].filter(Boolean).map(bonito).join('. ')}.${com.length ? com.includes(escolha.jipe) ? '' : ` Vai de ${JIPES.find(j => j.id === com[0]).nome}.` : ` Precisa de ${quais(s)}.`}</span></button>`).join('') || '<p>Nenhum frete nem resgate para os seus veículos agora. Faça uma corrida e olhe de novo.</p>');
}
$('servicos').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; som.liga(); if (b.id === 'svSai') { vai('menu'); $('abreServ').focus(); return; } if (b.dataset.q) { filtro = b.dataset.q; desenhaServicos(); $('svLista').scrollTop = 0; return; } if (b.dataset.defesa) return entraDefesa(b.dataset.defesa); if (b.dataset.ultimo) return entraUltimo(); if (b.dataset.favor) return aceitaFavor(); if (b.dataset.leilao) return vaiLeilao(); if (b.dataset.acervo) return premiaAcervo(); if (b.dataset.carta) return entraExame(b.dataset.carta); if (b.dataset.caca) return vaiCacada(b.dataset.caca); if (!b.dataset.t) return;
  const t = TRILHAS.find(q => q.id === b.dataset.t), com = quemFaz(oficina.d, servicoDe(oficina.d, t, escolha.jipe), queAndam()); if (com.length && !com.includes(escolha.jipe)) { escolha.jipe = com[0]; abreJipe(); posiciona(); }
  escolha.trilha = t.id; escolha.serv = b.dataset.f; guarda.poe('escolha', escolha); mapa.uf = t.uf; vai('mapa'); $('trilhas').querySelector('[aria-checked=true]')?.scrollIntoView({ block: 'start' });
});
let semCheia = false; // quem saiu da tela cheia não é posto de volta à força
const espera = f => { $('carga').classList.remove('sai'); setTimeout(() => { f(); render.compile(mundo.cena, cam); $('carga').classList.add('sai'); }, 40); };
$('menu').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; som.liga();
  if (b.dataset.m) { oficina.d.livre = b.dataset.m === 'livre'; oficina.salva(); if (!oficina.meu(base) && oficina.d.meus.length) escolha.jipe = oficina.d.meus[0]; if (!acesso(TRILHAS.find(t => t.id === escolha.trilha))) escolha.trilha = 'rancho'; guarda.poe('escolha', escolha); abreJipe(); posiciona(); desenhaMenu(); return; }
  if (b.id === 'jAnt' || b.id === 'jProx') { const l = oficina.jipes, i = l.indexOf(base); escolha.jipe = l[(i + (b.id === 'jProx' ? 1 : l.length - 1)) % l.length].id; guarda.poe('escolha', escolha); abreJipe(); posiciona(); desenhaMenu(); return; }
  if (b.id === 'abreMapa') { vai('mapa'); $('trilhas').querySelector('[aria-checked=true]')?.scrollIntoView({ block: 'center' }); } if (b.id === 'abreLoja') vai('loja', oficina.d.meus.length ? undefined : 'jipes'); if (b.id === 'abreOf') vai('oficina'); if (b.id === 'abreServ') { vai('servicos'); $('svSai').focus(); } if (b.id === 'abreClube') { vai('clube'); $('clSai').focus(); } if (b.id === 'abreEnc') { vai('encontros'); $('enSai').focus(); } if (b.id === 'abreExp') { if (expd()) retoma(); else { vai('expedicao'); $('exSai').focus(); } }
});
$('mapa').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; som.liga(); if (b.id === 'mpSai') { vai('menu'); $('abreMapa').focus(); return; }
  if (b.dataset.t) { escolha.trilha = b.dataset.t; guarda.poe('escolha', escolha); desenhaMapa(); document.querySelector(`#trilhas [data-t="${b.dataset.t}"]`)?.focus({ preventScroll: true }); }
  if (b.dataset.f) { escolha.serv = escolha.serv === b.dataset.f ? null : b.dataset.f; guarda.poe('escolha', escolha); desenhaMapa(); document.querySelector(`#trilhas [data-f="${b.dataset.f}"]`)?.focus({ preventScroll: true }); }
  if (b.id === 'largar' && !oficina.meu(base)) return vai('loja', 'jipes');
  if (b.id === 'largar' && !oficina.anda(base)) return vai('oficina');
  if (b.id === 'largar') { if (ehToque && !semCheia) cheia(true); guarda.poe('escolha', escolha); if (def.id === escolha.trilha && !terreno.usado && def.dia === oficina.d.n && def.chamado === servicoDoDia(def, 'resgate')?.chave && def.achado === marcaA(achadoEm(def))) comeca(); else espera(() => { abreTrilha(); comeca(); }); }
});
addEventListener('keydown', e => { if (e.code !== 'Escape' || estado !== 'menu') return; if (naOficina()) vai('menu'); else if (!$('expedicao').hidden) $('exSai').click(); else if (!$('semana').hidden) $('seSai').click(); else if (!$('servicos').hidden || !$('encontros').hidden || !$('clube').hidden) vai('menu'); else if (!$('mapa').hidden) $('mpSai').click(); });
let rotaE = () => 0;
function montaRota() {
  const a = terreno.largada, L = terreno.chegada - a;
  // perfil do morro: mostra as ladeiras que faltam, sem entregar cada obstáculo
  const N = 90, e = Array.from({ length: N + 1 }, (_, k) => terreno.E[Math.round((a + L * k / N) / DZ)]), mi = Math.min(...e), am = Math.max(...e) - mi || 1, d = 'M0 40' + e.map((y, k) => `L${(k / N * 300).toFixed(1)} ${(34 - (y - mi) / am * 30).toFixed(1)}`).join('') + 'L300 40Z';
  $('morro').innerHTML = `<path d="${d}"/>`; $('feito').innerHTML = `<svg viewBox="0 0 300 40" preserveAspectRatio="none"><path d="${d}"/></svg>`; rotaE = p => { const k = Math.min(N, p * N), i = Math.min(N - 1, k | 0); return (34 - (lerp(e[i], e[i + 1], k - i) - mi) / am * 30) / 40; };
}

// ---- corrida ---------------------------------------------------------------
function comeca() {
  if (terreno.usado) abreTrilha(); abreJipe(true); terreno.usado = true; if (prova?.estrago) jipe.leva(prova.estrago); if (viagem?.est) jipe.leva(viagem.est);
  camModo = camModo === 2 ? 0 : camModo; posiciona(); modelo.suj.value = modelo.sujRoda.value = 0;
  corrida = { t: 0, multa: 0, guinchos: 0, resgates: 0, quebras: 0, partes: [], extras: [], furos: 0, tombo: 0, carga: esp.frete ? new Carga(esp.frete) : null, nq: jipe.quebras.length, np: 0, arvores: 0, volta: terreno.largada - 1, preso: 0, dito: {}, ocupado: 0, valendo: false };
  $('cargaP').hidden = !corrida.carga; $('tanqueP').hidden = !viagem; if (viagem) corrida.zmax = 0;
  cenas = new Cenas(mundo, terreno, { jipe: () => jipe, esp: () => esp, corrida: () => corrida, ctrl: () => ctrl, part: () => part, livre: () => oficina.d.livre, compra: compraAchado, conversa, noCambao, assume, fumaca, mKit: () => modelo.mKit, pegaPeca, toque: () => ehToque, fala, ocupa, som, semGPS: on => document.body.classList.toggle('semgps', on), farol: k => { modelo.farol.intensity = Math.max(modelo.farol.intensity, 2.2 * 60 * esp.luz * k * k); modelo.M.farol.emissiveIntensity = Math.max(modelo.M.farol.emissiveIntensity, 2.5 * k); modelo.M.lente.emissiveIntensity = Math.max(modelo.M.lente.emissiveIntensity, 1.6 * k); } }); $('bEvento').hidden = $('bEvento2').hidden = $('puxao').hidden = true;
  if (duelo?.acabou) duelo = null; if (duelo) duelo.cena = new Duelo(cenas, duelo.D, TU.tempoDele(def, duelo.D.cat, duelo.v, duelo.D.final, TU.seuRitmo(oficina.d, duelo.D.cat, recordes))); $('ele').hidden = !duelo; document.body.classList.toggle('duelo', !!duelo); if (defesa?.acabou) defesa = null; if (defesa) montaDefesa(); $('fNivel').hidden = true; montaComboio();
  $('mapa').hidden = $('servicos').hidden = $('encontros').hidden = $('expedicao').hidden = $('clube').hidden = $('semana').hidden = $('pouso').hidden = true; document.body.className = 'jogo' + (ehToque ? ' toque' : '') + (jipe.manual ? ' manual' : ''); botoes(); tiraPranchas(); mais(false); estado = 'jogo'; nit.larga(performance.now()); solta(); atualizaFerr();
  fala((ehToque ? 'Bora! Arraste o volante e pise no gás.' : 'Bora! W acelera, A e D viram.') + (esp.frete ? ` Vai ${esp.frete.nome}${esp.frete.tipo === 'pessoas' ? '' : ': ' + peso(esp.frete.kg)}.` : '') + (cenas.clube ? ` Vai junto: ${junta(cenas.clube.gente.map(s => s.nome))}.` : '') + (def.chamado ? ' Tem gente atolada esperando você no caminho.' : '') + (cenas.achado?.oficina && !cenas.achado.pedaco ? ' A mecânica fica no meio desta trilha: para lá e compra a peça.' : '') + (def.achado && !prova && !cenas.achado?.oculto && !cenas.achado?.pedaco ? (cenas.achado?.acude ? ' Dizem que tem uma picape americana afundada num açude mais para a frente.' : cenas.achado?.conversa ? ' Dizem que numa fazenda aqui tem uma Scout guardada num galpão.' : cenas.achado?.resgate ? ' Dizem que tem um caminhão largado no mato mais para a frente.' : ' Dizem que tem carro antigo num rancho mais para a frente.') : '') + (cenas.achado?.pedaco ? ` ${cenas.achado.pedaco === 'casco' ? 'O casco' : cenas.achado.pedaco === 'motor' ? 'O motor' : 'A capota'} da Blazer está no meio desta trilha.` : '') + (def.monstro ? ' Aqui não tem trator: atolou, acabou.' : degrau(def) ? ` O trator só volta ${trator()} vezes.` : ''), esp.frete || def.chamado || def.achado || degrau(def) ? 7 : 5); if (viagem) fala(`Etapa ${viagem.etapa + 1} de ${viagem.n}: ${def.nome}. ${Math.round(viagem.tanque)} litros no tanque${viagem.galoes ? ` e ${viagem.galoes} ${viagem.galoes > 1 ? 'galões' : 'galão'}` : ', sem galão'}.${viagem.est?.quebras.length ? ' O que não foi consertado continua quebrado.' : ''}`, 7); if (duelo) fala(`${TU.diz(duelo.D.id, 'larga')} ${duelo.D.serie ? `Corrida ${duelo.D.serie} da melhor de três.` : duelo.D.final ? 'O carro está na mesa.' : ''} Quem larga na frente sai ${VANT} segundos antes: vale o tempo.`, 6.5); if (defesa?.ultimo) fala(`A Dodge é sua por hoje. Primeiro os remédios no posto, depois a gente ilhada. A água fecha a estrada em ${relogio(def.defesa.T)}.`, 7.5); else if (defesa) fala(`Defesa Civil: primeiro os remédios no posto, depois a gente ilhada. A água fecha a estrada em ${relogio(def.defesa.T)}.`, 7.5); if (prova) comecaProva(); else $('prova').hidden = !duelo && !defesa && !exame;
}
// achado de rancho: paga na hora; se não chegar com ele, o carro já é seu e espera no rancho
function compraAchado(e) {
  const d = oficina.d; if (e.resgate) { if (d.din < e.preco) { fala(`Faltam ${real(e.preco - d.din)}. Ele está aí faz anos: espera você juntar.`, 5); return false; } d.din -= e.preco; (d.perdidos ||= {})[e.v] = 1; oficina.salva(); som.nota([523, 659, 784]); return true; }
  if (d.din < e.preco) { fala(`Faltam ${real(e.preco - d.din)}. O dono espera ${d.achado.ate - d.n > 1 ? `mais ${d.achado.ate - d.n} corridas` : 'só até a próxima corrida'}.`, 5); return false; }
  d.din -= e.preco; d.achado.pago = 1; oficina.salva(); som.nota([523, 659, 784]); return true;
}
function noCambao(e) {
  if (!e.contou) { e.contou = 1; const falta = 1 - (jipe.p[2] - terreno.largada) / (terreno.chegada - terreno.largada), mais = Math.round(45 + def.medalhas[0] * 0.5 * falta); def.medalhas = def.medalhas.map(m => m + mais); fala(`Preso! Agora é levar o ${e.nome} até o fim: ${peso(e.j.e.massa)} puxando para trás. A meta ganhou ${mais} segundos.`, 6.5); } else fala('Preso outra vez. Vai com calma.', 3);
}
// caminhão abandonado pegou: troca de volante no meio da trilha. O que veio some da cena no mesmo corte de câmera
function assume(e) {
  jipe.guincho = null; tiraPranchas(); mundo.cena.remove(modelo.grupo, modelo.cabo, modelo.cinta); modelo.descarta();
  base = JIPES.find(j => j.id === e.v); jipe = e.j; esp = jipe.e; modelo = e.modelo; modelo.corpo.add(modelo.farol, modelo.farol.target); acendeModelo(); modelo.piloto.visible = modelo.zeca.visible = true; if (e.barra) e.barra.visible = false;
  jipe.manual = guarda.le('manual', false); jipe.libras = esp.cam ? 40 : 25; esp.fumaca = Math.max(esp.fumaca || 0, 0.7); som.mostra(esp); corrida.assumiu = e; corrida.nq = jipe.quebras.length; corrida.volta = jipe.p[2]; botoes(); atualizaFerr();
  const falta = 1 - (jipe.p[2] - terreno.largada) / (terreno.chegada - terreno.largada), mais = Math.round(60 + def.medalhas[0] * 1.1 * falta); def.medalhas = def.medalhas.map(m => m + mais);
  fala(`Agora você está no ${e.nome}: metade da força, freio no fim e sem guincho. Leva ele até a chegada. Um amigo vai atrás com o seu carro.`, 8);
}
// diesel velho queimando: baforada escura na descarga
function fumaca(j, k) { const P = j.mundo(-(j.e.larg / 2) + 0.2, 0.9, 0.3); part.solta(k * 1.2, () => ({ x: P[0], y: P[1], z: P[2], vx: (Math.random() - 0.5) * 0.9, vy: 1.1 + Math.random() * 1.2, vz: (Math.random() - 0.5) * 0.9, tam: 0.22 + Math.random() * 0.2, cor: [0.05, 0.048, 0.045], a: 0.42, vida: 1.9, g: -0.5, cresce: 1.3 })); }
// a peça subiu no carro: pesa na hora, no resto da trilha e nos dias que faltam. Quem guarda que ela veio é o fim da etapa
function pegaPeca() {
  const pd = cenas.achado; if (pd?.pedaco) { Object.assign(esp, comPeca(esp, pd)); corrida.peca = 1; modelo.levaCarga(esp.bagagem); som.nota([523, 659, 784]); return fala(`“${pd.fala}” Mais ${pd.kg} quilos no carro: agora é levar até o fim da trilha.`, 7); }
  const x = viagem, b = buscaDe(x.busca.v, x.busca.et), n = EX.carregado(monta(base, x.m), { ...x, busca: { ...x.busca, tem: 1 } }); for (const k of ['massa', 'mola', 'folga0', 'numeros', 'bagagem']) esp[k] = n[k]; corrida.peca = 1; modelo.levaCarga(esp.bagagem); som.nota([523, 659, 784]);
  fala(`“${b.fala}” Mais ${b.kg} quilos no carro: agora é levar para casa.`, 7);
}
// ---- a foto do Cherokee Chief: comparar com o lugar em que se está, em qualquer trilha comum
// uma conversa de verdade: o retrato, a fala e o que fazer depois
let depois = null; function conta1({ cara, tit, voz, diz, ok = 'Continuar', faz }) { $('prCara').innerHTML = cara; $('prTit').textContent = tit; $('prVoz').innerHTML = voz.map(v => `<p>“${v}”</p>`).join(''); $('prDiz').textContent = diz; $('prOk').textContent = ok; depois = faz; if (estado === 'jogo') { estado = 'pausa'; solta(); } $('prosa').showModal(); }
$('prOk').onclick = () => $('prosa').close(); $('prosa').addEventListener('close', () => { if (estado === 'pausa') { estado = 'jogo'; nit.larga(performance.now()); } const f = depois; depois = null; f?.(); });
function conversa() {
  const d = oficina.d; if (!d.favor) { d.favor = { n: 0 }; oficina.salva(); } const F = FV.daVezF(d);
  conta1({ cara: TU.retrato(FV.OSORIO), tit: 'Seu Osório', voz: FV.CONVERSA, diz: `O primeiro pedido já está em Serviços: ${baixa1(F.tit)}. Termine esta trilha e olhe lá.`, ok: 'Combinado' });
}
const comFoto = () => { const d = oficina.d; return !d.livre && d.foto?.leva && !d.foto.achou && !d.meus.includes(FOTO.v) && !prova && !viagem && !duelo && !defesa && !exame; };
function acaoFoto() { return comFoto() && Math.abs(jipe.frente) < 0.6 ? ['Comparar com a foto', abreFoto] : null; }
function abreFoto() {
  const t = TRILHAS.find(q => q.id === def.id), d = oficina.d, n = verso(d).length, r = compara(d, t, jipe.p[2], t.id === FOTO.t ? cenas.achado?.z ?? vaga(t) : 0), nova = verso(d).length > n; oficina.salva();
  $('ftImg').src = RETRATO; $('ftVerso').innerHTML = verso(d).map((l, i, L) => `<span${nova && i === L.length - 1 ? ' class="nova"' : ''}>${l}</span>`).join(' ') + (faltaLer(d) ? ' <i>O resto está apagado.</i>' : ''); $('ftDiz').textContent = r.diz + (nova ? ' Com o sol de lado, deu para ler mais uma linha atrás da foto.' : ''); $('ftDiz').dataset.calor = r.calor;
  const achou = r.calor === 4 && cenas.achado?.oculto; $('ftOk').textContent = achou ? 'Passar o facão no cipó' : 'Guardar e seguir'; $('ftOk').onclick = () => { $('foto').close(); if (achou) passaFacao(); }; estado = 'pausa'; solta(); $('foto').showModal(); if (r.calor === 4) som.nota([523, 659, 784]);
}
function passaFacao() { const e = cenas.achado, f = fotoDe(oficina.d); f.achou = true; f.leva = false; oficina.salva(); e.cortando = e.dura = 14; ocupa(14, 'Facão no cipó, e o monte vai virando carro…', () => { e.oculto = 0; e.dono.visible = true; def.achado = marcaA(e); }); }
$('foto').addEventListener('close', () => { if (estado === 'pausa') { estado = 'jogo'; nit.larga(performance.now()); } });
function menu() { if (prova) largaProva(); const saiu = largaDuelo(), deixou = largaDefesa(); largaViagem(); largaExame(); estado = 'menu'; jipe.guincho = null; $('pausa').close(); $('foto').close(); $('fim').close(); document.body.className = 'menu'; espera(() => { abreTrilha(); abreJipe(); posiciona(); desenhaMenu(); if (saiu) { vai('encontros'); $('enDiz').textContent = saiu; } if (deixou) { vai('servicos'); $('svDiz').textContent = deixou; } novidade(); }); }
function pausa() { if (estado !== 'jogo') return; estado = 'pausa'; solta(); $('somb').textContent = 'Som: ' + (som.mudo ? 'desligado' : 'ligado'); $('imag').textContent = 'Imagem: ' + DIZ[nit.modo]; $('pausa').showModal(); }
$('pausa').addEventListener('close', () => { if (estado === 'pausa') { estado = 'jogo'; nit.larga(performance.now()); } });
$('cont').onclick = () => $('pausa').close(); $('sair').onclick = menu; $('bPausa').onclick = pausa;
$('denovo').onclick = () => { if (viagem) { $('pausa').close(); fala('Na viagem não tem recomeço. Se sair, você volta para o começo da etapa com o carro do jeito que está.', 5); return; } if (emDefesa()) { $('pausa').close(); fala('Emergência não tem recomeço. Sair agora é passar o chamado para outra equipe.', 4.5); return; } if (emDuelo()) { $('pausa').close(); fala('Duelo não tem recomeço. Sair agora é perder a aposta.', 4); return; } if (prova && !naSemana()) { $('pausa').close(); fala('Na prova não tem recomeço. Para largar mão, é Sair.', 4); return; } estado = 'x'; $('pausa').close(); espera(comeca); };
$('imag').onclick = () => { nit.troca(MODOS[(MODOS.indexOf(nit.modo) + 1) % MODOS.length]); guarda.poe('imagem', nit.modo); nit.larga(performance.now()); aplicaNitidez(); $('imag').textContent = 'Imagem: ' + DIZ[nit.modo]; };
$('somb').onclick = () => { $('somb').textContent = 'Som: ' + (som.alterna() ? 'desligado' : 'ligado'); };
$('fDe').onclick = () => { if (prova || viagem) return; estado = 'x'; $('fim').close(); espera(comeca); }; $('fMenu').onclick = () => { const p = !!prova || !!duelo, q = !!defesa || !!exame, s = naSemana(); menu(); if (p || q) setTimeout(() => vai(s ? 'semana' : q ? 'servicos' : 'encontros'), 80); }; $('fFrete').onclick = () => { menu(); setTimeout(() => vai('servicos'), 80); };
const seguinte = () => { const t = TRILHAS[(TRILHAS.findIndex(t => t.id === def.id) + 1) % TRILHAS.length]; return acesso(t) ? t : null; };
$('fProx').onclick = () => { if (viagem) return segueV?.(); if (exame) { exame.acabou = false; estado = 'x'; $('fim').close(); return espera(comeca); } if (prova) return prova.acabou ? undefined : prova.segue?.(); escolha.trilha = seguinte().id; guarda.poe('escolha', escolha); estado = 'x'; $('fim').close(); espera(() => { abreTrilha(); abreJipe(); comeca(); }); };
$('fim').addEventListener('cancel', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { pausa(); som.x?.suspend(); } else som.x?.resume(); });

function termina() {
  if (exame) return fimDoExame(true); rodou();
  if (viagem) return fimDaPerna(false); if (prova) return fimDaEtapa(); fimDuelo(true); fimDefesa(true);
  estado = 'fim'; const t = corrida.t + corrida.multa, m = medalhaDe(def, t, corrida.resgates, corrida.quebras), ant = recordes[def.id], fr = corrida.carga && !defesa && acerto(esp.frete, corrida.carga.vida, t <= def.medalhas[1]);
  if (!corrida.assumiu && (!ant || t < ant.t)) { recordes[def.id] = { t, jipe: esp.id, m }; guarda.poe('recordes4', recordes); }
  if (!defesa && !def.monstro && !corrida.assumiu) { for (const c of categorias(base, esp)) TU.anotaRitmo(oficina.d, c, def, t); oficina.salva(); }
  const d = oficina.d; let abriu = [], conta = null, achou = '', pedaco = '', caiuP = ''; const doClube = fechaClube(), favor = !defesa && !duelo && (esp.frete?.favor || def.chamado?.startsWith('favor')) ? FV.daVezF(d) : null; let doFavor = '', ganhou = ''; if (favor && fr) fr.texto = fr.texto.replace('Frete:', 'Favor para seu Osório:').replace('Frete recusado', 'Seu Osório não ficou contente');
  if (!d.livre) {
    const ac = cenas.achado, trouxe = ac?.assumido || ac?.pedaco && corrida.peca || cenas.cambao && (ac.resgate ? d.perdidos[ac.v] : d.achado?.pago) ? ac : null; if (fr?.valor && oficina.placaPreta(base)) corrida.extras.push(['Placa preta: fizeram questão do seu carro', Math.round(fr.valor * PLACA / 50) * 50]);
    if (def.estrada?.paga >= 0.04) corrida.extras.push(['Estrada ruim paga mais', Math.round(def.premio * def.estrada.paga / 50) * 50]);
    if (AC.visitas(d) && !defesa && !duelo) corrida.extras.push(['Visitas ao acervo dos importados', AC.visitas(d)]);
    const antes = TRILHAS.filter(acesso); conta = recibo(def, { tempo: t, medalha: m, guinchos: corrida.guinchos, resgates: corrida.resgates, quebras: defesa?.ultimo ? [] : corrida.partes, furos: defesa?.ultimo ? 0 : corrida.furos, tombo: corrida.tombo, extras: corrida.extras }, esp, !d.feitas[def.id], fr); if (def.chamado && !corrida.salvou && !favor) conta.linhas.push(['O resgate ficou para trás, o chamado continua no quadro', 0]);
    { const f = []; if (fr && (fr.valor > 0 || favor && FV.cumpriu(favor, { vida: fr.v, noPrazo: t <= def.medalhas[1] }))) { f.push('frete'); if (fr.v >= 80) d.fez.fre++; } if (corrida.salvou) { f.push('resgate'); d.fez.res++; } if (duelo?.ganhou) f.push('duelo'); if (defesa && (defesa.fim.completo || defesa.M.salvos)) f.push(defesa.fim.completo ? 'chamado' : 'metade'); aprende(N.pontosDe(TRILHAS.find(q => q.id === def.id), { medalha: m, primeira: !d.feitas[def.id], fez: f })); }
    d.feitas[def.id] = (d.feitas[def.id] || 0) + 1; d.est[def.id] = Math.max(d.est[def.id] || 0, estrelasDe(m)); { const p = ES.passou(d, TRILHAS.find(q => q.id === def.id), d.n, esp.massa); if (p) caiuP = `A ponte velha não aguentou o peso do ${esp.nome} e caiu depois que você passou: ${emDias(p)} sem ponte. `; } passaDia(); if ((fr || corrida.salvou) && !favor) feito(d, escolha.serv); if (favor) { if (FV.cumpriu(favor, { salvou: corrida.salvou, vida: fr?.v || 0, noPrazo: t <= def.medalhas[1] })) { const r = FV.entregaFavor(d); doFavor = `Seu Osório: ${favor.fez} ${r.fim ? 'A Scout está na sua oficina. Agora é restaurar. ' : `Favor ${r.n} de ${FV.FAVORES.length} feito, e o próximo já está em Serviços. `}`; if (r.fim) { guardaPerdido(d, FV.SCOUT); ganhou = 'A Scout II é sua!'; } } else doFavor = favor.nao + ' '; } if (trouxe) { if (trouxe.pedaco) { const p = entregaPedaco(d, trouxe.v); pedaco = p.fim ? 'Chegou o último pedaço: a Blazer está inteira na sua oficina. Agora é restaurar. ' : `${bonito(p.q.nome)} chegou na sua oficina. ${p.q.pista}. Falta ${p.segue.nome}. `; if (p.fim) guardaPerdido(d, trouxe.v); } else if (trouxe.resgate) guardaPerdido(d, trouxe.v); else guardaAchado(d); achou = trouxe.pedaco ? '' : trouxe.nome; } renovaQuadro(); oficina.recebe(conta.total); abriu = TRILHAS.filter(q => acesso(q) && !antes.includes(q));
  }
  $('fTit').textContent = m ? `Medalha de ${m}` : corrida.quebras || corrida.resgates ? 'Chegou, mas apanhou' : 'Chegou inteiro'; const prox = MED.indexOf(m) > 0 ? def.medalhas[MED.indexOf(m) - 1] : m ? null : def.medalhas[2];
  $('fMed').textContent = `${def.nome} com o ${esp.nome}.` + (!ant || corrida.assumiu ? '' : t < ant.t ? ` Recorde novo: ${relogio(ant.t - t)} a menos.` : ` Seu melhor é ${relogio(ant.t)}.`) + (m !== 'ouro' && t <= def.medalhas[corrida.resgates ? 1 : 0] ? ` Tempo de ${t <= def.medalhas[0] ? 'ouro' : 'prata'}, mas ${corrida.resgates ? 'com resgate não passa de bronze' : 'com quebra não passa de prata'}.` : prox ? ` Faça ${relogio(prox)} para ${MED[MED.indexOf(m) - 1] || 'bronze'}.` : '') + (fr && !conta ? ` ${fr.texto}.` : '');
  $('fNum').innerHTML = [['Tempo', relogio(t)], ['Guinchadas', corrida.guinchos], ['Resgates', corrida.resgates], ['Quebras', corrida.quebras]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  const val = v => (v < 0 ? '− ' : v ? '+ ' : '') + real(Math.abs(v)); $('fConta').innerHTML = !conta ? '' : `<tbody>${conta.linhas.map(([a, v]) => `<tr${v < 0 ? ' class="gasto"' : ''}><th scope="row">${a}</th><td>${val(v)}</td></tr>`).join('')}</tbody><tfoot><tr><th scope="row">Sobrou para você</th><td>${val(conta.total)}</td></tr>${duelo ? '' : `<tr class="cx"><th scope="row">Em caixa</th><td>${real(d.din)}</td></tr>`}</tfoot>`;
  if (ganhou) $('fTit').textContent = ganhou; $('fAbriu').textContent = (duelo ? duelo.texto + ' ' : '') + doFavor + doClube + caiuP + pedaco + (achou ? `O ${achou} chegou na sua oficina. Agora é restaurar. ` : '') + (abriu.length ? abriu.length > 4 ? `Abriram ${abriu.length} trilhas novas: ${abriu.slice(0, 3).map(q => q.nome).join(', ')} e mais ${abriu.length - 3}!` : `Abriu trilha nova: ${junta(abriu.map(q => q.nome))}!` : ''); $('fFrete').hidden = d.livre || !!duelo; $('fProx').hidden = !seguinte() || !!duelo; pregao = null; if (!duelo && !defesa && def.id === LE.PATIO && LE.temHoje(d)) { const o = LE.olhadas(def, t); pregao = { n: d.leilao?.n || 0, olha: o }; $('fAbriu').textContent += `O pátio da Receita é aqui do lado, e o leilão do Classe G é hoje. Com esse tempo dá para olhar ${o === 1 ? 'uma coisa' : `${o} coisas`} no carro antes do martelo. `; $('fProx').hidden = $('fFrete').hidden = true; } $('fLeilao').hidden = !pregao; $('fMenu').textContent = duelo ? 'Voltar aos encontros' : 'Menu'; if (duelo) { if (m) $('fMed').textContent = `Medalha de ${m}. ${$('fMed').textContent}`; $('fTit').textContent = duelo.ganhou ? `Ganhou de ${TU.quem(duelo.D.id).nome}!` : `${TU.quem(duelo.D.id).nome} chegou melhor`; $('fConta').insertAdjacentHTML('beforeend', duelo.conta()); }
  $('fDe').hidden = !!defesa; if (defesa) { $('fTit').textContent = defesa.ganhou ? 'A Dodge é sua!' : defesa.fim.completo ? 'Chamado completo!' : 'Chamado atendido'; if (m) $('fMed').textContent = `Medalha de ${m}. ${$('fMed').textContent}`; $('fAbriu').textContent = `${defesa.texto} ${$('fAbriu').textContent}`; $('fFrete').hidden = $('fProx').hidden = true; $('fMenu').textContent = 'Voltar aos serviços'; }
  contaPronto(); som.nota(m ? [523, 659, 784, 1047] : [392, 523]); setTimeout(() => { if (estado === 'fim') { solta(); $('fim').showModal(); $('fim').scrollTop = 0; } }, 1600);
}

// ---- expedição -------------------------------------------------------------
// expd() é a viagem guardada do modo atual; viagem = ela enquanto se dirige uma etapa; pousando = a cena é o acampamento
const expd = () => oficina.d.exped[oficina.modo] || null, tri = i => TRILHAS.find(t => t.id === i), guardaExp = x => { if (x) oficina.d.exped[oficina.modo] = x; else delete oficina.d.exped[oficina.modo]; oficina.salva(); }, nomeUF = u => UFS.find(e => e.uf === u).nome, Lt = v => Math.round(v) + ' L', NOPE = { partida: 'na vila de saída', mato: 'no mato', rancho: 'num rancho', vila: 'numa vila com posto e oficina', chegada: 'em casa' };
let exB = null, exUF = null, exQ = { galoes: 1, pecas: { eixo: 1 }, envelope: 1000 }, poSel = 0, poLarga = 0;
function desenhaPortaExp(meu, morto) {
  const d = oficina.d, x = expd(), b = $('abreExp'), n = Object.keys(d.selos).length, ab = UFS.filter(u => !EX.abreEm(u.uf, d.est, d.livre)).length; b.classList.toggle('forte', !!x); b.disabled = !x && (!meu || morto || !ab);
  b.querySelector('span').textContent = x?.busca ? `Atrás de peça, dia ${x.etapa + 1} de ${x.n} em ${nomeUF(x.uf)}` : x ? (x.vai ? `Etapa ${x.etapa + 1} de ${x.n} em ${nomeUF(x.uf)}: continuar` : `${EX.NOITE[x.onde].nome}, etapa ${x.etapa + 1} de ${x.n} em ${nomeUF(x.uf)}`) : ab ? `Atravesse um estado em 4 ou 5 dias${n ? `. ${n} de ${UFS.length} selos` : ''}` : `Abre com ★ ${Math.min(...UFS.map(u => EX.abreEm(u.uf, d.est) || 99))}`;
}
// quem pode ir: anda, e a peça cabe
const quemVai = b => oficina.d.meus.filter(i => funciona(oficina.d, i)).map(i => ({ id: i, nome: oficina.nome(JIPES.find(j => j.id === i)), no: naoCabe(i, b) }));
const levaAte = i => { escolha.jipe = i; guarda.poe('escolha', escolha); abreJipe(); posiciona(); };
oficina.aoBuscar = (j, et) => {
  const x = oficina.d.exped.carreira; if (x?.busca && x.busca.v === j.id && x.busca.et === et) { vai('menu'); return retoma(); } if (x) return;
  exB = buscaDe(j.id, et); exUF = null; const l = quemVai(exB); if (l.find(q => q.id === base.id)?.no !== '') { const q = l.filter(q => !q.no).sort((a, b) => JIPES.find(j => j.id === b.id).massa - JIPES.find(j => j.id === a.id).massa)[0]; if (q) { escolha.jipe = q.id; guarda.poe('escolha', escolha); } } vai('expedicao'); $('exSai').focus();
};
function desenhaExp() {
  const d = oficina.d, L = $('exLista'), M = $('exMonta'), B = exB; L.hidden = !!exUF || !!B; M.hidden = !exUF && !B; $('exTit').textContent = B ? 'Buscar a peça' : exUF ? `Atravessar ${nomeUF(exUF)}` : 'Expedição'; $('exSai').textContent = exUF ? 'Outro estado' : 'Voltar';
  if (!exUF && !B) {
    $('exDiz').textContent = `Vários dias na estrada com o ${esp.nome}: combustível, peças e dinheiro contados. À noite você decide o que consertar.${d.livre ? '' : ` Você já tem ${Object.keys(d.selos).length} de ${UFS.length} selos de travessia.`}`;
    L.innerHTML = UFS.map(u => { const n = EX.abreEm(u.uf, d.est, d.livre), l = EX.selecao(u.uf, d.est, d.livre), s = d.selos[u.uf], k = l.length ? EX.etapasDe(l) : 4; return { n, h: `<button data-uf="${u.uf}" class="${n ? 'fechado' : s && !d.livre ? 'selo' : ''}" ${n ? 'disabled' : ''}><b>${u.nome}</b><strong>${n ? `★ ${n}` : s && !d.livre ? 'Selo' : `${k} etapas`}</strong><span>${n ? `Abre com ${n} estrelas.` : `${l[0].nome} até ${l.at(-1).nome}. ${d.livre ? '' : `Paga de ${real(EX.paga(l[0]))} a ${real(EX.paga(l.at(-1)))} por etapa.`}`}</span></button>` }; }).sort((a, b) => a.n - b.n).map(q => q.h).join(''); return;
  }
  const max = EX.maxGaloes(esp); exQ.galoes = Math.min(exQ.galoes, max); const rota = B && B.rota.map(q => q.map(tri)), l = B ? [rota[diaMec(B)][0]] : EX.selecao(exUF, d.est, d.livre), c = EX.custoLargada(esp, exQ), soma = EX.somaLargada(esp, exQ) + (B ? B.preco : 0), tem = d.livre ? EX.VERBA : d.din, kg = EX.peso(exQ), ult = l.at(-1), f = falta(ult, esp), mm = (k, n, m) => `<div><button data-k="${k}" data-v="-1" aria-label="Menos" ${n ? '' : 'disabled'}>−</button><output>${n}</output><button data-k="${k}" data-v="1" aria-label="Mais" ${n < m ? '' : 'disabled'}>+</button></div>`;
  const vao = B && quemVai(B), nao = B && (vao.find(q => q.id === base.id)?.no ?? 'não está andando');
  $('exDiz').textContent = B ? `${B.peca}, ${B.kg} kg. ${B.quem}${B.quem.includes(nomeUF(B.uf)) ? '' : `, ${nomeUF(B.uf)}`}. A viagem não paga nada além da peça.` : `${EX.etapasDe(l)} etapas, da ${l[0].nome} até a ${ult.nome}. A cada manhã você escolhe entre dois caminhos.`;
  M.innerHTML = `<div>${B ? `<h3>${B.dias} dias na estrada</h3>${rota.map((q, i) => `<div class="conta"><div><b>Dia ${i + 1}: ${q.map(t => t.nome).join(' ou ')}</b><p>${i === diaMec(B) ? 'A mecânica fica no meio desta trilha. ' : i > diaMec(B) ? 'Volta com a peça no carro. ' : ''}${[...new Set(q.map(t => t.nivel))].join(' ou ')}.</p></div></div>`).join('')}<h3>Quem vai buscar</h3><div class="vagas">${vao.map(q => `<button data-quem="${q.id}" aria-pressed="${q.id === base.id}" ${q.no ? 'disabled' : ''}><b>${q.nome}</b><span>${q.no || 'a peça cabe'}</span></button>`).join('')}</div>` : ''}<h3>O que vai no ${esp.nome}</h3><div class="conta"><div><b>Galão de 20 litros</b><p>Tanque de ${EX.tanque(esp)} litros. Este carro faz uns ${EX.porLitro(esp).toFixed(1).replace('.', ',')} km por litro. Leva até ${max}.</p></div>${mm('galoes', exQ.galoes, max)}</div>${EX.KITS.map(k => `<div class="conta"><div><b>${k.nome}</b><p>${real(k.preco)}, ${k.kg} kg</p></div>${mm(k.k, exQ.pecas[k.k] || 0, 2)}</div>`).join('')}</div><div><h3>Dinheiro no envelope</h3><div class="fichas" role="group" aria-label="Dinheiro no envelope">${EX.ENVELOPE.map(v => `<button data-env="${v}" aria-pressed="${v === exQ.envelope}">${real(v)}</button>`).join('')}</div><p class="onde">Paga posto, oficina de vila e trator. O que sobrar volta, e peça fechada volta por ${EX.SOBRA * 100}% do preço.</p><h3>Para sair</h3><table id="exSoma"><tbody>${[['Encher o tanque', c.tanque], ['Galões cheios', c.galoes], ['Peças', c.pecas], ['Envelope', c.envelope], ['Dinheiro da peça', B ? B.preco : 0]].filter(q => q[1]).map(([a, v]) => `<tr><th scope="row">${a}</th><td>${real(v)}</td></tr>`).join('')}</tbody><tfoot><tr><th scope="row">Total, ${kg} kg de bagagem</th><td>${real(soma)}</td></tr></tfoot></table>${f.length ? `<span class="prep">${B ? 'O dia da mecânica' : 'A última etapa'}, ${ult.nome}, pede ${junta(f)}.</span>` : ''}<p class="onde">${d.livre ? `No modo livre você tem ${real(EX.VERBA)} para a viagem. O que não gastar vai no envelope.` : `Você tem ${real(d.din)}. Durante a viagem o resto fica esperando a sua volta.`}</p><button class="forte" data-parte ${soma <= tem && !nao ? '' : 'disabled'}>${nao ? vao.some(q => !q.no) ? 'Escolha quem vai' : 'Nenhum carro seu leva esta peça' : soma <= tem ? 'Pegar a estrada' : `Faltam ${real(soma - tem)}`}</button></div>`;
}
$('expedicao').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; som.liga(); const d = oficina.d;
  if (b.id === 'exSai') { if (exB) { const v = exB.v; exB = null; escolha.jipe = v; guarda.poe('escolha', escolha); vai('oficina'); oficina.grupo = 'Antigo'; oficina.desenha(); } else if (exUF) { exUF = null; desenhaExp(); } else { vai('menu'); $('abreExp').focus(); } return; } if (b.dataset.uf) { exUF = b.dataset.uf; desenhaExp(); return; }
  if (b.dataset.k) { const k = b.dataset.k, v = +b.dataset.v, R = [...$('exMonta').children].map(q => q.scrollTop); if (k === 'galoes') exQ.galoes = lim(exQ.galoes + v, 0, EX.maxGaloes(esp)); else exQ.pecas[k] = lim((exQ.pecas[k] || 0) + v, 0, 2); desenhaExp(); [...$('exMonta').children].forEach((q, i) => { q.scrollTop = R[i]; }); $('exMonta').querySelector(`[data-k="${k}"][data-v="${v}"]:not(:disabled)`)?.focus({ preventScroll: true }); return; }
  if (b.dataset.quem) { levaAte(b.dataset.quem); const y = $('exMonta').firstElementChild.scrollTop, Y = $('exMonta').scrollTop; desenhaExp(); $('exMonta').firstElementChild.scrollTop = y; $('exMonta').scrollTop = Y; return; }
  if (b.dataset.env) { exQ.envelope = +b.dataset.env; desenhaExp(); return; }
  if ('parte' in b.dataset && exB) { const x = EX.parteBusca(exB, esp, esp.m, exQ, (d.n * 31 + exB.kg) % 9973); x.novas = []; d.din -= EX.somaLargada(esp, exQ) + exB.preco; exB = null; guardaExp(x); if (ehToque && !semCheia) cheia(true); vaiPouso(); return; }
  if ('parte' in b.dataset) { const x = EX.parte(exUF, esp, esp.m, exQ, { est: d.est, livre: d.livre, sem: (d.n * 31 + exUF.charCodeAt(0) * 7 + exUF.charCodeAt(1)) % 9973 }); x.novas = []; if (!d.livre) d.din -= EX.somaLargada(esp, exQ); exUF = null; guardaExp(x); if (ehToque && !semCheia) cheia(true); vaiPouso(); }
});
// trilha da etapa, ou a clareira onde se dorme
function abreEtapa() {
  const x = viagem || expd(), t = tri(viagem ? x.vai.t : x.feitas.at(-1)?.t || x.ops[0].t); const mec = viagem && EX.ehMec(x) && !x.busca.tem ? buscaDe(x.busca.v, x.busca.et) : null; def = viagem ? doDia(t, { forca, achado: mec && { oficina: 1, z: vaga(t), comp: 4.4, larg: 3.6, s: 31, item: mec.item, tam: mec.tam, placa: mec.placa, preco: mec.preco } }) : lugar(t); def.chamado = undefined; def.achado = '';
  if (viagem) def.medalhas = def.medalhas.map(m => Math.round(m * EX.meta(x))); montaMundo();
}
const retoma = () => { const x = expd(); if (x.vai) entraEtapa(x); else vaiPouso(); };
function entraEtapa(x) { viagem = x; pousando = false; estado = 'x'; $('expedicao').hidden = true; espera(() => { abreTrilha(); comeca(); }); }
function vaiPouso() {
  viagem = null; pousando = true; poSel = 0; poLarga = 0; estado = 'menu'; if (jipe) jipe.guincho = null; $('expedicao').hidden = true; $('fim').close(); $('fDe').hidden = false; $('poRecado').textContent = ''; document.body.className = 'menu pou'; $('pouso').hidden = false; $('poCorpo').scrollTop = 0; desenhaPouso();
  espera(() => { abreTrilha(); carroNoPouso(); const x = expd(); cenas = new Cenas(mundo, terreno, { esp: () => esp }); pouso = montaPouso(cenas, x.onde, modelo.mKit, x.sem + x.etapa); });
}
function carroNoPouso() { const x = expd(); abreJipe(); if (x.est) jipe.leva(x.est); posiciona(); modelo.zeca.visible = modelo.piloto.visible = false; modelo.farol.intensity = 0; modelo.M.farol.emissiveIntensity = modelo.M.lente.emissiveIntensity = 0.05; modelo.suj.value = Math.min(0.75, x.etapa * 0.3); modelo.sujRoda.value = Math.min(1, x.etapa * 0.6); }
function desenhaPouso() {
  const x = expd(), N = EX.NOITE[x.onde], ts = EX.tarefas(x), u = x.feitas.at(-1), dd = (a, b, c) => `<div${c ? ' class="ruim"' : ''}><dt>${a}</dt><dd>${b}</dd></div>`, im = EX.impede(x), e = EX.carregado(monta(JIPES.find(j => j.id === x.id), x.m), x);
  $('poNome').textContent = N.nome; const bs = x.busca && buscaDe(x.busca.v, x.busca.et), dias = n => n + (n > 1 ? ' dias' : ' dia'); $('poOnde').textContent = `${nomeUF(x.uf)}, ${bs ? x.etapa ? `dia ${x.etapa} de ${x.n}${x.busca.tem ? ', com a peça no carro' : ''}` : `${dias(x.n)} atrás de uma peça` : x.etapa ? `${x.etapa} de ${x.n} etapas feitas` : `${x.n} etapas pela frente`}${u ? `. ${tri(u.t).nome} ${u.x ? 'foi no reboque' : `em ${relogio(u.s)}${u.m ? ', ' + u.m : ''}`}` : ''}.`;
  $('poNum').innerHTML = (x.onde === 'partida' ? '' : dd('Horas até o sol', x.horas)) + dd(x.caixa < 0 ? 'Fiado' : 'Envelope', real(Math.abs(Math.round(x.caixa))), x.caixa < 0) + dd('Tanque', `${Lt(x.tanque)} de ${x.cap}`, x.tanque < x.cap * 0.25) + dd('Galões', x.galoes);
  const rec = N.max - x.comprou, cabe = Math.floor(x.cap - x.tanque), pr = q => q ? real(q) : 'sem custo', lote = Math.min(10, rec, cabe);
  const kits = EX.KITS.filter(k => x.pecas[k.k]).map(k => `${k.nome.toLowerCase()}${x.pecas[k.k] > 1 ? ` (${x.pecas[k.k]})` : ''}`);
  $('poCorpo').innerHTML = (ts.length ? `<h3>${x.onde === 'partida' ? 'Antes de sair' : 'O que consertar hoje'}</h3><div class="tar">${ts.map((t, i) => `<button data-tar="${i}" ${t.pode ? '' : 'disabled'}><b>${t.nome}</b><i>${[t.h ? `${t.h} h` : '', t.preco ? real(t.preco) : ''].filter(Boolean).join(', ')}</i><span>${t.diz}.</span></button>`).join('')}</div>` : x.etapa ? '<h3>O carro está inteiro</h3><p>Nada para consertar hoje. Dorme.</p>' : '')
    + `<h3>Combustível</h3><div class="tar"><button data-abas ${lote >= 1 && x.caixa >= N.litro ? '' : 'disabled'}><b>${lote < 1 ? cabe < 1 ? 'Tanque cheio' : 'Não tem mais para vender' : `Pôr ${lote} litros`}</b><i>${lote < 1 ? '' : pr(Math.round(lote * N.litro))}</i><span>${{ mato: 'Um sitiante vende do tambor dele: pouco e caro.', rancho: 'O dono do rancho guarda uns galões.', vila: 'Posto da vila, preço normal.', partida: 'Posto da vila, preço normal.' }[x.onde]}</span></button></div>`
    + (kits.length ? `<h3>Na bagagem</h3><p>${bonito(kits.join(', '))}.</p>` : '<h3>Na bagagem</h3><p>Nenhuma peça.</p>') + (bs ? x.busca.tem ? `<p><b>${bs.peca}</b>, ${bs.kg} kg, amarrado na caçamba.</p>` : EX.ehMec(x) ? `<p>Amanhã é o dia da mecânica. ${bs.quem}.</p>` : '' : '')
    + `<h3>${x.onde === 'partida' ? 'O primeiro dia' : 'Amanhã'}</h3><div class="tar rota" role="radiogroup" aria-label="Caminho">${x.ops.map((o, i) => { const t = tri(o.t), p = EX.preve(o, e), f = falta(t, e), pre = p.lig + p.tri, cur = EX.litros(x) < pre; return `<button role="radio" data-op="${i}" aria-checked="${i === poSel}"><b>${t.nome}</b><i>${bs ? '★ ' + (t.estrelas || 0) : oficina.d.livre ? t.nivel : real(EX.paga(t))}</i><span>${o.via === 'asfalto' ? `${o.km} km de estrada boa até a trilha` : `Atalho de ${o.km} km de terra, que judia da suspensão`}. ${t.nivel}. ${o.onde === 'chegada' ? 'É a última: depois, casa' : `Dorme ${NOPE[o.onde]}`}.</span><span${cur ? ' class="mau"' : ''}>Gasta uns ${Math.round(pre)} litros${cur ? `, e você tem ${Math.round(EX.litros(x))}` : ''}.</span>${f.length ? `<span class="mau">Falta ${junta(f)}.</span>` : ''}</button>`; }).join('')}</div>`;
  $('poPe').innerHTML = `<button class="forte" data-sai ${im ? 'disabled' : ''}>${im ? 'Falta a ponta de eixo' : x.onde === 'partida' ? 'Pegar a estrada' : `Dormir ${x.horas ? `${x.horas} h ` : ''}e sair`}</button><button data-larga>${poLarga ? 'Confirmar' : 'Desistir'}</button><button data-menu style="grid-column:1/-1;min-height:40px;padding:4px">Guardar e ir para o menu</button>`;
}
const recadoP = (t, ms = 6000) => { $('poRecado').textContent = t; clearTimeout(recadoP.t); recadoP.t = setTimeout(() => { $('poRecado').textContent = ''; }, ms); };
$('pouso').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; som.liga(); const x = expd(), D = b.dataset, y = $('poCorpo').scrollTop, mostra = () => { desenhaPouso(); $('poCorpo').scrollTop = y; }; if (!x) return;
  if ('larga' in D) { if (!poLarga) { poLarga = 1; recadoP(x.busca ? `Desistir encerra a viagem aqui.${x.busca.tem ? ' A peça volta para o dono e ele devolve o dinheiro.' : ' O dinheiro da peça volta com você.'}` : 'Desistir encerra a expedição aqui. Você recebe as etapas feitas, sem os prêmios da travessia.', 9000); return mostra(); } return fechaExp(x); } poLarga = 0;
  if ('menu' in D) return menu(); if (D.op) { poSel = +D.op; mostra(); $('poCorpo').querySelector(`[data-op="${poSel}"]`)?.focus({ preventScroll: true }); return; }
  if ('abas' in D) { const q = EX.abastece(x); guardaExp(x); mostra(); if (q) recadoP(`Entraram ${Math.round(q)} litros.`, 2500); return; }
  if (D.tar) { const t = EX.tarefas(x)[+D.tar]; if (EX.faz(x, t)) { guardaExp(x); som.x && som.pancada(0.35); recadoP(t.gamb ? 'Remendado. Vai com calma amanhã, que isso aí não é peça nova.' : `Pronto: ${t.nome.toLowerCase()}.`, 3500); if (t.com === 'kit') { carroNoPouso(); } else if (x.est) jipe.leva(x.est); } return mostra(); }
  if ('sai' in D) { const f = EX.sai(x, poSel, EX.carregado(monta(JIPES.find(j => j.id === x.id), x.m), x)); if (f) { if (x.caixa >= EX.NOITE[x.onde].litro && EX.NOITE[x.onde].max - x.comprou >= 1) recadoP(`Com o que tem no tanque você não chega nem na trilha. Faltam ${Math.ceil(f)} litros: abasteça ou escolha o outro caminho.`); else { const l = EX.fiado(x, f); guardaExp(x); recadoP(`Alguém foi buscar ${l} litros de moto e pendurou na conta: ${real(l * EX.FIADO)}.`, 7000); } return mostra(); } guardaExp(x); entraEtapa(x); }
});
// na trilha: o que bebe, o que resta e a pane seca
function cuidaTanque(dt) {
  const x = viagem, p = lim((jipe.p[2] - terreno.largada) / (terreno.chegada - terreno.largada), 0, 1), novo = Math.max(0, p - corrida.zmax); corrida.zmax = Math.max(corrida.zmax, p); if (jipe.motor) EX.gasta(x, novo * EX.daTrilha(def, esp) + EX.patinando(esp, ctrl.gas, dt)); const b = $('tanqueP');
  b.firstElementChild.textContent = Math.ceil(x.tanque); b.className = x.tanque < x.cap * 0.1 ? 'ruim' : x.tanque < x.cap * 0.25 ? 'meio' : '';
  if (x.tanque <= 0 && !jipe.seco) { jipe.seco = true; fala(x.galoes ? 'Pane seca! Para e vira um galão no tanque.' : 'Pane seca, e sem galão. Só pedindo ajuda no rádio.', 6); } else if (x.tanque < 7 && performance.now() > falaFim) uma('tanque', x.galoes ? 'O tanque está no fim. Para num lugar firme e vira um galão.' : 'O tanque está no fim, e não tem galão. Pé leve!', 5);
}
function acaoTanque() {
  const x = viagem, seco = jipe.seco; if (!seco && (!x.galoes || x.tanque > Math.max(8, x.cap * 0.2) || Math.abs(jipe.frente) > 1.2)) return null; const anda = Math.abs(jipe.frente) > 1.2;
  return x.galoes ? ['Virar um galão', () => { if (anda) return fala('Para o jipe primeiro.', 2.5); ocupa(6, 'Virando o galão com o funil…', () => { EX.viraGalao(x); jipe.seco = false; fala(`Mais 20 litros. ${x.galoes ? `Ainda ${x.galoes > 1 ? `tem ${x.galoes} galões` : 'tem 1 galão'}.` : 'Era o último galão.'}`, 3.5); }); }] : ['Pedir combustível no rádio', () => { if (anda) return fala('Para o jipe primeiro.', 2.5); ocupa(7, 'Esperando alguém trazer um galão de moto…', () => { x.caixa -= 260; x.tanque = 12; jipe.seco = false; corrida.multa += 180; fala('Chegaram 12 litros. Custou R$ 260 e 3 minutos.', 5); }); }];
}
// fim de uma etapa. reb: o trator não volta mais e foi rebocado até o pouso
function fimDaPerna(reb) {
  // chegou no fim sem parar na mecânica: volta para lá, e o tempo corre
  if (!reb && cenas.achado?.oficina && !corrida.peca) { corrida.multa += 120; jipe.poe(cenas.achado.z - 14); cola(); return fala('Você passou direto pela mecânica! Volta lá e compra a peça. Mais 2 minutos.', 6); }
  if (corrida.peca) viagem.busca.tem = 1; const bs = viagem.busca, mec0 = bs && EX.ehMec(viagem);
  const x = viagem, d = oficina.d, t = corrida.t + corrida.multa, m = reb ? null : medalhaDe(def, t, corrida.resgates, corrida.quebras), soma = corrida.extras.reduce((s, q) => s + q[1], 0), id = def.id, q0 = [...new Set(jipe.quebras)]; if (reb) x.caixa -= REBOQUE; if (!bs) x.caixa += soma;
  if (!reb) { const a = recordes[id]; if (!a || t < a.t) { recordes[id] = { t, jipe: esp.id, m }; guarda.poe('recordes4', recordes); } if (!d.livre) { aprende(N.pontosDe(tri(id), { medalha: m, primeira: !d.feitas[id] })); if (!d.feitas[id]) x.novas.push(id); d.feitas[id] = (d.feitas[id] || 0) + 1; d.est[id] = Math.max(d.est[id] || 0, estrelasDe(m)); } }
  const pg = EX.chega(x, { tempo: t, medalha: m, resgates: corrida.resgates, furos: corrida.furos, rebocado: reb }, jipe.estrago()); guardaExp(x); if (x.acabou) return fechaExp(x);
  som.nota(reb ? [392, 330] : [523, 659, 784]); const N = EX.NOITE[x.onde]; $('fAbriu').textContent = (bs && mec0 ? 'A peça está na caçamba, amarrada. ' : '') + (q0.length ? `Quebrado: ${junta(q0.map(a => a.replace(/^[oa] |[,:].*$/g, '')))}.` : 'O carro chegou inteiro.'); segueV = vaiPouso;
  abreFim(reb ? 'Chegou no reboque' : `${bs ? 'Dia' : 'Etapa'} ${x.etapa} de ${x.n} ${bs ? 'feito' : 'feita'}`, `${reb ? `${def.nome} segurou o ${esp.nome}. ${bs ? 'O' : 'A etapa não paga, e o'} reboque custou ${real(REBOQUE)} do envelope.` : `${def.nome} em ${relogio(t)}${m ? `, medalha de ${m}` : ''}.`} ${N.nome}, com ${N.horas} horas até o sol.`, `<tbody>${[...(bs ? [] : [[reb ? 'Etapa' : 'Esta etapa paga, no fim da viagem', pg], ['O que ganhou ajudando no caminho', soma]]), ['Trator', -LEI.trator * corrida.resgates]].filter((q, i) => !i && !bs || q[1]).map(([a, b]) => `<tr${b < 0 ? ' class="gasto"' : ''}><th scope="row">${a}</th><td>${b < 0 ? '− ' : ''}${real(Math.abs(b))}</td></tr>`).join('')}</tbody><tfoot><tr class="cx"><th scope="row">${x.caixa < 0 ? 'Fiado, desconta no fim' : 'No envelope'}</th><td>${real(Math.abs(Math.round(x.caixa)))}</td></tr></tfoot>`, { vila: 'Entrar na vila', rancho: 'Pedir pouso', mato: 'Montar o acampamento' }[x.onde], 'Guardar e sair');
}
// fim da busca: a peça vai para a oficina, ou o dinheiro dela volta
function fechaBusca(x) {
  const d = oficina.d, b = buscaDe(x.busca.v, x.busca.et), a = EX.acertaBusca(x, !!d.rest[b.v] && !d.rest[b.v][b.et]), val = v => (v < 0 ? '− ' : '+ ') + real(Math.abs(v)), N = JIPES.find(j => j.id === b.v); if (a.tem) (d.trouxe[b.v] ||= {})[b.et] = 1; passaDia(x.feitas.length); renovaQuadro(); oficina.recebe(a.total >= 0 ? a.total : -Math.min(d.din, -a.total)); guardaExp(null); $('pouso').hidden = true; segueV = null; escolha.jipe = b.v; if (!oficina.meu(N)) escolha.jipe = x.id; guarda.poe('escolha', escolha);
  $('fAbriu').textContent = a.tem ? `${b.peca} na oficina. Agora é montar: abra a Obra do ${oficina.nome(N)}.` : 'O dinheiro da peça voltou com você. Ela continua lá, esperando.'; som.nota(a.tem ? [523, 659, 784, 1047] : [392, 330]);
  abreFim(a.tem ? 'A peça chegou!' : 'Voltou sem a peça', x.feitas.length ? `${x.feitas.length} ${x.feitas.length > 1 ? 'dias' : 'dia'} e ${Math.round(x.km)} km com o ${nomeJ(x.id)}, ${relogio(x.feitas.reduce((s, f) => s + f.s, 0))} de trilha.` : 'Você voltou antes do primeiro dia.', `<tbody>${a.linhas.map(([n, v]) => `<tr${v < 0 ? ' class="gasto"' : ''}><th scope="row">${n}</th><td>${val(v)}</td></tr>`).join('')}</tbody><tfoot><tr class="cx"><th scope="row">Em caixa</th><td>${real(d.din)}</td></tr></tfoot>`, '', 'Menu', pousando);
}
function fechaExp(x) {
  if (x.busca) return fechaBusca(x);
  const d = oficina.d, a = EX.acerta(x, !!d.selos[x.uf], x.novas, x.id === 'brucutu' && !d.livre && !d.rest?.brucutu), antes = TRILHAS.filter(acesso), val = v => (v < 0 ? '− ' : '+ ') + real(Math.abs(v)); if (!d.livre) { if (a.chegou) { const s = d.selos[x.uf] ||= { n: 0 }; s.n++; } passaDia(x.feitas.length); renovaQuadro(); if (a.total >= 0) oficina.recebe(a.total); else oficina.recebe(-Math.min(d.din, -a.total)); } guardaExp(null); $('pouso').hidden = true; segueV = null;
  const tempo = x.feitas.reduce((s, f) => s + f.s, 0), nv = Object.keys(d.selos).length; $('fAbriu').textContent = a.chegou && !d.livre ? `Selo de travessia: ${nomeUF(x.uf)}! Você tem ${nv} de ${UFS.length}.` : ''; som.nota(a.chegou ? [523, 659, 784, 1047] : [392, 523]);
  const tab = d.livre ? `<tbody>${x.feitas.map((f, i) => `<tr><th scope="row">Etapa ${i + 1}: ${tri(f.t).nome}${f.x ? ', no reboque' : ''}</th><td>${relogio(f.s)}${f.m ? ', ' + f.m : ''}</td></tr>`).join('')}</tbody>` : `<tbody>${a.linhas.map(([n, v]) => `<tr${v < 0 ? ' class="gasto"' : ''}><th scope="row">${n}</th><td>${val(v)}</td></tr>`).join('')}</tbody><tfoot><tr><th scope="row">Volta para o seu bolso</th><td>${val(a.total)}</td></tr><tr class="cx"><th scope="row">Em caixa</th><td>${real(d.din)}</td></tr></tfoot>`;
  abreFim(a.chegou ? `Atravessou ${nomeUF(x.uf)}!` : x.acabou ? 'Chegou, mas não rodando' : 'Expedição encerrada', x.feitas.length ? `${x.feitas.length} ${x.feitas.length > 1 ? 'etapas' : 'etapa'} e ${Math.round(x.km)} km com o ${nomeJ(x.id)}, ${relogio(tempo)} de trilha.${x.acabou && !a.chegou ? ' Etapa no reboque não vale o selo.' : ''}` : 'Você voltou antes da primeira etapa.', tab, '', 'Menu', pousando);
}
// saiu no meio da etapa: volta para o começo dela, com o carro e o tanque do jeito que estavam
function largaViagem() { if (viagem?.vai && estado !== 'x' && jipe && corrida) { viagem.est = jipe.estrago(); viagem.furos += corrida.furos; viagem.tratores += corrida.resgates; guardaExp(viagem); } if (viagem || pousando) { $('fDe').hidden = false; $('fProx').textContent = 'Próxima trilha'; } viagem = null; pousando = false; $('pouso').hidden = true; }

// ---- encontro de jipeiros --------------------------------------------------
// prova = { tipo, cat, ed (edição), etapa, tempos, marcas, rv (adversários), segue() } enquanto a pessoa está numa prova
const comClube = () => !prova && !duelo && !defesa && !viagem && !exame, trator = () => prova ? Infinity : limite(def) + (comClube() && !oficina.d.livre && oficina.d.clube?.sede === 3 && !def.monstro ? 1 : 0), metros = v => v.toFixed(1).replace('.', ',') + ' m', posto = n => n + 'º', nomeJ = i => JIPES.find(j => j.id === i).nome;
const edDe = p => { const d = oficina.d; if (d.livre) return edicao(p, data(p, d.n).ed, 60); agenda(d, total(d.est)); return d.enc.ed[p]; };
let querCat = ''; const catDe = () => { const l = categorias(base, esp); return l.includes(querCat) ? querCat : l[0]; };
function desenhaEncontros() {
  const d = oficina.d, cs = categorias(base, esp), cat = catDe(); $('enCat').hidden = cs.length < 2; $('enCat').innerHTML = cs.map(c => `<button data-c="${c}" aria-pressed="${c === cat}">${CAT[c]}</button>`).join(''); $('enDiz').textContent = `O ${esp.nome} corre na categoria ${CAT[cat]} (${DIZCAT[cat]}).${cs.length > 1 ? ' Escolha em qual categoria se inscrever.' : ''}${d.livre ? ' No modo livre todas ficam abertas, sem dinheiro.' : ' Uma corrida por categoria em cada edição: outro veículo, outra chance.'}`;
  $('enLista').innerHTML = cartaoDuelo() + cartaoSerie() + cartaoSemana() + PROVAS.map(p => {
    const q = data(p, d.n), e = edDe(p), c = e.cats[cat], ab = d.livre || q.aberta, foi = !d.livre && jaFoi(d, p, cat), ts = c.t.map(i => TRILHAS.find(t => t.id === i)), uf = UFS.find(u => u.uf === (ts[0]?.uf || e.uf)).nome, tro = d.livre ? [] : CATS.filter(k => d.enc.tro[p + ':' + k]).map(k => `${d.enc.tro[p + ':' + k].m}º na ${CAT[k]}`);
    return `<article class="${ab ? '' : 'fechado'}"><h3>${PROVA[p].nome}<span>${d.livre ? '' : q.aberta ? q.faltam === 1 ? 'Última corrida' : `Aberta por ${q.faltam} corridas` : `Abre em ${q.faltam} ${q.faltam > 1 ? 'corridas' : 'corrida'}`}</span></h3><p>${PROVA[p].diz}</p><p class="onde">${ts.length ? `${junta(ts.map(t => t.nome))}, ${ts.every(t => t.uf === ts[0].uf) ? uf : junta([...new Set(ts.map(t => t.uf))])}.` : `${uf}.`}${d.livre ? '' : ` 1º leva ${real(c.paga[0])}, 2º ${real(c.paga[1])} e 3º ${real(c.paga[2])}.`}</p>${tro.length ? `<p class="tro">Seu melhor: ${junta(tro)}.</p>` : '<p></p>'}<button data-p="${p}" class="${ab && !foi ? 'forte' : ''}" ${ab && !foi && (d.livre || d.din >= c.taxa) ? '' : 'disabled'}>${!ab ? 'Inscrição fechada' : foi ? `Você já correu na ${CAT[cat]}` : d.livre ? 'Entrar na prova' : d.din < c.taxa ? `Inscrição de ${real(c.taxa)}: falta dinheiro` : `Inscrever por ${real(c.taxa)}`}</button></article>`;
  }).join('') + aTurma(); if (!d.livre) oficina.salva();
}
$('encontros').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; som.liga(); if (b.id === 'enSai') { vai('menu'); $('abreEnc').focus(); return; } if (b.dataset.c) { querCat = b.dataset.c; desenhaEncontros(); $('enCat').querySelector('[aria-pressed=true]')?.focus(); return; } if ('semana' in b.dataset) { vai('semana'); $('seSai').focus(); return; } if (b.dataset.duelo) entraDuelo(b.dataset.duelo); if (b.dataset.p) entraProva(b.dataset.p); });
function entraProva(tipo) {
  const d = oficina.d, cat = catDe(), ed = edDe(tipo); if (!d.livre) { d.din -= ed.cats[cat].taxa; d.enc.foi[tipo + ':' + cat] = ed.ed; oficina.salva(); } if (ehToque && !semCheia) cheia(true);
  prova = { tipo, cat, ed, etapa: 0, tempos: [], quebras: [], furos: 0, melhor: 0, tentou: 0, rv: TU.comTurma(rivais(tipo, cat, ed), tipo, cat, ed.ed).map(v => ({ ...v, v: maior(tipo) ? resultado(tipo, cat, v) : 0 })) }; espera(() => { abreTrilha(); comeca(); });
}
const naSemana = () => prova?.tipo === 'semana';
function pistaDaProva() { if (naSemana()) return SE.pista(prova.D); const { tipo, cat, ed, etapa } = prova; if (SOLTAS.includes(tipo)) return arena(tipo, cat, ed, esp); const r = doDia(TRILHAS.find(t => t.id === ed.cats[cat].t[etapa]), { forca: tipo === 'raid' ? [] : null }); r.prova = tipo; return r; }
function comecaProva() {
  const p = prova; p.max = 0; p.tomba = 0; zeraTentativa(p); $('prova').hidden = false; $('prova').className = ''; p.livro = p.tipo === 'raid' ? livroDeBordo(terreno, p.cat) : null; p.pc = 0; p.pts ||= []; if (p.tipo === 'trial') { p.juiz = new Juiz(terreno, esp); cenas.portas(p.juiz); poeNaZona(0); }
  if (p.tipo === 'semana') { fala(`Desafio da semana: ${def.nome} com o ${esp.nome}. ${SE.TEMPO[p.D.tempo].nome}. O trator soma 1 minuto.`, 6.5); return tocaProva(); }
  fala({ trilhao: `Trilha ${p.etapa + 1} de 3: ${def.nome}.${p.etapa ? ' O que quebrou continua quebrado.' : ' Poupa o carro, que não tem oficina no caminho.'}`, atoleiro: `Tentativa ${p.tentou + 1} de 2. Embalo e linha reta: parou, acabou.`, subida: `Tentativa ${p.tentou + 1} de 3. Vale a altura. Não vira na rampa, que tomba.`, raid: 'Raid não é corrida: segue o relógio do navegador. Ponto escondido pode estar em qualquer lugar.', trial: 'Azul à esquerda, vermelha à direita, e o carro no meio. Sem relógio: devagar, sem parar e sem ré.' }[p.tipo], 6.5); tocaProva();
}
const mostraProva = (a, b, c = '') => { const o = $('prova'), h = `${a}<small>${b}</small>`; if (o.dataset.h !== h) { o.dataset.h = h; o.innerHTML = h; } o.className = c; };
function tocaProva(dt = 0) {
  const p = prova, z = jipe.p[2], t = corrida.t + corrida.multa;
  if (p.tipo === 'semana') { const g = semana(), alvo = SE.placar(g).filter(q => !q.eu && (!g.eu || q.t < g.eu.t)).at(-1); return mostraProva(alvo ? `${alvo.nome}: ${SE.diz(alvo.t)}` : `Ouro: ${relogio(def.medalhas[0])}`, g.eu ? `seu melhor ${SE.diz(g.eu.t)}` : 'desafio da semana'); }
  if (p.tipo === 'trilhao') return mostraProva(`Trilha ${p.etapa + 1} de 3`, p.etapa ? `soma até aqui ${relogio(p.tempos.reduce((a, b) => a + b, 0))}` : 'vale a soma dos tempos');
  if (p.tipo === 'raid') {
    const l = p.livro; while (p.pc < l.pcs.length && z >= l.pcs[p.pc]) { const dif = t - l.certo(l.pcs[p.pc]), q = perde(dif); p.pts.push(q); p.pc++; som.nota(q < 4 ? [784, 1047] : [440]); fala(`Ponto ${p.pc} de ${l.pcs.length}: ${Math.abs(dif) < 1 ? 'na mosca!' : `${Math.round(Math.abs(dif))} s ${dif > 0 ? 'atrasado' : 'adiantado'}, perdeu ${q}.`}`, 3); }
    const dif = corrida.valendo ? t - l.certo(z) : 0, s = Math.round(dif); return mostraProva(!s ? 'No tempo certo' : `${Math.abs(s)} s ${s > 0 ? 'atrasado' : 'adiantado'}`, `perdeu ${p.pts.reduce((a, b) => a + b, 0)} pontos`, Math.abs(s) < 3 ? 'bom' : Math.abs(s) > 6 ? 'mal' : '');
  }
  if (p.tipo === 'trial') {
    const J = p.juiz; if (estado === 'jogo') for (const q of J.passo(dt, jipe)) if (q.n) { corrida.toque = performance.now(); som.nota([330, 262]); fala(`${q.texto}: ${pontos(q.n)}.`, 2.2); } else if (q.k === 'saiu') { som.nota(q.zona.limpa ? [659, 784, 1047] : [523, 659]); if (J.acabou) { mostraProva('Fim', `perdeu ${pontos(J.total)}`); return fechaProva(q.zona.limpa ? 'Última zona limpa!' : ''); } fala(q.zona.limpa ? `Zona ${J.i} limpa!` : `Zona ${J.i}: perdeu ${pontos(q.zona.pts)}.`, 3); }
    if (J.acabou) return; if (estado === 'jogo' && jipe.capotado) { if ((p.tomba += dt) > 1.5) { p.tomba = 0; return largaZona('Capotou.'); } } else p.tomba = 0;
    const z = J.zona; return mostraProva(`Zona ${J.i + 1} de ${J.z.length}`, J.dentro ? `${z.nome}: ${z.pts ? 'perdeu ' + pontos(z.pts) : 'limpa até aqui'} · total ${J.total}` : `${z.nome} · ${J.i ? `perdeu ${pontos(J.total)}` : 'vale quem perder menos'}`, performance.now() - (corrida.toque || 0) < 1200 ? 'mal' : J.dentro && !z.pts ? 'bom' : '');
  }
  const S = terreno.trechos.find(s => s.clareira), alto = p.tipo === 'subida', q = (alto ? z : z + esp.comp / 2) - S.z0, e = s => terreno.E[Math.min(terreno.n - 1, Math.round(s / DZ))], v = q <= 0 ? 0 : alto ? Math.max(0, e(Math.min(z, S.z1)) - e(S.z0)) : Math.min(S.len, q);
  p.max = Math.max(p.max, v); const parou = segueTentativa(p, q, corrida.t);
  mostraProva(metros(p.max), p.melhor ? `seu melhor ${metros(p.melhor)}` : `o melhor até agora ${metros(Math.max(...p.rv.map(r => r.v)))}`, p.max > p.melhor && p.melhor ? 'bom' : '');
  if (estado !== 'jogo') return; if (q >= S.len) return fimDaTentativa(alto ? 'Chegou no topo! Ninguém acreditava.' : 'Atravessou o poço inteiro!', 1);
  if (jipe.capotado) { if ((p.tomba = (p.tomba || 0) + 1 / 60) > 1.5) { p.tomba = 0; return fimDaTentativa('Capotou!'); } } else p.tomba = 0;
  if (parou === 'parou') fimDaTentativa(alto ? 'Parou de subir.' : 'Parou no barro, acabou a tentativa.'); else if (alto && parou === 're') fimDaTentativa('Voltou de ré.');
}
function abreFim(tit, txt, linhas, seguir, sair, ja) { // ja: fora da corrida, abre na hora
  if (!ja) estado = 'fim'; jipe.guincho = null; $('bEvento').hidden = $('bEvento2').hidden = $('puxao').hidden = true; $('fTit').textContent = tit; $('fMed').textContent = txt; $('fNum').innerHTML = ''; $('fConta').innerHTML = linhas; $('fFrete').hidden = $('fDe').hidden = true; $('fProx').hidden = !seguir; $('fProx').textContent = seguir || ''; $('fMenu').textContent = sair; contaPronto(); if (ja) { $('fNivel').hidden = true; $('fim').showModal(); return; } setTimeout(() => { if (estado === 'fim') { solta(); $('fim').showModal(); $('fim').scrollTop = 0; } }, 1200);
}
// tabela da classificação; f mostra o resultado de cada um
const tabela = (l, f) => `<tbody>${l.map((q, i) => `<tr${q.eu ? ' class="eu"' : ''}><th scope="row">${posto(i + 1)} ${q.eu ? 'Você' : q.nome}, ${nomeJ(q.jipe)}</th><td>${f(q.v)}</td></tr>`).join('')}</tbody>`;
const placar = v => classifica(prova.tipo, [...prova.rv, { eu: true, jipe: esp.id, v }]);
const pontos = n => n === 1 ? '1 ponto' : `${n} pontos`;
function poeNaZona(i) { const J = prova.juiz; jipe.poe(J.comeco(i)); corrida.volta = J.comeco(i); jipe.marcha = 'baixa'; modelo.mostra(jipe, 0); cola(); atualizaFerr(); }
// desistiu da zona, capotou ou saiu da pista: perde os 30 dela e vai para a próxima
function largaZona(porque) {
  const p = prova, J = p.juiz, n = J.i + 1; J.larga(); jipe.guincho = null; p.quebras.push(...corrida.partes.splice(0)); jipe.conserta(); corrida.nq = 0; if (J.acabou) return fechaProva(`${porque} A última zona ficou nos ${VALE.zona} pontos.`);
  som.nota([392, 330]); poeNaZona(J.i); fala(`${porque} A zona ${n} fica nos ${VALE.zona} pontos.`, 4);
}
function fimDaTentativa(porque, tudo) {
  if (prova.tipo === 'trial') return largaZona(porque);
  const p = prova, T = TENTA[p.tipo], v = p.max + (tudo ? Math.max(0, 0.9 - corrida.t * 0.01) : 0), foi = v > p.melhor; p.melhor = Math.max(p.melhor, v); p.tentou++; p.quebras.push(...corrida.partes); const l = placar(p.melhor), k = l.findIndex(q => q.eu) + 1; $('fAbriu').textContent = '';
  if (p.tentou >= T || tudo) return fechaProva(porque);
  som.nota(foi ? [523, 659, 784] : [392, 330]); p.segue = () => { $('fim').close(); jipe.conserta(); jipe.libras = Math.max(jipe.libras, 10); estado = 'jogo'; posiciona(); const { suj } = modelo; Object.assign(corrida, { t: 0, multa: 0, valendo: false, nq: 0, np: 0, partes: [], preso: 0, dito: {}, ocupado: 0 }); suj.value = Math.min(1, suj.value); solta(); atualizaFerr(); comecaProva(); };
  abreFim(metros(p.max), `${porque} Tentativa ${p.tentou} de ${T}. ${p.tentou > 1 ? `Vale a melhor, ${metros(p.melhor)}. ` : ''}Por enquanto você está em ${posto(k)}.`, tabela(l, metros), 'Tentar de novo', 'Desistir');
}
function fimDaEtapa() {
  if (naSemana()) return fimDaSemana(); rodou();
  const p = prova; p.quebras.push(...corrida.partes); p.furos += corrida.furos; if (p.tipo !== 'trilhao') return fechaProva('');
  p.tempos.push(Math.round(corrida.t + corrida.multa)); p.rv.forEach(r => { r.v += resultado('trilhao', p.cat, r, { medalhas: def.medalhas, etapa: p.etapa }); }); p.estrago = jipe.estrago(); p.etapa++; if (p.etapa > 2) return fechaProva('');
  const eu = p.tempos.reduce((a, b) => a + b, 0), l = placar(eu), k = l.findIndex(q => q.eu) + 1, prox = TRILHAS.find(t => t.id === p.ed.cats[p.cat].t[p.etapa]), q = jipe.quebras; som.nota([523, 659, 784]); $('fAbriu').textContent = q.length ? `Segue quebrado: ${junta([...new Set(q)].map(x => x.replace(/[,:].*$/, '')))}.` : 'O carro chegou inteiro.';
  p.segue = () => { estado = 'x'; $('fim').close(); espera(comeca); }; abreFim(`${posto(k)} lugar até aqui`, `Você fez ${def.nome} em ${relogio(p.tempos.at(-1))}. Agora vem ${prox.nome}, sem passar na oficina.`, tabela(l, relogio), 'Próxima trilha', 'Desistir');
}
function fechaProva(porque) {
  const p = prova, d = oficina.d, v = p.tipo === 'trilhao' ? p.tempos.reduce((a, b) => a + b, 0) : p.tipo === 'raid' ? p.pts.reduce((a, b) => a + b, 0) : p.tipo === 'trial' ? p.juiz.total : p.melhor; if (p.tipo === 'trial') { p.quebras.push(...corrida.partes); p.rv.forEach(r => { r.v = resultado('trial', p.cat, r); }); } if (p.tipo === 'raid') p.rv.forEach(r => { r.v = resultado('raid', p.cat, r, { pcs: p.livro.pcs.length }); });
  const l = placar(v), k = l.findIndex(q => q.eu) + 1, f = p.tipo === 'trilhao' ? relogio : p.tipo === 'raid' || p.tipo === 'trial' ? x => x + ' pts' : metros; let conta = ''; p.acabou = true;
  if (!d.livre) {
    const c = p.ed.cats[p.cat], custo = [...new Set(p.quebras)].reduce((s, q) => s + conserto(q), 0) + p.furos * LEI.furo, paga = c.paga[k - 1] || 0, gasto = Math.min(custo, paga + Math.max(0, Math.floor(d.din / 4))); aprende(N.daProva(k)); oficina.recebe(paga - gasto); fechaEdicao(k);
    conta = `<tbody class="acerto">${[['Inscrição, já paga', -c.taxa], [`Prêmio de ${posto(k)} lugar`, paga], ['Conserto', -gasto]].filter(q => q[1]).map(([a, b]) => `<tr${b < 0 ? ' class="gasto"' : ''}><th scope="row">${a}</th><td>${b < 0 ? '− ' : '+ '}${real(Math.abs(b))}</td></tr>`).join('')}</tbody><tfoot><tr class="cx"><th scope="row">Em caixa</th><td>${real(d.din)}</td></tr></tfoot>`;
  }
  $('fAbriu').textContent = (k < 4 && !d.livre ? 'Troféu para a sua coleção! ' : '') + TU.comenta(l); som.nota(k === 1 ? [523, 659, 784, 1047] : k < 4 ? [523, 659, 784] : [392, 523]);
  abreFim(k === 1 ? 'Ganhou a prova!' : `${posto(k)} lugar`, `${porque ? porque + ' ' : ''}${PROVA[p.tipo].nome}, categoria ${CAT[p.cat]}. ${p.tipo === 'raid' ? `Perdeu ${v} pontos em ${p.pts.length} controles.` : p.tipo === 'trilhao' ? `As três trilhas em ${relogio(v)}.` : p.tipo === 'trial' ? v ? `Perdeu ${pontos(v)}: ${junta(p.juiz.z.map((z, i) => z.pts ? `${z.pts} na ${i + 1}ª zona` : 0).filter(Boolean))}.` : 'As cinco zonas limpas!': `Sua melhor marca foi ${metros(v)}.`}`, tabela(l, f) + conta, '', 'Voltar aos encontros');
}
// conta como corrida: gira o quadro de serviços e guarda o troféu
function fechaEdicao(k) { const d = oficina.d, c = prova.tipo + ':' + prova.cat, a = d.enc.tro[c]; if (k && k < 4) d.enc.tro[c] = { m: Math.min(k, a?.m || 9), v: (a?.v || 0) + (k === 1) }; passaDia(); renovaQuadro(); oficina.salva(); }
function largaProva() { if (naSemana()) { prova = null; $('prova').hidden = true; $('fDe').hidden = false; $('fProx').textContent = 'Próxima trilha'; return; } if (!prova.acabou && !oficina.d.livre) fechaEdicao(0); prova = null; $('prova').hidden = true; $('fDe').hidden = false; $('fProx').textContent = 'Próxima trilha'; }

// ---- desafio da semana -----------------------------------------------------
// o tempo é um só para a carreira e o modo livre; o dinheiro só entra na carreira
const semana = () => { const n = SE.semanaDe(), g = SE.vira(guarda.le('semana', null), n); return g; }, guardaSe = g => guarda.poe('semana', g);
const cartaoSemana = () => { const g = semana(), D = SE.desafio(g.n), k = SE.placar(g).findIndex(q => q.eu) + 1; return `<article class="desafio semana"><h3>Desafio da semana<span>${SE.faltam() === 1 ? 'Último dia' : `Mais ${SE.faltam()} dias`}</span></h3><p>${D.t.nome} com ${D.j.nome} emprestado, igual para todo mundo. ${g.eu ? `Seu melhor é ${SE.diz(g.eu.t)}${g.amigos.length ? `, ${posto(k)} entre os amigos` : ''}.` : 'Compare o tempo com os amigos por código.'}</p><button data-semana class="forte">${g.eu ? 'Ver a tabela' : 'Ver o desafio'}</button></article>`; };
function mensagem(g) { const D = SE.desafio(g.n), casa = /github\.io$/.test(location.hostname) ? ' ' + location.origin + location.pathname : ''; return `Barro Catarina, desafio da semana ${g.n}: ${D.t.nome} com ${D.j.nome} em ${SE.diz(g.eu.t)}. Faz melhor? ${SE.codigo({ n: g.n, ...g.eu, nome: g.nome })}${casa}`; }
function desenhaSemana() {
  const g = semana(), D = SE.desafio(g.n), M = SE.pista(D).medalhas, e = monta(D.j, D.m), o = montagemOriginal(D.j), mexido = Object.keys(o).filter(c => D.m[c] !== o[c] && c !== 'cor').length, l = SE.placar(g), d = oficina.d, falta = SE.PREMIO.ouro - g.pago; guardaSe(g);
  $('seDiz').textContent = `Semana ${g.n}. ${SE.faltam() === 1 ? 'Troca amanhã.' : `Troca em ${SE.faltam()} dias.`} Mesma trilha, mesmo carro e mesmo tempo para todo mundo. Pode correr quantas vezes quiser: vale o melhor.`;
  $('seCarta').innerHTML = `<div><h3>${D.t.nome}<span>${nomeUF(D.t.uf)}, ${D.t.nivel.toLowerCase()}</span></h3><p>${D.j.nome} ${mexido ? 'preparado' : 'de fábrica'}: ${Math.round(e.numeros.cv)} cv, pneu de ${Math.round(e.pn.d)}". ${SE.TEMPO[D.tempo].nome}.</p><p class="onde">Ouro em ${relogio(M[0])}, prata em ${relogio(M[1])}, bronze em ${relogio(M[2])}.${d.livre ? '' : falta > 0 ? ` O carro é emprestado: não gasta nada seu. Paga até ${real(falta)}${g.pago ? ' a mais' : ''} esta semana.` : ' Você já ganhou todo o prêmio desta semana.'}</p></div><button id="seCorre" class="forte">${g.eu ? 'Tentar de novo' : 'Correr'}</button>`;
  $('seNome').value = g.nome; $('seCod').textContent = g.eu ? g.nome ? SE.codigo({ n: g.n, ...g.eu, nome: g.nome }) : 'Escreva um apelido para gerar o código.' : 'O código aparece depois que você completar o desafio.'; $('seManda').disabled = !g.eu || !g.nome; $('seManda').textContent = navigator.share && ehToque ? 'Mandar a mensagem' : 'Copiar a mensagem';
  const T = $('seTab').querySelector('table'); T.innerHTML = l.length ? `<tbody>${l.map((q, i) => `<tr${q.eu ? ' class="eu"' : ''}><th scope="row"></th><td>${SE.diz(q.t)}</td></tr>`).join('')}</tbody>` : '<tbody><tr><th scope="row">Ninguém correu ainda</th><td></td></tr></tbody>'; T.querySelectorAll('tr').forEach((r, i) => { if (l[i]) r.firstChild.textContent = `${posto(i + 1)} ${l[i].eu ? g.nome ? `${g.nome} (você)` : 'Você' : l[i].nome}${l[i].m ? `, ${l[i].m}` : ''}`; }); // o nome vem de fora: entra como texto
  $('seAntes').textContent = g.antes.length ? `Antes: ${g.antes.slice(0, 4).map(a => `semana ${a.n} em ${SE.diz(a.t)}`).join(', ')}.` : '';
}
$('seNome').addEventListener('change', () => { const g = semana(); g.nome = SE.apelido($('seNome').value); guardaSe(g); desenhaSemana(); });
$('seCola').addEventListener('keydown', e => { if (e.key === 'Enter') $('sePoe').click(); }); $('semana').addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' && e.key !== 'Escape') e.stopPropagation(); });
$('semana').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; som.liga(); if (b.id === 'seSai') { vai('encontros'); $('enSai').focus(); return; } const g = semana(), avisa = t => { $('seAviso').textContent = t; };
  if (b.id === 'seCorre') { if (ehToque && !semCheia) cheia(true); prova = { tipo: 'semana', D: SE.desafio(g.n), quebras: [], furos: 0 }; return espera(() => { abreTrilha(); comeca(); }); }
  if (b.id === 'sePoe') {
    const x = SE.leCodigo($('seCola').value); if (!x) return avisa('Não achei um código bom aí. Ele começa com BC- e vai até o fim da linha.'); const r = SE.junta(g, x); guardaSe(g); if (r === 'entrou' || r === 'melhorou') { $('seCola').value = ''; som.nota([523, 659, 784]); } desenhaSemana();
    const dif = g.eu && Math.round((g.eu.t - x.t) * 10) / 10; return avisa({ velho: `Esse código é da semana ${x.n}, que já passou.`, adiante: 'Esse código é de uma semana que ainda não começou aqui. Confira a data do aparelho.', seu: 'Esse código é o seu.', igual: `${x.nome} já está na tabela com um tempo igual ou melhor.`, cheio: 'A tabela já tem 40 pessoas.' }[r] || `${x.nome} entrou com ${SE.diz(x.t)}.${dif ? ` ${dif > 0 ? `Está ${SE.diz(dif)} na sua frente.` : `Você está ${SE.diz(-dif)} na frente.`}` : ''}`);
  }
  if (b.id === 'seManda' && g.eu) { const t = mensagem(g); if (navigator.share && ehToque) { try { await navigator.share({ text: t }); return; } catch (q) { if (q.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(t); b.textContent = 'Copiada: agora é só colar'; } catch { $('seCod').textContent = t; getSelection().selectAllChildren($('seCod')); b.textContent = 'Segure no texto e copie'; } }
});
function fimDaSemana() {
  const t = corrida.t + corrida.multa, g = semana(), n = prova.D.n, valeu = g.n === n, m = medalhaDe(def, t, 0, 0), ant = g.eu?.t, d = oficina.d, r = valeu ? SE.marca(g, t, m, !d.livre) : { melhor: false, ganho: 0 }; guardaSe(g); if (r.ganho) { oficina.recebe(r.ganho); oficina.salva(); }
  const l = valeu ? SE.placar(g) : [], k = l.findIndex(q => q.eu) + 1, frente = l[k - 2]; $('fAbriu').textContent = !valeu ? 'A semana virou enquanto você corria: este tempo não entra na tabela nova.' : (r.ganho ? `Prêmio da semana: ${real(r.ganho)}. ` : '') + (g.amigos.length ? frente ? `Faltam ${SE.diz(g.eu.t - frente.t)} para alcançar ${frente.nome}.` : 'Você lidera a tabela!' : 'Mande o código para os amigos e compare.');
  som.nota(r.melhor ? [523, 659, 784, 1047] : [523, 659]); prova.segue = () => { estado = 'x'; $('fim').close(); espera(comeca); };
  abreFim(m ? `Medalha de ${m}` : 'Chegou!', `${def.nome} com o ${esp.nome} em ${SE.diz(t)}${corrida.multa ? `, com ${SE.diz(corrida.multa)} de trator` : ''}.${ant ? r.melhor ? ` Recorde seu: ${SE.diz(ant - t)} a menos.` : ` Seu melhor é ${SE.diz(ant)}.` : ''}${m !== 'ouro' ? ` Ouro em ${relogio(def.medalhas[0])}.` : ''}`, '', 'Tentar de novo', 'Tabela e código');
}

// ---- jipe clube ------------------------------------------------------------
const gentes = n => n === 1 ? '1 pessoa' : `${n} pessoas`, clube = () => CL.clubeDe(oficina.d), foto = s => TU.retrato(s);
function montaComboio() { const C = clube(), l = comClube() ? CL.quemVai(C, def) : []; cenas.clube = l.length ? new Comboio(cenas, C, l, def.semente * 7 + oficina.d.n * 13 + 1) : null; }
function desenhaPortaClube() {
  const d = oficina.d, C = clube(), n = Object.keys(C.gente).length, q = CL.interessados(C), b = $('abreClube'), v = CL.quemVai(C, {}), cheio = n >= CL.sede(C).cabe, novo = !d.livre && !!(C.passeio || q.length && !cheio); b.disabled = !oficina.meu(base); b.classList.toggle('chama', novo);
  b.querySelector('span').textContent = d.livre ? 'Escolha quem vai junto' : C.passeio ? 'Tem passeio marcado' : q.length && !cheio ? `${junta(q.slice(0, 2).map(s => s.nome))} ${q.length > 1 ? 'querem' : 'quer'} entrar` : v.length ? `Vai junto: ${junta(v.map(s => s.nome))}` : n ? `${gentes(n)}, e ninguém vai junto` : 'Gente para andar junto';
}
const CASA = ['<path d="M36 40h8v24h-8z" fill="#7a5a3c"/><circle cx="26" cy="32" r="15" fill="#3f7a4a"/><circle cx="52" cy="30" r="17" fill="#4b8a55"/><circle cx="40" cy="22" r="15" fill="#5a9a62"/>', '<path d="M12 34h56v30H12z" fill="#c9b48a"/><path d="M8 34l32-14 32 14z" fill="#a3492f"/><path d="M24 42h32v22H24z" fill="#4a5560"/><path d="M24 47h32M24 52h32M24 57h32" stroke="#2f383f" stroke-width="1.500"/>', '<path d="M8 32q32-26 64 0v32H8z" fill="#8f9aa0"/><path d="M18 40h20v24H18zM42 40h20v24H42z" fill="#28324a"/><path d="M26 58l4-9 4 9z" fill="#ff8a3d"/>', '<path d="M6 36h68v28H6z" fill="#d8c9a6"/><path d="M2 36 40 14l38 22z" fill="#7a2f22"/><path d="M12 44h16v20H12zM32 44h16v20H32zM52 44h16v20H52z" fill="#28324a"/><path d="M62 24V6" stroke="#ddd" stroke-width="2"/><path d="M62 6l13 4-13 5z" fill="#ff6b1a"/>'].map(p => `<svg class="cara" viewBox="0 0 80 80" aria-hidden="true"><rect width="80" height="80" rx="8" fill="#28402f"/>${p}<path d="M0 64h80v16H0z" fill="#6a4a30"/></svg>`);
function desenhaClube() {
  const d = oficina.d, C = clube(), S = CL.sede(C), ids = Object.keys(C.gente), v = CL.quemVai(C, {}).map(s => s.id), q = d.livre ? [] : CL.interessados(C), cheio = ids.length >= S.cabe, px = CL.proximo(C), o = d.livre ? null : CL.obra(C, d.din), P = d.livre ? null : C.passeio, t = P && TRILHAS.find(x => x.id === P.t), pode = oficina.anda(base);
  $('clDiz').textContent = d.livre ? 'No modo livre todo mundo é do clube. Escolha até duas pessoas para irem junto.' : 'Quem vai junto segue atrás de você. Atolou, a turma puxa você de ré. Se alguém ficar, volte e tire. Clube bom não deixa ninguém para trás.';
  const cara = (s, n) => `<article class="gente">${foto(s)}<div><h3>${s.nome}<span>${nomeJ(s.jipe)}</span></h3><p>${s.jeito}</p>${n}</div>`;
  $('clLista').innerHTML = (t ? `<article class="desafio">${CASA[C.sede]}<div><h3>Passeio do clube<span>${P.ate - d.n === 1 ? 'Última corrida' : `Vale por ${P.ate - d.n} corridas`}</span></h3><p>${t.nome}, ${nomeUF(t.uf)}, ${t.nivel.toLowerCase()}. ${v.length ? `${junta(v.map(i => CL.socio(i).nome))} ${v.length > 1 ? 'vão' : 'vai'} no comboio.` : 'Escolha abaixo quem vai no comboio.'}</p><p class="onde">Chegando todo mundo, paga ${real(CL.paga(t, Math.max(1, v.length)))} além do prêmio da trilha.</p></div><button data-passeio class="forte" ${v.length && pode ? '' : 'disabled'}>${!pode ? 'Precisa de um carro que ande' : v.length ? 'Sair em comboio' : 'Falta escolher quem vai'}</button></article>` : '')
    + (d.livre ? '' : `<article class="gente sede">${CASA[C.sede]}<div><h3>${S.nome}<span>${ids.length} de ${S.cabe}</span></h3><p>${S.da}</p><p class="onde">Moral ${C.moral}. Caixa do clube: ${real(C.caixa)}${ids.length ? `, e entram ${real(CL.MENSAL * ids.length)} por corrida` : ''}.${o ? ` Próxima: ${o.nome}. ${o.da}` : ''}</p></div>${o ? `<button data-sede ${o.pode ? '' : 'disabled'}>${o.pode ? `${o.nome} por ${real(o.preco)}${o.caixa ? `: a caixa cobre ${real(o.caixa)}` : ''}` : `${o.nome}: faltam ${real(o.falta - d.din)}`}</button>` : ''}</article>`)
    + q.map(s => cara(s, `<p class="onde">Quer entrar no clube.</p>`) + `<button data-chama="${s.id}" class="${cheio ? '' : 'forte'}" ${cheio ? 'disabled' : ''}>${cheio ? 'Não cabe: precisa de uma sede maior' : 'Chamar para o clube'}</button></article>`).join('')
    + (ids.length ? `<h3 class="faixa">${d.livre ? 'O clube' : 'Quem é do clube'}</h3>` : '') + CL.SOCIOS.filter(s => C.gente[s.id]).map(s => { const g = C.gente[s.id], n = CL.nivel(C, s), vai = v.includes(s.id); return cara(s, `<p class="onde">${bonito(CL.NIVEL[n])}.${d.livre ? '' : `${g.p ? ` Já andaram juntos ${g.p} ${g.p > 1 ? 'vezes' : 'vez'}.` : ''}${g.u ? ` Puxou você ${g.u} ${g.u > 1 ? 'vezes' : 'vez'}.` : ''}${g.r ? ` Você puxou ${g.r} ${g.r > 1 ? 'vezes' : 'vez'}.` : ''}`}</p>`) + `<button data-vai-junto="${s.id}" aria-pressed="${vai}" class="${vai ? 'on' : ''}">${vai ? 'Vai com você' : 'Levar junto'}</button></article>`; }).join('')
    + (px && !d.livre ? `<p class="faixa onde">A próxima pessoa se interessa quando o clube tiver ${px.pede} de moral. Cada pessoa que chega com você vale 1, um passeio vale mais 3, e deixar alguém para trás tira 2.</p>` : '');
}
$('clube').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; som.liga(); const d = oficina.d, C = clube(); if (b.id === 'clSai') { vai('menu'); $('abreClube').focus(); return; }
  const volta = s => { oficina.salva(); desenhaClube(); $('clLista').querySelector(s)?.focus(); };
  if (b.dataset.vaiJunto) { CL.troca(d, b.dataset.vaiJunto); return volta(`[data-vai-junto=${b.dataset.vaiJunto}]`); } if (b.dataset.chama && CL.chama(C, b.dataset.chama)) { som.nota([523, 659, 784]); renovaQuadro(); return volta(`[data-vai-junto=${b.dataset.chama}]`); }
  if ('sede' in b.dataset) { const o = CL.ergue(C, d.din); if (!o) return; d.din -= o.falta; som.nota([523, 659, 784, 1047]); return volta('[data-sede]'); }
  if ('passeio' in b.dataset && C.passeio && oficina.anda(base)) { if (ehToque && !semCheia) cheia(true); escolha.trilha = C.passeio.t; escolha.serv = null; guarda.poe('escolha', escolha); espera(() => { abreTrilha(); comeca(); }); }
});
// chegou: conta quem veio junto. Devolve o texto da tela do fim
function fechaClube() {
  const d = oficina.d, K = cenas.clube; if (d.livre && !K || !comClube()) return ''; const C = clube(), r = K ? K.fim(jipe.p[2]) : { chegaram: [], ficaram: [] }, nomes = l => junta(l.map(i => CL.socio(i).nome)); let a = null;
  if (!d.livre) { a = CL.acerta(C, { t: def, ...r }); corrida.extras.push(...a.linhas); } if (!K) return '';
  return [r.chegaram.length ? `${nomes(r.chegaram)} ${r.chegaram.length > 1 ? 'chegaram' : 'chegou'} com você.` : '', ...r.ficaram.map(i => `${CL.socio(i).nome} ficou para trás: “${CL.socio(i).f.fica}”`), a?.moral ? `Moral do clube: ${a.moral > 0 ? '+' : '−'}${Math.abs(a.moral)}.` : '', a?.subiu.length ? `${nomes(a.subiu)} preparou mais o carro.` : ''].filter(Boolean).join(' ') + ' ';
}

// ---- Defesa Civil ----------------------------------------------------------
// defesa = { t (trilha), M (o andamento), cena, acabou, fim, texto } do aceite até sair da tela do fim
const DESENHO = '<svg class="cara" viewBox="0 0 80 80" aria-hidden="true"><rect width="80" height="80" rx="8" fill="#28324a"/><path d="M12 42 40 18l28 24z" fill="#ff8a3d"/><path d="M20 42h40v24H20z" fill="#f1efe6"/><path d="M35 48h10v18H35z" fill="#28324a"/><path d="M4 58q9-7 18 0t18 0 18 0 18 0v18H4z" fill="#8a6a45"/><path d="M4 64q9-7 18 0t18 0 18 0 18 0" fill="none" stroke="#c9ab7c" stroke-width="2.5"/><circle cx="33" cy="25" r="4.5" fill="#b98460"/><path d="M27 36q6-9 12 0z" fill="#ff6b1a"/><path d="M37 30l8-12" stroke="#b98460" stroke-width="3" stroke-linecap="round"/></svg>';
function cartaoDefesa() {
  const d = oficina.d, livre = d.livre, C = d.defesa; if (!livre && !C) return ''; const pode = oficina.anda(base), serve = pode && DC.serveCarro(base.id), outro = serve ? null : oficina.jipes.find(j => DC.serveCarro(j.id) && oficina.anda(j)), s = d.salvos, n = livre ? 0 : C.ate - d.n, t = livre ? null : TRILHAS.find(q => q.id === C.t), nl = DC.lugares(base.id);
  return `<article class="desafio">${DESENHO}<div><h3>${livre ? 'Treino da Defesa Civil' : 'A Defesa Civil está chamando'}${livre ? '' : `<span>${n === 1 ? 'Última corrida' : `Vale por ${n} corridas`}</span>`}</h3><p>${livre ? 'Uma trilha sorteada depois da enchente.' : `${t.nome}, ${nomeUF(t.uf)}, ${t.nivel.toLowerCase()}. O rio saiu da caixa.`} Leve os remédios ao posto, tire as pessoas dos telhados e da beira, e abra a estrada até o abrigo. A água sobe o tempo todo, e uma hora ela fecha a passagem.</p><p class="onde">${serve ? `No ${nomeJ(base.id)} cabem ${nl} pessoas.${livre ? '' : ` Pode render até ${real(DC.rende(t, base.id))}, fora o prêmio da trilha.`}` : pode ? `O ${nomeJ(base.id)} não tem lugar para levar gente.` : `O ${nomeJ(base.id)} ainda não anda.`}${!livre && s?.g ? ` Você já tirou ${pessoas(s.g)} da água em ${s.n} ${s.n > 1 ? 'chamados' : 'chamado'}.` : ''}</p></div><button data-defesa="${outro ? 'troca:' + outro.id : 'sim'}" class="${serve || outro ? 'forte' : ''}" ${serve || outro ? '' : 'disabled'}>${serve ? livre ? 'Começar o treino' : 'Atender o chamado' : outro ? `Trocar para o ${outro.nome}` : pode ? 'Precisa de dois lugares' : 'Precisa de um carro que ande'}</button></article>`;
}
// a Dodge dos bombeiros: depois de oito chamados completos, o nono é com ela
const BOMBEIRO = { cara: { pele: '#8f5f41', cabelo: '#1c1512', bigode: 1, chapeu: 'bone', corH: '#a3231b', camisa: '#c9a24a', olho: '#2d2018' } };
function cartaoUltimo() {
  const d = oficina.d; if (!FV.chamou(d)) return ''; const t = FV.trilhaDoUltimo(), n = (d.ultimoEm || 0) - d.n, ab = acesso(t);
  return `<article class="desafio">${TU.retrato(BOMBEIRO)}<div><h3>O último chamado da Dodge<span>${n > 0 ? `Em ${n} ${n > 1 ? 'corridas' : 'corrida'}` : 'Você dirige ela'}</span></h3><p class="voz">“Ela dá baixa este mês, depois de quarenta anos de enchente. O comando quer mandar para o ferro-velho. Se fizer mais este com ela, eu digo a eles que ela já tem dono.”</p><p>${t.nome}, ${nomeUF(t.uf)}, ${t.nivel.toLowerCase()}. O carro é a Power Wagon do quartel: cansada, mas de guincho, snorkel e pneu de lama. Complete o chamado com ela e ela é sua: remédio no posto, estrada aberta e todo mundo no abrigo.</p><p class="onde">Quebra e pneu nesta viagem são por conta deles. O equipamento fica no quartel.${ab ? '' : ` A trilha abre com ${t.estrelas} estrelas.`}</p></div><button data-ultimo="1" class="${n > 0 || !ab ? '' : 'forte'}" ${n > 0 || !ab ? 'disabled' : ''}>${n > 0 ? 'A chuva deu uma trégua' : ab ? 'Assumir a Dodge' : 'Trilha fechada'}</button></article>`;
}
function entraUltimo() { if (!FV.podeUltimo(oficina.d) || !acesso(FV.trilhaDoUltimo())) return; if (ehToque && !semCheia) cheia(true); defesa = { t: FV.ULTIMO.t, ultimo: 1 }; escolha.trilha = defesa.t; guarda.poe('escolha', escolha); espera(() => { abreTrilha(); comeca(); }); }
// os favores de seu Osório
function cartaoFavor() {
  const d = oficina.d, F = FV.daVezF(d); if (!F) return ''; const t = TRILHAS.find(q => q.id === F.t), s = FV.favorEm(d, t, escolha.jipe), ab = acesso(t), outro = s.serve ? null : oficina.jipes.find(j => oficina.anda(j) && FV.favorEm(d, t, j.id).serve);
  return `<article class="desafio">${TU.retrato(FV.OSORIO)}<div><h3>${F.tit}<span>Favor ${FV.feitos(d) + 1} de ${FV.FAVORES.length}</span></h3><p class="voz">“${F.pede}”</p><p>${t.nome}, ${nomeUF(t.uf)}, ${t.nivel.toLowerCase()}. ${F.como}${s.q === 'resgate' ? ` ${seuGuincho(t, s)}` : ''}</p><p class="onde">Seu Osório não paga em dinheiro, e o prêmio da trilha é seu. Não vence: ele espera.${ab ? '' : ` A trilha abre com ${t.estrelas} estrelas.`}</p></div><button data-favor="1" class="${ab && (s.serve || outro) ? 'forte' : ''}" ${ab && (s.serve || outro) ? '' : 'disabled'}>${!ab ? 'Trilha fechada' : s.serve ? 'Aceitar e ver a trilha' : outro ? `Ir com o ${outro.nome}` : 'Precisa de outro carro'}</button></article>`;
}
// o leilão do Classe G: chegar no Porto da Manga abre o pátio; pregao = { n, olha } entre a tela do fim e o martelo
let pregao = null;
const martelo = new Martelo($('leilao'), som, {
  comeca: () => { LE.foiEmbora(oficina.d); oficina.salva(); }, bateu: P => { const d = oficina.d; if (!P.fim.meu) return { volta: LE.VOLTA }; LE.arremata(d, P); guardaPerdido(d, LE.LOTE); oficina.salva(); renovaQuadro(); return { obra: etapasDe(JIPES.find(j => j.id === LE.LOTE), d).reduce((s, e) => s + e.custo, 0), sete: AC.ACERVO.every(i => d.meus.includes(i)) }; },
  fecha: () => menu(),
});
$('fLeilao').onclick = () => { if (!pregao) return; const P = new LE.Pregao({ ...pregao, din: oficina.d.din }); pregao = null; $('fim').close(); martelo.abre(P); };
function cartaoLeilao() {
  const d = oficina.d; if (!LE.marcado(d)) return ''; const t = LE.patio(), n = LE.faltaVoltar(d); if (!acesso(t)) return '';
  return `<article class="desafio">${TU.retrato(LE.LEILOEIRO)}<div><h3>Leilão da Receita: Classe G<span>${n ? `Em ${n} ${n > 1 ? 'corridas' : 'corrida'}` : 'Lote 47'}</span></h3><p class="voz">“${d.leilao?.n ? 'Voltou, sim. Quem arrematou não aguentou a papelada.' : 'Quarenta anos debaixo de uma mangueira, e ainda é o carro mais bonito do pátio.'}”</p><p>${t.nome}, ${nomeUF(t.uf)}, ${t.nivel.toLowerCase()}. O pátio fica no fim da trilha. Quanto antes você chegar, mais coisa dá para olhar no carro antes do martelo.</p><p class="onde">Lance a partir de ${real(LE.ABRE)}, contra gente da turma. Carro de pátio esconde defeito, e o que você não achar entra na conta da reforma.${!n && d.din < LE.ABRE ? ` Faltam ${real(LE.ABRE - d.din)} para o primeiro lance.` : ''}</p></div><button data-leilao="1" class="${n || d.din < LE.ABRE ? '' : 'forte'}" ${n ? 'disabled' : ''}>${n ? 'Ainda não voltou' : 'Ver a trilha'}</button></article>`;
}
function vaiLeilao() { const t = LE.patio(); if (!LE.temHoje(oficina.d) || !acesso(t)) return; escolha.trilha = t.id; escolha.serv = null; guarda.poe('escolha', escolha); mapa.uf = t.uf; vai('mapa'); $('trilhas').querySelector('[aria-checked=true]')?.scrollIntoView({ block: 'start' }); }
// os sete importados que não se compram: quem está na garagem, quem está em obra e quem falta
const CADE = { f350: 'afundada num açude', bronco: 'na aposta com o Zé Bruno', blazer: 'em três pedaços', chief: 'só tem a foto', scout: 'com seu Osório', w200: 'com os bombeiros', classeg: 'no leilão da Receita' };
function cartaoAcervo() {
  const d = oficina.d; if (d.livre || !AC.ACERVO.some(i => d.meus.includes(i))) return ''; const n = AC.prontos(d), pode = AC.podeReceber(d), l = AC.ACERVO.map(i => { const e = AC.comoEsta(d, i); return `<li class="${e}">${AC.nomeDe(i)}<span>${e === 'pronto' ? 'pronto' : e === 'obra' ? 'em reforma' : N.solto(d, i) ? CADE[i] : 'ninguém conta onde'}</span></li>`; }).join('');
  return `<article class="desafio acervo"><div><h3>O acervo dos importados<span>${n} de ${AC.ACERVO.length} prontos</span></h3><ul>${l}</ul><p class="onde">${d.acervo ? AC.visitas(d) ? `A exposição está aberta: ${real(AC.VISITA)} de visitas em cada trilha que você terminar.` : 'A exposição fechou: ela só abre com os sete na garagem e inteiros.' : `Com os sete na garagem e reformados: ${real(AC.PREMIO)} de prêmio, e a exposição rende ${real(AC.VISITA)} em cada trilha terminada.`}</p></div>${pode ? '<button data-acervo="1" class="forte">Abrir a exposição</button>' : ''}</article>`;
}
function premiaAcervo() {
  const d = oficina.d, v = AC.recebe(d); if (!v) return; oficina.salva(); som.nota([523, 659, 784, 1047, 1319]);
  conta1({ cara: TU.retrato(FV.OSORIO), tit: 'Os sete na mesma garagem', voz: ['Eu vim de ônibus só para ver a Scout. E dei de cara com os sete.', 'Tem carro aí que eu achei que nunca mais ia ouvir ligar.'], diz: `O museu do automóvel pagou ${real(v)} para fazer a exposição na sua garagem. Enquanto os sete estiverem aí, as visitas rendem ${real(AC.VISITA)} em cada trilha que você terminar.`, ok: 'Abrir as portas', faz: () => { desenhaServicos(); $('svSai').focus(); } });
}
function aceitaFavor() {
  const d = oficina.d, F = FV.daVezF(d), t = F && TRILHAS.find(q => q.id === F.t); if (!F || !acesso(t)) return; if (!FV.favorEm(d, t, escolha.jipe).serve) { const j = oficina.jipes.find(q => oficina.anda(q) && FV.favorEm(d, t, q.id).serve); if (!j) return; escolha.jipe = j.id; abreJipe(); posiciona(); }
  escolha.trilha = t.id; escolha.serv = FV.favorEm(d, t, escolha.jipe).chave; guarda.poe('escolha', escolha); mapa.uf = t.uf; vai('mapa'); $('trilhas').querySelector('[aria-checked=true]')?.scrollIntoView({ block: 'start' });
}
const pessoas = n => n === 1 ? '1 pessoa' : `${n} pessoas`;
function entraDefesa(q) {
  const d = oficina.d; if (q.startsWith('troca:')) { escolha.jipe = q.slice(6); guarda.poe('escolha', escolha); abreJipe(); posiciona(); desenhaServicos(); $('svLista').querySelector('[data-defesa]')?.focus(); return; }
  if (!DC.serveCarro(base.id) || !oficina.anda(base) || !d.livre && !d.defesa) return; if (ehToque && !semCheia) cheia(true); const t = d.livre ? DC.treino(base.id) : d.defesa.t; defesa = { t }; escolha.trilha = t; guarda.poe('escolha', escolha); espera(() => { abreTrilha(); comeca(); });
}
function montaDefesa() {
  const M = defesa.M = new DC.Missao(TRILHAS.find(t => t.id === def.id), def.defesa), desce = () => { esp.massa -= corrida.carga?.f.kg || 0; corrida.carga = null; };
  defesa.cena = new Salvamento(cenas, M, modelo.mKit, { fala, ocupa, som, jipe: () => jipe, raio: () => { mundo.raio(); som.trovao(0.4 + Math.random() * 1.6); },
    entregou: () => { M.entrega(corrida.carga.vida); desce(); modelo.levaCarga(null); $('cargaP').hidden = true; som.nota([523, 659, 784]); fala(M.vida < DC.VALE ? 'Chegou quase tudo estragado… Valeu a tentativa. Agora vai buscar a gente ilhada!' : 'Remédio entregue! Agora vai buscar a gente ilhada.', 4.5); },
    pegou: e => { const antes = corrida.carga?.f.tipo === 'pessoas' ? corrida.carga.vida : 100, larga = !M.entregou && corrida.carga && corrida.carga.f.tipo !== 'pessoas'; desce(); M.pega(e); const f = DC.passageiros(M.salvos); esp.massa += f.kg; corrida.carga = new Carga(f); corrida.carga.vida = antes; modelo.levaCarga(f); $('cargaP').hidden = false; som.nota([587, 740, 880]); const falta = defesa.cena.falta(); if (larga) defesa.cena.semRemedio(); fala(larga ? `As caixas de remédio ficaram para trás, não cabia tudo.${falta ? ` Ainda ${falta > 1 ? 'faltam' : 'falta'} ${falta}.` : ' Vai para o abrigo!'}` : falta ? `${pessoas(M.salvos)} a bordo${e.cao ? ', e o caramelo no colo' : ''}. Ainda ${falta > 1 ? 'faltam' : 'falta'} ${falta}.` : `Todo mundo a bordo${e.cao ? ', e o caramelo no colo' : ''}! Agora é chegar no abrigo.`, 4.5); } });
}
function tocaDefesa(dt) {
  if (defesa.acabou) { defesa.cena.anda(dt, 0, false); return; } const M = defesa.M, s = corrida.t + corrida.multa, r = defesa.cena.anda(dt, s, corrida.valendo), a = terreno.eventos.filter(e => (e.t === 'arvore' || e.t === 'gigante') && e.feito).length; M.abriu = a;
  if (estado !== 'jogo') return; const q = Math.ceil(M.sobra(s)); mostraProva(`${relogio(q)} até a água fechar`, `${defesa.cena.proxima(jipe.p[2])} · ${M.salvos} de ${M.plano.gente} a salvo`, q < 60 ? 'mal' : ''); if (r === 'fechou') fechouAgua();
}
function fimDefesa(chegou) {
  if (!emDefesa()) return; const d = oficina.d, M = defesa.M; defesa.acabou = true; const f = defesa.fim = DC.conta(M, { chegou, tempo: corrida.t + corrida.multa }); $('prova').hidden = true; const n = M.plano.gente - M.salvos;
  defesa.texto = f.completo ? `Remédio no posto, estrada aberta e todo mundo no abrigo${M.cao ? ', até o caramelo' : ''}.` : [M.salvos ? `Você tirou ${pessoas(M.salvos)} da água.` : '', n ? `${n > 1 ? `As outras ${n}` : 'A outra'} o helicóptero buscou depois.` : '', M.entregou ? '' : 'Os remédios não chegaram ao posto.', M.abriu < M.plano.arvores ? 'Ficou árvore na estrada, e a ambulância teve de esperar.' : ''].filter(Boolean).join(' '); if (d.livre) return;
  if (chegou) corrida.extras.push(...f.linhas); const C = d.defesa, em = d.defesaEm; DC.anota(d, M, f);
  if (defesa.ultimo) { d.defesa = C; d.defesaEm = em; if (f.completo) { guardaPerdido(d, FV.ULTIMO.v); defesa.ganhou = 1; defesa.texto += ' A tropa fez fila na porta do quartel e entregou a chave: a Power Wagon está na sua oficina. Agora é restaurar.'; } else { d.ultimoEm = d.n + 1 + FV.ULTIMO.espera; defesa.texto += ' A Dodge voltou para o quartel, e o tenente dá outra chance na próxima chuva.'; } }
  oficina.salva();
}
// não deu tempo (ou o carro ficou): quem está a bordo sai de helicóptero, e paga só parte
function fechouAgua(tit = 'A água fechou a estrada', txt = `O rio cobriu tudo em ${def.nome}. O helicóptero tirou vocês de lá, e o carro volta de prancha quando a água baixar.`) {
  fimDefesa(false); const f = defesa.fim, d = oficina.d; $('fAbriu').textContent = defesa.texto; if (!d.livre) { if (defesa.M.salvos) aprende(N.daMetade(TRILHAS.find(q => q.id === def.id))); passaDia(); oficina.recebe(f.total); renovaQuadro(); } som.nota([392, 330, 262]);
  abreFim(tit, txt, d.livre ? '' : `<tbody>${f.linhas.map(([a, v]) => `<tr><th scope="row">${a}</th><td>${v ? '+ ' : ''}${real(v)}</td></tr>`).join('') || '<tr><th scope="row">Nada entregue</th><td></td></tr>'}</tbody><tfoot><tr class="cx"><th scope="row">Em caixa</th><td>${real(d.din)}</td></tr></tfoot>`, '', 'Voltar aos serviços');
}
function largaDefesa() { if (!defesa) return ''; let t = ''; if (emDefesa() && corrida && estado !== 'x') { const d = oficina.d; if (defesa.ultimo) d.ultimoEm = d.n + FV.ULTIMO.espera; else if (!d.livre) { d.defesa = null; d.defesaEm = d.n + 2; } if (!d.livre) renovaQuadro(); t = 'Você saiu do chamado. Outra equipe assumiu.'; } defesa = null; $('prova').hidden = true; return t; }

// ---- nível, carteira e a caçada dos especiais ------------------------------
// exame = { k (classe da carteira), prazo, acabou, passou } da largada até sair da tela do fim
const emExame = () => exame && !exame.acabou, barra = k => `<span class="barra" aria-hidden="true"><i style="width:${Math.round(lim(k, 0.02, 1) * 100)}%"></i></span>`;
// soma a experiência e escreve na tela do fim
function aprende(v) {
  const r = N.ganha(oficina.d, v); if (!r) return; $('fNivel').hidden = false; $('fNivel').innerHTML = `${r.subiu ? `<p class="subiu">Você subiu para o nível ${r.n}, ${r.nome}! Agora abre: ${r.subiu.join('; ')}.</p>` : ''}<p><b>+ ${r.v} de experiência</b><span>${r.falta ? `Nível ${r.n}, ${r.nome}: faltam ${r.falta.toLocaleString('pt-BR')}` : `Nível ${r.n}, ${r.nome}`}</span></p>${barra(r.k)}`;
}
function desenhaNivel() {
  const d = oficina.d, a = N.andamento(d.xp), li = (c, t, s) => `<li class="${c}">${t}<span>${s}</span></li>`; $('nvTit').textContent = `Nível ${a.n}, ${a.nome}`;
  $('nvCorpo').innerHTML = `${barra(a.k)}<p>${a.falta ? `Faltam ${a.falta.toLocaleString('pt-BR')} de experiência para ${a.prox}.` : 'Você chegou ao topo.'} Trilha difícil ensina mais. Medalha, frete, resgate, duelo, prova, expedição e Defesa Civil somam.</p><h3>O que cada nível abre</h3><ol class="niveis">${N.NIVEIS.map((q, i) => li(i < a.n ? 'ok' : '', `<b>${i + 1}. ${q.nome}</b>`, bonito(q.abre))).join('')}</ol>
<h3>Carteira de caminhão</h3><ul class="niveis">${N.CLASSES.map(k => { const C = N.CARTA[k], tem = N.temCarta(d, k); return li(tem ? 'ok' : '', `<b>${bonito(C.nome)}</b>`, `${junta(C.carros.map(nomeJ))}. ${tem ? 'Você já tem.' : N.proximaCarta(d) === k ? 'A prova é com Dona Jurema, em Serviços.' : a.n < C.nivel ? `Prova a partir do nível ${C.nivel}.` : 'Antes dela vem a de cima.'}`); }).join('')}</ul>
<h3>Os especiais</h3><ul class="niveis">${N.ESPECIAIS.map(E => { const meu = d.meus.includes(E.v), s = N.solto(d, E.v), nv = N.nivelDoCarro(E.v); return li(meu ? 'ok' : s ? 'vez' : '', `<b>${nomeJ(E.v)}</b>`, meu ? 'Na sua garagem.' : d.ja[E.v] ? 'Já foi seu, e dá para buscar outro.' : s ? E.diz : `${a.n < nv ? `Nível ${nv}. ` : ''}${N.facanhas(d, E.v).map(q => `${q.t}${q.n > 1 ? ` (${q.q} de ${q.n})` : q.ok ? ' (feito)' : ''}`).join('. ')}.`); }).join('')}</ul>`;
}
$('abreNv').onclick = e => { e.stopPropagation(); som.liga(); desenhaNivel(); $('nivelD').showModal(); $('nivelD').scrollTop = 0; }; $('nvSai').onclick = () => $('nivelD').close();
// alguém lembrou de uma história: a caçada de um especial começa aqui, na volta de uma corrida
const quemConta = id => id === 'bombeiro' ? { nome: 'O tenente dos bombeiros', cara: TU.retrato(BOMBEIRO) } : { nome: CL.socio(id).nome, cara: foto(CL.socio(id)) };
function novidade() {
  const d = oficina.d; if (d.livre || expd() || $('prosa').open) return; const E = N.pistaNova(d); if (!E) return; d.pistas[E.v] = 1; if (E.v === FOTO.v) fotoDe(d).leva = true; oficina.salva(); renovaQuadro(); desenhaMenu();
  const q = quemConta(E.quem); conta1({ cara: q.cara, tit: q.nome, voz: E.voz, diz: E.diz, ok: 'Vou atrás', faz: () => {} });
}
// quem já jogava fica sabendo uma vez só de onde começou
function chegouNivel() {
  const d = oficina.d; if (!oficina.veioDeAntes || d.livre || !d.n) return; const a = N.andamento(d.xp), c = N.CLASSES.filter(k => N.temCarta(d, k)).at(-1), q = quemConta('zeze');
  conta1({ cara: q.cara, tit: `Você é nível ${a.n}, ${a.nome}`, voz: ['Agora o clube dá nível para quem anda. Olhei tudo o que você já fez e contei desde a primeira trilha.'], diz: `O que é seu continua seu: carros, peças, dinheiro e trilhas abertas.${c ? ` Como você já tem caminhão, a carteira ${N.CARTA[c].nome} veio junto.` : ''} O que mudou é o que falta comprar e a caçada dos especiais.${SV.temCopia(guarda) ? ' Guardei uma cópia do seu progresso de antes, em Meu progresso.' : ''}`, ok: 'Entendi', faz: () => $('abreNv').focus() });
}
function cartaoCacada() { // os que não têm cartão próprio em Serviços
  const d = oficina.d; return N.cacada(d).filter(E => ['f350', 'blazer', 'chief', 'bronco'].includes(E.v) || E.v === 'scout' && !d.favor).map(E => { const q = quemConta(E.quem); return `<article class="desafio">${q.cara}<div><h3>A caçada: ${nomeJ(E.v)}<span>Especial</span></h3><p class="voz">“${E.voz[1]}”</p><p class="onde">${E.diz}</p></div><button data-caca="${E.v}" class="forte">${E.v === 'bronco' ? 'Ir aos encontros' : 'Ver na loja'}</button></article>`; }).join('');
}
function vaiCacada(v) { if (v === 'bronco') { vai('encontros'); return $('enSai').focus(); } vai('loja', 'jipes'); loja.marca = marcaDe(JIPES.find(j => j.id === v)); loja.jipe = v; loja.desenha(); loja.mostra(); document.querySelector(`#loja [data-jipe="${v}"]`)?.scrollIntoView({ block: 'start' }); }
function cartaoCarta() {
  const d = oficina.d, k = N.proximaCarta(d); if (!k) return ''; const C = N.CARTA[k], t = TRILHAS.find(q => q.id === C.t);
  return `<article class="desafio">${TU.retrato(TU.quem('jurema'))}<div><h3>Prova da carteira ${C.nome}<span>${N.LIMITE - 1} pontos de folga</span></h3><p class="voz">“${C.voz.join(' ')}”</p><p>${t.nome}, ${nomeUF(t.uf)}, com o ${nomeJ(C.v)} emprestado e carregado. Trator ou capotamento reprova na hora. Quebra tira 2 pontos; guincho, carga estragada e atraso tiram 1 ou mais. Com ${N.LIMITE} você está fora.</p><p class="onde">Com ela você pode ter ${junta(C.carros.map(nomeJ))}. Pode tentar quantas vezes quiser.</p></div><button data-carta="${k}" class="forte">Fazer a prova</button></article>`;
}
function entraExame(k) { if (N.proximaCarta(oficina.d) !== k) return; if (ehToque && !semCheia) cheia(true); exame = { k }; espera(() => { abreTrilha(); comeca(); }); }
const contaExame = () => N.erros(exame.k, { guinchos: corrida.guinchos, resgates: corrida.resgates, quebras: corrida.quebras, tombou: exame.tombou, vida: corrida.carga?.vida ?? 100, tempo: corrida.t + corrida.multa }, exame.prazo);
function tocaExame() {
  if (exame.acabou || estado !== 'jogo') return; if (jipe.capotado) exame.tombou = 1; const E = contaExame(), s = exame.prazo - corrida.t - corrida.multa; mostraProva(E.n ? `Perdeu ${pontos(E.n)} de ${N.LIMITE}` : 'Nenhum ponto perdido', s > 0 ? `${relogio(Math.ceil(s))} no tempo` : 'fora do tempo', E.n ? 'mal' : 'bom'); if (E.n >= N.LIMITE) fimDoExame(false);
}
function fimDoExame(chegou) {
  if (exame.acabou) return; const d = oficina.d, E = contaExame(), C = N.CARTA[exame.k], ok = chegou && E.n < N.LIMITE, r = TU.quem('jurema'); exame.acabou = true; exame.tombou = 0; exame.passou = ok; $('prova').hidden = true; if (ok) { d.cart[exame.k] = 1; oficina.salva(); renovaQuadro(); }
  $('fAbriu').textContent = `${r.nome}: “${ok ? 'Está vendo? Caminhão se leva com a cabeça. Toma, é sua.' : 'Hoje não. Descansa, e a gente faz de novo.'}”${ok ? ` Agora você pode ter ${junta(C.carros.map(nomeJ))}.` : ''}`; som.nota(ok ? [523, 659, 784, 1047] : [392, 330, 262]);
  abreFim(ok ? `Carteira ${C.nome}: passou!` : 'Não foi desta vez', `${def.nome} com o ${esp.nome}, em ${relogio(corrida.t + corrida.multa)}.${!chegou && E.n < N.LIMITE ? ' Ficou no caminho.' : ''}`, `<tbody>${E.linhas.map(([a, v]) => `<tr class="gasto"><th scope="row">${a}</th><td>− ${pontos(v)}</td></tr>`).join('') || '<tr><th scope="row">Nada a descontar</th><td></td></tr>'}</tbody><tfoot><tr class="cx"><th scope="row">Perdeu</th><td>${pontos(E.n)} de ${N.LIMITE}</td></tr></tfoot>`, ok ? '' : 'Tentar de novo', 'Voltar aos serviços');
}
function largaExame() { if (!exame) return; exame = null; $('prova').hidden = true; $('fDe').hidden = false; $('fProx').textContent = 'Próxima trilha'; }

// ---- duelos com a turma ----------------------------------------------------
// duelo = { D (o desafio), v (vitórias suas contra a pessoa), cena, acabou, ganhou, texto, conta } do aceite até sair da tela do fim
const podeDuelo = D => categorias(base, esp).includes(D.cat), aposta = D => D.final ? `Vale ${TU.oQueVale(D)}. Você põe ${real(D.din)}.` : D.peca ? `Vale ${D.nome} (${real(D.vale)}). Você põe ${real(D.din)}.` : `Cada um põe ${real(D.din)}.`;
function cartaoDuelo() {
  const d = oficina.d, D = d.livre ? null : d.rival; if (!D) return ''; const r = TU.quem(D.id), t = TRILHAS.find(q => q.id === D.t), n = D.ate - d.n, serve = podeDuelo(D), outro = serve ? null : oficina.jipes.find(j => oficina.anda(j) && categorias(j, monta(j, oficina.montagem(j))).includes(D.cat)), falta = d.din < D.din;
  return `<article class="desafio">${TU.retrato(r)}<div><h3>${D.final ? `${r.nome} põe o carro na mesa` : `${r.nome} te desafiou`}<span>${n === 1 ? 'Última corrida' : `Vale por ${n} corridas`}</span></h3><p class="voz">“${r.f[D.final ? 'final' : 'chama']}”</p><p>${t.nome}, ${nomeUF(t.uf)}, categoria ${CAT[D.cat]}. ${aposta(D)}</p><p class="onde">${r.bom} Quem fizer no menor tempo leva, e o prêmio da trilha é seu de qualquer jeito.</p></div><button data-duelo="${outro ? 'troca:' + outro.id : 'sim'}" class="${falta ? '' : 'forte'}" ${falta || !serve && !outro ? 'disabled' : ''}>${falta ? `Aposta de ${real(D.din)}: falta dinheiro` : serve ? 'Aceitar o duelo' : outro ? `Trocar para o ${outro.nome}` : `Só na categoria ${CAT[D.cat]}`}</button></article>`;
}
function aTurma() {
  const d = oficina.d; return `<h3 class="faixa">A turma</h3>` + TU.TURMA.map(r => { const p = d.turma[r.id] || { v: 0, p: 0 }, J = nomeJ(r.jipe), f = TU.LEVA - p.v; return `<article class="gente">${TU.retrato(r)}<div><h3>${r.nome}<span>${J}</span></h3><p>${r.jeito}</p><p class="onde">${r.bom}${d.livre ? '' : p.levou ? ` Você levou o carro. Placar: ${p.v} a ${p.p}.` : p.v || p.p ? ` Placar: você ${p.v}, ${r.nome} ${p.p}. ${f > 0 ? `Mais ${f} ${f > 1 ? 'vitórias' : 'vitória'} e o carro entra na aposta.` : 'No próximo desafio o carro está na mesa.'}` : ''}</p></div>${d.livre ? `<button data-duelo="${r.id}">Chamar para um duelo</button>` : ''}</article>`; }).join('');
}
// Zé Bruno e o Bronco: melhor de três valendo o documento
const serieAgora = () => TU.serieDe(oficina.d, acesso), catSerie = (j, e) => categorias(j, e).find(c => TU.DONOS[0].cats.includes(c));
function cartaoSerie() {
  const S = serieAgora(); if (!S) return ''; const d = oficina.d, { r } = S, t = TRILHAS.find(q => q.id === S.t), serve = catSerie(base, esp), outro = serve ? null : oficina.jipes.find(j => oficina.anda(j) && catSerie(j, monta(j, oficina.montagem(j)))), falta = d.din < S.din, J = nomeJ(r.jipe);
  return `<article class="desafio">${TU.retrato(r)}<div><h3>O ${J} do ${r.nome}<span>${S.espera ? `Volta em ${S.espera} ${S.espera > 1 ? 'corridas' : 'corrida'}` : S.i ? `Você ${S.v}, ele ${S.p}` : 'Melhor de três'}</span></h3><p class="voz">“${S.espera ? r.f.fica : r.f.chama}”</p><p>${TU.SERIE.trilhas.map(([id, tipo], i) => `${i + 1}. ${tipo[0].toUpperCase() + tipo.slice(1)}: ${TRILHAS.find(q => q.id === id).nome}${!S.espera && i === S.i ? ' (é a de agora)' : ''}`).join('<br>')}</p><p class="onde">${r.bom} Vale o ${J} ${JIPES.find(j => j.id === r.jipe).base.match(/\d{4}$/)[0]}, que chega precisando de obra. Se ele ganhar duas, você paga ${real(S.din)}. Entra qualquer carro, menos caminhão e pneu de 37" para cima. O prêmio de cada trilha é seu de qualquer jeito.</p></div><button data-duelo="${outro ? 'troca:' + outro.id : 'serie'}" class="${falta || S.espera ? '' : 'forte'}" ${falta || S.espera || !serve && !outro ? 'disabled' : ''}>${S.espera ? 'Esperar ele voltar' : falta ? `Aposta de ${real(S.din)}: falta dinheiro` : serve ? `Correr a ${S.i + 1}ª: ${t.nome}` : outro ? `Trocar para o ${outro.nome}` : 'Só com jipe ou picape'}</button></article>`;
}
function entraDuelo(q) {
  if (q === 'serie') { const S = serieAgora(), cat = catSerie(base, esp); if (!S || S.espera || !cat || oficina.d.din < S.din) return; if (ehToque && !semCheia) cheia(true); duelo = { D: { id: S.r.id, serie: S.i + 1, t: S.t, cat, din: S.din }, v: S.aperto }; escolha.trilha = S.t; guarda.poe('escolha', escolha); return espera(() => { abreTrilha(); comeca(); }); }
  const d = oficina.d; if (q.startsWith('troca:')) { escolha.jipe = q.slice(6); guarda.poe('escolha', escolha); abreJipe(); posiciona(); desenhaEncontros(); $('enLista').querySelector('[data-duelo]')?.focus(); return; }
  let D = d.rival; if (d.livre) { const r = TU.quem(q), cat = categorias(base, esp).find(c => r.cats.includes(c)) || categorias(base, esp)[0], P = TU.servemPara(cat, 60); D = { id: q, t: P[Math.random() * P.length | 0].id, cat, din: 0 }; } if (!D || !podeDuelo(D) || !d.livre && d.din < D.din) return;
  if (ehToque && !semCheia) cheia(true); duelo = { D: { ...D }, v: d.livre ? 2 : TU.placar(d, D.id).v }; escolha.trilha = D.t; guarda.poe('escolha', escolha); espera(() => { abreTrilha(); comeca(); });
}
function tocaDuelo(dt) {
  if (duelo.acabou) { duelo.cena.anda(dt, jipe, corrida.t + corrida.multa, corrida.valendo); return; }
  const T = corrida.t + corrida.multa, c = duelo.cena, p = c.p, n = c.quem.nome, ev = c.anda(dt, jipe, T, corrida.valendo), z = jipe.p[2]; if (ev === 'cede' && uma('cede', TU.diz(c.quem.id, 'cede'), 3)); if (ev === 'passa') { som.buzina(); uma('passa', TU.diz(c.quem.id, 'passa'), 3); }
  if (p.fim) uma('chegou', `${n} já chegou, com ${relogio(Math.round(p.total))}. Ainda dá, se você chegar antes disso no relógio.`, 4.5);
  const s = corrida.valendo ? Math.round(p.frente(z, T)) : 0, m = Math.round(p.z - z); $('ele').style.left = lim((p.z - terreno.largada) / (terreno.chegada - terreno.largada), 0, 1) * 100 + '%'; mostraProva(!s ? `Empatado com ${n}` : s > 0 ? `${s} s na frente` : `${-s} s atrás`, !corrida.valendo ? `${n} larga ${VANT} s antes` : p.fim ? `${n} fez ${relogio(Math.round(p.total))}` : m > 2 ? `${n} está ${m} m adiante` : m < -2 ? `${n} vem ${-m} m atrás` : `${n} está do seu lado`, s > 0 ? 'bom' : s < 0 ? 'mal' : '');
}
// chegou: compara os tempos. Não chegou, ou saiu no meio: perdeu a aposta
function fimDuelo(chegou) {
  if (!emDuelo()) return; const d = oficina.d, D = duelo.D, r = TU.quem(D.id), eu = corrida.t + corrida.multa, ele = duelo.cena.p.total; duelo.acabou = true; duelo.ganhou = chegou && eu <= ele; duelo.conta = () => ''; const dif = Math.abs(eu - ele); $('prova').hidden = true;
  duelo.texto = `${chegou ? `${r.nome} fez ${relogio(Math.round(ele))}: ${duelo.ganhou ? 'você ganhou por ' : 'você perdeu por '}${dif < 1 ? 'menos de 1 segundo' : dif < 1.5 ? '1 segundo' : dif < 90 ? `${Math.round(dif)} segundos` : `${relogio(Math.round(dif))} no relógio`}. ` : ''}${TU.diz(D.id, duelo.ganhou ? 'perde' : 'ganha')}`; if (d.livre) return;
  const c = TU.acertaDuelo(d, D, duelo.ganhou, oficina); oficina.salva(); if (c.fala) duelo.texto = duelo.texto.replace(TU.diz(D.id, duelo.ganhou ? 'perde' : 'ganha'), '') + `${r.nome}: “${c.fala}”`; if (c.carro) duelo.texto += c.obra ? ` O ${c.carro} já está na sua oficina, na aba Obra. ` : ` ${c.carro}: o carro agora é seu, está na garagem!`;
  duelo.conta = () => `<tbody class="acerto">${c.linhas.map(([a, v]) => `<tr${v < 0 ? ' class="gasto"' : ''}><th scope="row">${a}</th><td>${v ? (v < 0 ? '− ' : '+ ') + real(Math.abs(v)) : ''}</td></tr>`).join('')}</tbody><tfoot><tr class="cx"><th scope="row">Em caixa</th><td>${real(d.din)}</td></tr></tfoot>`;
}
function largaDuelo() { if (!duelo) return ''; let t = ''; if (emDuelo() && corrida && estado !== 'x') { const r = TU.quem(duelo.D.id); fimDuelo(false); t = `Você largou o duelo${oficina.d.livre ? '.' : duelo.D.serie ? `: essa corrida ficou para ${r.nome}.` : `, e ${r.nome} ficou com ${real(duelo.D.din)}.`} ${TU.diz(r.id, 'ganha')}`; renovaQuadro(); } duelo = null; $('ele').hidden = true; $('prova').hidden = true; document.body.classList.remove('duelo'); return t; }

// ---- ferramentas -----------------------------------------------------------
const soTras = () => !esp.guincho.forca && !!esp.guinchoT.forca; // só tem o de trás: o botão do guincho é dele
function guincho(tras = soTras()) {
  if (estado !== 'jogo' || corrida.ocupado) return; if (prova && def.arena) return fala('Nesta prova não vale guincho.', 2.5); if (cenas.guincho()) return atualizaFerr(); const r = jipe.engata(tras);
  if (r === 0) fala(tras ? 'Não tem guincho atrás. Compre um na loja e monte no para-choque traseiro.' : 'Este jipe está sem guincho. Compre um na loja.', 3); else if (r === null) fala(tras ? 'Não tem árvore boa atrás. Muda um pouco o carro de lugar.' : 'Não tem árvore boa na frente. Vira a direção ou dá uma ré.', 3); else if (r === 'dupla') fala('Patesca montada: o dobro da força, metade da velocidade.', 3); else if (r) { corrida.guinchos++; if (esp.cinta) fala(tras ? 'Cabo de trás preso na cinta! Dá ré com pouco gás.' : 'Guincho preso na cinta! Vai com pouco gás.', 3); else { corrida.multa += 5; corrida.arvores++; fala('Sem cinta o cabo machuca a árvore: mais 5 segundos. Tem cinta na loja.', 4); } } atualizaFerr();
}
function marcha() { if (estado !== 'jogo') return; if (esp.so2) return fala('Este é 4x2: não tem reduzida. Vai no embalo e usa o Selectraction' + (ehToque ? ', no botão do bloqueio.' : ' (B).'), 3.5); if (Math.abs(jipe.frente) > 3.5) { jipe.aguarda = jipe.aguarda ? 0 : performance.now() + 7000; fala(jipe.aguarda ? 'Alivia o pé: engato assim que baixar de 12 por hora.' : 'Deixa como está, então.', 2.5); return atualizaFerr(); } jipe.aguarda = 0; jipe.marcha = jipe.marcha === 'alta' ? 'baixa' : 'alta'; if (jipe.g > 0) jipe.engrena(jipe.marcha === 'baixa' && jipe.reducao(0) > 48 ? 2 : 1); som.x && som.pancada(0.3); atualizaFerr(); }
function trava() { if (estado !== 'jogo') return; if (!(esp.blD.liga || esp.blT.liga)) return fala('Sem bloqueio a ar neste jipe.', 2.5); jipe.trava = !jipe.trava; som.x && som.pancada(0.25); atualizaFerr(); }
function manual() { if (estado !== 'jogo') return; jipe.manual = !jipe.manual; guarda.poe('manual', jipe.manual); document.body.classList.toggle('manual', jipe.manual); fala(jipe.manual ? (ehToque ? 'Câmbio manual: toque no − e no +, ou deslize o dedo no Gás.' : 'Câmbio manual: Z reduz, X sobe, T volta ao automático.') : 'Troca de marcha por minha conta.', 3); atualizaFerr(); }
// trocar na mão já passa para o manual; a pancadinha e a vibração dizem que o toque valeu
const troca = k => { if (estado !== 'jogo') return; if (!jipe.manual) manual(); if (!jipe[k]()) return; som.x && som.pancada(0.12); if (ehToque) try { navigator.vibrate?.(14); } catch {} }, sobe = () => troca('sobe'), desce = () => troca('desce');
aperta($('tSobe'), sobe, true); aperta($('tDesce'), desce, true); aperta($('tModo'), manual);
function pneu() {
  if (estado !== 'jogo' || corrida.ocupado) return; if (Math.abs(jipe.frente) > 1.2) return fala('Para o jipe para mexer no pneu.', 2.5);
  if (jipe.pneuFora) { const saiu = jipe.pneus.at(-1) === 'destalonou'; return ocupa(((esp.hilift ? 5 : 9) - (esp.compressor ? 1.5 : 0)) * (viagem?.furos ? 2 : 1), saiu ? 'Erguendo o jipe e assentando o talão…' : 'Trocando pelo estepe…', () => { jipe.arrumaPneu(); corrida.np = 0; jipe.libras = Math.max(jipe.libras, 18); }); }
  const i = PRESSOES.indexOf(jipe.libras), alvo = PRESSOES[(i + 1) % PRESSOES.length], enche = alvo > jipe.libras;
  ocupa(enche ? (esp.compressor ? 1.5 : 4.5) : esp.compressor ? 0.8 : 1.8, enche ? `Enchendo para ${alvo} libras…` : `Murchando para ${alvo} libras…`, () => { jipe.libras = alvo; if (alvo < 15 && !esp.bead) fala('10 libras sem beadlock: curva forçada tira o pneu da roda.', 4); });
}
function ocupa(dur, texto, fim) { corrida.ocupado = dur; corrida.aoFim = fim; fala(texto, dur + 0.4); atualizaFerr(); }
const parado = () => { if (prova && def.arena) { fala('Nesta prova é só você e o acelerador.', 2.5); return false; } if (estado !== 'jogo' || corrida.ocupado) return false; if (Math.abs(jipe.frente) > 1.2) { fala('Para o jipe primeiro.', 2.5); return false; } return !jipe.capotado; };
// pranchas de desatolar: ficam no chão até o jipe passar
const pranchas = []; function tiraPranchas() { for (const m of pranchas) m.removeFromParent(); pranchas.length = 0; terreno.tapetes = []; }
function prancha() {
  if (!esp.prancha || !parado()) return; if (!jipe.rodas.some(r => r.chao && (r.fundo > 0.04 || r.barro > 0.04))) return fala('Aqui não precisa de prancha.', 2.5);
  const re = ctrl.re > 0.3; ocupa(4, 'Calçando as pranchas debaixo das rodas…', () => { tiraPranchas(); for (const t of jipe.poePranchas(re)) { const a = t.y1, b = t.y0, m = new THREE.Mesh(gPrancha, mPrancha); m.position.set(t.x, (a + b) / 2 - 0.02, t.z); m.rotation.set(-Math.atan2(a - b, 1.1), Math.atan2(t.fx, t.fz), 0, 'YXZ'); m.receiveShadow = m.castShadow = true; mundo.cena.add(m); pranchas.push(m); } fala(re ? 'Pranchas atrás. Ré sem patinar.' : 'Pranchas no lugar. Sai de leve, sem patinar.', 3); });
}
const mPrancha = new THREE.MeshStandardMaterial({ color: '#e0701c', roughness: 0.6 }), gPrancha = (() => { const g = [new THREE.BoxGeometry(0.34, 0.03, 1.2)]; for (let i = 0; i < 9; i++) for (const x of [-0.1, 0, 0.1]) { const c = new THREE.BoxGeometry(0.05, 0.022, 0.07); c.translate(x, 0.024, -0.48 + i * 0.12); g.push(c); } for (const s of [-1, 1]) { const c = new THREE.BoxGeometry(0.02, 0.05, 1.2); c.translate(s * 0.165, 0.01, 0); g.push(c); } return mergeGeometries(g); })();
function hilift() { if (!esp.hilift || !parado()) return; if (!jipe.rodas.some(r => r.fundo > 0.06)) return fala('As rodas estão no firme: não precisa erguer.', 2.5); ocupa(7, 'Erguendo no Hi-Lift e calçando com pedra…', () => { jipe.calca(); fala('Rodas calçadas. Sai devagar.', 3); }); }
// saiu da trilha: onde o trator não ajuda mais, volta sozinho para o último trecho firme, só com a multa
function perdido() { if (prova && def.arena) return fimDaTentativa('Saiu da pista.'); if (corrida.resgates < trator()) return resgate(); corrida.multa += 60; jipe.poe(corrida.volta); cenas.clube?.larga(''); cenas.arruma(); jipe.guincho = null; modelo.mostra(jipe, 0); cola(); corrida.preso = 0; }
// ficou no barro: sem prêmio, sem estrela, e ainda paga o reboque
function perdeu() {
  if (exame) return fimDoExame(false); rodou();
  if (viagem) return fimDaPerna(true); fimDuelo(false); if (emDefesa()) return fechouAgua('Ficou no barro', `${def.nome} segurou o ${esp.nome}. O helicóptero buscou quem faltava, e o carro volta de prancha quando a água baixar.`);
  estado = 'fim'; jipe.guincho = null; const d = oficina.d, f = falta(def, esp), foi = Math.round(Math.max(0, Math.min(0.99, (jipe.p[2] - terreno.largada) / (terreno.chegada - terreno.largada))) * 100), conta = d.livre ? 0 : contaReboque(corrida.resgates, LEI.trator, d.din); if (conta) oficina.recebe(-conta);
  $('fTit').textContent = 'Ficou no barro'; $('fMed').textContent = `${def.nome} segurou o ${esp.nome} em ${foi}% do caminho. Sem chegada não tem prêmio nem estrela.`; $('fAbriu').textContent = (duelo ? duelo.texto + ' ' : '') + (f.length ? `Para passar aqui falta ${junta(f)}.` : 'O jipe dá conta. Escolhe melhor a linha e entra com embalo.');
  $('fNum').innerHTML = [['Tempo', relogio(corrida.t + corrida.multa)], ['Guinchadas', corrida.guinchos], ['Resgates', corrida.resgates], ['Quebras', corrida.quebras]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('fConta').innerHTML = d.livre ? '' : `<tbody><tr class="gasto"><th scope="row">Reboque para casa</th><td>− ${real(conta)}</td></tr></tbody>${duelo ? '' : `<tfoot><tr class="cx"><th scope="row">Em caixa</th><td>${real(d.din)}</td></tr></tfoot>`}`;
  $('fConta').insertAdjacentHTML('beforeend', duelo?.conta() || ''); $('fProx').hidden = true; $('fMenu').textContent = duelo ? 'Voltar aos encontros' : 'Menu'; $('bEvento').hidden = $('bEvento2').hidden = $('puxao').hidden = true; som.nota([392, 330, 262]); setTimeout(() => { if (estado === 'fim') { solta(); $('fim').showModal(); $('fim').scrollTop = 0; } }, 900);
}
function resgate() {
  if (estado !== 'jogo') return; if (prova && def.arena) return fimDaTentativa(jipe.capotado ? 'Capotou.' : prova.tipo === 'trial' ? 'Você largou a zona.' : 'Você encerrou a tentativa.');
  if (corrida.resgates >= trator()) { // acabou o trator: quem pede de novo desiste da trilha
    if (performance.now() < (corrida.desiste || 0)) return perdeu();
    corrida.desiste = performance.now() + 5000; return fala(`${def.monstro ? 'Aqui não tem trator' : 'O trator não volta mais'}. Aperte Resgate de novo para desistir da trilha.`, 5);
  }
  corrida.multa += 60; corrida.resgates++; let z = corrida.volta, passou = false; const max = trator();
  corrida.vezes = corrida.ondeR === z ? corrida.vezes + 1 : 1; corrida.ondeR = z; if (max === Infinity && corrida.vezes > 2) { const t = terreno.trechos.find(t => t.t !== 'livre' && t.z1 + 4 > z); if (t && t.z1 + 6 < terreno.chegada) { z = corrida.volta = t.z1 + 4; passou = true; } } // terceira vez no mesmo lugar: o trator atravessa
  const abriu = cenas.resgate(jipe.p[2]); if (prova?.tipo === 'trilhao' || viagem) jipe.remenda(); else jipe.conserta(); if (viagem) viagem.caixa -= LEI.trator; corrida.carga?.resgate(); corrida.nq = jipe.quebras.length; jipe.poe(z); cenas.arruma(); modelo.mostra(jipe, 0); cola(); corrida.preso = 0; atualizaFerr(); fala(abriu ? abriu : passou ? 'Terceira vez no mesmo lugar: o trator te puxou até o outro lado. Mais 1 minuto.' : max === Infinity ? 'O trator te tirou de lá. Mais 1 minuto no relógio.' : corrida.resgates < max ? `O trator te devolveu para antes do obstáculo. Volta mais ${max - corrida.resgates} ${max - corrida.resgates > 1 ? 'vezes' : 'vez'}.` : 'Foi a última vez do trator. Atolou de novo, acabou a trilha.', passou || max < 9 ? 4 : 3);
}
const buzina = () => { som.buzina(); cenas?.buzina(); };
// botão grande que só aparece quando há o que fazer num evento
let fazer = null; const evento = () => { if (estado === 'jogo' && !corrida.ocupado) fazer?.[1](); }; aperta($('bEvento'), () => evento()); const evento2 = () => { if (estado === 'jogo' && !corrida.ocupado) fazer?.[3]?.(); }; aperta($('bEvento2'), () => evento2());
function verEvento() { fazer = corrida.ocupado || estado !== 'jogo' ? null : viagem && acaoTanque() || emDefesa() && defesa.cena.acao() || cenas.acao() || acaoFoto(); const b = $('bEvento'); b.hidden = !fazer; if (fazer && b.dataset.t !== fazer[0]) { b.dataset.t = fazer[0]; b.querySelector('b').textContent = fazer[0]; } const c = $('bEvento2'), t2 = fazer?.[2] || ''; c.hidden = !t2; if (t2 && c.dataset.t !== t2) { c.dataset.t = t2; c.querySelector('b').textContent = t2; } }
function puxao() { // medidor de quem está puxando um atolado
  const p = $('puxao'), m = estado === 'jogo' ? cenas.medida() : null; p.hidden = !m; if (!m) return; p.firstElementChild.textContent = `Faltam ${m.falta.toFixed(1).replace('.', ',')} m`;
  for (const [k, q] of [...p.querySelectorAll('div')].entries()) { const l = m.l[k]; q.hidden = !l; if (!l) continue; const [n, i] = q.children, [u, bar] = i.children; n.textContent = l[0]; bar.style.width = Math.min(100, l[1] * 100) + '%'; bar.className = l[2]; u.hidden = !l[3]; if (l[3]) { u.style.left = l[3][0] * 100 + '%'; u.style.width = (l[3][1] - l[3][0]) * 100 + '%'; } }
}
function camera() { camModo = (camModo + 1) % 3; orb.a = orb.b = 0; cola(); atualizaFerr(); }
function atualizaFerr() {
  const sobra = trator() - corrida.resgates; $('bVolta').lastElementChild.textContent = prova?.tipo === 'trial' ? 'largar a zona' : sobra === Infinity ? '+1 min' : sobra > 0 ? `restam ${sobra}` : 'não tem';
  const p = (i, t, on) => { $(i).querySelector('span').textContent = t; $(i).classList.toggle('on', !!on); };
  { const T = soTras(), g = jipe.guincho, est = (w, tras) => { const q = g && !!g.tras === tras; return !w.forca ? 'não tem' : jipe.semBat && w.tipo === 'e' ? 'sem bateria' : q && g.dupla ? 'patesca' : q ? 'puxando' : 'pronto'; };
    p('bGuincho', est(T ? esp.guinchoT : esp.guincho, T), g && !!g.tras === T); $('bGuincho').querySelector('b').textContent = T ? 'Guincho de trás' : 'Guincho'; $('bGuinchoT').hidden = T || !esp.guinchoT.forca; p('bGuinchoT', est(esp.guinchoT, true), g?.tras); } p('bMarcha', esp.so2 ? 'só 4x2' : jipe.aguarda ? 'esperando' : jipe.marcha === 'baixa' ? 'reduzida' : '4x4 alta', jipe.marcha === 'baixa');
  p('bTrava', jipe.trava ? 'travado' : 'solto', jipe.trava); p('bCaixa', jipe.manual ? 'manual' : 'automático', jipe.manual);
  p('bPneu', corrida.ocupado ? '…' : jipe.pneuFora ? 'consertar' : jipe.libras + ' libras', jipe.libras < 30); $('bPneu').classList.toggle('chama', jipe.pneuFora); p('bCam', CAMS[camModo].nome);
}
for (const [i, f] of [['bGuincho', () => guincho()], ['bGuinchoT', () => guincho(true)], ['bMarcha', marcha], ['bPneu', pneu], ['bPrancha', prancha], ['bHilift', hilift], ['bTrava', trava], ['bCaixa', manual], ['bVolta', resgate], ['bCam', camera]]) aperta($(i), () => { f(); if (i !== 'bCam') mais(false); });
function mais(on) { $('ferr').classList.toggle('aberto', on); $('bMais').setAttribute('aria-expanded', on); $('bMais').querySelector('span').textContent = on ? 'fechar' : 'abrir'; }
aperta($('bMais'), () => mais(!$('ferr').classList.contains('aberto')));

// ---- o Zequinha dá as dicas --------------------------------------------------
let falaFim = 0; function fala(t, s = 4) { $('fala').textContent = t; $('fala').classList.add('on'); falaFim = performance.now() + s * 1000; }
const uma = (k, t, s) => { if (corrida.dito[k]) return false; corrida.dito[k] = 1; fala(t, s); return true; };
const AVISOS = {
  gelo: ['Pista congelada! Murcha o pneu, marcha baixa e esquece o freio.', 'Olha o vidro no chão! Entra devagar e não vira de supetão.'],
  concreto: ['Agora é placa de concreto, cotovelo atrás de cotovelo. Olha a mureta!'],
  cotovelo: ['Cotovelo fechado! Tira o pé antes, abre na entrada e olha para onde a estrada vai.', 'Curva de cento e oitenta! De um lado é rocha, do outro é o vazio.'],
  corte: ['Olha o tamanho do paredão! Cortaram a serra no meio para a estrada passar.'],
  boqueirao: ['Olha o tamanho do paredão! Aqui foi a água que abriu o caminho, não foi trator.'],
  atoleiro: ['Atoleiro na frente! Reduzida, embalo e não para no meio.', 'Barro! Olha se tem um lado mais seco para passar.', 'Barro na baixada. Pneu murcho ajuda.'], alagado: ['Atoleiro alagado! Ninguém vê o buraco daqui. Reduzida e embalo leve, sem fazer onda.', 'Água em cima do barro. Passa por onde a beira parece mais firme, e não para.'], subida: ['Subida de barro! Pega embalo agora e não tira o pé no meio.', 'Ladeira melada. Pneu murcho, embalo de longe, e segue reto.'], descida: ['Descida melada! Marcha curta na reduzida. Se frear, ela escorrega.', 'Sabão morro abaixo. Deixa o motor segurar e vira pouco.'],
  fundo: ['Esse rio passa de 1 metro, e você está sem snorkel. Se a água chegar na admissão, o motor quebra!'], rio: ['Rio! Entra devagar e mantém o ritmo.', 'Água! Não acelera demais.'],
  pedras: ['Pedra solta. Reduzida e pé leve.'], valeta: ['Valeta! Bota a roda no alto, não no buraco.'], ovos: ['Caixa de ovos: uma roda vai para o ar. Devagar, e trava o diferencial se tiver.'], degraus: ['Degrau de pedra. Encosta a roda e sobe no torque, sem pancada.'],
  duna: ['Duna! Embalo de longe, reto para cima e não vira na ladeira.', 'Duna na frente. Não para no meio: areia mole não deixa sair.'], areiao: ['Areião! Pneu murcho, giro alto e nada de patinar.'], lagoa: ['Lagoa! Entra devagar, no raso.'],
  laje: ['Laje de pedra. Onde está escuro tem limo: ali o pneu escorrega.', 'Quina de pedra. Devagar, uma roda de cada vez.'], leito: ['Agora é por dentro do rio. Seixo redondo rola: devagar e sempre.', 'Rio de novo. Olha o fundo antes de pôr a roda.'], banhado: ['Banhado! Vai pelas touceiras de junco, que são firmes. Não para!', 'Turfa mole debaixo da água. Embalo leve e mão firme.'],
  cascalho: ['Cascalho solto. Pé leve: se patinar, cava e para.', 'Pedrinha solta na subida. Reduzida e acelerador constante.'], vocoroca: ['Voçoroca! O buraco troca de lado: passa com ele no meio das rodas.', 'Erosão funda. Escolhe o lombo e não deixa a roda cair.'], calcada: ['Calçamento antigo. Falta pedra: devagar para não bater.', 'Pé de moleque! Com limo vira sabão.'],
  facao: ['Facão fundo! Se couber, põe a roda no lombo; se cair dentro, volante solto e embalo.', 'Olha o facão. O barranco não deixa sair: reduzida e gás constante.', 'Vala até o assoalho. Passa no passo e guarda força para o degrau da saída.'], lamacal: ['Atoleiro na subida! Embalo antes, e não alivia no meio.', 'Barro em patamar: cada degrau segura um poço. Gás cheio na reduzida.'],
  tocos: ['Tocos! Tem caminho entre eles. Não deixa o jipe sentar em cima.'], cava: ['Cava funda: a rodeira manda na direção. Reduzida e embalo.', 'Barranco dos dois lados. Se encostar o assoalho, põe a roda no lombo.'], ponte: ['Ponte de tábua, e falta tábua. Devagar e pelo meio, com a roda em cima da viga.', 'Olha a ponte! Passa no passo, sem frear em cima do buraco.'],
  lajedo: ['Lajedo! Granito seco agarra bem. Reduzida, em linha reta, sem pressa.', 'Lombo de pedra. Pneu murcho gruda mais; não vira na subida.'], matacoes: ['Matacão! Põe a roda em cima da pedra, nunca no meio do jipe.', 'Pedra grande. Escolhe a linha, trava o diferencial e vai no dedinho.'],
  lateral: ['Vai tombar de lado. Devagar e sem virar para cima.'], troncos: ['Estiva de tronco. Passa reto.'], costela: ['Costela de vaca! Ou vai no passo, ou o jipe se desmancha.', 'Chão ondulado, daqueles que solta parafuso. Tira o pé.'], cristal: ['Rio cristalino! Dá para ver o fundo inteiro: escolhe o raso e entra devagar.', 'Água limpa, de ver peixe. Devagar e sempre, sem fazer onda.'], vereda: ['Vereda! Turfa mole entre os buritis. Vai pelas touceiras e não para.'], asfalto: ['Asfalto velho! Panela de quina viva: desvia ou passa no passo.', 'Sobrou um pedaço de asfalto. Não se empolga, que buraco aqui quebra roda.'], igarape: ['Igarapé de água preta: ninguém vê o fundo. Para e mede com a vara, ou arrisca.'], desvio: ['Ponte ruim, faltando tábua. Vai pelo meio no passo, ou pega o desvio por dentro da água.'], caida: ['A ponte caiu! Pega o desvio do lado, por dentro do igarapé. Reduzida e embalo leve.'], pinguela: ['Pinguela! Alinha as rodas nas pranchas e vai reto.'],
};
function zequinha(dt) {
  const z = jipe.p[2], c = corrida; let n = {};
  if (prova?.tipo !== 'trial') for (const t of terreno.trechos) { if (t.t === 'livre' && !t.curvas && !t.corte) continue; const q = t.corte ? def.arenal ? 'boqueirao' : 'corte' : t.curvas && t.t !== 'concreto' && t.t !== 'gelo' ? 'cotovelo' : t.t === 'melado' ? t.sobe > 0 ? 'subida' : 'descida' : t.agua ? 'alagado' : t.varia ? 'igarape' : def.arenal && t.t === 'rio' ? 'cristal' : def.arenal && t.t === 'banhado' ? 'vereda' : t.desvio ? t.caida ? 'caida' : 'desvio' : t.t === 'rio' && t.fundo > 0.9 && esp.boca < 1.4 ? 'fundo' : t.t, i = n[q] = (n[q] ?? -1) + 1; if (!i && performance.now() > falaFim - 300 && z > t.z0 - (q === 'subida' || t.desvio ? 24 : q === 'igarape' ? 20 : 15) && z < t.z0) uma('a' + q, AVISOS[q][Math.random() * AVISOS[q].length | 0], 4.5); if (z > t.z1 + 4 && t.z1 + 4 > c.volta && !jipe.capotado) c.volta = t.z1 + 4; }
  if (!c.dito.rego && performance.now() > falaFim && terreno.regos?.some(g => g.z > z + 4 && g.z < z + 16)) uma('rego', 'Vala de enxurrada atravessando a estrada! Tira o pé antes de cada uma.', 4.5);
  if (terreno.fofa && c.t > 2 && jipe.libras > 30 && !c.dito.areia && performance.now() > falaFim) uma('areia', `Areia! Murcha o pneu${ehToque ? ' no botão Pneu' : ' (E)'} antes d${terreno.areia ? 'a duna' : 'o areião'}.`, 4.5);
  if (Math.abs(jipe.frente) < 0.35 && (ctrl.gas > 0.3 || ctrl.re > 0.3)) c.preso += dt; else c.preso = Math.max(0, c.preso - dt * 2);
  const k = c.preso; $('bGuincho').classList.toggle('chama', k > 1.6 && !jipe.guincho && esp.guinchado);
  if (jipe.quebras.length > c.nq) { const q = jipe.quebras.at(-1); const novas = jipe.quebras.slice(c.nq); c.nq = jipe.quebras.length; c.quebras += novas.length; c.partes.push(...novas); som.x && som.pancada(1); fala(`Quebrou ${q}! ${/semi|homo/.test(q) ? 'Esse eixo perdeu a força. ' : ''}${viagem ? (/ponta/.test(q) ? 'Só o trator tira daqui. O conserto é no pouso.' : 'O conserto é só no pouso: vai com jeito até lá.') : /amort|mola|coilover|braço/.test(q) ? 'Correu demais no buraco: alivia o pé.' : /ponta|cárter|radiador/.test(q) ? corrida.resgates >= trator() ? 'Sem trator, vai assim até o fim.' : 'Só o resgate conserta.' : corrida.resgates >= trator() ? 'Sem trator, vai assim até o fim.' : 'O resgate conserta.'}`, 5); return; }
  if (jipe.pneus.length > c.np) { c.np = jipe.pneus.length; if (jipe.pneus.at(-1) !== 'destalonou') c.furos++; som.x && som.pancada(0.8); atualizaFerr(); fala(`O pneu ${jipe.pneus.at(-1)}! Para e conserta${ehToque ? ' no botão Pneu' : ' (E)'}.`, 5); return; }
  if (jipe.semBat && jipe.guincho && !c.arriou) { c.arriou = 1; atualizaFerr(); fala('A bateria arriou! Pisa no gás: em neutro o alternador carrega.', 5); return; } if (!jipe.semBat && c.arriou) { c.arriou = 0; atualizaFerr(); }
  if (performance.now() < falaFim - 400) return;
  if (Math.max(...jipe.dano) > 0.55 && uma('surra', 'Está batendo no fim do curso! Alivia no buraco, senão quebra.', 4)) return;
  if (jipe.agua > 0.05 && jipe.frente > 6 && uma('onda', esp.distribuidor ? 'Correndo na água a onda molha a ignição! Entra devagar.' : 'Correndo na água a hélice fura o radiador! Entra devagar.', 4)) return;
  if (jipe.egt > 780 && performance.now() - (c.egt || 0) > 9000) { c.egt = performance.now(); fala(`Escape a ${Math.round(jipe.egt)} graus! Alivia o pé ou derrete pistão.`, 3.5); return; }
  if (jipe.temp > 110 && performance.now() - (c.ferve || 0) > 9000) { c.ferve = performance.now(); fala('Está fervendo! Alivia o pé ou o motor perde força.', 3.5); return; }
  if (jipe.fritou > 0.3 && !c.dito.fritou) return uma('fritou', 'Cheiro de embreagem! Essa não segura o motor.', 4);
  if (jipe.capotado && Math.hypot(...jipe.v) < 1) { if (!c.cap) { c.cap = 1; fala(corrida.resgates < trator() ? `Capotou! Pede resgate${ehToque ? '' : ' (R)'}.` : `Capotou, e aqui não tem mais trator. Resgate${ehToque ? '' : ' (R)'} duas vezes para desistir.`, 5); } } else c.cap = 0;
  if (!jipe.motor && !c.afo) { c.afo = 1; fala(jipe.calco ? (corrida.resgates < trator() ? 'Calço hidráulico: entrou água no motor. Só resgate.' : 'Calço hidráulico: entrou água no motor, e não tem mais trator. Acabou.') : 'Molhou o distribuidor! Espera secar fora da água ou puxa no guincho.', 5); } else if (jipe.motor) c.afo = 0;
  if (prova?.tipo === 'trial') c.preso = 0; else if (k > 1.6 && !jipe.guincho && !c.puxando) { c.preso = -4; const T = ehToque ? '' : ' (G)', F = (terreno.fofa ? (jipe.libras > 18 ? [`Está enterrando! Murcha o pneu${ehToque ? '' : ' (E)'} e sai devagar, sem patinar.`] : ['Alivia o gás: patinar só enterra. Dá uma ré e pega embalo.', `Desce de ré, reto, e tenta com mais embalo. Prancha também ajuda${ehToque ? '' : ' (F)'}.`]) : !esp.guinchado && jipe.marcha === 'baixa' && jipe.libras < 30 ? ['Sem guincho o jeito é balançar: ré, embalo e tenta de novo.', `Dá uma ré e escolhe outro lado. ${corrida.resgates < trator() ? `Se não sair, pede resgate${ehToque ? '' : ' (R)'}.` : 'Trator não tem mais.'}`] : jipe.pancou > 0.25 ? ['Pançou! O assoalho sentou no barro. Guincho' + T + '.'] : jipe.marcha === 'alta' ? [`Engata a reduzida${ehToque ? '' : ' (Q)'}!`] : jipe.libras > 30 ? [`Murcha o pneu${ehToque ? '' : ' (E)'}, ele agarra mais.`] : esp.guinchoT.forca && Math.random() < 0.5 ? [`Para a frente não vai. Prende o guincho de trás${ehToque ? '' : esp.guincho.forca ? ' (N)' : ' (G)'} e volta de ré.`] : ['Só está cavando. Dá uma ré ou usa o guincho' + T + '.', 'Mira numa árvore e chama o guincho' + T + '.']); fala(F[Math.random() * F.length | 0], 4); }
  else if (Math.abs(rolagem) > 27 && !jipe.capotado && performance.now() - (c.tomba || 0) > 6000) { c.tomba = performance.now(); fala('Olha o tombo! Vira para o lado de baixo.', 2.5); }
}

// ---- controles ---------------------------------------------------------------
const ctrl = { gas: 0, re: 0, vira: 0, mao: false }, tecla = {}, dedo = { gas: 0, re: 0, vira: 0 }; let ehToque = matchMedia('(pointer: coarse)').matches;
function solta() { for (const k in tecla) tecla[k] = 0; dedo.gas = dedo.re = dedo.vira = 0; $('volante').firstElementChild.style.transform = ''; $('pGas').classList.remove('on'); $('pRe').classList.remove('on'); }
addEventListener('keydown', e => {
  if (estado !== 'jogo' || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.code; if (/^(Arrow|Space)/.test(k)) e.preventDefault(); tecla[k] = 1; if (e.repeat) return;
  ({ KeyG: () => guincho(), KeyN: () => guincho(true), KeyQ: marcha, KeyE: pneu, KeyF: prancha, KeyV: hilift, KeyR: resgate, KeyC: camera, KeyB: trava, KeyT: manual, KeyX: sobe, KeyZ: desce, KeyH: buzina, Enter: evento, KeyJ: evento2, KeyM: () => som.alterna(), Escape: () => { e.preventDefault(); pausa(); }, KeyP: pausa })[k]?.();
});
addEventListener('keyup', e => { tecla[e.code] = 0; }); addEventListener('blur', solta);
addEventListener('pointerdown', e => { som.liga(); if (e.pointerType === 'touch' && !ehToque) { ehToque = true; if (estado === 'jogo') document.body.classList.add('toque'); } }, true);
for (const [i, k] of [['pGas', 'gas'], ['pRe', 're']]) { let y = 0; const b = $(i), f = v => () => { dedo[k] = v; b.classList.toggle('on', !!v); }; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} f(1)(); y = e.clientY; }); for (const q of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(q, f(0));
  if (k === 'gas') b.addEventListener('pointermove', e => { if (!dedo.gas || !jipe?.manual || Math.abs(e.clientY - y) < 38) return; e.clientY < y ? sobe() : desce(); y = e.clientY; }); } // deslizar no gás troca a marcha sem tirar o pé
{ const v = $('volante'), i = v.firstElementChild; let id = null; const m = e => { if (e.pointerId !== id) return; const r = v.getBoundingClientRect(), k = lim((e.clientX - r.left - r.width / 2) / (r.width / 2 - 34), -1, 1); dedo.vira = -Math.sign(k) * Math.abs(k) ** 1.3; i.style.transform = `translateX(${k * (r.width / 2 - 42)}px)`; };
  v.addEventListener('pointerdown', e => { id = e.pointerId; try { v.setPointerCapture(id); } catch {} m(e); }); v.addEventListener('pointermove', m); for (const q of ['pointerup', 'pointercancel']) v.addEventListener(q, e => { if (e.pointerId === id) { id = null; dedo.vira = 0; i.style.transform = ''; } }); }
{ const c = $('tela'); let a = null; c.addEventListener('pointerdown', e => { a = [e.pointerId, e.clientX, e.clientY]; try { c.setPointerCapture(e.pointerId); } catch {} }); c.addEventListener('pointermove', e => { if (!a || a[0] !== e.pointerId) return; orb.a -= (e.clientX - a[1]) * 0.006; orb.b = lim(orb.b + (e.clientY - a[2]) * 0.004, -0.35, 0.9); orb.t = 1.6; a[1] = e.clientX; a[2] = e.clientY; }); for (const q of ['pointerup', 'pointercancel']) c.addEventListener(q, () => { a = null; }); }
let botoesAntes = []; 
function leControles() {
  const t = (...k) => k.some(q => tecla[q]) ? 1 : 0; let gas = Math.max(t('KeyW', 'ArrowUp'), dedo.gas), re = Math.max(t('KeyS', 'ArrowDown'), dedo.re), vira = t('KeyA', 'ArrowLeft') - t('KeyD', 'ArrowRight') + dedo.vira, mao = !!t('Space');
  const g = navigator.getGamepads && [...navigator.getGamepads()].find(q => q && q.connected && q.mapping === 'standard');
  if (g) { const b = i => g.buttons[i]?.value || 0, x = g.axes[0]; gas = Math.max(gas, b(7)); re = Math.max(re, b(6)); if (Math.abs(x) > 0.12) vira -= Math.sign(x) * (Math.abs(x) - 0.12) / 0.88; mao ||= b(0) > 0.5; const n = g.buttons.map(q => q.pressed), clic = i => n[i] && !botoesAntes[i]; if (clic(2)) guincho(); if (clic(3)) marcha(); if (clic(1)) pneu(); if (clic(4)) jipe.manual ? desce() : camera(); if (clic(5)) jipe.manual ? sobe() : trava(); if (clic(13)) trava(); if (clic(12)) camera(); if (clic(14)) manual(); if (clic(8)) resgate(); if (clic(11)) evento(); if (clic(10)) buzina(); if (clic(9)) pausa(); botoesAntes = n; if (Math.abs(g.axes[2]) > 0.2) { orb.a -= g.axes[2] * 0.04; orb.t = 1; } }
  Object.assign(ctrl, { gas, re, vira: lim(vira, -1, 1), mao });
  if (corrida?.ocupado || estado === 'fim') Object.assign(ctrl, { gas: 0, re: 0, mao: true }); else if (corrida?.puxando?.cabo) Object.assign(ctrl, { re: 0, mao: true }); // no guincho o carro fica no freio de mão; gás só para a bateria
}

// ---- quadro a quadro ---------------------------------------------------------
let rolagem = 0, tremor = 0;
const GRAO = [0.62, 0.48, 0.31], LAMA = { comum: [0.082, 0.035, 0.016], minerio: [0.085, 0.022, 0.012], roxa: [0.066, 0.023, 0.013], preta: [0.03, 0.025, 0.02], amarela: [0.1, 0.054, 0.025], areia: [0.13, 0.085, 0.05] }; // cor do barro que voa, por terra
function efeitos(dt) {
  const w = terreno.nivelAgua(jipe.p[0], jipe.p[2]);
  for (const r of jipe.rodas) if (r.chao) {
    const pat = Math.abs(r.desliza), v = Math.abs(jipe.frente), molh = w > r.py + 0.03, barro = Math.max(r.barro, r.fundo), dir = Math.sign(r.desliza || 1);
    const X = jipe.X, Z = jipe.Z, s = Math.sign(r.x);
    if (molh) { if (v > 0.8 || pat > 1) part.solta(Math.min(3, v * 0.5 + pat * 0.3) * dt * 60 * 0.6, () => ({ x: r.px + X[0] * s * 0.1, y: w, z: r.pz + X[2] * s * 0.1, vx: X[0] * s * (0.6 + Math.random() * v * 0.5) + Z[0] * v * 0.3, vy: 1 + Math.random() * (0.8 + v * 0.4), vz: X[2] * s * (0.6 + Math.random() * v * 0.5) + Z[2] * v * 0.3, tam: 0.05 + Math.random() * 0.1, cor: [0.5, 0.5, 0.44], a: 0.5, vida: 0.6, g: 7 })); }
    else if (barro > 0.05 && (pat > 1.2 || v > 2.5)) {
      const f = terreno.fofa ? Math.min(1, pat / 7 + v * 0.03) : Math.min(1, pat / 4 + v * 0.05), fofa = terreno.fofa, fundo = lim(r.fundo / 0.25, 0.25, 1.3), cava = lim(pat / 4, 0, 1), L = LAMA[def.solo] || LAMA.comum, joga = fofa ? 1.7 : (2.4 + 7.6 * cava) * (0.6 + 0.5 * fundo);
      // torrões que a roda arranca e joga para trás, em leque: quanto mais patina, mais alto e mais longe
      part.solta(f * dt * 60 * joga, () => { const q = Math.random(), k = dir * (1.5 + pat * 0.62) * (0.35 + q), lado = Math.random() - 0.5 + s * (fofa ? 0.35 : 0.6), g = fofa ? 1 : 0.7 + q * 0.7; return { x: r.px - Z[0] * dir * 0.25 + X[0] * (Math.random() - 0.5) * 0.2, y: r.py + 0.12, z: r.pz - Z[2] * dir * 0.25 + X[2] * (Math.random() - 0.5) * 0.2, vx: -Z[0] * k + X[0] * lado * (1.6 + cava * 2) + jipe.v[0] * 0.5, vy: 1.2 + Math.random() * (fofa ? 1.5 + pat * 0.42 : 2.2 + Math.min(5, pat * 1.05)), vz: -Z[2] * k + X[2] * lado * (1.6 + cava * 2) + jipe.v[2] * 0.5, tam: fofa ? 0.02 + Math.random() ** 3 * 0.07 : 0.012 + Math.random() ** 5 * (0.05 + 0.045 * cava), cor: fofa ? GRAO.map(v => v * (0.75 + q * 0.4)) : L.map(v => v * g), a: 1, vida: fofa ? 1.1 : 1.6, g: 9.8, duro: 1 }; });
      if (!fofa) {
        // barro mole que sai em lençol e se desfaz no ar
        if (cava > 0.25) part.solta(cava * fundo * dt * 60 * 0.7, () => { const q = Math.random(), k = dir * (1 + pat * 0.42) * (0.5 + q * 0.7); return { x: r.px - Z[0] * dir * 0.3, y: r.py + 0.2, z: r.pz - Z[2] * dir * 0.3, vx: -Z[0] * k + X[0] * (Math.random() - 0.5 + s * 0.3) * 1.6 + jipe.v[0] * 0.4, vy: 1.6 + Math.random() * (1.5 + Math.min(3.5, pat * 0.75)), vz: -Z[2] * k + X[2] * (Math.random() - 0.5 + s * 0.3) * 1.6 + jipe.v[2] * 0.4, tam: 0.12 + q * 0.16, cor: L.map(v => v * (1.5 + q)), a: 0.34, vida: 0.55, g: 7, cresce: 0.75 }; });
        // entrou no embalo: a roda abre a lama para os lados, feito proa
        if (v > 1.2 && r.fundo > 0.05) part.solta(Math.min(9, (v - 0.8) * 2.4) * fundo * dt * 60, () => { const q = Math.random(), k = s * (0.8 + Math.random() * v * 0.55); return { x: r.px + X[0] * s * 0.14, y: r.py + 0.1, z: r.pz + X[2] * s * 0.14, vx: X[0] * k + jipe.v[0] * (0.25 + q * 0.35), vy: 1.1 + Math.random() * (1 + v * 0.55), vz: X[2] * k + jipe.v[2] * (0.25 + q * 0.35), tam: 0.013 + Math.random() ** 4 * 0.07, cor: L.map(v => v * (0.75 + q * 0.7)), a: 1, vida: 1.3, g: 9.8, duro: 1 }; });
      }
      if (terreno.fofa) { if (jipe.agua < 0.01) part.solta(f * dt * 60 * 0.5, () => ({ x: r.px, y: r.py + 0.15, z: r.pz, vx: jipe.v[0] * 0.25 + (Math.random() - 0.5), vy: 0.5 + Math.random(), vz: jipe.v[2] * 0.25 + (Math.random() - 0.5), tam: 0.3 + Math.random() * 0.4, cor: GRAO, a: 0.2, vida: 1.1, g: 0.6, cresce: 1.1 })); }
      else modelo.suj.value = Math.min(1, modelo.suj.value + dt * f * (0.05 + 0.05 * cava)), modelo.sujRoda.value = Math.min(1, modelo.sujRoda.value + dt * 0.7);
    } else if (def.molhado < 0.2 && v > 4) part.solta(v * 0.02 * dt * 60 * 0.4, () => ({ x: r.px, y: r.py + 0.1, z: r.pz, vx: (Math.random() - 0.5) * 0.6, vy: 0.3 + Math.random() * 0.5, vz: (Math.random() - 0.5) * 0.6, tam: 0.35 + Math.random() * 0.4, cor: [0.55, 0.4, 0.29], a: 0.13, vida: 1.4, g: -0.1, cresce: 0.8 }));
    if (!molh && barro < 0.05) modelo.sujRoda.value = Math.max(0.35 * modelo.suj.value + def.molhado * 0.5, modelo.sujRoda.value - dt * 0.012);
    if (molh) { modelo.sujRoda.value = Math.max(0, modelo.sujRoda.value - dt * 0.09); modelo.suj.value = Math.max(0, modelo.suj.value - dt * 0.005); }
  }
  const fum = esp.fumaca * ctrl.gas; if (jipe.motor) part.solta((ctrl.gas * (0.5 + fum) + 0.08) * dt * 60 * (esp.curva.M.comb === 'd' ? 0.8 : 0.35), () => { const P = jipe.mundo(-0.45, -0.25, -esp.comp / 2 - 0.1), k = esp.curva.M.comb === 'd' ? 0.05 - fum * 0.035 : 0.35; return { x: P[0], y: P[1], z: P[2], vx: -jipe.Z[0] * 0.8 + (Math.random() - .5) * .3, vy: 0.35, vz: -jipe.Z[2] * 0.8 + (Math.random() - .5) * .3, tam: 0.12 + fum * 0.06, cor: [k, k, k], a: 0.05 + ctrl.gas * 0.05 + fum * 0.3, vida: 1.0, g: -0.4, cresce: 0.7 }; });
}
function moveCamera(dt) {
  const { p, Z, Y } = jipe, n = Math.hypot(Z[0], Z[2]) || 1, fx = Z[0] / n, fz = Z[2] / n;
  tremor = Math.max(0, tremor - dt * 3); if (!calmo) tremor = Math.max(tremor, Math.min(0.6, (jipe.batida - 1) * 0.12));
  if (estado === 'menu') {
    const cel = innerWidth < 700 && innerHeight > innerWidth, a = Math.atan2(fx, fz) + 0.72 + (calmo ? 0 : Math.sin(performance.now() / 6500) * 0.22), d = cel ? 6.6 : 5.6; if (pousando) { const q = a - 1.62, D = d * 1.32 + (esp.cam ? 2.4 : 0), t = calmo ? 0 : Math.sin(performance.now() / 9000) * 0.1; cam.position.set(p[0] + Math.sin(q + t) * D, p[1] + 1.35, p[2] + Math.cos(q + t) * D); } else cam.position.set(p[0] + Math.sin(a) * d, p[1] + 0.85, p[2] + Math.cos(a) * d); const y = terreno.altura(cam.position.x, cam.position.z) + 0.5; cam.position.y = Math.max(cam.position.y, y);
    // o painel tapa um lado da tela: desloca o centro da imagem para o lado livre
    const W = innerWidth, H = innerHeight; cam.setViewOffset(W, H, cel ? 0 : -Math.min(430, W * 0.46) / 2, cel ? H * 0.31 : 0, W, H); cam.lookAt(p[0], p[1] + 0.15, p[2]); return;
  }
  if (cam.view) cam.clearViewOffset();
  { const e = cenas?.achado; if (e?.cortando) { const z = e.z + 6.4, x = terreno.centro(z) + e.l * (p[2] >= e.z ? 2.2 : -1.2), q = e.j.p, k = calmo ? 0 : e.cortando / e.dura; cam.position.set(x + e.l * k * 0.6, terreno.altura(x, z) + 1.9 + k * 0.7, z); cam.lookAt(q[0], q[1] + 0.1, q[2]); return camPos.copy(cam.position); } } // o facão abrindo o cipó se vê de perto, da beira da estrada
  orb.t -= dt; if (orb.t < 0 && !corrida?.olhou && Math.abs(jipe.frente) > 0.7) { const k = Math.exp(-dt * 2.2); orb.a *= k; orb.b *= k; }
  const [kd, kh] = recua(), c = { d: CAMS[camModo].d * kd, h: CAMS[camModo].h + kh };
  if (camModo === 2) { const oy = esp.cam ? 1.02 + (esp.teto || 0) - (esp.alto || 0) + 0.12 : esp.olho ? esp.olho[0] : 0.95, P = jipe.mundo(0, oy, esp.olho ? esp.olho[1] : esp.cam ? 0.7 : -0.05), Q = jipe.mundo(Math.sin(orb.a) * 6, oy - 0.23, Math.cos(orb.a) * 6); cam.position.set(...P); cam.up.set(...Y); cam.lookAt(...Q); cam.up.set(0, 1, 0); return; }
  const rx = fx * Math.cos(orb.a) + fz * Math.sin(orb.a), rz = fz * Math.cos(orb.a) - fx * Math.sin(orb.a), d = c.d * Math.cos(orb.b * 0.8);
  let tx = p[0] - rx * d, tz = p[2] - rz * d, ty = p[1] + c.h + Math.sin(orb.b) * c.d - Z[1] * c.d * 0.55; ty = Math.max(ty, terreno.altura(tx, tz) + 0.7, terreno.nivelAgua(tx, tz) + 0.6);
  const k = 1 - Math.exp(-dt * (orb.t > 0 ? 14 : 5.5)); camPos.x += (tx - camPos.x) * k; camPos.z += (tz - camPos.z) * k; camPos.y += (ty - camPos.y) * (1 - Math.exp(-dt * 4)); camPos.y = Math.max(camPos.y, terreno.altura(camPos.x, camPos.z) + 0.45);
  const q = 1 - Math.exp(-dt * 12); camAlvo.x += (p[0] + fx * 1.4 - camAlvo.x) * q; camAlvo.y += (p[1] + 0.55 - camAlvo.y) * q; camAlvo.z += (p[2] + fz * 1.4 - camAlvo.z) * q;
  cam.position.copy(camPos); if (tremor) { cam.position.x += (Math.random() - .5) * tremor * .12; cam.position.y += (Math.random() - .5) * tremor * .12; } cam.lookAt(camAlvo);
}
// a carga sofre com pancada, tombo e água; quem reclama é o Zequinha
function cuidaCarga(dt) {
  const c = corrida.carga, r = c.passo(jipe, dt), v = Math.round(c.vida), g = c.f.tipo === 'pessoas'; $('cargaP').firstElementChild.textContent = v + '%'; $('cargaP').className = v < 60 ? 'ruim' : v < 88 ? 'meio' : ''; if (!r) return;
  if (r === 'caiu' || r === 'capotou' && !g) { modelo.carga?.perdeu(c.caiu = Math.max(c.caiu, r === 'capotou' ? 2 : 1)); som.x && som.pancada(0.6); }
  const t = performance.now(), E = c.f.especial && { caiu: 'As cintas afrouxaram e a peça andou na caçamba!', capotou: 'Capotou com a peça em cima! Isso vai sair caro.' }[r]; if (E) { c.quieto = t + 9000; return fala(E, 3.5); } if (r === 'caiu' || r === 'capotou' || t > (c.quieto || 0)) { c.quieto = t + 9000; fala(defesa && r === 'capotou' && g ? 'Capotou com gente a bordo! Ninguém se machucou, mas vai com calma.' : AVISO[r][g ? 0 : 1], 3.5); }
}
const conta = new Conta($('conta'), [$('marchaN'), $('tModo').firstElementChild], $('tModo'));
function painel() {
  const { X } = jipe; rolagem = Math.asin(lim(-X[1], -1, 1)) * 57.3; const g = Math.round(rolagem);
  $('kmh').textContent = Math.round(Math.abs(jipe.frente) * 3.6); $('horiz').setAttribute('transform', `rotate(${lim(g, -90, 90)} 40 44)`); $('graus').textContent = Math.abs(g) + '°'; $('inclina').classList.toggle('perigo', Math.abs(g) > 25);
  conta.mostra(jipe); { const d = conta.dica; $('tSobe').classList.toggle('chama', d > 0); $('tDesce').classList.toggle('chama', d < 0); $('tSobe').classList.toggle('fim', jipe.g < 0 || jipe.g >= esp.marchas.length); $('tDesce').classList.toggle('fim', jipe.g < 2); }
  if (jipe.aguarda) { if (Math.abs(jipe.frente) < 3.3) marcha(); else if (performance.now() > jipe.aguarda) { jipe.aguarda = 0; atualizaFerr(); } }
  const te = Math.round(jipe.temp), quente = jipe.egt > 780; if (jipe.guincho && (jipe.guincho.tras ? esp.guinchoT : esp.guincho).tipo === 'e' && !jipe.semBat) $(jipe.guincho.tras && esp.guincho.forca ? 'bGuinchoT' : 'bGuincho').querySelector('span').textContent = `bat. ${Math.round(jipe.bat * 100)}%`; $('tempT').textContent = quente ? `escape ${Math.round(jipe.egt)}°` : te + '°C' + (esp.curva.bar ? ` ${Math.max(0, jipe.turbo).toFixed(1).replace('.', ',')}\u00a0bar` : ''); $('tempT').className = te > 105 || quente ? 'quente' : '';
  const a = lim(jipe.rodas.reduce((s, r) => s + r.fundo, 0) / jipe.rodas.length / 0.55 * 0.8 + jipe.pancou * 0.4, 0, 1); $('nivel').style.width = a * 100 + '%'; $('nivel').className = a > 0.6 ? 'alto' : '';
  const f = lim((jipe.p[2] - terreno.largada) / (terreno.chegada - terreno.largada), 0, 1) * 100; $('feito').style.clipPath = `inset(0 ${100 - f}% 0 0)`; $('eu').style.left = f + '%'; $('eu').style.top = rotaE(f / 100) * 100 + '%'; $('tempo').textContent = prova?.tipo === 'trial' ? '' : relogio(corrida.t + corrida.multa);
}
function tamanho() { const w = innerWidth, h = innerHeight; render.setPixelRatio(nit.agora.escala); render.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 72 : 58 - 8 * lim((w / h - 1.8) / 0.4, 0, 1); cam.updateProjectionMatrix(); }
addEventListener('resize', tamanho);

// ---- tela cheia: só onde o navegador deixa; instalado na tela inicial já devia abrir cheio -------
const instalado = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches, podeCheia = document.fullscreenEnabled && !instalado;
// alguns Androids guardam o lugar da barra de cima mesmo com o jogo instalado: se sobra faixa na tela, o primeiro toque pede a tela cheia de verdade
const sobraFaixa = () => instalado && Math.min(screen.width, screen.height) - Math.min(innerWidth, innerHeight) > 8;
async function cheia(on) {
  if (!document.fullscreenEnabled || !podeCheia && on && !sobraFaixa() || on === !!document.fullscreenElement) return;
  try { if (on) { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } else await document.exitFullscreen(); } catch {}
}
for (const b of document.querySelectorAll('[data-cheia]')) { b.hidden = !podeCheia; b.addEventListener('click', e => { e.stopPropagation(); semCheia = !!document.fullscreenElement; cheia(!semCheia); b.blur(); }); }
document.addEventListener('fullscreenchange', () => { const on = !!document.fullscreenElement; document.querySelector('#extras [data-cheia]').textContent = on ? 'Sair da tela cheia' : 'Tela cheia'; tamanho(); });
if (instalado) addEventListener('click', () => { if (ehToque) cheia(true); }, true);

// ---- levar o progresso para outro endereço ou aparelho ------------------------------------------
{
  const T = $('codTexto'), diz = t => { $('codDiz').textContent = t; }, MARCA = 'BARRO1.';
  const meu = () => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('barro.') && k !== 'barro.antes99') o[k] = localStorage.getItem(k); } return MARCA + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))); };
  const abre = cola => { T.readOnly = !cola; $('codTraz').hidden = !cola; $('codLimpa').hidden = cola; $('codCopia').hidden = cola; diz(cola ? 'O código colado troca todo o progresso que está aqui.' : ''); try { T.value = cola ? '' : meu(); } catch { diz('Este navegador não deixou ler o progresso guardado.'); } if (cola) T.focus(); };
  // a segunda carreira e a cópia da véspera do nível: um toque explica, o segundo faz
  const data = s => (s || '').split('-').reverse().join('/'), carros = n => n === 1 ? '1 veículo' : `${n} veículos`; let certeza = '';
  const carreiras = () => {
    const n = SV.vaga(guarda), o = SV.outra(guarda), c = SV.temCopia(guarda), bt = (k, t, s) => `<button data-sv="${k}"${certeza === k ? ' class="forte"' : ''}>${certeza === k ? s : t}</button>`;
    $('codCarreiras').innerHTML = `<h3>Você está na carreira ${n}</h3><p>${o ? `Na carreira ${3 - n}: nível ${o.nivel}, ${real(o.din)} e ${carros(o.carros)}.` : 'Dá para começar uma segunda carreira do zero. Esta aqui fica guardada, inteira, e você troca quando quiser.'}</p><div class="linhas">${bt('troca', o ? `Ir para a carreira ${3 - n}` : 'Começar a segunda carreira', o ? 'Confirmar a troca' : 'Confirmar: começar do zero na outra')}</div>${c?.daqui ? `<h3>${c.virou ? 'O progresso que você deixou' : 'Cópia de antes do nível'}</h3><p>${c.virou ? 'O que estava em uso quando você voltou para a cópia' : 'O seu progresso como estava'} em ${data(c.em)}: ${real(c.din)} e ${carros(c.carros)}. Se usar, o de agora fica guardado no lugar dela, e dá para desfazer.</p><div class="linhas">${bt('volta', c.virou ? 'Voltar para ele' : 'Voltar para a cópia', 'Confirmar: trocar pelo que está guardado')}</div>` : ''}`;
  };
  $('codCarreiras').onclick = e => { const k = e.target.closest('button')?.dataset.sv; if (!k) return; if (certeza !== k) { certeza = k; carreiras(); $('codCarreiras').querySelector(`[data-sv=${k}]`).focus(); return; } if (k === 'troca' ? SV.troca(guarda) : SV.volta(guarda, new Date().toISOString().slice(0, 10))) location.reload(); else diz('Este aparelho não deixou guardar a cópia, então nada foi trocado.'); };
  $('abreCod').onclick = () => { certeza = ''; carreiras(); abre(false); $('codigo').showModal(); }; $('codSai').onclick = () => $('codigo').close(); $('codLimpa').onclick = () => abre(true);
  $('codCopia').onclick = async () => { try { await navigator.clipboard.writeText(T.value); } catch { T.focus(); T.select(); if (!document.execCommand('copy')) { diz('Não deu para copiar sozinho. Segure o dedo no código e escolha Copiar.'); return; } } diz('Copiado. Agora abra o jogo no outro lugar, toque em "Meu progresso" e em "Colar outro".'); };
  $('codTraz').onclick = () => {
    let o; try { const t = T.value.replace(/\s/g, ''); if (!t.startsWith(MARCA)) throw 0; o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.slice(MARCA.length)), c => c.charCodeAt(0)))); const v = Object.entries(o); if (!v.length || v.some(([k, x]) => !k.startsWith('barro.') || typeof x !== 'string')) throw 0; for (const [, x] of v) JSON.parse(x); }
    catch { diz('Esse código está incompleto. Copie de novo, inteiro, do começo ao fim.'); return; }
    try { for (const k of Object.keys(localStorage)) if (k.startsWith('barro.')) localStorage.removeItem(k); for (const k in o) localStorage.setItem(k, o[k]); } catch { diz('Este navegador não deixou guardar o progresso.'); return; }
    location.reload();
  };
}

let vez = false, antes = performance.now(), tinhaGuincho = false;
function quadro(agora) {
  requestAnimationFrame(quadro); const real = agora - antes, dt = Math.min(0.05, Math.max(0.001, real / 1000)); antes = agora;
  if (!mundo || !jipe) return;
  // aparelho sofrendo: baixa a resolução aos poucos
  if (naOficina()) { estudio.quadro(dt, areaLivre()); return; } if (!$('mapa').hidden || !$('servicos').hidden || !$('encontros').hidden || !$('expedicao').hidden || !$('clube').hidden || !$('semana').hidden) return; // o mapa tapa a tela toda
  if (estado === 'jogo' && nit.quadro(real, agora)) aplicaNitidez();
  if (nit.agora.leveza) { vez = !vez; if (vez) render.shadowMap.needsUpdate = true; }
  if (estado === 'jogo' || estado === 'fim') {
    leControles(); jipe.anda(dt, ctrl); efeitos(dt); cenas.anda(dt); if (duelo) tocaDuelo(dt); if (defesa) tocaDefesa(dt); if (exame) tocaExame(); verEvento(); puxao();
    if (corrida.ocupado) { corrida.ocupado = Math.max(0, corrida.ocupado - dt); if (!corrida.ocupado) { const f = corrida.aoFim; corrida.aoFim = null; f?.(); atualizaFerr(); } }
    if (!!(corrida.puxando?.cabo || jipe.guincho?.tras || cenas.clube?.ajuda) !== !!corrida.olhou) { corrida.olhou = !corrida.olhou; orb.a = corrida.olhou ? corrida.puxando?.g ? 0.62 : Math.PI * 0.84 : 0; orb.b = corrida.olhou ? corrida.puxando?.g ? 0.2 : 0.12 : 0; orb.t = 0.6; if (camModo === 2) camModo = 0; } // guincho para trás: a câmera vai ver
    if (!!jipe.guincho !== tinhaGuincho) { tinhaGuincho = !!jipe.guincho; atualizaFerr(); }
    if (estado === 'jogo') {
      if (!corrida.valendo && jipe.p[2] > terreno.largada + 3) corrida.valendo = true; if (corrida.valendo) corrida.t += dt;
      painel(); if (corrida.carga && corrida.valendo) cuidaCarga(dt); if (corrida.valendo && !jipe.capotado) corrida.tombo = Math.max(corrida.tombo, Math.abs(rolagem)); zequinha(dt); if (viagem) cuidaTanque(dt); if (prova) tocaProva(dt); if (estado === 'jogo' && jipe.p[2] > terreno.chegada) termina();
      if (def.canion && jipe.p[1] < terreno.E[Math.min(terreno.n - 1, Math.max(0, Math.round(jipe.p[2] / 0.34)))] - 14) { fala('Caiu no cânion! Puxamos de volta pelo cabo.', 4); perdido(); }
      if (Math.abs(jipe.p[0] - terreno.centro(jipe.p[2])) > terreno.folga || jipe.p[2] < 3) { fala('Perdeu a trilha!', 3); perdido(); }
    }
  }
  if (performance.now() > falaFim) $('fala').classList.remove('on');
  if (estado !== 'pausa') { modelo.mostra(jipe, dt); pouso?.anda(dt, part); modelo.lanternas(jipe.freando > 0.05 || jipe.freioMao, !claro()); part.anda(dt, terreno); moveCamera(dt); mundo.anda(dt, modelo.grupo.position, cam); modelo.ambiente(mundo.refl, mundo.cena.environmentIntensity); if (mundo.virando) { render.toneMappingExposure = mundo.exp; part.limpa(null, mundo.cena.fog.near, mundo.cena.fog.far, mundo.cena.fog.color); } }
  som.tique(jipe, corrida?.clima || def.clima, estado === 'jogo' || estado === 'fim'); som.vizinho(duelo?.cena || cenas?.clube?.l[0], cam, dt, estado === 'jogo');
  render.render(mundo.cena, cam);
}
// para testes no navegador
globalThis.__jogo = { som, set forca(v) { forca = v; }, get cenas() { return cenas; }, get def() { return def; }, evento, buzina, resgate, get jipe() { return jipe; }, get terreno() { return terreno; }, get modelo() { return modelo; }, get mundo() { return mundo; }, get estudio() { return estudio; }, get estado() { return estado; }, get corrida() { return corrida; }, oficina, get prova() { return prova; }, get viagem() { return viagem; }, get pouso() { return pouso; }, get duelo() { return duelo; }, get defesa() { return defesa; }, termina, cam, render, part, ctrl, tecla, passo(n, c) { for (let k = 0; k < n; k++) { jipe.anda(1 / 60, c || ctrl); } }, cola, efeitos, moveCamera };

tamanho();
const fonte = document.fonts?.load ? Promise.race([document.fonts.load("20px 'Saira Stencil One'"), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve();
fonte.catch(() => {}).then(() => { abreTrilha(); abreJipe(); posiciona(); desenhaMenu(); moveCamera(0.016); render.compile(mundo.cena, cam); requestAnimationFrame(quadro); $('carga').classList.add('sai'); chegouNivel(); });
if ('serviceWorker' in navigator && /github\.io$|^localhost$/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {});
