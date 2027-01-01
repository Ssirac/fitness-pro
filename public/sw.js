/* FITNESS PRO service worker: offline-first for the app shell, cache-as-you-go for assets/images. */
const VERSION = "fp-v29";
const SHELL = ["./", "./manifest.webmanifest", "./icons/icon-192.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== "fp-media").map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put("./", c)); return r; }).catch(() => caches.match("./")));
    return;
  }
  if (req.headers.has("range")) { e.respondWith(ranged(req)); return; }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); }
    return r;
  })));
});

/* Video players ask for byte ranges. Serve them from a saved copy when there is one, so clips also play offline. */
async function ranged(req) {
  const hit = await caches.match(req.url);
  if (!hit) return fetch(req);
  const buf = await hit.arrayBuffer();
  const [, from, to] = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range")) || [];
  const start = from ? +from : Math.max(0, buf.byteLength - +to);
  const end = from && to ? Math.min(+to, buf.byteLength - 1) : buf.byteLength - 1;
  if (!(start <= end)) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + buf.byteLength } });
  return new Response(buf.slice(start, end + 1), { status: 206, headers: { "Content-Type": hit.headers.get("Content-Type") || "video/mp4", "Accept-Ranges": "bytes", "Content-Length": String(end - start + 1), "Content-Range": "bytes " + start + "-" + end + "/" + buf.byteLength } });
}

/* End of the rest between sets. The page tells when it ends; a message is shown only while the app is not on screen. */
let restId = 0, restTimer = 0, restDone = null, restShown = 0;
function stopRest() { clearTimeout(restTimer); restId++; if (restDone) { restDone(); restDone = null; } }
async function showRest(end, sound) {
  if (restShown === end) return;
  const open = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  if (open.some(c => c.visibilityState === "visible") || restShown === end) return;
  restShown = end;
  await self.registration.showNotification("İstirahət bitdi", { body: "Növbəti setə başla.", tag: "rest", icon: "./icons/icon-192.png", lang: "az", ...(sound ? { vibrate: [200, 100, 200, 100, 300] } : { silent: true }) });
}
self.addEventListener("message", e => {
  const m = e.data || {};
  if (m.type === "rest" && typeof m.end === "number") {
    stopRest();
    const id = restId, wait = m.end - Date.now();
    if (wait <= 0 || wait > 900000) return;
    e.waitUntil(new Promise(done => {
      restDone = done;
      restTimer = setTimeout(() => { if (id !== restId) return done(); restDone = null; showRest(m.end, m.sound).then(done, done); }, wait);
    }));
  } else if (m.type === "rest-over" && typeof m.end === "number") { stopRest(); e.waitUntil(showRest(m.end, m.sound).catch(() => undefined)); }
  else if (m.type === "rest-stop") { stopRest(); e.waitUntil(self.registration.getNotifications({ tag: "rest" }).then(l => l.forEach(n => n.close()))); }
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(l => (l[0] ? l[0].focus() : self.clients.openWindow("./"))));
});
