/* ==================================================================
   ARROW PP-R — ordering page, shop layout (Shopee-style flow)
   Loaded after mobile.js. Draws its own screens — home grid, product page,
   size picker sheet, cart page — from the bundle's PRODUCTS / cart data and
   drives the bundle's own functions to change the cart, so prices,
   discounts, login, OCR, Epicor export and history are still the bundle's.

     home ─► product page ─► size sheet (ใส่รถเข็น / สั่งเลย)
       │                         │
       └──────── cart page ◄─────┘ ─► openOrderModal() (bundle checkout)

   One listing = one bundle "section" (e.g. ท่อ PP-R PN10), its sizes are
   the variations — the same shape as a shop item with options.
   ================================================================== */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var IC = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/></svg>',
    cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M8 10h8M8 14h5"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.2 11.2a1.2 1.2 0 0 0 1.2 1h9a1.2 1.2 0 0 0 1.2-.95L20.6 8H6"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="17.5" cy="20" r="1.3"/></svg>',
    cartPlus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.2 11.2a1.2 1.2 0 0 0 1.2 1h9a1.2 1.2 0 0 0 1.2-.95L20.6 8H6"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="17.5" cy="20" r="1.3"/><path d="M13 9.5v4M11 11.5h4"/></svg>',
    receipt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
    bin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9V3h10v6M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7z"/></svg>',
    open: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 10v6M9 13l3-3 3 3"/></svg>',
    load: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4M12 3v12M7 10l5 5 5-5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v10h16V10M3 6l2-3h14l2 3v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/><path d="M10 20v-5h4v5"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>'
  };

  /* ── data from the bundle ───────────────────────────────────────── */
  var P = PRODUCTS;                       // eslint-disable-line no-undef
  var IMG = SECTION_IMAGES, ICON = SECTION_ICONS;   // eslint-disable-line no-undef
  var GROUP_MAP = {
    "เกลียวนอก (ทองเหลือง)": "ข้อต่อทองเหลือง", "เกลียวใน (ทองเหลือง)": "ข้อต่อทองเหลือง", "ยูเนียน (ทองเหลือง)": "ข้อต่อทองเหลือง",
    "เกลียวนอก (นิกเกิล)": "ข้อต่อนิกเกิล", "เกลียวใน (นิกเกิล)": "ข้อต่อนิกเกิล", "ยูเนียน (นิกเกิล)": "ข้อต่อนิกเกิล",
    "เกลียวนอก (นิกเกิ้ล)": "ข้อต่อนิกเกิล", "เกลียวใน (นิกเกิ้ล)": "ข้อต่อนิกเกิล", "ยูเนียน (นิกเกิ้ล)": "ข้อต่อนิกเกิล"
  };
  var GROUP_ORDER = ["ท่อ PP-R", "ข้อต่อ PP-R", "ข้อต่อทองเหลือง", "ข้อต่อนิกเกิล", "วาล์ว", "แฟลนจ์", "อุปกรณ์ช่าง"];
  var GROUP_SHORT = { "ท่อ PP-R": "ท่อ", "ข้อต่อ PP-R": "ข้อต่อ", "ข้อต่อทองเหลือง": "ทองเหลือง", "ข้อต่อนิกเกิล": "นิกเกิล", "วาล์ว": "วาล์ว", "แฟลนจ์": "หน้าจาน", "อุปกรณ์ช่าง": "เครื่องมือ" };

  var LIST = [], BY = {}, byId = {};
  P.forEach(function (p) {
    byId[p.id] = p;
    var L = BY[p.section];
    if (!L) {
      L = BY[p.section] = { sec: p.section, name: p.section_th, group: GROUP_MAP[p.group] || p.group, items: [] };
      LIST.push(L);
    }
    L.items.push(p);
  });
  var GROUPS = GROUP_ORDER.filter(function (g) { return LIST.some(function (L) { return L.group === g; }); })
    .concat(LIST.map(function (L) { return L.group; }).filter(function (g, i, a) { return GROUP_ORDER.indexOf(g) < 0 && a.indexOf(g) === i; }));

  /* size label of one variation: "20 mm" (+ 1/2") for most, else what differs */
  LIST.forEach(function (L) {
    var its = L.items, words = its.map(function (p) { return p.desc.split(/\s+/); });
    var k = 0;
    if (its.length > 1) {
      while (words.every(function (w) { return w[k] !== undefined && w[k] === words[0][k] && w[k].charAt(0) !== "("; })) k++;
    }
    var sizesDiffer = its.some(function (p) { return p.size !== its[0].size; });
    its.forEach(function (p, i) {
      var m = /(\d+(?:\/\d+)*\s*mm(?:\s*x\s*[\d\-\/]+"?(?:\s*x\s*\d+\s*mm)?)?)/.exec(p.desc);
      var lab, sub = "";
      if (m) { lab = m[1].replace(/\s+/g, " "); if (sizesDiffer && p.size && lab.indexOf(p.size.replace(/"$/, "")) < 0 && !/mm/.test(p.size)) sub = p.size; }
      else if (its.length === 1) { lab = p.size || "มาตรฐาน"; }
      else {
        lab = words[i].slice(k).join(" ");
        if (!lab) { lab = p.size || p.desc; } else if (p.size && sizesDiffer) sub = p.size;
      }
      p._lab = lab; p._sub = sub;
      p._new = /NEW/i.test(p.note || "");
    });
  });

  /* ── money ──────────────────────────────────────────────────────── */
  function disc(p) { try { return getDiscForProduct(p) || 0; } catch (e) { return 0; } }   // eslint-disable-line no-undef
  function net(p) { return p.price * (1 - disc(p) / 100); }
  function baht(v) {
    var r = Math.round(v * 100) / 100, whole = Math.abs(r - Math.round(r)) < 1e-9;
    return "฿" + r.toLocaleString("th-TH", { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 });
  }
  function bahtExact(v) { return "฿" + (Math.round(v * 100) / 100).toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function range(L) {
    var a = L.items.map(net), lo = Math.min.apply(null, a), hi = Math.max.apply(null, a);
    return lo === hi ? baht(lo) : baht(lo) + " – " + baht(hi);
  }
  function listRange(L) {
    var a = L.items.map(function (p) { return p.price; }), lo = Math.min.apply(null, a), hi = Math.max.apply(null, a);
    return lo === hi ? baht(lo) : baht(lo) + " – " + baht(hi);
  }

  /* ── cart (the bundle's) ─────────────────────────────────────────── */
  function slots() { try { return cartDisplay; } catch (e) { return []; } }   // eslint-disable-line no-undef
  function qtyOf(id) { try { return cart[id] || 0; } catch (e) { return 0; } }   // eslint-disable-line no-undef
  function picking() { try { return _pickDisplayIdx !== null; } catch (e) { return false; } }   // eslint-disable-line no-undef
  function pickIdx() { try { return _pickDisplayIdx; } catch (e) { return null; } }   // eslint-disable-line no-undef
  function inCartCount(L) { return L.items.reduce(function (s, p) { return s + (qtyOf(p.id) > 0 ? 1 : 0); }, 0); }
  /* same count as the app's tab badge (mobile.js): distinct products + lines still to pick */
  function cartCount() { return items().length + slots().filter(function (x) { return x.kind === "pending"; }).length; }
  function items() { try { return getOrderedCartItems(); } catch (e) { return []; } }   // eslint-disable-line no-undef

  /* ── image ──────────────────────────────────────────────────────── */
  function img(sec, cls) {
    var src = IMG[sec];
    return src ? '<img class="' + (cls || "") + '" src="' + src + '" alt="" loading="lazy" decoding="async">'
               : '<span class="' + (cls || "") + ' s-noimg">' + (ICON[sec] || "📦") + "</span>";
  }

  /* desktop / tablet-landscape layout (shop.css switches at the same width) */
  var DESKQ = matchMedia("(min-width:1000px)");
  function DESK() { return DESKQ.matches; }

  /* ── shell ──────────────────────────────────────────────────────── */
  document.body.classList.add("shop-on");
  var root = document.createElement("div");
  root.id = "shop";
  root.innerHTML =
    '<header class="s-top">' +
      '<button type="button" class="s-ib s-back" aria-label="ย้อนกลับ">' + IC.back + "</button>" +
      '<div class="s-title"></div>' +
      '<label class="s-search">' + IC.search + '<input type="search" id="s-q" placeholder="ค้นหา ชื่อ / ขนาด / รหัส" enterkeyhint="search" autocomplete="off">' +
        '<button type="button" class="s-clear" aria-label="ล้าง">' + IC.x + '</button><button type="button" class="s-scan" aria-label="สแกนใบสั่ง">' + IC.cam + "</button></label>" +
      '<button type="button" class="s-ib s-cartbtn" aria-label="รถเข็น">' + IC.cart + '<span class="s-dot" hidden>0</span></button>' +
      '<button type="button" class="s-ib s-hist" aria-label="ประวัติ">' + IC.receipt + "</button>" +
      '<button type="button" class="s-ib s-me" aria-label="บัญชี">' + IC.user + "</button>" +
    "</header>" +
    '<div class="s-pick" hidden><span class="t"></span><button type="button">ยกเลิก</button></div>' +
    '<main class="s-scroll" id="s-scroll"></main>' +
    '<footer class="s-foot" hidden></footer>';
  document.body.appendChild(root);
  var scroll = $("#s-scroll", root), foot = $(".s-foot", root), q = $("#s-q", root), title = $(".s-title", root);

  var sheet = document.createElement("div");
  sheet.id = "s-sheet";
  sheet.innerHTML = '<div class="s-sheet-box" role="dialog" aria-modal="true"></div>';
  document.body.appendChild(sheet);
  var sbox = $(".s-sheet-box", sheet);

  var toastEl = document.createElement("div");
  toastEl.id = "s-toast";
  document.body.appendChild(toastEl);
  var toastT;
  function toast(msg, ok) {
    toastEl.innerHTML = (ok ? '<span class="ic">' + IC.check + "</span>" : "") + "<span>" + esc(msg) + "</span>";
    toastEl.className = "show" + (ok ? " ok" : "");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.className = ""; }, ok ? 1400 : 2200);
  }

  /* discount box (the bundle's own fields, moved here). It must stay in the
     document on every screen — getDiscForProduct() reads it by id — so it is
     parked in a hidden holder whenever the home screen is not showing. */
  var discBox = $(".disc-grid");
  var park = document.createElement("div");
  park.hidden = true;
  root.appendChild(park);
  if (discBox) park.appendChild(discBox);

  /* ── navigation ─────────────────────────────────────────────────── */
  var S = { view: "home", group: "", sec: "", term: "" };
  var scrollMem = {};
  function go(view, opt, replace) {
    scrollMem[S.view + (S.sec || "")] = scroll.scrollTop;
    S.view = view;
    if (opt && opt.sec != null) S.sec = opt.sec;
    render();
    var key = view + (S.sec || "");
    scroll.scrollTop = (opt && opt.keep) ? (scrollMem[key] || 0) : 0;
    try {
      var st = { shop: view, sec: S.sec, term: S.term, group: S.group };
      if (replace) history.replaceState(st, "", "#" + view); else history.pushState(st, "", "#" + view);
    } catch (e) {}
  }
  window.addEventListener("popstate", function (e) {
    var st = e.state;
    if (st && !st.shop && S.view !== "home") st = { shop: "home" };   // an entry the bundle pushed (#gallery …)
    if (st && st.shop) {
      closeSheet(true);
      scrollMem[S.view + (S.sec || "")] = scroll.scrollTop;
      S.view = st.shop; S.sec = st.sec || ""; S.group = st.group || ""; S.term = st.term || "";
      q.value = S.term;
      render();
      scroll.scrollTop = scrollMem[S.view + (S.sec || "")] || 0;
    }
  });
  function back() {
    if (S.view === "home") return;
    if (history.state && history.state.shop && history.length > 1) history.back();
    else go("home", null, true);
  }
  $(".s-back", root).addEventListener("click", back);
  $(".s-cartbtn", root).addEventListener("click", function () { if (S.view !== "cart") go("cart"); });
  $(".s-hist", root).addEventListener("click", function () { if (window.switchMainTab) switchMainTab("history"); });   // eslint-disable-line no-undef
  $(".s-me", root).addEventListener("click", function () { var b = $(".m-user"); if (b) b.click(); });
  $(".s-scan", root).addEventListener("click", function () { if (window.openOcrModal) openOcrModal(); });   // eslint-disable-line no-undef
  $(".s-clear", root).addEventListener("click", function () { q.value = ""; onSearch(); q.focus(); });
  $(".s-pick button", root).addEventListener("click", function () { try { cancelPick(); } catch (e) {} renderPick(); go("cart"); });   // eslint-disable-line no-undef

  var searchT;
  function onSearch() {
    clearTimeout(searchT);
    searchT = setTimeout(function () {
      var t = q.value.trim();
      root.classList.toggle("has-q", !!t);
      if (t === S.term) return;
      var was = S.term; S.term = t;
      if (t && S.view !== "search") go("search", { sec: "" }, !!was);
      else if (!t && S.view === "search") go("home", null, true);
      else render();
    }, 120);
  }
  q.addEventListener("input", onSearch);
  q.addEventListener("keydown", function (e) { if (e.key === "Enter") { q.blur(); } });

  /* ── search ─────────────────────────────────────────────────────── */
  function norm(s) { try { return thaiKey(s); } catch (e) { return String(s || "").toLowerCase().replace(/\s+/g, ""); } }   // eslint-disable-line no-undef
  function search(t) {
    var parts = t.toLowerCase().split(/\s+/).filter(Boolean).map(norm);
    var out = [];
    LIST.forEach(function (L) {
      var hit = L.items.filter(function (p) {
        var hay = norm([p.desc, p.pm_desc, p.section_th, p.partnum, p.size, p._lab, L.group].join(" "));
        return parts.every(function (w) { return hay.indexOf(w) >= 0; });
      });
      if (hit.length) out.push({ L: L, hit: hit });
    });
    return out;
  }

  /* ── renderers ──────────────────────────────────────────────────── */
  function card(L, hitN) {
    var n = inCartCount(L), d = disc(L.items[0]);
    return '<button type="button" class="s-card" data-sec="' + L.sec + '">' +
      '<span class="s-card-img">' + img(L.sec) +
        (d > 0 ? '<span class="s-off">-' + (+d.toFixed(2)) + "%</span>" : "") +
        (L.items.every(function (p) { return p._new; }) ? '<span class="s-new">ใหม่</span>' : "") +
        (n ? '<span class="s-incart">' + IC.check + n + "</span>" : "") +
      "</span>" +
      '<span class="s-card-b"><span class="s-card-n">' + esc(L.name) + "</span>" +
        '<span class="s-card-p">' + range(L) + "</span>" +
        '<span class="s-card-m">' + (hitN ? "ตรง " + hitN + " จาก " : "") + L.items.length + " ขนาด · " + esc(L.items[0].unit) + "</span>" +
      "</span></button>";
  }
  function hero() {
    var note = $(".m-pricenote"), date = note ? note.textContent.replace(/^ราคา\s*/, "") : "";
    return '<div class="s-hero"><div class="s-hero-t"><b>ARROW PP-R</b><span>ท่อและข้อต่อ สั่งได้ทุกขนาด</span></div>' +
      '<div class="s-hero-chips">' + (date ? '<span class="c">ราคา ' + esc(date) + "</span>" : "") + '<span class="c">' + P.length + " รายการ</span></div></div>";
  }
  function homeView() {
    var g = S.group;
    var cats = '<div class="s-cats"><button type="button" class="s-cat' + (!g ? " on" : "") + '" data-g=""><span class="s-cat-i s-cat-all">' + IC.store + "</span><span>ทั้งหมด</span></button>" +
      GROUPS.map(function (G) {
        var L = LIST.filter(function (x) { return x.group === G; })[0];
        return '<button type="button" class="s-cat' + (g === G ? " on" : "") + '" data-g="' + esc(G) + '"><span class="s-cat-i">' + img(L.sec) + "</span><span>" + esc(GROUP_SHORT[G] || G) + "</span></button>";
      }).join("") + "</div>";
    var shown = LIST.filter(function (L) { return !g || L.group === g; });
    var body = "";
    if (g) body = '<div class="s-h"><b>' + esc(g) + "</b><span>" + shown.length + " รายการ</span></div>" + '<div class="s-grid">' + shown.map(function (L) { return card(L); }).join("") + "</div>";
    else GROUPS.forEach(function (G) {
      var Ls = LIST.filter(function (L) { return L.group === G; });
      body += '<div class="s-h"><b>' + esc(G) + "</b><button type=\"button\" class=\"s-more\" data-g=\"" + esc(G) + "\">ดูทั้งหมด" + IC.chev + "</button></div>" +
        '<div class="s-grid">' + Ls.map(function (L) { return card(L); }).join("") + "</div>";
    });
    var side = '<aside class="s-side"><div class="s-side-h">' + IC.store + "หมวดหมู่</div>" +
      '<button type="button" class="s-side-i' + (!g ? " on" : "") + '" data-g="">ทั้งหมด<span>' + LIST.length + "</span></button>" +
      GROUPS.map(function (G) {
        var n = LIST.filter(function (L) { return L.group === G; }).length;
        return '<button type="button" class="s-side-i' + (g === G ? " on" : "") + '" data-g="' + esc(G) + '">' + esc(G) + "<span>" + n + "</span></button>";
      }).join("") + "</aside>";
    return hero() + '<div class="s-disc-slot"></div>' + cats + '<div class="s-body">' + side + '<div class="s-main">' + body + "</div></div>" + '<div class="s-end">ARROW SYNDICATE PCL.</div>';
  }
  function searchView() {
    var r = search(S.term);
    if (!r.length) return '<div class="s-empty">' + IC.search + "<b>ไม่พบ “" + esc(S.term) + "”</b><span>ลองพิมพ์ขนาด เช่น “20” หรือชื่อ เช่น “ข้องอ”</span></div>";
    var nItems = r.reduce(function (s, x) { return s + x.hit.length; }, 0);
    return '<div class="s-h"><b>ผลการค้นหา</b><span>' + r.length + " สินค้า · " + nItems + " ขนาด</span></div>" +
      '<div class="s-grid">' + r.map(function (x) { return card(x.L, x.hit.length < x.L.items.length ? x.hit.length : 0); }).join("") + "</div>";
  }
  function pdpView() {
    var L = BY[S.sec];
    if (!L) return "";
    var d = disc(L.items[0]), one = L.items.length === 1;
    var mine = slots().map(function (s, i) { return { s: s, i: i }; }).filter(function (x) { return x.s.kind === "cart" && byId[x.s.id] && byId[x.s.id].section === L.sec; });
    var pipe = /^pipe_/.test(L.sec);
    var hitIds = S.term ? search(S.term).filter(function (x) { return x.L === L; }).map(function (x) { return x.hit.map(function (p) { return p.id; }); })[0] || [] : [];
    var top = DESK()
      ? '<section class="s-pdp-top"><div class="s-pdp-img">' + img(L.sec) + "</div>" +
          '<div class="s-pdp-r"><h1>' + esc(L.name) + "</h1>" +
          '<div class="s-sub">' + esc(L.group) + " · " + L.items.length + " ขนาด · ราคาต่อ" + esc(L.items[0].unit) + "</div>" +
          '<div class="s-inline"></div></div></section>'
      : '<div class="s-pdp-img">' + img(L.sec) + "</div>" +
        '<section class="s-pdp-price"><div class="s-big">' + range(L) + "</div>" +
          (d > 0 ? '<div class="s-was"><s>' + listRange(L) + '</s><span class="s-off2">ลด ' + (+d.toFixed(2)) + "%</span></div>" : "") +
          "<h1>" + esc(L.name) + "</h1>" +
          '<div class="s-sub">' + esc(L.group) + " · " + L.items.length + " ขนาด · ราคาต่อ" + esc(L.items[0].unit) + "</div></section>";
    return top +
      (one || DESK() ? "" : '<button type="button" class="s-row s-pick-size"><span class="k">ขนาด</span><span class="v">' +
        L.items.slice(0, 5).map(function (p) { return '<span class="s-mini">' + esc(p._lab) + "</span>"; }).join("") + (L.items.length > 5 ? '<span class="s-mini more">+' + (L.items.length - 5) + "</span>" : "") +
        "</span>" + IC.chev + "</button>") +
      (mine.length ? '<section class="s-box"><div class="s-box-h">' + IC.cart + "ในรถเข็นแล้ว</div>" +
        mine.map(function (x) { var p = byId[x.s.id]; return '<div class="s-mine"><span>' + esc(p._lab) + (p._sub ? ' <small>' + esc(p._sub) + "</small>" : "") + "</span><b>× " + x.s.qty + " " + esc(p.unit) + "</b></div>"; }).join("") + "</section>" : "") +
      '<section class="s-box"><div class="s-box-h">ราคาทุกขนาด</div><div class="s-tbl">' +
        L.items.map(function (p) {
          var n = qtyOf(p.id);
          return '<button type="button" class="s-tr' + (hitIds.indexOf(p.id) >= 0 ? " hit" : "") + '" data-id="' + p.id + '"><span class="a"><b>' + esc(p._lab) + "</b>" +
            (p._sub ? "<small>" + esc(p._sub) + "</small>" : "") + (p._new ? '<i class="s-newtag">ใหม่</i>' : "") +
            '<em>' + esc(p.partnum || "") + "</em></span>" +
            '<span class="b">' + (d > 0 ? "<s>" + baht(p.price) + "</s>" : "") + "<b>" + baht(net(p)) + "</b>" + (n ? '<i class="s-q">× ' + n + "</i>" : "") + "</span></button>";
        }).join("") + "</div></section>" +
      '<section class="s-box s-info"><div class="s-box-h">รายละเอียด</div>' +
        '<div class="s-kv"><span>หมวด</span><b>' + esc(L.group) + "</b></div>" +
        '<div class="s-kv"><span>หน่วยขาย</span><b>' + esc(L.items[0].unit) + "</b></div>" +
        (pipe ? '<div class="s-kv"><span>ความยาว</span><b>4 เมตร / เส้น</b></div>' : "") +
        '<div class="s-kv"><span>ชื่อสินค้า (EN)</span><b>' + esc(L.items[0].desc) + "</b></div>" +
        (L.items.map(function (p) { return p.note; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; }).map(function (n) { return '<div class="s-note">' + esc(n.replace(/\*\*/g, "")) + "</div>"; }).join("")) +
      "</section>";
  }
  function cartView() {
    var sl = slots(), its = items(), pend = sl.filter(function (s) { return s.kind === "pending"; }).length;
    if (!sl.length) return '<div class="s-empty s-empty-cart">' + IC.cart + "<b>รถเข็นยังว่างอยู่</b><span>เลือกสินค้าแล้วกด “ใส่รถเข็น”</span>" +
      '<button type="button" class="s-btn s-go-home">ไปเลือกสินค้า</button>' +
      '<button type="button" class="s-btn ghost s-act" data-a="load">' + IC.open + "เปิดไฟล์ Epicor Excel</button></div>";
    var sub = its.reduce(function (s, x) { return s + x.price * x.qty; }, 0), tot = its.reduce(function (s, x) { return s + x.lineTotal; }, 0);
    var rows = sl.map(function (s, i) {
      if (s.kind === "pending") {
        return '<div class="s-line pend"><span class="s-line-img s-noimg">' + IC.warn + '</span><div class="s-line-b"><div class="s-line-n">อ่านไม่ออก — ต้องเลือกสินค้า</div>' +
          '<div class="s-line-raw">' + esc((s.line || "").slice(0, 90)) + "</div>" +
          '<div class="s-line-r"><button type="button" class="s-chip-btn warn" data-a="pickpend" data-i="' + i + '">เลือกสินค้า' + IC.chev + "</button><span class=\"s-qtxt\">× " + (s.qty || 1) + "</span></div></div>" +
          '<button type="button" class="s-del" data-a="delpend" data-i="' + i + '" aria-label="ลบ">' + IC.bin + "</button></div>";
      }
      var p = byId[s.id]; if (!p) return "";
      var d = disc(p), L = BY[p.section];
      return '<div class="s-line" data-i="' + i + '">' +
        '<button type="button" class="s-line-img" data-a="open" data-sec="' + p.section + '">' + img(p.section) + "</button>" +
        '<div class="s-line-b"><div class="s-line-n">' + esc(L.name) + "</div>" +
          (L.items.length > 1 ? '<button type="button" class="s-var" data-a="change" data-i="' + i + '">' + esc(p._lab) + (p._sub ? " · " + esc(p._sub) : "") + IC.swap + "</button>" : '<span class="s-var static">' + esc(p._lab) + "</span>") +
          '<div class="s-line-r"><span class="s-line-p">' + (d > 0 ? "<s>" + baht(p.price) + "</s>" : "") + "<b>" + baht(net(p)) + "</b></span>" +
            '<span class="s-step"><button type="button" data-a="dec" data-i="' + i + '" aria-label="ลด">−</button><input type="number" inputmode="numeric" data-a="qty" data-i="' + i + '" value="' + s.qty + '" min="1"><button type="button" data-a="inc" data-i="' + i + '" aria-label="เพิ่ม">+</button></span></div>' +
          '<div class="s-line-t">' + esc(p.unit) + " · รวม <b>" + bahtExact(net(p) * s.qty) + "</b></div>" +
          '<div class="s-line-sum">' + bahtExact(net(p) * s.qty) + "<small>" + esc(p.unit) + "ละ " + baht(net(p)) + "</small></div>" +
        "</div>" +
        '<button type="button" class="s-del" data-a="del" data-i="' + i + '" aria-label="ลบ">' + IC.bin + "</button></div>";
    }).join("");
    return '<div class="s-store">' + IC.store + "<b>ARROW PP-R</b><span>" + sl.length + " รายการ</span></div>" +
      (pend ? '<div class="s-warnbar">' + IC.warn + "มี " + pend + " รายการที่ยังต้องเลือกสินค้า</div>" : "") +
      '<div class="s-lines"><div class="s-thead"><span>สินค้า</span><span>ราคาต่อหน่วย</span><span>จำนวน</span><span>ราคารวม</span><span></span></div>' + rows + "</div>" +
      '<section class="s-box s-sum"><div class="s-kv"><span>ราคารวม</span><b>' + bahtExact(sub) + "</b></div>" +
        (sub - tot > 0.004 ? '<div class="s-kv save"><span>ส่วนลด</span><b>−' + bahtExact(sub - tot) + "</b></div>" : "") +
        '<div class="s-kv tot"><span>ยอดสุทธิ</span><b>' + bahtExact(tot) + "</b></div></section>" +
      '<div class="s-acts"><button type="button" class="s-act" data-a="print"' + (its.length ? "" : " disabled") + ">" + IC.print + "พิมพ์ / PDF</button>" +
        '<button type="button" class="s-act" data-a="epicor"' + (its.length ? "" : " disabled") + ">" + IC.load + "ดาวน์โหลด Epicor</button>" +
        '<button type="button" class="s-act" data-a="load">' + IC.open + "เปิดไฟล์ Epicor</button>" +
        '<button type="button" class="s-act danger" data-a="clear">' + IC.bin + "ล้างรถเข็น</button></div>";
  }

  function footFor(view) {
    if (view === "pdp" && !DESK()) {
      return '<button type="button" class="s-btn ghost s-addcart">' + IC.cartPlus + (picking() ? "เลือกขนาด" : "ใส่รถเข็น") + "</button>" +
        '<button type="button" class="s-btn s-buynow">' + (picking() ? "เลือกสินค้านี้" : "สั่งเลย") + "</button>";
    }
    if (view === "cart" && slots().length) {
      var its = items(), sub = its.reduce(function (s, x) { return s + x.price * x.qty; }, 0), tot = its.reduce(function (s, x) { return s + x.lineTotal; }, 0);
      return '<div class="s-tot"><small>รวมทั้งหมด</small><b>' + bahtExact(tot) + "</b>" + (sub - tot > 0.004 ? "<em>ประหยัด " + bahtExact(sub - tot) + "</em>" : "") + "</div>" +
        '<button type="button" class="s-btn s-checkout"' + (its.length ? "" : " disabled") + ">สั่งสินค้า (" + its.length + ")</button>";
    }
    return "";
  }

  function renderBadge() {
    var n = cartCount(), dot = $(".s-dot", root);
    dot.textContent = n > 99 ? "99+" : n;
    dot.hidden = !n;
  }
  function renderPick() {
    var bar = $(".s-pick", root), on = picking();
    bar.hidden = !on;
    root.classList.toggle("is-picking", on);
    if (on) {
      var s = slots()[pickIdx()] || {}, p = byId[s.id];
      $(".t", bar).innerHTML = "<b>เลือกสินค้าแทน</b> " + esc(s.kind === "pending" ? (s.line || "").slice(0, 60) : p ? p.desc : "");
    }
  }
  function render() {
    var v = S.view;
    if (discBox && discBox.parentNode !== park) park.appendChild(discBox);
    root.setAttribute("data-view", v);
    title.textContent = v === "cart" ? "รถเข็นของฉัน" : "";
    if (v === "home") scroll.innerHTML = homeView();
    else if (v === "search") scroll.innerHTML = searchView();
    else if (v === "pdp") { scroll.innerHTML = pdpView(); if (DESK()) initInline(BY[S.sec]); }
    else if (v === "cart") scroll.innerHTML = cartView();
    if (v === "home") { var slot = $(".s-disc-slot", scroll); if (slot && discBox) slot.appendChild(discBox); }
    var f = footFor(v);
    foot.innerHTML = f; foot.hidden = !f;
    root.classList.toggle("has-foot", !!f);
    renderBadge(); renderPick();
  }
  /* light refresh after cart / discount changes (keeps the scroll position) */
  function refresh() {
    if (sheet.classList.contains("open") && !K.inline) renderSheet();
    var y = scroll.scrollTop;
    if (S.view !== "home") render();
    else {
      // home: re-draw cards only (the discount fields may hold focus)
      var g = $(".s-cats", scroll);
      if (!g) render(); else {
        scroll.querySelectorAll(".s-card").forEach(function (c) { var L = BY[c.getAttribute("data-sec")]; if (L) c.outerHTML = card(L); });
        renderBadge(); renderPick();
        var f = footFor("home"); foot.hidden = !f;
      }
    }
    scroll.scrollTop = y;
  }

  /* ── clicks ─────────────────────────────────────────────────────── */
  scroll.addEventListener("click", function (e) {
    var t = e.target.closest("[data-sec],[data-g],[data-a],[data-id],.s-pick-size,.s-go-home");
    if (!t) return;
    if (t.classList.contains("s-go-home")) { go("home"); return; }
    if (t.classList.contains("s-pick-size")) { openSheet(BY[S.sec], null, "add"); return; }
    if (t.hasAttribute("data-g")) { S.group = t.getAttribute("data-g"); render(); var c = $(DESK() ? ".s-body" : ".s-cats", scroll); if (c && (S.group || DESK())) { scroll.scrollTop = c.offsetTop - 8; var on = $(".s-cat.on", c); if (on) c.scrollLeft = on.offsetLeft - 60; } try { history.replaceState({ shop: "home", group: S.group }, "", "#home"); } catch (er) {} return; }
    if (t.classList.contains("s-tr")) {
      if (DESK() && K.inline) { K.p = byId[t.getAttribute("data-id")]; renderSheet(); scroll.scrollTo({ top: 0, behavior: "smooth" }); return; }
      openSheet(BY[S.sec], byId[t.getAttribute("data-id")], "add"); return;
    }
    var a = t.getAttribute("data-a"), i = +t.getAttribute("data-i");
    if (!a && t.hasAttribute("data-sec")) { go("pdp", { sec: t.getAttribute("data-sec") }); return; }
    if (a === "open") { go("pdp", { sec: t.getAttribute("data-sec") }); return; }
    if (a === "del") { if (confirm("ลบสินค้านี้ออกจากรถเข็น?")) removeCartSlot(i); return; }   // eslint-disable-line no-undef
    if (a === "dec") { var s0 = slots()[i]; if (!s0) return; if (s0.qty <= 1) { if (confirm("ลบสินค้านี้ออกจากรถเข็น?")) removeCartSlot(i); } else cartEditQtyAt(i, s0.qty - 1); return; }   // eslint-disable-line no-undef
    if (a === "inc") { var s1 = slots()[i]; if (s1) cartEditQtyAt(i, s1.qty + 1); return; }   // eslint-disable-line no-undef
    if (a === "change") { var s2 = slots()[i]; if (s2) openSheet(BY[byId[s2.id].section], byId[s2.id], "change", i); return; }
    if (a === "pickpend") { ocrPickProduct(i); renderPick(); go("home"); return; }   // eslint-disable-line no-undef
    if (a === "delpend") { removePendingSlot(i); return; }   // eslint-disable-line no-undef
    if (a === "print") { printOrder(); return; }   // eslint-disable-line no-undef
    if (a === "epicor") { exportEpicorList(); return; }   // eslint-disable-line no-undef
    if (a === "load") { importEpicorList(); return; }   // eslint-disable-line no-undef
    if (a === "clear") { clearCart(); return; }   // eslint-disable-line no-undef
  });
  scroll.addEventListener("change", function (e) {
    var t = e.target;
    if (t.getAttribute("data-a") === "qty") {
      var i = +t.getAttribute("data-i"), v = parseInt(t.value, 10) || 0;
      if (v <= 0) { if (confirm("ลบสินค้านี้ออกจากรถเข็น?")) removeCartSlot(i); else refresh(); }   // eslint-disable-line no-undef
      else cartEditQtyAt(i, v);   // eslint-disable-line no-undef
    }
  });
  foot.addEventListener("click", function (e) {
    var t = e.target.closest("button");
    if (!t) return;
    if (t.classList.contains("s-addcart")) openSheet(BY[S.sec], null, "add");
    if (t.classList.contains("s-buynow")) openSheet(BY[S.sec], null, "buy");
    if (t.classList.contains("s-checkout")) { if (window.openOrderModal) openOrderModal(); }   // eslint-disable-line no-undef
  });

  /* ── size sheet ─────────────────────────────────────────────────── */
  var K = { L: null, p: null, mode: "add", slot: -1, qty: 1, m: "", inline: false };
  function host() { return K.inline ? $(".s-inline", scroll) : sbox; }
  /* desktop product page: the size picker sits on the page (no sheet) */
  function initInline(L) {
    var el = $(".s-inline", scroll);
    if (!el || !L) return;
    if (!(K.inline && K.L === L)) {
      K.L = L; K.mode = "add"; K.slot = -1; K.inline = true; K.m = "";
      K.p = L.items.length === 1 ? L.items[0] : null;
      if (S.term) { var h = search(S.term).filter(function (x) { return x.L === L; })[0]; if (h && h.hit.length === 1) K.p = h.hit[0]; }
      K.qty = picking() ? (slots()[pickIdx()] || {}).qty || 1 : 1;
    }
    bindPicker(el);
    renderSheet();
  }
  function openSheet(L, p, mode, slot) {
    if (!L) return;
    K.inline = false;
    K.L = L; K.mode = mode; K.slot = slot == null ? -1 : slot;
    K.p = p || (L.items.length === 1 ? L.items[0] : null);
    if (!K.p && S.term) { var h = search(S.term).filter(function (x) { return x.L === L; })[0]; if (h && h.hit.length === 1) K.p = h.hit[0]; }
    K.qty = mode === "change" ? (slots()[K.slot] || {}).qty || 1
          : picking() ? (slots()[pickIdx()] || {}).qty || 1 : 1;     // keep the scanned / existing line's quantity
    K.m = "";
    renderSheet();
    sheet.classList.add("open");
    document.body.classList.add("s-sheet-open");
  }
  function closeSheet(silent) {
    sheet.classList.remove("open");
    document.body.classList.remove("s-sheet-open");
    if (!silent) sbox.style.transform = "";
  }
  sheet.addEventListener("click", function (e) { if (e.target === sheet) closeSheet(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && sheet.classList.contains("open")) closeSheet(); });

  function renderSheet() {
    var L = K.L, p = K.p, d = disc(L.items[0]), pipe = /^pipe_/.test(L.sec);
    var price = p ? baht(net(p)) : range(L), was = p ? (d > 0 ? baht(p.price) : "") : (d > 0 ? listRange(L) : "");
    var cta = K.mode === "change" ? "เปลี่ยนเป็นขนาดนี้" : picking() ? "เลือกสินค้านี้" : K.mode === "buy" ? "สั่งเลย" : "ใส่รถเข็น";
    var el = host();
    if (!el) return;
    var buttons = K.inline && !picking()
      ? '<button type="button" class="s-btn ghost s-sh-go" data-m="add"' + (p ? "" : " disabled") + ">" + IC.cartPlus + "เพิ่มไปยังรถเข็น</button>" +
        '<button type="button" class="s-btn s-sh-go" data-m="buy"' + (p ? "" : " disabled") + ">สั่งเลย</button>"
      : '<button type="button" class="s-btn s-sh-go"' + (p ? "" : " disabled") + ">" + cta + "</button>";
    el.innerHTML = (K.inline
      ? '<div class="s-pricebox"><div class="s-big">' + price + "</div>" + (was ? '<div class="s-was"><s>' + was + "</s>" + (d > 0 ? '<span class="s-off2">ลด ' + (+d.toFixed(2)) + "%</span>" : "") + "</div>" : "") +
          '<div class="s-sh-st">' + (p ? "รหัส " + esc(p.partnum || "-") + " · ราคาต่อ" + esc(p.unit) : "เลือกขนาดเพื่อดูราคาและรหัสสินค้า") + "</div></div>"
      : '<div class="s-sh-grab"></div>' +
      '<div class="s-sh-top"><span class="s-sh-img">' + img(L.sec) + "</span>" +
        '<div class="s-sh-pr"><div class="s-big">' + price + "</div>" + (was ? "<s>" + was + "</s>" : "") +
          '<div class="s-sh-st">' + (p ? "รหัส " + esc(p.partnum || "-") + " · ต่อ" + esc(p.unit) : "เลือกขนาดก่อน") + "</div></div>" +
        '<button type="button" class="s-ib s-sh-x" aria-label="ปิด">' + IC.x + "</button></div>") +
      '<div class="s-sh-body">' +
        '<div class="s-sh-h">ขนาด <span>' + L.items.length + " ตัวเลือก</span></div>" +
        '<div class="s-opts">' + L.items.map(function (o) {
          return '<button type="button" class="s-opt' + (p && p.id === o.id ? " on" : "") + '" data-id="' + o.id + '"><b>' + esc(o._lab) + "</b>" +
            (o._sub ? "<small>" + esc(o._sub) + "</small>" : "") + (o._new ? '<i class="s-newtag">ใหม่</i>' : "") +
            (qtyOf(o.id) && K.mode !== "change" ? '<i class="s-has">' + qtyOf(o.id) + "</i>" : "") + "</button>";
        }).join("") + "</div>" +
        (p && p.note ? '<div class="s-note">' + esc(p.note.replace(/\*\*/g, "")) + "</div>" : "") +
        '<div class="s-sh-h">จำนวน <span>' + esc((p || L.items[0]).unit) + "</span></div>" +
        '<div class="s-qrow"><span class="s-step big"><button type="button" data-k="dec" aria-label="ลด">−</button><input type="number" inputmode="numeric" id="s-kq" value="' + K.qty + '" min="1"><button type="button" data-k="inc" aria-label="เพิ่ม">+</button></span>' +
          (pipe && K.mode !== "change" ? '<label class="s-meter">หรือ <input type="number" inputmode="decimal" id="s-km" placeholder="0" value="' + esc(K.m) + '"> เมตร</label>' : "") + "</div>" +
        (pipe ? '<div class="s-hint">ท่อยาว 4 เมตร/เส้น — ใส่เป็นเมตรแล้วปัดขึ้นเป็นเส้นให้</div>' : "") +
      "</div>" +
      '<div class="s-sh-foot"><div class="s-sh-sum">' + (p ? "รวม <b>" + bahtExact(net(p) * K.qty) + "</b>" : "") + "</div>" + buttons + "</div>";
  }
  function bindPicker(el) {
    if (el.__bound) return;
    el.__bound = true;
    el.addEventListener("click", function (e) {
      var t = e.target.closest("button");
      if (!t) return;
      if (t.classList.contains("s-sh-x")) { closeSheet(); return; }
      if (t.classList.contains("s-opt")) { K.p = byId[t.getAttribute("data-id")]; renderSheet(); return; }
      var k = t.getAttribute("data-k");
      if (k === "dec") { K.qty = Math.max(1, K.qty - 1); K.m = ""; renderSheet(); return; }
      if (k === "inc") { K.qty = K.qty + 1; K.m = ""; renderSheet(); return; }
      if (t.classList.contains("s-sh-go")) commit(t.getAttribute("data-m"));
    });
    el.addEventListener("input", function (e) {
      var t = e.target;
      if (t.id === "s-kq") { K.qty = Math.max(1, parseInt(t.value, 10) || 1); K.m = ""; var mm = $("#s-km", el); if (mm) mm.value = ""; updSum(); }
      if (t.id === "s-km") { K.m = t.value; var v = parseFloat(t.value) || 0; if (v > 0) { K.qty = Math.ceil(v / 4); $("#s-kq", el).value = K.qty; } updSum(); }
    });
    el.addEventListener("keydown", function (e) { if (e.key === "Enter" && (e.target.id === "s-kq" || e.target.id === "s-km")) { e.preventDefault(); e.target.blur(); if (K.p) commit(K.inline ? "add" : null); } });
  }
  bindPicker(sbox);
  function updSum() { var h = host(), s = h && $(".s-sh-sum", h); if (s && K.p) s.innerHTML = "รวม <b>" + bahtExact(net(K.p) * K.qty) + "</b>"; }

  function commit(m) {
    var p = K.p, n = K.qty;
    if (!p || n < 1) return;
    var mode = m || K.mode;
    if (mode === "change") {
      var i = K.slot, s = slots()[i];
      closeSheet();
      if (!s) return;
      if (s.id !== p.id) { _pickDisplayIdx = i; pickProductForPending(p.id, n); try { cancelPick(); } catch (er) {} }   // eslint-disable-line no-undef
      if ((slots()[i] || {}).qty !== n) cartEditQtyAt(i, n);   // eslint-disable-line no-undef
      toast("เปลี่ยนเป็น " + p._lab + " แล้ว", true);
      return;
    }
    if (picking()) {
      closeSheet();
      pickProductForPending(p.id, n);   // eslint-disable-line no-undef
      try { if (picking()) cancelPick(); } catch (er) {}   // eslint-disable-line no-undef
      go("cart");                               // the bundle shows its own "เลือก …" toast
      return;
    }
    onQtyInput(p.id, String(n));   // eslint-disable-line no-undef
    if (K.inline) { K.qty = 1; K.m = ""; } else closeSheet();
    try { navigator.vibrate && navigator.vibrate(12); } catch (er) {}
    var dot = $(".s-cartbtn", root); dot.classList.remove("bump"); void dot.offsetWidth; dot.classList.add("bump");
    if (mode === "buy") go("cart");
    else toast("เพิ่มลงรถเข็นแล้ว", true);
  }

  /* drag the sheet down to close */
  (function () {
    var y0 = null, dy = 0;
    sbox.addEventListener("pointerdown", function (e) {
      if (!e.target.closest(".s-sh-grab,.s-sh-top") || e.target.closest("button")) return;
      y0 = e.clientY; dy = 0; sbox.style.transition = "none"; sbox.setPointerCapture(e.pointerId);
    });
    sbox.addEventListener("pointermove", function (e) { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); sbox.style.transform = "translateY(" + dy + "px)"; });
    function end() { if (y0 === null) return; y0 = null; sbox.style.transition = ""; if (dy > 90) closeSheet(); else sbox.style.transform = ""; }
    sbox.addEventListener("pointerup", end);
    sbox.addEventListener("pointercancel", end);
  })();

  /* ── hooks into the bundle ──────────────────────────────────────── */
  function wrap(name, after) {
    var f = window[name];
    if (typeof f !== "function") return;
    window[name] = function () {
      var r = f.apply(this, arguments);
      try { after.apply(this, arguments); } catch (e) { console.error(e); }
      return r;
    };
  }
  var pend = false;
  function soon() { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; refresh(); }); }
  wrap("updateCartPanel", soon);
  wrap("renderProducts", soon);              // discount fields call this on input
  wrap("applyUserDiscounts", soon);
  wrap("switchMainTab", function (t) { document.body.classList.toggle("shop-hist", t === "history"); });
  wrap("ocrImport", function () { setTimeout(function () { go("cart"); }, 350); });
  wrap("cancelPick", function () { renderPick(); });
  wrap("openOrderModal", function () { closeSheet(); });
  // the bundle / mobile.js open their own cart sheet in a few flows → show ours instead
  new MutationObserver(function () {
    if (document.body.classList.contains("m-cart-open")) {
      document.body.classList.remove("m-cart-open");
      if (S.view !== "cart") go("cart");
    }
  }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("message", function (e) {
    if (e.source !== window.parent || !e.data) return;
    if (e.data.type === "arrow-order-open-cart" && S.view !== "cart") go("cart");
  });

  DESKQ.addEventListener && DESKQ.addEventListener("change", function () { closeSheet(true); K.inline = false; render(); });

  /* ── first paint ────────────────────────────────────────────────── */
  go("home", null, true);
})();
