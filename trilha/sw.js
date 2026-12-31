// Guarda o jogo para funcionar sem internet. Com internet, a versão mais nova sempre ganha.
// Fica nesta pasta para não se misturar com o cache do Cidade Barricada.
const CACHE = 'barro-catarina-v100';
const ARQ = ['./', 'index.html', 'estilo.css', 'app.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'lib/three.module.min.js', 'lib/three.core.min.js', 'lib/BufferGeometryUtils.js', 'lib/RoundedBoxGeometry.js',
  ...['main', 'nitidez', 'cambio', 'trilhas', 'picadas', 'largas', 'guinchos', 'jipes', 'pecas', 'encaixe', 'pneus', 'oficina', 'carreira', 'fretes', 'servicos', 'antigos', 'achados', 'encontro', 'trial', 'clube', 'comboio', 'semana', 'semanas', 'rotas', 'lendas', 'lendas2', 'lendas3', 'favores', 'lendas4', 'defeitos', 'leilao', 'martelo', 'acervo', 'nivel', 'salvos', 'colecao', 'garimpo', 'retrato', 'expedicao', 'pouso', 'turma', 'duelo', 'defesa', 'salvamento', 'reboque', 'cargas', 'preparo', 'eventos', 'estrada', 'desgaste', 'cenas', 'garagem', 'loja', 'mapa', 'estados', 'terreno', 'fisica', 'mundo', 'relva', 'pelagem', 'lugares', 'modelo', 'carrocerias', 'picapes', 'caminhoes', 'gigantes', 'oito', 'tandem', 'espinha', 'alonga', 'buscas', 'pesadas', 'classicos', 'novos', 'furgoes', 'escultura', 'desenhos', 'banda', 'kit', 'pintura', 'roda', 'porbaixo', 'eixos', 'turbos', 'motores3d', 'cofre', 'estudio', 'texturas', 'particulas', 'som', 'motores', 'batidas', 'explosoes'].map(n => `js/${n}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQ)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('barro-catarina') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c => {
    try { const r = await fetch(e.request, e.request.url.startsWith(self.location.origin) ? { cache: 'no-cache' } : undefined); if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }
    catch (x) { return (await c.match(e.request, { ignoreSearch: e.request.mode === 'navigate' })) || Response.error(); }
  }));
});
