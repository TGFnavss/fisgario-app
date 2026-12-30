// Fisgário sem sinal. A lista abaixo é preenchida no build (vite.config.ts) com o hash de cada arquivo.
// Só entra no cache o arquivo cujo conteúdo bate com o hash: assim uma publicação pela metade
// ou o cache de 10 min do GitHub Pages nunca misturam versões.
const LISTA = [{"url":"assets/grandstander-TBBLjKiG.woff2","hash":"79d2a3d80a853cc9613d52baba559311b6abda94684a38aecb94db779a495f8e","bytes":44252,"pesado":false},{"url":"assets/ia-CBWYk6mJ.js","hash":"cd3a81e3e08b88ec3893c934f866c9036d9daeb5fffc9052c5f0290c09bd4130","bytes":6651,"pesado":false},{"url":"assets/index-B8fLxD4n.css","hash":"21a34fc81510f8fd48d4e3cef7821bc50d885b4eeab0f03b37b2cfdf9d73d752","bytes":37882,"pesado":false},{"url":"assets/index-BcmLHseB.js","hash":"45f27e20b8d6ec906c086b9bfd14830c7714ae4eabf12cdf516f5f32cb1ea4bd","bytes":642605,"pesado":false},{"url":"assets/motor-dImHzSuc.js","hash":"b90f39315e365ae9c7454b73ecfb22bad268c69ba99a9bd00731bdc0e591cbe7","bytes":74506,"pesado":false},{"url":"assets/nunito-DSmfDcam.woff2","hash":"392ceb65b76c2fb3b67c410d5944b2c95d2feec1bebc18ca5d6c8600b66b1789","bytes":42172,"pesado":false},{"url":"assets/ort-wasm-simd-threaded-qh98TCA_.wasm","hash":"4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d","bytes":14848852,"pesado":true},{"url":"assets/Retrospectiva-S3JRjPg5.js","hash":"f330265250f0a9323838fa1c5795b61f37e3db88f8e5d018902983836db98b7d","bytes":12203,"pesado":false},{"url":"assets/trabalhador-97SQzhex.js","hash":"c65fb3001ae5a18fe3ec3bd508f87185433087318a9c62d61f906195585d4d0d","bytes":75654,"pesado":false},{"url":"icones/apple-touch-180.png","hash":"6d632d6127baf22c99284b952ce2d7b5b29feaf7c6ddb6ba7831168b4d071851","bytes":23612,"pesado":false},{"url":"icones/icone-192.png","hash":"ab0514eed2a6cd5fcf06a295edc84f79442cbcfa8a1729965af3604017268dc4","bytes":27180,"pesado":false},{"url":"icones/icone-512.png","hash":"b2a6c9633b7b5bb403d2a99ac5633a33b08c49efb1c30160f7ab1e077dc6aeb2","bytes":68719,"pesado":false},{"url":"icones/icone-maskable-192.png","hash":"81241fde72c95ab02de5bcaf0c0bfef85475fba2d544dc5f4a4057a23d10c981","bytes":22571,"pesado":false},{"url":"icones/icone-maskable-512.png","hash":"2e0f29665d79ba7e4120d46c60f05711c6cc1fdf2c803fb18b5e7195711a31f2","bytes":58081,"pesado":false},{"url":"icones/icone.svg","hash":"d8e50c573addf2bf93160b71b4ed083a8d65905e5e61d08fb3afed44ba117fdc","bytes":4545,"pesado":false},{"url":"index.html","hash":"0b21b5cdd3cbefa04aae549b67179874139fc597390b250903e5c2b2de87d851","bytes":1460,"pesado":false},{"url":"manifest.webmanifest","hash":"b85b5d44e8d1648ba87830e10a5ed0db74e033aea1ad5bca6449214bccd8d47f","bytes":920,"pesado":false}];
const CACHE = 'fisgario-app-v1';
const ESCOPO = new URL('./', self.location.href).href;
const porUrl = new Map(LISTA.map(a => [new URL(a.url, ESCOPO).href, a]));
const chave = a => `${new URL(a.url, ESCOPO).href}?__h=${a.hash}`;
const LEVES = LISTA.filter(a => !a.pesado);

async function guardar(cache, a) {
  if (await cache.match(chave(a))) return;
  let erro;
  for (let i = 0; i < 3; i++) {
    try {
      // O ?v= fura o cache intermediário do Pages.
      const r = await fetch(`${new URL(a.url, ESCOPO).href}?v=${a.hash.slice(0, 12)}${i ? `-${i}` : ''}`, { cache: 'reload', credentials: 'omit' });
      if (!r.ok) throw new Error(`${r.status} ${a.url}`);
      const corpo = await r.arrayBuffer();
      const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', corpo))].map(x => x.toString(16).padStart(2, '0')).join('');
      if (h !== a.hash) throw new Error(`versão diferente: ${a.url}`);
      const tipo = r.headers.get('content-type');
      await cache.put(chave(a), new Response(corpo, { headers: { 'content-length': String(corpo.byteLength), ...(tipo ? { 'content-type': tipo } : {}) } }));
      return;
    } catch (e) { erro = e; if (e && e.name === 'QuotaExceededError') break; await new Promise(ok => setTimeout(ok, 500 * (i + 1))); }
  }
  throw erro;
}
async function guardarVarios(lista, aoGuardar = () => {}) {
  const cache = await caches.open(CACHE), resto = [...lista];
  const operario = async () => { for (let a = resto.shift(); a; a = resto.shift()) { await guardar(cache, a); aoGuardar(a); } };
  await Promise.all(Array.from({ length: 6 }, operario));
}
async function chavesGuardadas() { return new Set((await (await caches.open(CACHE)).keys()).map(r => r.url)); }

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    // Quem já tinha a IA guardada só troca de versão quando a IA nova também estiver: nunca fica sem ela no mato.
    const tinhaIA = [...await chavesGuardadas()].some(u => u.includes('.wasm?__h='));
    await guardarVarios(tinhaIA ? LISTA : LEVES);
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const valem = new Set(LISTA.map(chave)), cache = await caches.open(CACHE);
    for (const r of await cache.keys()) if (!valem.has(r.url)) await cache.delete(r);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || !url.href.startsWith(ESCOPO)) return;
  url.search = ''; url.hash = '';
  if (url.href === `${ESCOPO}situacao-offline.json`) { // endereço de mentira: a página pergunta o que já está guardado
    e.respondWith(chavesGuardadas().then(tem => Response.json(LISTA.map(a => ({ url: a.url, bytes: a.bytes, tem: tem.has(chave(a)) })), { headers: { 'cache-control': 'no-store' } })));
    return;
  }
  let a = porUrl.get(url.href);
  if (!a && req.mode === 'navigate') a = porUrl.get(new URL('index.html', ESCOPO).href);
  if (!a) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const pronto = await cache.match(chave(a));
    if (pronto) return pronto;
    try { await guardar(cache, a); const r = await cache.match(chave(a)); if (r) return r; } catch { /* sem espaço ou sem rede: tenta direto */ }
    return fetch(req);
  })());
});

// Única mensagem que existe. O resto da conversa é por fetch (veja src/dados/offline.ts).
self.addEventListener('message', e => { if (e.data && e.data.tipo === 'PULAR_ESPERA') e.waitUntil(self.skipWaiting()); });
