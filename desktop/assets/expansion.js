/* Expansion page — UI only; every number comes from PPR.expansion() in calc.js */
(function () {
  const $ = id => document.getElementById(id), P = PPR, { fmt, fmtS, esc } = P;
  const S = Object.assign({ a: 0.15, d: 160, L: "35", tw: "7", ti: "30", th: "25", name: "" }, P.store.get("arrow_web_exp", {}));
  let list = P.store.get("arrow_web_segments", []); if (!Array.isArray(list)) list = [];
  const calc = s => P.expansion(+s.a, parseFloat(s.L) > 0 ? parseFloat(s.L) : NaN, parseFloat(s.tw), parseFloat(s.ti), +s.d);
  const th = () => { const t = parseFloat(S.th); return t > 0 ? t : 25; };
  const lev = m => m >= th() ? ["bad", L("Compensate", "ต้องชดเชย")] : m >= 10 ? ["warn", L("Consider it", "พิจารณา")] : ["ok", L("Small", "น้อย")];
  const pipe = d => `<path d="${d}" fill="none" stroke="#0d7a35" stroke-width="15" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#1fae52" stroke-width="11" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#8fdca9" stroke-width="2.5" stroke-linejoin="round" transform="translate(-1.5 -3)" opacity=".8"/>`;
  const fp = (x, y, v) => `<rect x="${x - (v ? 13 : 4)}" y="${y - (v ? 4 : 13)}" width="${v ? 26 : 8}" height="${v ? 8 : 26}" rx="2" fill="#1d1d1f"/>`;
  const dim = (a, b, c, d) => { const g = Math.atan2(d - b, c - a), h = (x, y, r) => `<path d="M${x} ${y}L${x + 7 * Math.cos(r + .4)} ${y + 7 * Math.sin(r + .4)}M${x} ${y}L${x + 7 * Math.cos(r - .4)} ${y + 7 * Math.sin(r - .4)}"/>`; return `<g stroke="#e1251b" stroke-width="1.4" fill="none"><path d="M${a} ${b}L${c} ${d}"/>${h(a, b, g)}${h(c, d, g + Math.PI)}</g>`; };
  const lab = (x, y, t, an) => `<text x="${x}" y="${y}" text-anchor="${an || "middle"}" font-size="12.5" font-weight="600" fill="#1d1d1f">${t}</text>`;
  const F1 = c => pipe("M18 60H226Q250 60 250 84V160") + fp(34, 60) + fp(250, 164, 1) + dim(206, 34, 262, 34) + lab(234, 24, `ΔL ${fmtS(c.dl)}`) + dim(278, 84, 278, 160) + lab(286, 118, "L_BS", "start") + lab(286, 135, fmt(c.lbs, 0) + " mm", "start") + lab(126, 92, `L ${fmt(c.L, 1)} m`);
  const loop = (c, lbs, pre) => pipe(pre ? "M8 48H96Q108 48 111 60L130 134Q133 146 145 146H195Q207 146 210 134L229 60Q232 48 244 48H332" : "M8 48H102Q118 48 118 64V130Q118 146 134 146H206Q222 146 222 130V64Q222 48 238 48H332") + fp(24, 48) + fp(316, 48) + fp(170, 146) + dim(70, 22, 108, 22) + dim(232, 22, 270, 22) + lab(89, 14, fmtS(c.dlel)) + lab(251, 14, fmtS(c.dlel)) + dim(92, 62, 92, 146) + lab(84, 100, "L_BS", "end") + lab(84, 117, fmt(lbs, 0) + " mm", "end") + dim(118, 168, 222, 168) + lab(170, 185, `Amin ${fmt(c.amin, 0)} mm`);
  const row = (k, f, v, u, b) => `<div class="r"><span class="k">${k}<small>${f}</small></span><span class="v${b ? " big" : ""}">${v}<small>${u}</small></span></div>`;
  function inputs() {
    [...$("grade").children].forEach(b => b.classList.toggle("on", +b.dataset.v === +S.a));
    $("sizes").innerHTML = P.EOD.map(o => `<button type="button" class="chip${o === +S.d ? " on" : ""}" data-v="${o}"><b>ø${o}</b><span>${P.INCH[o]}</span></button>`).join("");
    ["L", "tw", "ti", "th", "name"].forEach(i => $(i).value = S[i]);
  }
  function render() {
    P.store.set("arrow_web_exp", S);
    const c = calc(S), ok = isFinite(c.dl), v = lev(c.mag), way = c.dl < 0 ? L("The pipe gets shorter", "ท่อหดสั้นลง") : c.dl > 0 ? L("The pipe gets longer", "ท่อยืดยาวขึ้น") : L("The length does not change", "ความยาวไม่เปลี่ยน");
    $("big").innerHTML = ok ? `<span class="tag ${v[0]}">${v[1]}</span><div class="bigv" style="margin-top:14px">${fmtS(c.dl)}<small>mm</small></div><p class="muted" style="margin:10px 0 0">${way} · ΔT ${fmtS(c.dt)} K</p>` : `<p class="muted">${L("Enter the length and both temperatures.", "ใส่ความยาวและอุณหภูมิทั้งสองค่า")}</p>`;
    const msg = { bad: [L("Compensation is needed", "ต้องทำจุดชดเชย"), L(`Movement is over your ${fmt(th(), 0)} mm limit. Choose one of the three methods below.`, `ท่อขยับเกินเกณฑ์ ${fmt(th(), 0)} มม. เลือกหนึ่งใน 3 วิธีด้านล่าง`)], warn: [L("Check the bends", "ตรวจมุมท่อ"), L("Make sure the nearest bend is long enough to take up L_BS.", "ดูว่ามุมท่อใกล้สุดยาวพอสำหรับ L_BS หรือไม่")], ok: [L("Movement is small", "ท่อขยับน้อย"), L("Sliding supports and normal bends usually absorb it.", "sliding support และมุมท่อปกติมักรับได้")] }[v[0]];
    const hot = Math.max(c.tw, c.ti), limit = hot > 95 ? [L("Over 95 °C", "เกิน 95 °C"), L("ARROW PP-R is made for water up to 95 °C.", "ท่อ ARROW PP-R ใช้ได้ไม่เกิน 95 °C")] : hot > 60 && +S.a > .1 ? [L("Use SDR 6 above 60 °C", "น้ำเกิน 60 °C ต้องใช้ SDR 6"), L("SDR 11 / PN 10 is made for 3–60 °C.", "SDR 11 / PN 10 ใช้ได้ที่ 3–60 °C")] : null;
    $("status").innerHTML = ok ? `<div class="alert ${v[0]}"><div><b>${msg[0]}</b>${msg[1]}</div></div>` + (limit ? `<div class="alert ${hot > 95 ? "bad" : "warn"}" style="margin-top:12px"><div><b>${limit[0]}</b>${limit[1]}</div></div>` : "") : "";
    const BS = L("Bend leg length", "ความยาวขาโค้ง"), LL = L("Loop leg length", "ความยาวขา loop"), W = L("Loop width", "ความกว้าง loop");
    $("f1").innerHTML = ok ? F1(c) : ""; $("f2").innerHTML = ok ? loop(c, c.lbsl) : ""; $("f3").innerHTML = ok ? loop(c, c.lbsp, 1) : "";
    $("k1").innerHTML = row(L("Movement", "ระยะยืดหรือหด"), "ΔL = α·L·ΔT", fmtS(c.dl), "mm") + row(BS, "L_BS = 15·√(d·ΔL)", fmt(c.lbs, 0), "mm", 1);
    $("k2").innerHTML = row(L("Movement per side", "ระยะต่อข้าง"), "ΔL / 2, " + L("loop in the middle of the run", "วาง loop กลางช่วงท่อ"), fmtS(c.dlel), "mm") + row(W, "Amin = ΔL + 150, " + L("at least 300", "ขั้นต่ำ 300"), fmt(c.amin, 0), "mm") + row(LL, "L_BS = 15·√(d·ΔL/2)", fmt(c.lbsl, 0), "mm", 1);
    $("k3").innerHTML = row(W, L("same as method 2", "เท่ากับวิธีที่ 2"), fmt(c.amin, 0), "mm") + row(LL, "L_BS = 15·√(d·ΔL/4)", fmt(c.lbsp, 0), "mm", 1);
    $("listP").hidden = !list.length;
    $("list").innerHTML = `<tr><th>${L("Section", "ช่วงท่อ")}</th><th>${L("Size", "ขนาด")}</th><th>L m</th><th>ΔT K</th><th>ΔL mm</th><th>L_BS ${L("bend", "ขาโค้ง")}</th><th>L_BS loop</th><th class="noprint"></th></tr>` + list.map((s, i) => { const x = calc(s); return `<tr><td><b>${esc(s.name || L("Section ", "ช่วงที่ ") + (i + 1))}</b></td><td>ø${esc(s.d)}</td><td>${fmt(x.L, 1)}</td><td>${fmtS(x.dt)}</td><td>${fmtS(x.dl)}</td><td>${fmt(x.lbs, 0)}</td><td>${fmt(x.lbsl, 0)}</td><td class="noprint"><button class="btn sm" data-del="${i}">${L("Remove", "ลบ")}</button></td></tr>`; }).join("");
  }
  $("grade").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (b) { S.a = +b.dataset.v; inputs(); render(); } });
  $("sizes").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (b) { S.d = +b.dataset.v; inputs(); render(); } });
  ["L", "tw", "ti", "th", "name"].forEach(i => $(i).addEventListener("input", e => { S[i] = e.target.value; render(); }));
  $("save").addEventListener("click", () => { if (!isFinite(calc(S).dl)) return toast(L("Enter the length and temperatures first", "ใส่ความยาวและอุณหภูมิก่อน")); list.push({ a: S.a, d: S.d, L: S.L, tw: S.tw, ti: S.ti, name: S.name }); P.store.set("arrow_web_segments", list); S.name = ""; inputs(); render(); toast(L("Section saved", "บันทึกแล้ว")); });
  $("list").addEventListener("click", e => { const b = e.target.closest("[data-del]"); if (b) { list.splice(+b.dataset.del, 1); P.store.set("arrow_web_segments", list); render(); } });
  inputs(); document.addEventListener("langchange", render);
})();
