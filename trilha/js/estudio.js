// O galpão da oficina: piso, luz de estúdio, elevador e uma câmera que gira, aproxima e vai sozinha até a peça que está sendo trocada.
import * as THREE from 'three';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (a, b, dt, k) => a + (b - a) * (1 - Math.exp(-dt * k));

// de onde olhar cada peça: [alvo, giro, altura do olhar, distância, erguido, sem rodas]. frente = eixo da frente, tras = eixo de trás
const VISTA = {
  carro: ['meio', 0.72, 0.17, 4.7], roda: ['roda', 0.95, 0.12, 1.75], frente: ['eixoF', 0.42, -0.18, 1.9, 1, 1], tras: ['eixoT', 2.72, -0.16, 1.9, 1, 1], embaixo: ['baixo', 1.0, -0.72, 3.0, 1],
  bico: ['nariz', 0.35, 0.1, 2.7], lado: ['meio', 1.57, 0.04, 4.6], direito: ['meio', -0.95, 0.22, 4.2], alto: ['meio', 0.8, 0.62, 4.8], cano: ['rabo', 3.5, -0.3, 2.6, 1],
};
const DA = { pneu: 'roda', rodas: 'roda', altura: 'lado', amortecedor: 'frente', direcao: 'frente', dianteiro: 'frente', bloqD: 'frente', semieixo: 'frente', relacao: 'tras', traseiro: 'tras', bloqT: 'tras', cambio: 'embaixo', caixa: 'embaixo', embreagem: 'embaixo', assoalho: 'embaixo', escape: 'cano', compressor: 'embaixo', guincho: 'guincho', intercooler: 'bico', parachoque: 'bico', luz: 'bico', frente: 'bico', snorkel: 'direito', teto: 'alto', bagageiro: 'alto', prancha: 'alto', hilift: 'rabo' };
VISTA.rabo = ['rabo', 2.6, 0.2, 3]; VISTA.guincho = ['gancho', 0.42, 0.34, 1.35];

