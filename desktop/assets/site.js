/* ARROW PP-R website — shared nav, footer, language switch (EN / TH), reveal on scroll.
   Language: page HTML is written in English; any element with data-th="…" swaps to Thai.
   Script-rendered text uses L(en, th) and re-renders on the "langchange" event. */
(function () {
  const KEY = "arrow_web_lang";
  const store = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
                  set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  let lang = store.get(KEY, "en") === "th" ? "th" : "en";
  window.LANG = () => lang;
  window.L = (en, th) => lang === "th" && th != null ? th : en;

  // Inter for Latin text (falls back to Segoe UI offline); Thai uses the bundled IBM Plex Sans Thai
  const f = document.createElement("link"); f.rel = "stylesheet";
  f.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap";
  document.head.appendChild(f);

  const page = document.body.dataset.page || "";
  const NAV = [
    ["index.html", "home", "Home", "หน้าแรก"],
    ["flow.html", "flow", "Flow", "Flow"],
    ["expansion.html", "exp", "Expansion", "Expansion"],
    ["data.html", "data", "Technical data", "ข้อมูลเทคนิค"],
    ["weld.html", "weld", "Welding", "วิธีเชื่อม"],
    ["projects.html", "projects", "Projects", "ผลงาน"],
    ["downloads.html", "downloads", "Downloads", "ดาวน์โหลด"],
    ["about.html", "about", "About", "เกี่ยวกับเรา"]
  ];
  const nav = document.createElement("header");
  nav.className = "gnav noprint";
  const M = window.SHELL;                                  // set by m.js on the mobile version
  nav.innerHTML = M ? M.nav(NAV, page) : `<div class="in">
    <a class="logo" href="index.html" aria-label="ARROW PP-R home"><img src="assets/img/arrow-ppr.png" alt="ARROW PP-R"></a>
    <nav>${NAV.map(([h, k, en, th]) => `<a href="${h}" class="${k === page ? "on" : ""}" data-th="${th}">${en}</a>`).join("")}</nav>
    <div class="tools">
      <div class="lang" role="group" aria-label="Language"><button data-l="en">EN</button><button data-l="th">TH</button></div>
      <a class="btn primary sm" href="order.html" data-th="สั่งซื้อ">Order now</a>
    </div></div>`;
  document.body.prepend(nav); if (M) M.ready(nav);

  const foot = document.createElement("footer");
  foot.className = "gfoot noprint";
  foot.innerHTML = M ? M.foot() : `<div class="wrap">
    <div class="cols">
      <div class="co"><img src="assets/img/arrow.png" alt="Arrow Syndicate">
        <p data-th="บริษัท แอร์โรว์ ซินดิเคท จำกัด (มหาชน)">Arrow Syndicate Public Company Limited</p>
        <p data-th="31 หมู่ 1 ต.พานทอง อ.พานทอง จ.ชลบุรี 20160">31 Moo 1, Phan Thong, Phan Thong, Chon Buri 20160, Thailand</p>
        <p>Tel 02-749-8135 · sales@arrowpipe.com</p>
        <p><a href="../mobile/index.html?view=mobile" data-th="เวอร์ชันมือถือ">Mobile version</a></p></div>
      <div><h4 data-th="ผลิตภัณฑ์">Products</h4><ul>
        <li><a href="index.html#range" data-th="ท่อ SDR 11 · PN 10">SDR 11 · PN 10 pipe</a></li>
        <li><a href="index.html#range" data-th="ท่อ SDR 6 · PN 20">SDR 6 · PN 20 pipe</a></li>
        <li><a href="index.html#range" data-th="ท่อ Fiber Composite">Fiber Composite pipe</a></li>
        <li><a href="order.html" data-th="ข้อต่อและวาล์ว">Fittings &amp; valves</a></li></ul></div>
      <div><h4 data-th="เครื่องมือ">Tools</h4><ul>
        <li><a href="flow.html" data-th="คำนวณ Flow">Flow calculator</a></li>
        <li><a href="expansion.html" data-th="คำนวณ Expansion">Expansion calculator</a></li>
        <li><a href="data.html" data-th="ข้อมูลเทคนิค">Technical data</a></li>
        <li><a href="weld.html" data-th="วิธีเชื่อมท่อ">How to weld</a></li>
        <li><a href="order.html" data-th="สั่งซื้อ">Order</a></li></ul></div>
      <div><h4 data-th="เอกสาร">Resources</h4><ul>
        <li><a href="downloads.html" data-th="แคตตาล็อก">Catalogue</a></li>
        <li><a href="downloads.html" data-th="ใบราคา">Price list</a></li>
        <li><a href="projects.html" data-th="ผลงาน">Project references</a></li></ul></div>
      <div><h4 data-th="บริษัท">Company</h4><ul>
        <li><a href="about.html" data-th="เกี่ยวกับเรา">About us</a></li>
        <li><a href="https://www.arrowpipe.com/" target="_blank" rel="noopener">arrowpipe.com</a></li>
        <li><a href="https://www.facebook.com/arrowsyndicate/" target="_blank" rel="noopener">Facebook</a></li></ul></div>
    </div>
    <div class="bot"><span>© ${new Date().getFullYear()} Arrow Syndicate PCL. <span data-th="สงวนลิขสิทธิ์">All rights reserved.</span></span>
      <span data-th="ARROW PP-R · ท่อ PP-R ตามมาตรฐาน DIN 8077 / 8078">ARROW PP-R · PP-R piping to DIN 8077 / 8078</span></div></div>`;
  if (page !== "order") document.body.appendChild(foot);   // the order screen fills the window

  const t = document.createElement("div"); t.className = "toast"; t.id = "toast"; document.body.appendChild(t);
  window.toast = msg => { t.textContent = msg; t.classList.add("show"); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("show"), 1900); };

  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-th]").forEach(el => {
      if (el._en == null) el._en = el.innerHTML;
      el.innerHTML = lang === "th" ? el.dataset.th : el._en;
    });
    document.querySelectorAll("[data-th-ph]").forEach(el => {
      if (el._enph == null) el._enph = el.placeholder;
      el.placeholder = lang === "th" ? el.dataset.thPh : el._enph;
    });
    nav.querySelectorAll(".lang button").forEach(b => b.classList.toggle("on", b.dataset.l === lang));
    const tt = document.querySelector("title");
    if (tt) { if (tt._en == null) tt._en = tt.textContent; tt.textContent = lang === "th" && tt.dataset.th ? tt.dataset.th : tt._en; }
    document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
  }
  nav.querySelector(".lang").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b || b.dataset.l === lang) return;
    lang = b.dataset.l; store.set(KEY, lang); applyLang();
  });
  window.applyLang = applyLang;

  // reveal on scroll
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" }) : null;
  window.observeReveal = root => (root || document).querySelectorAll(".rv:not(.in)").forEach(el => io ? io.observe(el) : el.classList.add("in"));

  document.addEventListener("DOMContentLoaded", () => { applyLang(); observeReveal(); });
})();
