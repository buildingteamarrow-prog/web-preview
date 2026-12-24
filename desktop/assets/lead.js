/* Asks for name, company, phone and email before a PDF is downloaded, confirms the email with a 6-digit code, then starts the download.
   URL = address of the Google script (tools/lead/README.md). While it is empty the files download straight away, as before. */
(function () {
  const SCRIPT = "https://script.google.com/macros/s/AKfycbzvhtA6gLK-mksFALZu5nRf0_pJNV-Zh32GhBnUY8Du7f5YqR7YlvVnLbgqT771av-SvQ/exec";  // the Google script behind the form (tools/lead/README.md); "" turns the form off
  const URL_ = window.LEAD_URL || SCRIPT;   // LEAD_URL: only the tests set it, to use a stand-in for Google
  if (!URL_) return;
  const KEY = "arrow_web_lead", $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const mem = { get: () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }, set: v => { try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} } };   // this visit only: gone when the tab closes
  const F = [["first", "Name", "ชื่อ", "given-name", "text", ""], ["last", "Surname", "นามสกุล", "family-name", "text", ""], ["company", "Company", "บริษัท", "organization", "text", "w"], ["phone", "Phone", "เบอร์ติดต่อ", "tel", "tel", ""], ["email", "Email", "อีเมล", "email", "email", ""]];
  const BOX = [["agree", "I understand that Arrow Syndicate PCL keeps these details to send the documents I ask for, and only as long as needed. To see, correct or delete them, write to sales@arrowpipe.com", "รับทราบว่า บมจ. แอร์โรว์ ซินดิเคท เก็บข้อมูลนี้เพื่อส่งเอกสารที่ขอ และเก็บไว้เท่าที่จำเป็น ขอดู แก้ไข หรือลบข้อมูลได้ที่ sales@arrowpipe.com"],
    ["news", "I agree to be contacted about products and news. I can withdraw this consent at any time.", "ยินยอมให้ติดต่อเรื่องสินค้าและข่าวสาร ถอนความยินยอมได้ทุกเมื่อ"]];   // both must be ticked (user's decision, 24/12/2026)
  const WHY = { many: ["Too many tries. Please wait 30 minutes or call 02-749-8135.", "ขอรหัสหลายครั้งเกินไป รอ 30 นาที หรือโทร 02-749-8135"], old: ["This code has expired. Ask for a new one.", "รหัสหมดอายุแล้ว ขอรหัสใหม่อีกครั้ง"], net: ["Could not connect. Check the internet and try again.", "เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองอีกครั้ง"] };
  const why = w => L(...(WHY[w] || WHY.net));
  let d, step = "form", file = "", href = "", name = "", id = "", mail = "", wait = 0, tick, busy = false;
  const v = Object.assign({ first: "", last: "", company: "", phone: "", email: "" }, mem.get().d); const box = { agree: false, news: false }; let shown = {}, msg = "";
  async function send(o) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 30000);
    try { const r = await fetch(URL_, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ file, lang: LANG() }, o)), signal: c.signal }); return await r.json(); }
    catch (e) { return { ok: false, why: "net" }; } finally { clearTimeout(t); }
  }
  function save() { const a = document.createElement("a"); a.href = href; a.download = file; document.body.appendChild(a); a.click(); a.remove(); }
  const err = k => shown[k] ? L(...shown[k]) : "";
  function draw() {
    if (!d) return;
    const x = `<button type="button" class="btn sm light x" style="background:var(--bg-2)">${L("Close", "ปิด")}</button>`, m = `<p class="er" role="alert" id="lmsg" style="margin:14px 0 0">${esc(msg)}</p>`;
    if (step === "form") d.innerHTML = `${x}<form novalidate><h2 id="lh">${L("Before you download", "กรอกข้อมูลก่อนดาวน์โหลด")}</h2><p class="sub">${esc(name)}</p><div class="g">` +
      F.map(([k, en, th, ac, ty, w]) => `<div class="field ${w}${shown[k] ? " bad" : ""}" data-k="${k}"><label for="l_${k}">${L(en, th)}</label><div class="inp"><input id="l_${k}" name="${k}" type="${ty}" autocomplete="${ac}" maxlength="120" value="${esc(v[k])}" aria-describedby="e_${k}"${shown[k] ? ' aria-invalid="true"' : ""}></div><span class="er" id="e_${k}">${esc(err(k))}</span></div>`).join("") +
      `</div><div class="hp" aria-hidden="true"><label>Website<input name="web" tabindex="-1" autocomplete="off"></label></div>
      ${BOX.map(([k, en, th]) => `<label class="ag"><input type="checkbox" id="l_${k}" data-box="${k}"${box[k] ? " checked" : ""}><span>${L(en, th)}<span class="er" id="e_${k}" style="display:block">${esc(err(k))}</span></span></label>`).join("")}
      ${m}<button class="btn primary lg go">${L("Send code to my email", "ส่งรหัสไปที่อีเมล")}</button></form>`;
    else if (step === "code") d.innerHTML = `${x}<form novalidate><h2 id="lh">${L("Enter the code", "ใส่รหัส 6 หลัก")}</h2><p class="sub">${L("We sent it to", "ส่งไปที่")} <b style="color:var(--ink);overflow-wrap:anywhere">${esc(mail)}</b><br>${L("If you cannot find it, look in the spam folder.", "ถ้าไม่เจอ ลองดูในอีเมลขยะ")}</p>
      <div class="field${msg ? " bad" : ""}"><div class="inp"><input id="lcode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="${L("6-digit code", "รหัส 6 หลัก")}" aria-describedby="lmsg"></div></div>${m}
      <button class="btn primary lg go">${L("Download", "ดาวน์โหลด")}</button><div class="alt"><button type="button" data-a="again"></button><button type="button" data-a="edit">${L("Change my details", "แก้ข้อมูล")}</button></div></form>`;
    else d.innerHTML = `${x}<form><h2 id="lh">${L("Thank you", "ขอบคุณ")}</h2><p class="sub">${L("The download has started.", "กำลังดาวน์โหลดไฟล์")} ${esc(name)}</p><a class="btn primary lg go" href="${esc(href)}" download="${esc(file)}" style="box-sizing:border-box">${L("Download again", "ถ้าไฟล์ไม่มา กดที่นี่")}</a></form>`;
    if (step === "code") count();
    state();
  }
  function state() { const b = d.querySelector("button.go"); if (b) { b.disabled = busy; if (busy) b.textContent = L("Please wait…", "รอสักครู่…"); } }
  function count() {
    clearInterval(tick); const f = () => { const b = d.querySelector("[data-a=again]"), s = Math.ceil((wait - Date.now()) / 1000); if (!b) return clearInterval(tick); b.disabled = s > 0 || busy; b.textContent = L("Send a new code", "ขอรหัสใหม่") + (s > 0 ? ` (${s})` : ""); if (s <= 0) clearInterval(tick); };
    f(); tick = setInterval(f, 500);
  }
  const focus = i => { const e = $(i); if (e) e.focus(); };
  function mark(k, e) {                                      // one field, without redrawing what the visitor is typing in
    shown[k] = e; const w = d.querySelector(`[data-k=${k}]`), t = $("e_" + k); if (t) t.textContent = err(k);
    if (w) { w.classList.toggle("bad", !!e); $("l_" + k).toggleAttribute("aria-invalid", !!e); if (e) $("l_" + k).setAttribute("aria-invalid", "true"); }
  }
  const body = () => ({ first: v.first, last: v.last, company: v.company, phone: v.phone, email: v.email, agree: box.agree, news: box.news });
  async function start(web) {
    const r = LeadCheck.all(body()); shown = {}; msg = "";
    if (!r.ok) { shown = r.err; draw(); return focus("l_" + ["first", "last", "company", "phone", "email", "agree", "news"].find(k => r.err[k])); }
    busy = true; state(); const s = await send({ a: "start", d: Object.assign({}, r.data, { agree: true, news: true }), web }); busy = false;
    if (s.ok) { mail = r.data.email; mem.set({ d: r.data }); if (s.done) return finish(); id = s.id; wait = Date.now() + 60000; step = "code"; draw(); return focus("lcode"); }
    if (s.why === "check") { shown = s.err || {}; step = "form"; } else msg = why(s.why);
    draw();
  }
  async function check() {
    const c = $("lcode").value.replace(/\D/g, ""); msg = "";
    if (c.length !== 6) { msg = L("Enter all 6 digits.", "ใส่รหัสให้ครบ 6 หลัก"); draw(); return focus("lcode"); }
    busy = true; state(); const s = await send({ a: "code", id, code: c }); busy = false;
    if (s.ok) { mem.set({ d: mem.get().d, token: s.token }); return finish(); }
    msg = s.why === "code" ? L(`That code is not right. ${s.left} tries left.`, `รหัสไม่ถูกต้อง ลองได้อีก ${s.left} ครั้ง`) : why(s.why); if (s.why === "old") wait = 0; draw(); focus("lcode");
  }
  function finish() { step = "done"; msg = ""; draw(); save(); }
  function open() {
    if (!d) {
      d = document.createElement("dialog"); d.className = "leadbox"; d.setAttribute("aria-labelledby", "lh"); document.body.appendChild(d);
      d.addEventListener("submit", e => { e.preventDefault(); if (busy) return; if (step === "form") start(e.target.elements.web.value); else if (step === "code") check(); });
      d.addEventListener("input", e => { const k = e.target.name; if (k in v) { v[k] = e.target.value; if (shown[k]) mark(k, LeadCheck.one(k, v[k])[1]); } const b = e.target.dataset.box; if (b) { box[b] = e.target.checked; shown[b] = null; $("e_" + b).textContent = ""; } if (e.target.id === "lcode") { const c = e.target.value.replace(/\D/g, "").slice(0, 6); if (c !== e.target.value) e.target.value = c; } });
      d.addEventListener("focusout", e => { const k = e.target.name; if (k in v && v[k].trim()) mark(k, LeadCheck.one(k, v[k])[1]); });
      d.addEventListener("click", e => { if (e.target.closest(".x")) return d.close(); const a = e.target.closest("[data-a]"); if (!a || busy) return; if (a.dataset.a === "edit") { step = "form"; msg = ""; draw(); focus("l_email"); } else start(""); });
    }
    msg = ""; shown = {}; if (step === "done") step = "form"; draw(); if (!d.open) d.showModal(); if (step === "form") { const k = F.find(f => !v[f[0]]); focus("l_" + (k ? k[0] : "agree")); }
  }
  document.addEventListener("click", async e => {
    const a = e.target.closest("[data-pdf]"); if (!a) return; e.preventDefault(); if (busy) return;
    href = a.dataset.pdf; file = href.split("/").pop(); name = a.querySelector("b") ? a.querySelector("b").textContent : file;
    const t = mem.get().token; if (!t) return open();
    busy = true; toast(L("Please wait…", "รอสักครู่…")); const s = await send({ a: "more", token: t }); busy = false;
    if (s.ok) return save(); if (s.why === "old" || s.why === "many") mem.set({ d: mem.get().d }); step = "form"; open(); if (s.why !== "old") { msg = why(s.why); draw(); }
  });
  document.addEventListener("langchange", draw);
  window.LEAD_ON = true;
})();