export class Estudio {
  constructor(render, leve) {
    this.render = render; const c = this.cena = new THREE.Scene(); this.lixo = []; this.cam = new THREE.PerspectiveCamera(36, 1, 0.05, 60); this.ant = '';
    // ambiente: caixa escura com painéis de luz, para o verniz ter o que refletir
    const E = new THREE.Scene(), cx = (w, h, d, x, y, z, cor, k = 1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); E.add(m); }; cx(14, 7, 18, 0, 3.4, 0, '#59625d', 0.42); cx(13.8, 0.1, 17.8, 0, -0.05, 0, '#777a76', 0.55); for (const x of [-2.6, 0, 2.6]) cx(0.75, 0.05, 11, x, 5.6, 0, '#fff6e6', x ? 9 : 6); cx(0.05, 2.6, 7, -6.8, 2.6, 1, '#dfeaff', 4); cx(0.05, 1.6, 9, 6.8, 2.2, -1, '#fff0d8', 2.6); cx(6, 2.4, 0.05, 0, 2.4, 8.8, '#eef4ff', 2.6); cx(5, 1.4, 0.05, 0, 2.6, -8.8, '#fff2df', 2);
    const pm = new THREE.PMREMGenerator(render), rt = pm.fromScene(E, 0.015, 0.1, 50); pm.dispose(); c.environment = rt.texture; c.environmentIntensity = 0.62; E.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); });
    c.background = new THREE.Color('#1b2420'); c.fog = new THREE.Fog('#1b2420', 9, 19);
    // piso de concreto queimado
    const T = 1024, q = document.createElement('canvas'); q.width = q.height = T; const g = q.getContext('2d'); g.fillStyle = '#6d706b'; g.fillRect(0, 0, T, T); let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { const x = r() * T, y = r() * T, R = 40 + r() * 190, k = g.createRadialGradient(x, y, 0, x, y, R), v = r() > 0.5 ? '255,255,250' : '20,24,22'; k.addColorStop(0, `rgba(${v},.07)`); k.addColorStop(1, `rgba(${v},0)`); g.fillStyle = k; g.fillRect(x - R, y - R, R * 2, R * 2); } g.strokeStyle = 'rgba(25,28,26,.55)'; g.lineWidth = 3; for (const v of [0, T / 2]) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, T); g.moveTo(0, v); g.lineTo(T, v); g.stroke(); }
    const ct = new THREE.CanvasTexture(q); ct.colorSpace = THREE.SRGBColorSpace; ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(5, 5); ct.anisotropy = 16; const piso = new THREE.Mesh(new THREE.CircleGeometry(20, 64), new THREE.MeshStandardMaterial({ map: ct, roughness: 0.55, envMapIntensity: 0.7 })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; c.add(piso);
    { const t = document.createElement('canvas'); t.width = 128; t.height = 256; const x = t.getContext('2d'); x.filter = 'blur(13px)'; x.fillStyle = '#000'; x.fillRect(26, 28, 76, 200); const m = this.sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(t), transparent: true, depthWrite: false, opacity: 0.8 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.004; c.add(m); } this.piso = piso;
    // parede com faixa e bancada ao fundo
    const par = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 7, 64, 1, true), new THREE.MeshStandardMaterial({ color: '#39483f', roughness: 0.95, side: THREE.BackSide })); par.position.y = 3.5; c.add(par); const fx = new THREE.Mesh(new THREE.CylinderGeometry(14.95, 14.95, 0.16, 64, 1, true), new THREE.MeshStandardMaterial({ color: '#e85d14', roughness: 0.8, side: THREE.BackSide })); fx.position.y = 1.5; c.add(fx);
    // luzes: principal com sombra firme, contraluz e enchimento por baixo
    const L = this.luz = new THREE.DirectionalLight('#fff4e2', 2.3); L.position.set(3.4, 6.5, 3.8); L.castShadow = true; L.shadow.mapSize.set(leve ? 2048 : 4096, leve ? 2048 : 4096); const S = L.shadow.camera; S.left = S.bottom = -3.4; S.right = S.top = 3.4; S.near = 1; S.far = 16; L.shadow.bias = -0.0002; L.shadow.normalBias = 0.012; L.shadow.radius = 5; c.add(L, L.target);
    const F = new THREE.DirectionalLight('#cfe0ff', 1.0); F.position.set(-5, 4, -4.5); c.add(F); const B = this.baixoLuz = new THREE.DirectionalLight('#ffeedd', 0); B.position.set(1.5, -4, 2.5); c.add(B); c.add(new THREE.HemisphereLight('#eef4f2', '#7b776e', 0.55));
    // elevador de duas colunas
    const az = new THREE.MeshStandardMaterial({ color: '#c33a1a', roughness: 0.45, metalness: 0.15 }), pr = new THREE.MeshStandardMaterial({ color: '#2b2f30', roughness: 0.6, metalness: 0.3 }), M = (w, h, d, x, y, z, m, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    this.col = [1, -1].map(k => { const G = new THREE.Group(); G.position.x = k * 1.62; M(0.26, 2.9, 0.34, 0.06 * k, 1.45, 0, az, G); M(0.5, 0.03, 0.6, 0.02 * k, 0.015, 0, pr, G); const br = new THREE.Group(); M(0.16, 0.42, 0.4, -0.14 * k, 0.1, 0, pr, br); for (const z of [-1, 1]) { const o = M(1.2, 0.07, 0.1, -0.66 * k, -0.05, z * 0.36, az, br); o.rotation.y = z * k * 0.5; M(0.12, 0.05, 0.12, -1.19 * k, 0.0, z * 0.65, pr, br); } G.add(br); G.br = br; c.add(G); return G; });
    this.o = { a: 0.72, b: 0.2, d: 5.4 }; this.q = { ...this.o }; this.alvo = new THREE.Vector3(0, 0.8, 0); this.qa = this.alvo.clone(); this.h = 0; this.qh = 0; this.sem = false; this.jeito = 'carro'; this.mudou = 9; this.media = 16; this.esc = 0; this.dedos = new Map();
  }
  // coloca o jipe em cima do piso; guarda = jipe da física (para medir a mola)
  poe(modelo, jipe, esp) { if (this.modelo && this.modelo !== modelo) this.cena.remove(this.modelo.grupo); this.modelo = modelo; this.jipe = jipe; this.esp = esp; this.cena.add(modelo.grupo); modelo.ambiente(this.cena.environment, 0.75); modelo.sombraFina(true); modelo.u.uPo.value = 0; modelo.suj.value = modelo.sujRoda.value = 0; this.mudou = 9; this.mede(); }
  compara(modelo, jipe, esp) { this.base = modelo && { modelo, jipe, esp }; modelo?.ambiente(this.cena.environment, 0.75); modelo?.sombraFina(true); }
  mede() { const S = this.luz.shadow.camera, l = Math.max(3.4, this.esp.comp * 0.62); if (S.right !== l) { S.left = S.bottom = -l; S.right = S.top = l; S.updateProjectionMatrix(); } const e = this.esp, z = e.entre / 2, x = e.bitola / 2, k = this.jipe.cg; this.pontos = { meio: [0, e.raio * 0.5 + 0.55 + (e.teto || 0) * 0.5, 0], roda: [x + 0.05, e.raio, z], eixoF: [0.12, e.raio + 0.06, z], eixoT: [0.12, e.raio + 0.06, -z], baixo: [0, e.livre, 0.05], nariz: [0, e.livre + 0.25, e.comp / 2 - 0.35], rabo: [-0.1, e.livre + 0.2, -e.comp / 2 + 0.3], gancho: [0, this.modelo.ganchoY + k + 0.04, this.modelo.ganchoZ - 0.1] }; }
  vista(nome) { const v = VISTA[nome] || VISTA.carro; this.jeito = nome; const inteiro = v[0] === 'meio' || v[0] === 'baixo', d = Math.max(1, (inteiro ? 1.62 : 1.15) / this.cam.aspect) * (inteiro ? this.esp.comp / 3.9 : 1); this.qh = v[4] ? 1 : 0; this.sem = !!v[5]; this.p = v[0]; this.pan = [0, 0]; Object.assign(this.q, { b: v[2], d: v[3] * d }); const t = v[1]; this.q.a = t + Math.round((this.o.a - t) / (2 * Math.PI)) * 2 * Math.PI; this.mudou = 9; }
  campo(c) { const v = DA[c]; if (v) this.vista(v); }
  gira(dx, dy) { this.q.a -= dx * 0.0075; this.q.b = lim(this.q.b + dy * 0.006, -1.2, 1.35); this.mudou = 9; }
  zoom(f) { this.q.d = lim(this.q.d * f, 0.55, 9); this.mudou = 9; }
  move(dx, dy) { const k = this.o.d * 0.0011; this.pan[0] = lim(this.pan[0] - dx * k, -2, 2); this.pan[1] = lim(this.pan[1] + dy * k, -1, 1.5); this.mudou = 9; }
  original(on) { if (!this.base || this.vendo === on) return; this.vendo = on; const a = this.modelo.grupo, b = this.base.modelo.grupo; if (on) { this.cena.add(b); this.base.modelo.u.uPo.value = 0; } a.visible = !on; b.visible = on; this.mudou = 9; }
  // teclado e toque na tela livre
  liga(el, ativo) {
    el.addEventListener('pointerdown', e => { if (!ativo()) return; this.dedos.set(e.pointerId, [e.clientX, e.clientY]); try { el.setPointerCapture(e.pointerId); } catch {} });
    el.addEventListener('pointermove', e => { const p = this.dedos.get(e.pointerId); if (!p || !ativo()) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; if (this.dedos.size === 1) { if (e.buttons & 2 || e.shiftKey) this.move(dx, dy); else this.gira(dx, dy); } else { const o = [...this.dedos].find(([k]) => k !== e.pointerId)[1], a = Math.hypot(p[0] - o[0], p[1] - o[1]), b = Math.hypot(e.clientX - o[0], e.clientY - o[1]); if (a > 10 && b > 10) this.zoom(a / b); this.move(dx / 2, dy / 2); } p[0] = e.clientX; p[1] = e.clientY; });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, e => this.dedos.delete(e.pointerId));
    el.addEventListener('wheel', e => { if (!ativo()) return; e.preventDefault(); this.zoom(Math.exp(lim(e.deltaY, -120, 120) * 0.0014)); }, { passive: false }); el.addEventListener('contextmenu', e => ativo() && e.preventDefault()); el.addEventListener('dblclick', () => ativo() && this.vista('carro'));
  }
  // livre = parte da tela sem painel: [x, y, w, h] em pixels
  quadro(dt, livre) {
    const { o, q } = this, W = innerWidth, H = innerHeight, chave = livre.join() + W + 'x' + H; if (chave !== this.ant) { this.ant = chave; this.mudou = 9; const v = this.cam.aspect; this.cam.aspect = livre[2] / livre[3]; if (Math.abs(v - this.cam.aspect) > 0.2) { const a = q.a; this.vista(this.jeito); q.a = this.jeito === 'carro' ? VISTA.carro[1] : a; } }
    const r = this.vendo ? this.base : this; if (!r.modelo) return;
    // anima até a posição pedida
    const e0 = Math.abs(q.a - o.a) + Math.abs(q.b - o.b) + Math.abs(q.d - o.d) + Math.abs(this.qh - this.h); for (const k of ['a', 'b', 'd']) o[k] = suave(o[k], q[k], dt, 7); this.h = suave(this.h, this.qh, dt, 4.5); if (e0 < 0.002) { Object.assign(o, q); this.h = this.qh; } const parado = e0 < 0.002 && !this.dedos.size; if (!parado) this.mudou = 3; if (!this.mudou && !this.sempre) return; if (this.mudou) this.mudou--;
    const j = r.jipe, peso = j.solta - (j.cg - r.esp.raio), comp = peso - Math.min(peso, 0.09) * this.h, y = r.esp.raio + (j.solta - comp) + this.h * 0.92;
    r.modelo.mostra({ p: [0, y, 0], q: [0, 0, 0, 1], X: [1, 0, 0], Y: [0, 1, 0], Z: [0, 0, 1], solta: j.solta, vira: this.jeito === 'roda' ? 0.42 : 0, libras: 32, guincho: null, rodas: j.rodas.map(w => ({ x: w.x, z: w.z, frente: w.frente, comp, giro: 0, fora: 0 })) }, 0);
    for (const g of r.modelo.rodas) g.roda.visible = !this.sem; r.modelo.zeca.visible = r.modelo.piloto.visible = false; this.sombra.scale.set(r.esp.larg * 1.75, r.esp.comp * 1.32, 1); this.sombra.material.opacity = 0.85 - this.h * 0.45;
    const erg = y - j.cg, P = this.pontos[this.p || 'meio'], roda = ['roda', 'eixoF', 'eixoT'].includes(this.p), ya = P[1] + (roda ? this.h * 0.92 : erg), ca = Math.cos(o.a), sa = Math.sin(o.a); this.qa.set(P[0] + ca * this.pan[0], Math.max(0.1, ya + this.pan[1]), P[2] - sa * this.pan[0]); this.alvo.x = suave(this.alvo.x, this.qa.x, dt, 7); this.alvo.y = suave(this.alvo.y, this.qa.y, dt, 7); this.alvo.z = suave(this.alvo.z, this.qa.z, dt, 7); if (this.alvo.distanceTo(this.qa) > 0.002) this.mudou = 3; else this.alvo.copy(this.qa);
    const c = this.cam, cb = Math.cos(o.b); c.position.set(this.alvo.x + sa * cb * o.d, Math.max(0.12, this.alvo.y + Math.sin(o.b) * o.d), this.alvo.z + ca * cb * o.d);
    for (const g of this.col) { g.visible = this.h > 0.03 && o.d > 2.6; g.br.position.y = erg + r.esp.livre - 0.12; g.visible &&= Math.sign(g.position.x) !== Math.sign(sa) || Math.abs(sa) < 0.12; } this.baixoLuz.intensity = this.h * 2.4; this.luz.position.set(this.h > 0.5 && o.a % 6.283 > 3.14 ? -3.4 : 3.4, 6.5, 3.8);
    // em movimento desenha leve; parado, capricha na resolução
    const dpr = devicePixelRatio || 1, px = W * H; if (!parado && dt < 0.2) this.media += (dt * 1000 - this.media) * 0.08; if (this.media > 30) { this.corte = Math.max(0.75, (this.corte || 1) - 0.15); this.media = 20; } const alto = Math.min(Math.max(2, dpr), 3, Math.sqrt(9e6 / px)), leve = Math.min(alto, Math.max(1, Math.min(dpr, 2)) * (this.corte || 1)), alvo = parado && !this.mudou ? alto : leve;
    if (this.esc !== alvo) { this.esc = alvo; this.render.setPixelRatio(alvo); this.render.setSize(W, H, false); }
    c.setViewOffset(livre[2], livre[3], -livre[0], -livre[1], W, H); c.lookAt(this.alvo); c.updateMatrixWorld(); this.render.render(this.cena, c);
  }
  esquece() { this.original(false); if (this.base) { this.cena.remove(this.base.modelo.grupo); this.base.modelo.descarta(); this.base = null; } }
  sai() { this.esquece(); if (this.modelo) { for (const g of this.modelo.rodas) g.roda.visible = true; this.modelo.zeca.visible = this.modelo.piloto.visible = true; this.modelo.u.uPo.value = 1; this.modelo.sombraFina(false); this.cena.remove(this.modelo.grupo); this.modelo = null; } this.esc = 0; this.dedos.clear(); }
}
