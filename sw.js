/* Serves the encrypted site: finds the file in the packs, decrypts it in this browser, returns it as a normal page. */
importScripts("box.js");
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
let mem = null, at = 0;
async function files(fresh) {
  const k = await Box.key(); if (!k) return null;
  if (!mem || fresh || Date.now() - at > 60000) { try { mem = { k, l: await Box.list(k) }; at = Date.now(); } catch (e) { if (e.name === "OperationError") return null; if (!mem) throw e; } }
  return mem;
}
async function part([pack, off, len]) {
  const r = await fetch(Box.here + pack, { headers: { Range: `bytes=${off}-${off + len - 1}` } });
  if (!r.ok) throw new Error("pack " + r.status);
  const b = new Uint8Array(await r.arrayBuffer()); return r.status === 206 ? b : b.slice(off, off + len);
}
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), base = Box.here + "s/";
  if (e.request.method !== "GET" || !(u.origin + u.pathname).startsWith(base)) return;
  const name = decodeURIComponent((u.origin + u.pathname).slice(base.length)) || "desktop/index.html";
  e.respondWith((async () => {
    try {
      let m = await files(e.request.mode === "navigate");
      if (!m) return e.request.mode === "navigate" ? Response.redirect(Box.here, 302) : new Response("", { status: 403 });
      const f = m.l[name]; if (!f) return new Response("Not found", { status: 404 });
      return new Response(await Box.open(m.k, await part(f)), { headers: { "Content-Type": f[3], "Cache-Control": "no-store" } });
    } catch (x) { return new Response("Offline", { status: 503 }); }
  })());
});
