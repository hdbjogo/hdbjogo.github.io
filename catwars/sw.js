// Guarda o jogo no computador: abre rápido da segunda vez em diante e funciona sem internet (contra
// o computador). Cada versão publicada tem o seu nome (tools/web.sh escreve), e os arquivos de
// uma versão nunca se misturam com os de outra: a nova baixa inteira antes de entrar no lugar.
const CACHE = "catwars-04e94de29e69";
const FILES = ["./", "index.js", "index.wasm", "index.pck", "index.audio.worklet.js", "index.audio.position.worklet.js",
               "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(FILES.map((f) => new Request(f, { cache: "no-cache" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("catwars-") && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const page = e.request.mode === "navigate" && url.pathname === new URL("./", location).pathname;
    return (await c.match(page ? "./" : e.request, { ignoreSearch: true })) || fetch(e.request);
  })());
});
