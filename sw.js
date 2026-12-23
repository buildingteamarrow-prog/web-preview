/* Serves the encrypted site: finds the file in the packs, decrypts it in this browser, returns it as a normal page. */
importScripts("box.js?v=2");
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
let mem = null, at = 0, given = null;                       // given: key handed over by the password page, in case storage cannot be read here
const key = async () => { let raw = null; try { raw = await Box.raw(); } catch (e) {} raw = raw || given; return raw ? Box.load(raw) : null; };
self.addEventListener("message", e => { if (e.data && e.data.key) { given = e.data.key; mem = null; } });
async function files(fresh) {
  const k = mem ? mem.k : await key(); if (!k) return null;
  if (!mem || fresh || Date.now() - at > 60000) { try { mem = { k, l: await Box.list(k) }; at = Date.now(); } catch (e) { if (e.name === "OperationError") { mem = null; return null; } if (!mem) throw e; } }
  return mem;
}
async function part([pack, off, len]) {
  const r = await fetch(Box.here + pack, { cache: "no-store", headers: { Range: `bytes=${off}-${off + len - 1}` } });
  if (!r.ok) throw new Error("pack " + r.status);
  const b = new Uint8Array(await r.arrayBuffer()); return r.status === 206 ? b : b.slice(off, off + len);
}
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), base = Box.here + "s/";
  if (e.request.method !== "GET" || !(u.origin + u.pathname).startsWith(base)) return;
  const name = decodeURIComponent((u.origin + u.pathname).slice(base.length)) || "desktop/index.html";
  if (name === "ping") return e.respondWith(files(true).then(m => !!m, () => false).then(ok => new Response(JSON.stringify({ v: 2, ok }), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } })));
  e.respondWith((async () => {
    try {
      let m = await files(e.request.mode === "navigate");
      if (!m) return e.request.mode === "navigate" ? Response.redirect(Box.here + "?e=key", 302) : new Response("", { status: 403 });
      let f = m.l[name]; if (!f) return new Response("Not found", { status: 404 });
      let body; for (let i = 0; !body; i++) {                  // weak signal, or the site was updated while open: try again with a fresh list
        try { body = await Box.open(m.k, await part(f)); } catch (x) { if (i === 3) throw x; await new Promise(r => setTimeout(r, 300 * (i + 1))); m = await files(true).catch(() => null) || m; f = m.l[name] || f; }
      }
      return new Response(body, { headers: { "Content-Type": f[3], "Cache-Control": "no-store" } });
    } catch (x) { return new Response("Offline", { status: 503 }); }
  })());
});
