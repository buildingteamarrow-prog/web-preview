/* ==================================================================
   ARROW PP-R — ordering page, phone layer (behaviour)
   Loaded last, after the original bundle's scripts. It only re-arranges
   the DOM and wraps a few global functions; every business rule (prices,
   discounts, login, OCR, Epicor export, history sync) is still the
   bundle's own code.
   ================================================================== */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var IC = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M8 10h8M8 14h5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.2 11.2a1.2 1.2 0 0 0 1.2 1h9a1.2 1.2 0 0 0 1.2-.95L20.6 8H6"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="17.5" cy="20" r="1.3"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14 9l2 2"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/></svg>',
    out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4z"/></svg>'
  };
  var n0 = function (v) { return (Math.round(v * 100) / 100).toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  /* opened from a folder (file://): origins are opaque ("null"), so target "*" and check the sender frame */
  var FILE = location.protocol === "file:";
  var toParent = function (msg) { try { if (window.parent && window.parent !== window) window.parent.postMessage(msg, FILE ? "*" : location.origin); } catch (e) {} };
  var vibrate = function (ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

  /* ── 1. top bar: segmented tabs + account ─────────────────────────── */
  var app = $("#app");
  var bar = document.createElement("div");
  bar.id = "m-bar";
  app.insertBefore(bar, app.firstChild);
  var tabs = $(".app-nav-tabs");
  bar.appendChild(tabs);
  $("#nav-tab-order").innerHTML = "สั่งซื้อ";
  var hist = $("#nav-tab-history");
  var hb = $("#history-badge");
  hist.innerHTML = "ประวัติ ";
  hist.appendChild(hb);
  var userBtn = document.createElement("button");
  userBtn.className = "m-user";
  userBtn.type = "button";
  bar.appendChild(userBtn);

  function markZero() { if (hb.textContent.trim() === "0") hb.setAttribute("data-zero", ""); else hb.removeAttribute("data-zero"); }
  new MutationObserver(markZero).observe(hb, { childList: true, characterData: true, subtree: true });
  markZero();

  function isGuest(u) { return !u || (!u._pass && u.user === "staff"); }
  function renderUser() {
    var u = getUser();
    if (!isGuest(u)) {
      userBtn.className = "m-user in";
      userBtn.innerHTML = '<span class="av">' + String(u.name || u.user || "?").trim().charAt(0) + '</span><span class="nm">' + (u.name || u.user) + "</span>";
    } else {
      userBtn.className = "m-user";
      userBtn.innerHTML = '<span class="av">' + IC.user + '</span><span class="nm">เข้าสู่ระบบ</span>';
    }
  }
  function getUser() { try { return currentUser; } catch (e) { return null; } }

  /* account sheet */
  var menu = document.createElement("div");
  menu.className = "m-menu";
  document.body.appendChild(menu);
  menu.addEventListener("click", function (e) { if (e.target === menu) menu.classList.remove("open"); });
  function openMenu() {
    var u = getUser();
    if (isGuest(u)) { showLogin(); return; }
    var role = { admin: "ผู้ดูแลระบบ", dealer: "ตัวแทนจำหน่าย", staff: "พนักงาน" }[u.role] || u.role || "";
    menu.innerHTML = '<div class="box"><div class="who"><span class="av">' + String(u.name || "?").charAt(0) + "</span><div><b>" + (u.name || u.user) +
      "</b><small>" + (u.user || "") + (role ? " · " + role : "") + "</small></div></div>" +
      '<button type="button" data-a="pass">' + IC.key + "เปลี่ยนรหัสผ่าน</button>" +
      (u.role === "admin" ? '<button type="button" data-a="admin">' + IC.users + "จัดการผู้ใช้</button>" : "") +
      '<button type="button" class="danger" data-a="out">' + IC.out + "ออกจากระบบ</button></div>";
    menu.classList.add("open");
  }
  menu.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-a]");
    if (!b) return;
    menu.classList.remove("open");
    var a = b.getAttribute("data-a");
    if (a === "pass" && window.openChangePass) openChangePass();
    if (a === "admin" && window.openAdminPanel) openAdminPanel();
    if (a === "out" && window.doLogout) doLogout();
  });
  userBtn.addEventListener("click", openMenu);

  /* login page: add "continue without login" */
  function showLogin() {
    $("#login-page").style.display = "flex";
    app.style.display = "none";
    setTimeout(function () { var i = $("#login-user"); if (i && !i.value) i.focus(); }, 60);
  }
  var guest = document.createElement("button");
  guest.type = "button";
  guest.className = "m-guest";
  guest.textContent = "ใช้งานต่อโดยไม่เข้าสู่ระบบ";
  guest.addEventListener("click", function () { $("#login-page").style.display = "none"; app.style.display = "flex"; });
  var lb = $("#btn-login");
  if (lb) lb.parentNode.insertBefore(guest, lb.nextSibling);

  /* ── 2. toolbar ───────────────────────────────────────────────────── */
  var tb = $(".main-toolbar");
  var note = $('.app-header span[style*="ราคาใหม่"]') || $$(".app-header span").filter(function (s) { return /ราคา/.test(s.textContent); })[0];
  var pn = document.createElement("span");
  pn.className = "m-pricenote";
  var mm = note ? note.textContent.match(/ราคาใหม่\s*([0-9/]+)/) : null;
  pn.textContent = mm ? "ราคา " + mm[1] : "ราคาล่าสุด";
  if (note) pn.title = note.textContent.replace(/\s+/g, " ").trim();
  tb.insertBefore(pn, tb.children[1]);
  var back = $("#btn-back-gallery");
  back.innerHTML = IC.back + "หมวดหมู่";
  var row = document.createElement("div");
  row.className = "m-searchrow";
  var sb = $(".search-bar", tb), ocr = $(".ocr-btn", tb);
  tb.insertBefore(row, sb);
  row.appendChild(sb);
  row.appendChild(ocr);
  ocr.innerHTML = IC.cam + "สแกน";
  ocr.title = "อ่านใบสั่ง/BOQ จากรูปหรือ PDF (OCR)";
  $("#main-search").setAttribute("placeholder", "ค้นหา ชื่อ / ขนาด / รหัส");
  $("#main-search").setAttribute("enterkeyhint", "search");

  /* discounts: collapsed summary ↔ 4 fields */
  var dg = $(".disc-grid", tb);
  var sum = document.createElement("div");
  sum.className = "m-disc-sum";
  dg.insertBefore(sum, dg.firstChild);
  var done = document.createElement("button");
  done.type = "button";
  done.className = "m-disc-done";
  done.textContent = "เสร็จ";
  dg.appendChild(done);
  var DISC = [["disc-pipe", "ท่อ"], ["disc-fitting", "ข้อต่อ"], ["disc-tool", "เครื่องมือ"], ["disc-flange", "หน้าจาน"]];
  function renderDiscSum() {
    var locked = false, parts = DISC.map(function (d) {
      var el = document.getElementById(d[0]);
      if (el && el.disabled) locked = true;
      return d[1] + " " + ((el && parseFloat(el.value)) || 0) + "%";
    });
    var any = DISC.some(function (d) { var el = document.getElementById(d[0]); return el && parseFloat(el.value) > 0; });
    sum.innerHTML = "<b>ส่วนลด</b><span class=\"v\">" + (any ? parts.join(" · ") : "ยังไม่ได้ใส่ — แตะเพื่อกำหนด") + "</span>" + (locked ? "" : IC.edit);
  }
  dg.classList.add("m-collapsed");
  dg.addEventListener("click", function (e) {
    if (dg.classList.contains("m-collapsed")) { dg.classList.remove("m-collapsed"); var f = $("input:not(:disabled)", dg); if (f) f.focus(); e.preventDefault(); }
  });
  done.addEventListener("click", function (e) { e.stopPropagation(); dg.classList.add("m-collapsed"); renderDiscSum(); });
  DISC.forEach(function (d) {
    var el = document.getElementById(d[0]);
    if (!el) return;
    el.setAttribute("inputmode", "decimal");
    el.addEventListener("input", renderDiscSum);
    el.addEventListener("focus", function () { el.select(); });
  });
  renderDiscSum();

  /* ── 3. product rows → cards with an explicit "add" button ────────── */
  function decorate() {
    var list = $("#prod-list");
    if (list && list.style.display !== "none" && !list.children.length) {
      list.innerHTML = '<div class="m-empty">ไม่พบสินค้าที่ค้นหา<br><small>ลองพิมพ์ขนาด เช่น “20” หรือชื่อ เช่น “ข้องอ”</small></div>';
    }
    $$("#prod-list tr[id^='row-']").forEach(function (tr) {
      if (tr.__m) return;
      tr.__m = 1;
      var id = Number(tr.id.slice(4));
      var desc = $("td.desc", tr), size = $("td.size", tr), price = $("td.price", tr), dp = $("td.disc-price", tr), unit = $("td.unit-cell", tr);
      var meta = document.createElement("div");
      meta.className = "m-meta";
      var sz = size ? size.textContent.trim() : "";
      meta.innerHTML = (sz && sz !== "-" ? '<span class="sz">' + sz + "</span>" : "") +
        (dp ? '<span class="pr old">' + price.textContent.trim() + '</span><span class="pr new">' + dp.textContent.trim() + "</span>"
            : '<span class="pr">' + (price ? price.textContent.trim() : "") + "</span>") +
        '<span class="un">บาท / ' + (unit ? unit.textContent.trim() : "") + "</span>";
      var anchor = $(".prod-note", desc) || $(".in-cart-badge", desc);
      desc.insertBefore(meta, anchor || null);

      var cell = $("td.qty-cell", tr), q = $("input.qty", cell);
      if (!q) return;
      q.removeAttribute("onchange");
      q.value = "";
      q.className = "qty";
      q.setAttribute("inputmode", "numeric");
      q.setAttribute("enterkeyhint", "done");
      q.setAttribute("aria-label", "จำนวน");
      var wrap = document.createElement("div");
      wrap.className = "m-add";
      cell.insertBefore(wrap, q);
      wrap.appendChild(q);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "m-addbtn";
      btn.setAttribute("aria-label", "ใส่ตะกร้า");
      btn.innerHTML = IC.plus;
      wrap.appendChild(btn);
      var m = $("input.meter-input", cell);
      if (m) {
        m.removeAttribute("oninput");
        m.removeAttribute("onchange");
        m.setAttribute("placeholder", "หรือใส่เป็นเมตร");
        m.setAttribute("inputmode", "decimal");
        m.addEventListener("input", function () {
          var v = parseFloat(m.value) || 0;
          q.value = v > 0 ? Math.ceil(v / 4) : "";
        });
      }
      function add() {
        var n = parseInt(q.value, 10) || 0;
        var picking = false;
        try { picking = _pickDisplayIdx !== null; } catch (e) {}
        if (n <= 0 && picking) { try { n = (cartDisplay[_pickDisplayIdx] && cartDisplay[_pickDisplayIdx].qty) || 1; } catch (e) { n = 1; } }
        if (n <= 0) { q.focus(); q.animate && q.animate([{ transform: "translateX(0)" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "translateX(0)" }], { duration: 260 }); return; }
        onQtyInput(id, String(n));
        q.value = "";
        if (m) m.value = "";
        q.blur();
        btn.classList.add("ok");
        btn.innerHTML = IC.check;
        vibrate(12);
        setTimeout(function () { btn.classList.remove("ok"); btn.innerHTML = IC.plus; }, 900);
        var p = (window.PRODUCTS || PRODUCTS).find(function (x) { return x.id === id; });
        if (p && !picking) showToast("เพิ่มแล้ว · " + p.desc + (p.size ? " " + p.size : "") + " × " + n + " " + p.unit, 1800);
        if (picking) setTimeout(openCart, 250);
      }
      btn.addEventListener("click", add);
      q.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); add(); } });
      if (m) m.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); add(); } });
    });
  }

  /* ── 4. cart: floating bar + bottom sheet ─────────────────────────── */
  var cartPanel = $("#cart-panel");
  var main = $("#main");
  var scrim = document.createElement("div");
  scrim.className = "m-scrim";
  document.body.appendChild(scrim);
  document.body.appendChild(cartPanel);           // out of .app-body so it can overlay everything
  var close = document.createElement("button");
  close.type = "button";
  close.className = "m-close";
  close.setAttribute("aria-label", "ปิด");
  close.innerHTML = IC.x;
  $(".cart-header", cartPanel).appendChild(close);
  var cb = document.createElement("div");
  cb.id = "m-cartbar";
  cb.setAttribute("role", "button");
  cb.innerHTML = '<span class="ic">' + IC.cart + '<span class="ct">0</span></span><span class="tx"><small>ยอดสุทธิ<span class="warn">รอเลือก</span></small><b>฿0.00</b></span><span class="go">ตะกร้า' + IC.chev + "</span>";
  document.body.appendChild(cb);

  function openCart() { document.body.classList.add("m-cart-open"); cartPanel.setAttribute("aria-hidden", "false"); }
  function closeCart() { document.body.classList.remove("m-cart-open"); cartPanel.setAttribute("aria-hidden", "true"); cartPanel.style.transform = ""; }
  cb.addEventListener("click", openCart);
  scrim.addEventListener("click", closeCart);
  close.addEventListener("click", closeCart);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeCart(); menu.classList.remove("open"); } });

  /* drag the sheet header down to dismiss */
  (function () {
    var h = $(".cart-header", cartPanel), y0 = null, dy = 0;
    h.style.touchAction = "none";
    h.addEventListener("pointerdown", function (e) { if (e.target.closest("button")) return; y0 = e.clientY; dy = 0; document.body.classList.add("m-drag"); h.setPointerCapture(e.pointerId); });
    h.addEventListener("pointermove", function (e) { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); cartPanel.style.transform = "translateY(" + dy + "px)"; });
    function end() { if (y0 === null) return; y0 = null; document.body.classList.remove("m-drag"); if (dy > 90) closeCart(); else cartPanel.style.transform = ""; }
    h.addEventListener("pointerup", end);
    h.addEventListener("pointercancel", end);
  })();

  var lastCount = 0;
  function cartState() {
    var items = [], pending = 0;
    try { items = getOrderedCartItems(); } catch (e) {}
    try { pending = cartDisplay.filter(function (s) { return s.kind === "pending"; }).length; } catch (e) {}
    var total = items.reduce(function (s, x) { return s + (x.lineTotal || 0); }, 0);
    return { count: items.length + pending, items: items.length, pending: pending, total: total };
  }
  function renderBar() {
    var st = cartState();
    $(".ct", cb).textContent = st.count;
    $(".tx b", cb).textContent = "฿" + n0(st.total);
    cb.classList.toggle("show", st.count > 0);
    cb.classList.toggle("has-pending", st.pending > 0);
    if (st.count > lastCount) { cb.classList.remove("bump"); void cb.offsetWidth; cb.classList.add("bump"); }
    if (st.count === 0 && lastCount > 0) closeCart();
    lastCount = st.count;
    toParent({ type: "arrow-order", count: st.count, total: st.total, pending: st.pending });
  }

  /* footer buttons: svg icons instead of emoji */
  var ICF = {
    order: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13l2 2 4-4"/></svg>',
    print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9V3h10v6M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7z"/></svg>',
    load: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4M12 3v12M7 10l5 5 5-5"/></svg>',
    bin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/></svg>',
    find: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/></svg>'
  };
  [["#btn-order", ICF.order, "ส่งออก Epicor"], ["#btn-print", ICF.print, "พิมพ์ / PDF"],
   [".btn-import-epicor", ICF.load, "โหลด Epicor Excel"], [".btn-clear-cart", ICF.bin, "ล้างตะกร้า"]].forEach(function (b) {
    var el = $(b[0], cartPanel); if (el) el.innerHTML = b[1] + b[2];
  });
  function cartGlyphs() {
    $$(".cart-pending-pick", cartPanel).forEach(function (b) {
      var t = b.textContent;
      if (/เปลี่ยนสินค้า/.test(t)) b.innerHTML = ICF.swap + "เปลี่ยนสินค้า";
      else if (/เลือกสินค้า/.test(t)) b.innerHTML = ICF.find + "เลือกสินค้า";
      else if (/กำลังเลือก/.test(t)) b.innerHTML = ICF.find + "กำลังเลือก…";
    });
    $$(".btn-remove", cartPanel).forEach(function (b) {
      if (b.__m) return;
      b.__m = 1;
      b.innerHTML = IC.x;
      b.firstChild.style.cssText = "width:16px;height:16px";
    });
    var disc = $("#disc-display"), f = $(".cart-footer", cartPanel);
    if (disc && f) f.classList.toggle("m-has-disc", disc.textContent.trim() !== "0 บาท");
  }

  /* fold the toolbar while scrolling down a list */
  (function () {
    var on = false;
    main.addEventListener("scroll", function () {
      var y = main.scrollTop;
      if (!on && y > 140) { on = true; document.body.classList.add("m-scrolled"); }
      else if (on && y < 24) { on = false; document.body.classList.remove("m-scrolled"); }
    }, { passive: true });
  })();

  /* ── 5. wrap the bundle's globals ─────────────────────────────────── */
  function wrap(name, after, before) {
    var f = window[name];
    if (typeof f !== "function") return;
    window[name] = function () {
      if (before) before.apply(this, arguments);
      var r = f.apply(this, arguments);
      try { after && after.apply(this, arguments); } catch (e) { console.error(e); }
      return r;
    };
  }
  var top = function () { main.scrollTop = 0; };
  wrap("renderProducts", decorate);
  wrap("updateCartPanel", function () { cartGlyphs(); renderBar(); });
  wrap("showGallery", top);
  wrap("showSection", top);
  wrap("showVirtualSection", top);
  wrap("applyUserDiscounts", function () { renderUser(); renderDiscSum(); });
  wrap("doLogout", function () { renderUser(); renderDiscSum(); closeCart(); });
  wrap("updateAdminUI", function () { renderUser(); renderDiscSum(); });
  wrap("cartEditProduct", function () { closeCart(); });
  wrap("ocrPickProduct", function () { closeCart(); });
  wrap("ocrImport", function () { setTimeout(openCart, 300); });
  wrap("switchMainTab", function (t) { closeCart(); cb.style.display = t === "history" ? "none" : ""; });
  wrap("openOrderModal", function () { closeCart(); });
  wrap("closeOrderModal", function () {});

  /* the login call resolves asynchronously → watch #app becoming visible */
  function loginMode() { document.body.classList.toggle("m-login", app.style.display === "none"); }
  new MutationObserver(function () { renderUser(); renderDiscSum(); loginMode(); }).observe(app, { attributes: true, attributeFilter: ["style"] });

  /* ── 6. first paint ───────────────────────────────────────────────── */
  renderUser();
  try {
    if (!Object.keys(cart).length && loadCartFromStorage()) {
      if (currentSection === "GALLERY") showGallery(false); else renderProducts();
    }
  } catch (e) {}
  try { if (currentSection !== "GALLERY") renderProducts(); } catch (e) {}
  decorate();
  cartGlyphs();
  renderBar();

  /* theme: follow the app (parent posts it); standalone → follow the OS */
  function setDark(on) {
    document.documentElement.classList.toggle("m-dark", !!on);
    var m = $('meta[name="theme-color"]'); if (m) m.content = on ? "#0B0E13" : "#FFFFFF";
  }
  if (window.parent === window) {
    var mq = matchMedia("(prefers-color-scheme: dark)");
    setDark(mq.matches);
    mq.addEventListener && mq.addEventListener("change", function () { setDark(mq.matches); });
  }

  /* parent app → page */
  window.addEventListener("message", function (e) {
    if (!e.data || (FILE ? e.source !== window.parent : e.origin !== location.origin)) return;
    if (e.data.type === "arrow-order-open-cart") openCart();
    if (e.data.type === "arrow-theme") setDark(e.data.dark);
  });
  /* inside the Android/iOS app (Capacitor): no pop-up windows or <a download> in a WebView,
     so the order sheet prints through the app's print dialog and the Epicor .xlsx goes to the
     share sheet. ArrowNative lives in the parent app (native.js); on the web it is null. */
  var AN = null; try { AN = window.parent !== window && window.parent.ArrowNative || null; } catch (e) {}
  if (AN) {
    window.open = function (url) {
      if (url) { AN.openUrl(new URL(url, location.href).href); return null; }
      var buf = [];
      return {
        document: { write: function (s) { buf.push(s); }, writeln: function (s) { buf.push(s + "\n"); },
                    open: function () { buf = []; }, close: function () {} },
        focus: function () {}, close: function () {},
        print: function () {
          var html = buf.join(""), t = (/<title>([^<]*)<\/title>/i.exec(html) || [])[1] || "ARROW PP-R";
          AN.printHtml(html, t).catch(function () { try { showToast("พิมพ์ไม่ได้"); } catch (e) {} });
        }
      };
    };
    var patchXlsx = function () {
      if (!window.XLSX || XLSX.__native) return;
      XLSX.writeFile = function (wb, fname) {
        var b64 = XLSX.write(wb, { bookType: "xlsx", type: "base64" });
        var share = function () { return AN.saveShare(fname, b64, { base64: true }).catch(function () { try { showToast("บันทึกไฟล์ไม่ได้"); } catch (e) {} }); };
        if (!AN.saveFile) { share(); return; }
        AN.saveFile(fname, b64, { base64: true })
          .then(function (where) { try { showToast("✅ บันทึกลงเครื่องแล้ว: " + where + " — เปิดได้จากแอป Files", 7000); } catch (e) {} })
          .catch(share);   // no storage access → hand the file to the share sheet instead
      };
      XLSX.__native = true;
    };
    patchXlsx(); document.addEventListener("DOMContentLoaded", patchXlsx); window.addEventListener("load", patchXlsx);
  }

  var src = $('meta[name="arrow-order-source"]');
  var nItems = 0; try { nItems = PRODUCTS.length; } catch (e) {}
  toParent({ type: "arrow-order-ready", source: src ? src.content : "", items: nItems });
})();
