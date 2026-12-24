/* Home, Projects and Downloads — everything here is drawn from projects.js / DOCS, so edit the data, not the markup */
(function () {
  const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const keep = s => s.replace(/โรงพยาบาล/g, "โรง\u2060พยาบาล").replace(/ประตูน้ำ/g, "ประตู\u2060น้ำ");   // do not break these words across lines
  const DOCS = [
    ["cover-catalogue.jpg", "ARROW-PPR-Catalogue-2026.pdf", "PP-R catalogue", "แคตตาล็อก PP-R", "August 2026, 16 pages, 13 MB", "สิงหาคม 2569, 16 หน้า, 13 MB"],
    ["cover-price.jpg", "ARROW-PPR-Price-List-2027.pdf", "Price list", "ใบราคา", "January 2027, 6 pages, 15 MB. Prices exclude VAT", "มกราคม 2570, 6 หน้า, 15 MB ราคายังไม่รวม VAT"],
    ["cover-projects.jpg", "ARROW-PPR-Project-References-2026.pdf", "Project references", "เล่มผลงาน", "December 2026, 27 pages, 13 MB", "ธันวาคม 2569, 27 หน้า, 13 MB"],
    ["cover-company.jpg", "ARROW-Syndicate-Catalogue-2026.pdf", "ARROW catalogue", "แคตตาล็อกรวม ARROW", "All product groups. August 2026, 12 pages, 4 MB", "สินค้าทุกกลุ่ม สิงหาคม 2569, 12 หน้า, 4 MB"]];
  const A = window.BASE || "";                             // the mobile version reads files from ../desktop/
  const src = n => `${A}assets/img/projects/${n}.jpg`, PJ = window.PROJECTS || [], CT = window.PROJECT_CATS || [];
  const card = p => `<button class="pj" data-i="${PJ.indexOf(p)}"><div class="im"><img src="${src(p.img)}" alt="" loading="lazy"></div><b>${keep(esc(L(p.en, p.th)))}</b><span>${esc(L(...p.loc))}</span></button>`;
  let cat = "all";
  function docs() { if ($("docs")) $("docs").innerHTML = DOCS.map(d => `<a class="doc" ${window.LEAD_ON ? `href="#" role="button" data-pdf` : "download href"}="${A}files/${d[1]}"><div class="cv"><img src="${A}assets/img/${d[0]}" alt=""></div><b>${L(d[2], d[3])}</b><p>${L(d[4], d[5])}</p><span class="link">${L("Download PDF", "ดาวน์โหลด PDF")}</span></a>`).join(""); }
  function rail() { if ($("rail")) $("rail").innerHTML = ["p14_107", "p04_23", "p21_159", "p10_67", "p25_195", "p15_119", "p06_37", "p19_145", "p23_185"].map(n => card(PJ.find(p => p.img === n)).replace("<button", "<a href='projects.html'").replace("</button>", "</a>")).join(""); }
  function grid() {
    if (!$("pgrid")) return;
    $("cats").innerHTML = [{ k: "all", en: "All", th: "ทั้งหมด" }, ...CT].map(c => `<button data-v="${c.k}" class="${c.k === cat ? "on" : ""}">${L(c.en, c.th.replace("&", "&amp;"))}</button>`).join("");
    $("pgrid").innerHTML = PJ.filter(p => cat === "all" || p.c === cat).map(card).join("");
    $("more").innerHTML = `<h2 class="h-m">${L("More projects", "ผลงานเพิ่มเติม")}</h2>` + CT.filter(c => cat === "all" || c.k === cat).map(c => `<h3 class="h-s" style="margin-top:44px">${esc(L(c.en, c.th))}</h3><ul class="names">${(PROJECT_MORE[c.k] || []).map(x => `<li>${esc(L(...x))}</li>`).join("")}</ul>`).join("");
  }
  if ($("pgrid")) {
    $("cats").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (b) { cat = b.dataset.v; grid(); } });
    $("pgrid").addEventListener("click", e => {
      const b = e.target.closest(".pj"); if (!b) return; const p = PJ[b.dataset.i], d = $("dlg");
      d.innerHTML = `<button class="btn sm light x">${L("Close", "ปิด")}</button><img class="main" src="${src(p.img)}" alt=""><div class="bd"><h2 class="h-s" style="font-size:28px">${keep(esc(L(p.en, p.th)))}</h2><p class="muted" style="margin:8px 0 0">${esc(L(...p.loc))}${p.note ? "<br>" + esc(L(...p.note)) : ""}</p>${p.site ? `<div class="th">${p.site.map(s => `<img src="${src(s)}" alt="">`).join("")}</div>` : ""}</div>`;
      d.showModal();
    });
    $("dlg").addEventListener("click", e => { if (e.target === $("dlg") || e.target.closest(".x")) $("dlg").close(); });
  }
  /* hero: slides that move on by themselves; picking a pipe returns to the first slide and zooms to its open end */
  if ($("stage")) {
    const st = $("stage"), sl = [...st.querySelectorAll(".slide")], calm = matchMedia("(prefers-reduced-motion:reduce)").matches, HOLD = 6000;
    let cur = 0, play = !calm, busy = false, tm;
    $("sdots").innerHTML = sl.map((_, i) => `<button data-i="${i}" aria-label="${i + 1} / ${sl.length}"><i></i></button>`).join("");
    const zoomed = () => $("ph").parentNode.classList.contains("zoom");
    function ui() {
      [...$("sdots").children].forEach((b, i) => { b.className = i === cur ? "on" + (play && !zoomed() ? " run" : "") : ""; });
      sl.forEach((s, i) => { s.inert = i !== cur; });
      $("splay").innerHTML = play ? '<svg viewBox="0 0 24 24"><path d="M7 5h3v14H7zM14 5h3v14h-3z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
      $("splay").setAttribute("aria-label", play ? L("Pause", "หยุด") : L("Play", "เล่น"));
      clearTimeout(tm); if (play && !zoomed()) tm = setTimeout(() => go(cur + 1, 1), HOLD);
    }
    function go(n, dir) {
      n = (n + sl.length) % sl.length; if (n === cur || busy) return; busy = true;
      const a = sl[cur], b = sl[n]; b.style.transition = "none"; b.style.transform = `translateX(${dir * 100}%)`; b.classList.add("on"); b.offsetWidth;
      a.style.transition = b.style.transition = calm ? "none" : ""; a.style.transform = `translateX(${-dir * 100}%)`; b.style.transform = "none";
      cur = n; if (n) zoom(null); ui();
      setTimeout(() => { a.classList.remove("on"); a.style.transition = "none"; a.style.transform = ""; busy = false; }, calm ? 0 : 900);
    }
    function zoom(b) {
      const h = $("ph").style; $("ph").parentNode.classList.toggle("zoom", !!b);
      [...$("pick").children].forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
      if (b) { h.setProperty("--ox", b.dataset.ox); h.setProperty("--oy", b.dataset.oy); } h.setProperty("--z", b ? 1.55 : 1);
    }
    $("pick").addEventListener("click", e => { const b = e.target.closest("button"); if (!b || busy) return; const off = b.classList.contains("on"); if (cur) go(0, -1); zoom(off ? null : b); ui(); });
    $("sdots").addEventListener("click", e => { const b = e.target.closest("button"); if (b) go(+b.dataset.i, +b.dataset.i > cur ? 1 : -1); });
    $("sprev").onclick = () => go(cur - 1, -1); $("snext").onclick = () => go(cur + 1, 1);
    $("splay").onclick = () => { play = !play; if (play) zoom(null); ui(); };
    let tx = null, ty = 0;                                   // swipe on touch screens
    st.addEventListener("touchstart", e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
    st.addEventListener("touchend", e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }, { passive: true });
    document.addEventListener("visibilitychange", () => { if (document.hidden) clearTimeout(tm); else ui(); });
    document.addEventListener("langchange", ui);
  }
  /* live Flow sample */
  const S = { sdr: 6, od: 63, temp: 20, mode: "q", qu: "Ls", vu: "ms", lu: "m" }; let pos = 50;
  function live(first) {
    if (!$("lout")) return; const P = PPR, qm = P.area(P.DI[6][S.od]) * 4000, q = Math.max(qm * .02, qm * pos / 100); S.q = String(+q.toPrecision(3));
    const c = P.flow(S), b = P.vBand(c.v), dp = c.dp / 1000;
    if (first !== false) $("lz").innerHTML = Object.keys(P.DI[6]).map(o => `<button class="chip${+o === S.od ? " on" : ""}" data-v="${o}"><b>ø${o}</b><span>${P.INCH[o]}</span></button>`).join("");
    $("lq").value = pos; $("lqv").textContent = `${S.q} L/s`;
    $("lout").innerHTML = `<div class="bigv">${P.fmt(c.v, 2)}<small>m/s</small></div><div class="meter"><i style="left:${Math.min(100, c.v / 4 * 100)}%"></i></div><div class="mscale"><span>0</span><span>1</span><span>2</span><span>3</span><span>4 m/s</span></div>`;
    $("lmsg").textContent = { ok: L("Normal range.", "อยู่ในช่วงปกติ"), warn: L("Fine for short peaks.", "ใช้ได้ช่วงพีคสั้น ๆ"), bad: L("Too fast. Go up a size.", "เร็วเกินไป ควรเพิ่มขนาดท่อ") }[b] + " " + L("Pressure loss", "แรงดันสูญเสีย") + ` ${P.fmt(dp, dp < 1 ? 3 : 2)} kPa/m`;
    $("lgo").href = `flow.html?sdr=6&od=${S.od}&q=${S.q}`;
  }
  if ($("lout")) { $("lz").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (b) { S.od = +b.dataset.v; live(); } }); $("lq").addEventListener("input", e => { pos = +e.target.value; live(false); }); pos = 36; }
  document.addEventListener("langchange", () => { docs(); rail(); grid(); live(); });
})();
