/* Website only (the app does not have this file). Added to the order module by tools/sync_from_app.py.
   1. sends the order to LINE @arrowppr or to the sales e-mail   2. shows the whole screen in English when the site is in English */
(function () {
  "use strict";
  var LINE_ID = "@arrowppr", MAIL = "sales@arrowpipe.com", lang = "th";
  var $ = function (i) { return document.getElementById(i); }, L = function (en, th) { return lang === "en" ? en : th; };

  /* ── English ─────────────────────────────────────────────────── */
  var N = { nik: "nickel plated", br: "brass" };
  var D = {
    "ท่อ PP-R": "PP-R pipe", "ข้อต่อ PP-R": "PP-R fittings", "ข้อต่อทองเหลือง": "Brass fittings", "ข้อต่อนิกเกิล": "Nickel fittings", "วาล์ว": "Valves", "แฟลนจ์": "Flanges", "อุปกรณ์ช่าง": "Tools",
    "ท่อ": "Pipe", "ข้อต่อ": "Fittings", "ทองเหลือง": "Brass", "นิกเกิล": "Nickel", "หน้าจาน": "Flanges", "เครื่องมือ": "Tools",
    "เส้น": "length", "ชิ้น": "pc", "ตัว": "pc", "ชุด": "set", "หัว": "head", "มาตรฐาน": "Standard",
    "ท่อ PP-R PN10 (SDR11)": "PP-R pipe PN10 (SDR11)", "ท่อ PP-R PN20 (SDR6)": "PP-R pipe PN20 (SDR6)", "ท่อ PP-R Fiber Composite PN20": "PP-R Fiber Composite pipe PN20",
    "สามทาง (Tee)": "Tee", "ข้อต่อตรง (Coupling)": "Coupling", "ข้อต่อลด (Reducer)": "Reducer", "ฝาอุดปลายท่อ (End Cap)": "End cap", "สามทางลด (Reducing Tee)": "Reducing tee",
    "ข้องอ 45° (Elbow 45)": "Elbow 45°", "ข้องอ 90° (Elbow 90)": "Elbow 90°", "ยูเนี่ยนพลาสติก (Plastic Union)": "Plastic union", "คลิปก้ามปูสั้น (Small Clip)": "Small clip", "ข้องอลด (Reducing Elbow)": "Reducing elbow",
    "ปลั๊กอุด (Plug)": "Thread plug", "ข้อต่อสี่ทาง (Cross)": "Cross", "ข้อต่อครอส (Bridge)": "Bridge (cross fitting)",
    "หัวก็อกผสมข้องอเกลียวใน (ชุบนิกเกิล)": "Double female elbow with plate (nickel plated)", "หัวก็อกผสมข้องอเกลียวใน (ทองเหลือง)": "Double female elbow with plate (brass)",
    "ข้อต่อยูเนี่ยน โลหะ+พลาสติก (ชุบนิกเกิล)": "Metal and plastic union (nickel plated)",
    "เครื่องเชื่อมพร้อมหัวเชื่อม (Welding Machine)": "Welding machine with heads", "หัวเชื่อม (Welding Die)": "Welding head", "หัวแท่งซ่อม (Repairing Stick Mold)": "Repairing stick mold", "กรรไกร / เครื่องตัดท่อ (Cutter)": "Pipe cutter",
    "แท่งซ่อมพีพีอาร์ (Repairing Stick)": "Repairing stick", "แผ่นวัดระยะ (Marker)": "Depth marker", "ARROW 160 อุปกรณ์จับท่อ PP-R": "ARROW 160 pipe clamp",
    "สต็อปวาล์ว (Stop Valve)": "Stop valve", "บอลวาล์วยูเนี่ยน (Double Union Ball Valve)": "Double union ball valve", "บอลวาล์วเกลียวนอก (Male Threaded Ball Valve)": "Male threaded ball valve", "บอลวาล์วเกลียวใน (Female Threaded Ball Valve)": "Female threaded ball valve",
    "ตัวแปลงหน้าจาน (Flange Socket)": "Flange adaptor", "หน้าจานเหล็ก ANSI 150P (Flange)": "Steel flange ANSI 150P", "หน้าจานเหล็ก PN16 (Flange)": "Steel flange PN16", "หน้าจานเหล็ก JIS 10K (Flange)": "Steel flange JIS 10K",
    "สินค้าพร้อมกล่องและอุปกรณ์": "Comes with case and accessories", "สินค้า/ขนาดใหม่ (NEW)": "New product or size",
    "สินค้า/ขนาดใหม่ (NEW) / ขนาด D200-315 มม. โปรดติดต่อผู้จัดจำหน่ายหรือผู้แทนฝ่ายขาย": "New size. For D200–315 mm, contact your distributor or sales representative",
    "สินค้า/ขนาดใหม่ (NEW) / ตารางนี้ติดป้าย ราคาเดิม ในต้นฉบับ (ยังไม่ปรับราคา)": "New product or size. The price list marks this table as unchanged price",
    "ย้อนกลับ": "Back", "ล้าง": "Clear", "สแกนใบสั่ง": "Scan an order", "รถเข็น": "Cart", "ประวัติ": "History", "บัญชี": "Account", "ยกเลิก": "Cancel", "ปิด": "Close", "ลบ": "Remove", "ลด": "Less", "เพิ่ม": "More",
    "ค้นหา ชื่อ / ขนาด / รหัส": "Search name, size or part number", "ท่อและข้อต่อ สั่งได้ทุกขนาด": "Pipe and fittings in every size", "ทั้งหมด": "All", "หมวดหมู่": "Categories", "ดูทั้งหมด": "See all", "ใหม่": "New",
    "ผลการค้นหา": "Results", "ลองพิมพ์ขนาด เช่น “20” หรือชื่อ เช่น “ข้องอ”": "Try a size such as “20” or a name such as “elbow”", "ขนาด": "Size", "จำนวน": "Quantity", "หรือ": "or", "เมตร": "m",
    "ในรถเข็นแล้ว": "Already in the cart", "ราคาทุกขนาด": "Price of every size", "รายละเอียด": "Details", "หมวด": "Category", "หน่วยขาย": "Sold by", "ความยาว": "Length", "4 เมตร / เส้น": "4 m / length", "ชื่อสินค้า (EN)": "Product name",
    "รถเข็นยังว่างอยู่": "Your cart is empty", "เลือกสินค้าแล้วกด “ใส่รถเข็น”": "Choose a product and add it to the cart", "ไปเลือกสินค้า": "Browse products", "เปิดไฟล์ Epicor Excel": "Open an Epicor Excel file", "รถเข็นของฉัน": "My cart",
    "อ่านไม่ออก — ต้องเลือกสินค้า": "Could not read this line. Choose a product", "เลือกสินค้า": "Choose product", "สินค้า": "Product", "ราคาต่อหน่วย": "Unit price", "ราคารวม": "Subtotal", "ส่วนลด": "Discount", "ยอดสุทธิ": "Total", "ยอดสุทธิ:": "Total:",
    "พิมพ์ / PDF": "Print / PDF", "ดาวน์โหลด Epicor": "Download Epicor", "เปิดไฟล์ Epicor": "Open Epicor file", "ล้างรถเข็น": "Empty cart", "ใส่รถเข็น": "Add to cart", "เพิ่มไปยังรถเข็น": "Add to cart", "สั่งเลย": "Order now", "เลือกขนาด": "Choose size", "เลือกสินค้านี้": "Choose this product",
    "รวมทั้งหมด": "Total", "รวม": "Total", "เปลี่ยนเป็นขนาดนี้": "Change to this size", "เลือกขนาดเพื่อดูราคาและรหัสสินค้า": "Choose a size to see the price and part number", "เลือกขนาดก่อน": "Choose a size first", "เลือกสินค้าแทน": "Choose a replacement for",
    "ท่อยาว 4 เมตร/เส้น — ใส่เป็นเมตรแล้วปัดขึ้นเป็นเส้นให้": "Pipe comes in 4 m lengths. Enter metres and we round up to full lengths", "เพิ่มลงรถเข็นแล้ว": "Added to cart", "ยังไม่ได้ใส่ — แตะเพื่อกำหนด": "None set. Click to enter", "เสร็จ": "Done",
    "ลบสินค้านี้ออกจากรถเข็น?": "Remove this item from the cart?", "ชื่อโครงการ (ถ้ายังไม่มีให้ว่างไว้)": "Project name (leave empty if there is none)", "ยังไม่มีรายการสินค้า": "No items yet",
    "ชื่อผู้สั่งซื้อ *": "Name *", "ชื่อ-นามสกุล": "Full name", "บริษัท / ร้านค้า": "Company or shop", "ชื่อบริษัท": "Company name", "โทรศัพท์ *": "Phone *", "วันที่ต้องการรับสินค้า": "Delivery date", "ที่อยู่จัดส่ง": "Delivery address",
    "บ้านเลขที่ ถนน แขวง/ตำบล เขต/อำเภอ จังหวัด รหัสไปรษณีย์": "Number, road, district, province, postcode", "หมายเหตุ": "Note", "หมายเหตุเพิ่มเติม": "Anything else we should know", "รายการสินค้าที่สั่งซื้อ": "Items", "🏭 ส่งออก Epicor (ลากเข้า ERP)": "Export to Epicor",
    "📡 ข้อมูลซิงค์จาก Google Sheets — แสดงผลทุกเครื่องที่ใช้งาน": "Synced with Google Sheets", "ยังไม่มีประวัติการเสนอ": "No history yet", "กด 💾 บันทึก ในหน้าสั่งซื้อเพื่อบันทึกข้อมูล": "Saved orders appear here", "ลบประวัตินี้ออก?": "Remove this record?",
    "ก่อน VAT": "Before VAT", "รวม VAT": "Including VAT", "ยอดรวม": "Total", "ราคา/หน่วย": "Unit price", "รายการ": "Item", "ใบเสนอราคา": "Quotation", "✏️ แก้ไข": "Edit", "🗑 ลบ": "Delete", "ไม่มีรายละเอียด": "No details",
    "ใบสั่งซื้อสินค้า": "Purchase order", "ราคาก่อนส่วนลด": "Before discount", "📄 สร้างใบสั่งซื้อ": "Create order", "บริษัท แอร์โรว์ ซินดิเคท จำกัด (มหาชน)": "Arrow Syndicate Public Company Limited", "ผู้รับคำสั่งซื้อ": "Received by", "ผู้สั่งซื้อ": "Ordered by", "รวม (บาท)": "Total (baht)", "รายการสินค้า": "Item", "หน่วย": "Unit", "หมายเหตุ:": "Note:", "โทรศัพท์": "Phone",
    "สั่งซื้อ": "Order", "เข้าสู่ระบบ": "Sign in", "ออกจากระบบ": "Sign out", "เปลี่ยนรหัสผ่าน": "Change password", "พนักงาน": "Staff", "ผู้ดูแลระบบ": "Admin", "ตัวแทนจำหน่าย": "Dealer", "ทีมงาน Arrow": "Arrow team", "ราคาล่าสุด": "Latest prices",
    "🔄 รีเฟรช": "Refresh", "⏳ กำลังโหลดประวัติ...": "Loading history…", "ยังไม่มีประวัติการสั่งซื้อ": "No orders yet"
  };
  var U = { "เส้น": "length", "ชิ้น": "pc", "ตัว": "pc", "ชุด": "set", "หัว": "head" }, un = function (t) { return U[t] || t; }, G = "(เส้น|ชิ้น|ตัว|ชุด|หัว)";
  var FIT = { "ข้อต่อ": "coupling", "ข้องอ": "elbow", "สามทาง": "tee", "ยูเนี่ยน": "union" };
  /* patterns for text that carries numbers or names */
  var MO = "มกราคม กุมภาพันธ์ มีนาคม เมษายน พฤษภาคม มิถุนายน กรกฎาคม สิงหาคม กันยายน ตุลาคม พฤศจิกายน ธันวาคม".split(" "), ME = "January February March April May June July August September October November December".split(" ");
  var R = [
    [/^(วันที่|กำหนดส่ง): (\d+) (\S+) (25\d\d)$/, function (m, a, d, mo, y) { return (a === "วันที่" ? "Date: " : "Delivery: ") + d + " " + (ME[MO.indexOf(mo)] || mo) + " " + (y - 543); }],
    [/^เลขที่: (.+)$/, "No. $1"], [/^ผู้สั่งซื้อ \((.*)\)$/, "Ordered by ($1)"],
    [/^(ข้อต่อ|ข้องอ|สามทาง|ยูเนี่ยน)เกลียว(นอก|ใน)(ติดผนัง)? \((ชุบนิกเกิล|ทองเหลือง)\)$/, function (m, a, b, c, d) { return (b === "นอก" ? "Male" : "Female") + " threaded " + FIT[a] + (c ? " with plate" : "") + " (" + (d === "ทองเหลือง" ? N.br : N.nik) + ")"; }],
    [/^(?:ตรง (\d+) จาก )?(\d+) ขนาด · (?:ราคาต่อ)?(.+)$/, function (m, a, b, c) { return (a ? a + " of " : "") + b + (b === "1" && !a ? " size" : " sizes") + " · per " + un(c); }],
    [/^(.+) · (\d+) ขนาด · ราคาต่อ(.+)$/, function (m, a, b, c) { return ex(a) + " · " + b + (b === "1" ? " size" : " sizes") + " · per " + un(c); }],
    [/^(\d+) สินค้า · (\d+) ขนาด$/, "$1 products · $2 sizes"], [/^([\d,]+) รายการ$/, "$1 items"], [/^(\d+) ตัวเลือก$/, "$1 options"],
    [/^มี (\d+) รายการที่ยังต้องเลือกสินค้า$/, "$1 lines still need a product"], [/^สั่งสินค้า \((\d+)\)$/, "Order ($1)"], [/^ประหยัด (.+)$/, "You save $1"], [/^ลด ([\d.]+)%$/, "$1% off"],
    [/^ราคา ([\d/]+)$/, function (m, d) { return "Prices " + d.replace(/(25\d\d)$/, function (y) { return y - 543; }); }],
    [/^รหัส (\S+) · (?:ราคา)?ต่อ(.+)$/, function (m, a, b) { return "Part no. " + a + " · per " + un(b); }],
    [new RegExp("^× ([\\d,]+) " + G + "$"), function (m, a, b) { return "× " + a + " " + un(b); }], [new RegExp("^([\\d,]+) " + G + "$"), function (m, a, b) { return a + " " + un(b); }],
    [new RegExp("^" + G + "ละ (.+)$"), function (m, a, b) { return b + " per " + un(a); }], [new RegExp("^" + G + " · รวม$"), function (m, a) { return "per " + un(a) + " · total"; }],
    [/^เปลี่ยนเป็น (.+) แล้ว$/, "Changed to $1"], [/^ไม่พบ “(.*)”$/, "Nothing found for “$1”"], [/^([\d,.]+) บาท$/, "฿$1"], [/^บาท \/ (.+)$/, function (m, a) { return "baht / " + un(a); }],
    [/^🏭 ดาวน์โหลด (\S+) — .+$/, "Downloaded $1. Drag it onto the Quote Line List in the ERP"], [/^(ท่อ|ข้อต่อ|เครื่องมือ|หน้าจาน) ([\d.]+%?)(.*)$/, function (m, a, b, c) { return D[a] + " " + b + c.replace(/ท่อ|ข้อต่อ|เครื่องมือ|หน้าจาน/g, function (x) { return D[x]; }); }]
  ];
  var TH = /[\u0E00-\u0E7F]/;
  function ex(t) { return Object.prototype.hasOwnProperty.call(D, t) ? D[t] : t; }
  function tr(s) {
    var t = String(s).trim(); if (!TH.test(t)) return s;
    var o = ex(t.replace(/\s+/g, " "));
    if (o === t) for (var i = 0; i < R.length; i++) if (R[i][0].test(t)) { o = t.replace(R[i][0], R[i][1]); break; }
    return o === t ? s : String(s).replace(t, function () { return o; });
  }
  var AT = ["placeholder", "aria-label", "title"], done = [];
  function text(n) { var d = n.data; if (d === n._en || !TH.test(d)) return; var e = tr(d); if (e === d) return; n._th = d; n._en = e; n.data = e; done.push(n); }
  function attrs(el) { AT.forEach(function (a) { var v = el.getAttribute(a); if (!v || !TH.test(v)) return; var e = tr(v); if (e !== v) { (el._a = el._a || {})[a] = [v, e]; el.setAttribute(a, e); done.push(el); } }); }
  function walk(r) {
    if (r.nodeType === 3) { text(r); return; } if (r.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(r.nodeName)) { if (r.nodeName === "TEXTAREA") attrs(r); return; }
    attrs(r); for (var c = r.firstChild; c; c = c.nextSibling) walk(c);
  }
  var mo = new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === "childList") m.addedNodes.forEach(walk); else if (m.type === "characterData") text(m.target); else attrs(m.target); }); });
  function setLang(l) {
    if (l === lang) return; lang = l; document.documentElement.lang = l;
    if (l === "en") { walk(document.body); mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: AT }); }
    else {
      mo.disconnect();
      done.forEach(function (n) { if (n.nodeType === 3) { if (n.data === n._en) n.data = n._th; n._en = null; } else if (n._a) { for (var a in n._a) if (n.getAttribute(a) === n._a[a][1]) n.setAttribute(a, n._a[a][0]); n._a = null; } });
      done = [];
    }
    panel(); 
  }
  ["confirm", "prompt"].forEach(function (k) { var f = window[k]; window[k] = function (m, d) { return f.call(window, lang === "en" ? tr(m) : m, d); }; });

  /* the printed order is written into a new window: translate the text between the tags on the way */
  function frame() {   // pop-up blocked (LINE, some phones): print from a hidden frame instead
    var f = $("w-print"); if (f) f.remove(); f = document.createElement("iframe"); f.id = "w-print"; f.title = "print";
    f.style.cssText = "position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0"; document.body.appendChild(f); return f.contentWindow;
  }
  var print0 = window.printOrder; window.printOrder = function () {
    var sub = getOrderedCartItems().reduce(function (t, x) { return t + x.price * x.qty; }, 0);   // eslint-disable-line no-undef
    var o = window.open; window.open = function () {
      var w = o.apply(window, arguments) || frame(); if (w) { var d = w.document, wr = d.write.bind(d); d.write = function (h) {
        /* the lines are net prices, so show the total before discount above the discount row */
        if (sub) h = h.replace(/(<tr><td colspan="6"[^>]*>)ส่วนลด(<\/td>)/, function (m, a, z) { return a + "ราคาก่อนส่วนลด" + z + '<td style="text-align:right">' + n2(sub) + "</td></tr>" + m; });
        h = h.replace(/>ยอดสุทธิ<\/td>/g, "><span>ยอดสุทธิ</span> <small>" + L("(excl. 7% VAT)", "(ยังไม่รวม VAT 7%)") + "</small></td>"); if (lang !== "en") return wr(h);
        wr(h.replace(/>([^<>]*[\u0E00-\u0E7F][^<>]*)</g, function (m, t) { return ">" + tr(t) + "<"; })); }; } return w;
    };
    try { return print0.apply(this, arguments); } finally { window.open = o; }
  };

  /* ── send the order ──────────────────────────────────────────── */
  var n2 = function (v) { return (Math.round(v * 100) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var val = function (i) { return $(i).value.trim(); };
  function orderText() {
    var it = getOrderedCartItems(), sub = 0, net = 0, o = [];   // eslint-disable-line no-undef
    o.push(L("ARROW PP-R order", "ใบสั่งซื้อ ARROW PP-R"), L("Date: ", "วันที่: ") + new Date().toLocaleDateString(L("en-GB", "th-TH"), { day: "numeric", month: "long", year: "numeric" }));
    o.push(L("Name: ", "ชื่อ: ") + val("f-name")); if (val("f-company")) o.push(L("Company: ", "บริษัท: ") + val("f-company"));
    o.push(L("Phone: ", "โทร: ") + val("f-phone")); if (val("f-address")) o.push(L("Deliver to: ", "จัดส่ง: ") + val("f-address"));
    if (val("f-delivery-date")) o.push(L("Delivery date: ", "วันที่รับสินค้า: ") + new Date(val("f-delivery-date") + "T12:00").toLocaleDateString(L("en-GB", "th-TH"), { day: "numeric", month: "long", year: "numeric" }));
    if (val("f-note")) o.push(L("Note: ", "หมายเหตุ: ") + val("f-note"));
    o.push("");
    it.forEach(function (x, i) { sub += x.price * x.qty; net += x.lineTotal; o.push((i + 1) + ". " + x.desc, "   " + (x.partnum || "-") + " | " + x.qty + " " + L(un(x.unit), x.unit) + " x " + n2(x.lineTotal / x.qty) + " = " + n2(x.lineTotal)); });
    o.push(""); if (sub - net > .004) o.push(L("Subtotal: ", "ราคารวม: ") + n2(sub), L("Discount: -", "ส่วนลด: -") + n2(sub - net));
    o.push(L("Total: ", "ยอดสุทธิ: ") + n2(net) + L(" baht", " บาท"), L("Prices exclude 7% VAT", "ราคายังไม่รวม VAT 7%")); return o.join("\n");
  }
  function copy(t) {   // works inside an iframe and from a file too
    var a = document.createElement("textarea"), ok = false; a.value = t; a.style.cssText = "position:fixed;top:0;left:0;opacity:0"; document.body.appendChild(a); a.select();
    try { ok = document.execCommand("copy"); } catch (e) {} a.remove();
    if (!ok && navigator.clipboard) navigator.clipboard.writeText(t).catch(function () {}); return ok;
  }
  var box = document.createElement("div"), last = null; box.className = "w-send";
  function check() {
    var bad = ["f-name", "f-phone"].filter(function (i) { var b = !val(i); $(i).classList.toggle("w-bad", b); return b; });
    if (bad.length) { $(bad[0]).focus(); last = "need"; panel(); return false; } return true;
  }
  function panel() {
    var msg = { need: L("Fill in your name and phone number first.", "กรอกชื่อและเบอร์โทรก่อนส่ง"),
      line: L("The order is copied. In the LINE chat with " + LINE_ID + ", paste it (Ctrl+V) and press send.", "คัดลอกใบสั่งซื้อให้แล้ว เปิดแชท LINE " + LINE_ID + " วาง (Ctrl+V) แล้วกดส่ง"),
      lineM: L("LINE opens with the order typed in. Press send there. If the text is missing, paste it: it is already copied.", "LINE จะเปิดพร้อมข้อความใบสั่งซื้อ กดส่งในแชทได้เลย ถ้าไม่มีข้อความขึ้น ให้กดวาง ระบบคัดลอกไว้ให้แล้ว"),
      mail: L("Your mail program opens with the order. Press send there. If it does not open, paste the copied order into an e-mail to " + MAIL + ".", "โปรแกรมอีเมลจะเปิดพร้อมใบสั่งซื้อ กดส่งได้เลย ถ้าไม่เปิด ให้วางใบสั่งซื้อที่คัดลอกไว้ แล้วส่งไปที่ " + MAIL),
      mailL: L("This order is long, so it is copied for you. Paste it (Ctrl+V) into the e-mail and press send.", "ใบสั่งซื้อยาว จึงคัดลอกไว้ให้แล้ว วาง (Ctrl+V) ในอีเมลแล้วกดส่ง"),
      copied: L("Order copied.", "คัดลอกใบสั่งซื้อแล้ว") }[last];
    box.innerHTML = (msg ? '<p class="' + (last === "need" ? "w-err" : "w-ok") + '" role="status">' + msg + "</p>" : "") +
      '<div class="w-row"><button type="button" class="w-line" data-w="line">' + L("Send by LINE ", "ส่งทาง LINE ") + LINE_ID + '</button><button type="button" class="w-mail" data-w="mail">' + L("E-mail the sales team", "ส่งอีเมลฝ่ายขาย") + "</button></div>" +
      '<button type="button" class="w-copy" data-w="copied">' + L("Copy the order as text", "คัดลอกใบสั่งซื้อเป็นข้อความ") + "</button>";
  }
  var phone = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent), id = encodeURIComponent(LINE_ID);
  box.addEventListener("click", function (e) {
    var b = e.target.closest("[data-w]"); if (!b || !check()) return;
    var k = b.getAttribute("data-w"), t = orderText(); copy(t); last = k;
    if (k === "line") { if (phone) last = "lineM"; window.open(phone ? "https://line.me/R/oaMessage/" + id + "/?" + encodeURIComponent(t) : "https://line.me/R/ti/p/" + id, "_blank", "noopener"); }
    if (k === "mail") {
      var s = "?subject=" + encodeURIComponent(L("ARROW PP-R order: ", "สั่งซื้อ ARROW PP-R: ") + (val("f-company") || val("f-name"))), body = "&body=" + encodeURIComponent(t.replace(/\n/g, "\r\n"));
      if ((s + body).length > 1900) { last = "mailL"; body = ""; }   // Windows cuts longer mail links
      var a = document.createElement("a"); a.href = "mailto:" + MAIL + s + body; a.target = "_top"; a.click();
    }
    panel();
  });
  ["f-name", "f-phone"].forEach(function (i) { $(i).addEventListener("input", function () { if (val(i)) $(i).classList.remove("w-bad"); if (last === "need") { last = null; panel(); } }); });
  var foot = document.querySelector("#order-modal .modal-footer"); foot.insertBefore(box, foot.firstChild); panel();
  var open0 = window.openOrderModal; window.openOrderModal = function () { last = null; panel(); return open0.apply(this, arguments); };

  window.addEventListener("message", function (e) { if (e.source === window.parent && e.data && e.data.type === "arrow-lang") setLang(e.data.lang === "en" ? "en" : "th"); });
  $("modal-total").previousElementSibling.classList.add("w-vat");
  window.__orderText = orderText;
})();

/* Corrections to the order module itself. They live here because the original bundle must not be edited. */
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

  /* 6. printed order: what the customer types is text, not HTML */
  wrap("printOrder", function (f) { return function () {
    var F = ["f-name", "f-company", "f-phone", "f-address", "f-note"].map($), old = F.map(function (e) { return e.value; });
    F.forEach(function (e) { e.value = e.value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); });
    try { return f.apply(this, arguments); } finally { F.forEach(function (e, i) { e.value = old[i]; }); }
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
