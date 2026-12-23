/* Shared by the password page and the service worker: key storage and decryption (AES-256-GCM, key from PBKDF2-SHA256). */
self.Box = (() => {
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), here = new URL("./", self.location.href.replace(/[?#].*/, "")).href;
  const NAME = "share:" + new URL(here).pathname;
  const db = (mode, fn) => new Promise((ok, no) => { const r = indexedDB.open(NAME, 2); r.onupgradeneeded = () => { if (r.result.objectStoreNames.contains("k")) r.result.deleteObjectStore("k"); r.result.createObjectStore("k"); }; r.onblocked = () => no(new Error("blocked")); r.onerror = () => no(r.error); r.onsuccess = () => { const t = r.result.transaction("k", mode), q = fn(t.objectStore("k")); t.oncomplete = () => { r.result.close(); ok(q.result); }; t.onerror = () => no(t.error); }; });
  /* keys are kept as raw bytes: some phone browsers cannot read a saved CryptoKey inside a service worker */
  const load = raw => crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);
  const open = async (k, buf) => new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: buf.slice(0, 12) }, k, buf.slice(12)));
  const meta = async () => { const r = await fetch(here + "meta.json", { cache: "no-store" }); if (!r.ok) throw new Error("meta"); return r.json(); };
  return { here, meta, open, load,
    raw: () => db("readonly", s => s.get("key")), save: k => db("readwrite", s => s.put(k, "key")),
    derive: async (pw, m) => crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: b64(m.salt), iterations: m.iter }, await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]), 256),
    list: async k => { const m = await meta(); return JSON.parse(new TextDecoder().decode(await open(k, b64(m.list)))); } };
})();
