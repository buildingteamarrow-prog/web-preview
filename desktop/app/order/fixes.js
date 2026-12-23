/* Corrections to the order module itself. Loaded after shop.js: the original bundle must not be edited.
   The website uses this same file (website/tools/sync_from_app.py copies it). */
(function () {
  "use strict";
  /* eslint-disable no-undef */
  var $ = function (i) { return document.getElementById(i); };
  var R2 = function (v) { return Math.round(v * 100) / 100; };
  function wrap(name, make) { var f = window[name]; if (typeof f === "function") window[name] = make(f); }

  /* 1. discounts stay within 0–100 % */
  wrap("getDiscForProduct", function (f) { return function (p) { return Math.min(100, Math.max(0, f(p) || 0)); }; });
  ["disc-pipe", "disc-fitting", "disc-tool", "disc-flange"].forEach(function (i) {
    var el = $(i); if (!el) return;
    el.addEventListener("change", function () { var v = parseFloat(el.value) || 0, c = Math.min(100, Math.max(0, v)); if (c !== v || el.value === "") { el.value = c; el.dispatchEvent(new Event("input", { bubbles: true })); } });
  });

  /* 2. each line is rounded to the satang, so the lines always add up to the total (screen, print, LINE, Epicor) */
  wrap("getOrderedCartItems", function (f) { return function () {
    return f().map(function (x) { x.lineTotal = R2(x.price * (1 - x.disc / 100) * x.qty); x.discPrice = x.lineTotal / x.qty; return x; });
  }; });

  /* 3. an Epicor file or an old order fills "cart" only: give the cart lines their quantities, drop lines that are gone */
  function repair() {
    var sum = {}; cartDisplay.forEach(function (s) { if (s.kind === "cart") sum[s.id] = (sum[s.id] || 0) + (s.qty > 0 ? s.qty : NaN); });
    var seen = {};
    cartDisplay = cartDisplay.filter(function (s) {
      if (s.kind !== "cart") return true; if (!(cart[s.id] > 0)) return false;
      if (sum[s.id] !== cart[s.id]) { if (seen[s.id]) return false; s.qty = cart[s.id]; }
      return seen[s.id] = true;
    });
    Object.keys(cart).forEach(function (k) { if (!seen[k] && cart[k] > 0) cartDisplay.push({ kind: "cart", id: +k, qty: cart[k] }); });
  }
  wrap("renderProducts", function (f) { return function () { repair(); return f.apply(this, arguments); }; });
  wrap("updateCartPanel", function (f) { return function () {
    repair(); var r = f.apply(this, arguments);
    if (!cartDisplay.length) try {   // the bundle does not save an empty cart: the last removed line came back after a reload
      var d = JSON.parse(localStorage.getItem("arrow_ppr_draft")); if (d) { d.cart = {}; d.cartDisplay = []; localStorage.setItem("arrow_ppr_draft", JSON.stringify(d)); }
    } catch (e) {}
    return r;
  }; });
  wrap("editHistoryRecord", function (f) { return function () { var r = f.apply(this, arguments); updateCartPanel(); return r; }; });

  /* 4. Epicor: the same part on two lines is added up when a file is opened; saved totals use the rounded lines */
  var reading = false;
  function xl() {
    if (!window.XLSX || XLSX.__w) return; XLSX.__w = true;
    var j = XLSX.utils.sheet_to_json, a = XLSX.utils.aoa_to_sheet;
    XLSX.utils.sheet_to_json = function () {
      var rows = j.apply(this, arguments); if (!reading) return rows; reading = false;
      var at = {}; return rows.filter(function (r, i) {
        var k = i && r && r[1] ? String(r[1]).trim() : ""; if (!k) return true;
        if (at[k]) { at[k][6] = (parseFloat(at[k][6]) || 0) + (parseFloat(r[6]) || 0); return false; } at[k] = r; return true;
      });
    };
    XLSX.utils.aoa_to_sheet = function (rows) {
      if (rows[0] && rows[0].length === 80) { var L = {}; getOrderedCartItems().forEach(function (x) { L[x.partnum] = x; });
        rows.slice(1).forEach(function (r) { var x = L[r[1]]; if (x) { r[73] = r[76] = x.lineTotal; r[13] = R2(r[38] - x.lineTotal); } }); }
      return a.apply(this, arguments);
    };
  }
  wrap("importEpicorList", function (f) { return function () { xl(); reading = true; return f.apply(this, arguments); }; });
  wrap("exportEpicorList", function (f) { return function () { xl(); return f.apply(this, arguments); }; });

  /* 5. delivery date: keep the date the customer picked; the default is 7 days ahead in local time */
  var dd = $("f-delivery-date"), picked = false, iso = function (d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  dd.addEventListener("change", function () { picked = !!dd.value; });
  wrap("openOrderModal", function (f) { return function () {
    var v = dd.value, r; $("order-modal").style.display = "";   // opening an Epicor file hides the form for good otherwise
    r = f.apply(this, arguments); var t = new Date(), n = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 7);
    dd.min = iso(t); dd.value = picked && v >= iso(t) ? v : iso(n); return r;
  }; });

  /* 6. printed order: what the customer types is text, not HTML; the total before discount is shown above the discount (the lines are net prices) */
  function frame() {   // pop-up blocked (LINE, some phones): print from a hidden frame instead
    var f = $("w-print"); if (f) f.remove(); f = document.createElement("iframe"); f.id = "w-print"; f.title = "print";
    f.style.cssText = "position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0"; document.body.appendChild(f); return f.contentWindow;
  }
  wrap("printOrder", function (f) { return function () {
    var F = ["f-name", "f-company", "f-phone", "f-address", "f-note"].map($), old = F.map(function (e) { return e.value; }), o = window.open;
    var sub = getOrderedCartItems().reduce(function (t, x) { return t + x.price * x.qty; }, 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    F.forEach(function (e) { e.value = e.value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); });
    window.open = function () {
      var w = o.apply(window, arguments) || frame(), d = w.document, wr = d.write.bind(d);
      d.write = function (h) { wr(h.replace(/(<tr><td colspan="6"[^>]*>)ส่วนลด(<\/td>)/, function (m, a, z) { return a + "ราคาก่อนส่วนลด" + z + '<td style="text-align:right">' + sub + "</td></tr>" + m; })); };
      return w;
    };
    try { return f.apply(this, arguments); } finally { window.open = o; F.forEach(function (e, i) { e.value = old[i]; }); }
  }; });

  /* 7. pasted / scanned order lists: the list reader skipped the customer details (and kept those of the previous document) */
  wrap("ocrParseText", function (f) { return function () {
    var ids = ["name", "phone", "company", "address"], el = function (k) { return $("ocr-f-" + k); };
    ids.forEach(function (k) { el(k).value = ""; });
    var r = f.apply(this, arguments); if (ids.some(function (k) { return el(k).value; })) return r;
    var t = $("ocr-text").value, L = t.split(/[\r\n]+/), own = /แอร์โรว์|arrow\s*syndicate|bearing|แบริ่ง|สุขุมวิท\s*107/i, m;
    if ((m = t.match(/(?:ติดต่อ|ผู้สั่งซื้อ|ผู้ซื้อ|ลูกค้า|ชื่อ)[:\s]+([^\n\r,]+)/))) el("name").value = m[1].replace(/\s+(?:โทร|tel).*$/i, "").trim().slice(0, 40);
    if ((m = t.match(/(?:โทร|tel)[^\d\n\r]{0,12}(\d[\d -]{7,})/i) || t.match(/(?:^|[^A-Za-z\d])(0\d{1,2}[ -]?\d{3,4}[ -]?\d{3,4})(?![A-Za-z\d])/))) el("phone").value = m[1].replace(/[ -]/g, "");
    L.forEach(function (x) {
      if (own.test(x)) return;
      if (!el("company").value && (m = x.match(/บริษัท[^,]{3,}จำกัด[^,]*/))) el("company").value = m[0].trim().slice(0, 80);
      if (!el("address").value && /หมู่|ถนน|ซอย|แขวง|เขต|ตำบล|อำเภอ|จังหวัด/.test(x)) el("address").value = x.trim();
    });
    return r;
  }; });

  if (cartDisplay.length) updateCartPanel();   // a cart saved before these corrections
})();
