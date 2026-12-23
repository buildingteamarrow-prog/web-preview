/* Technical data page — values come from techdata.js (generated in the app by tools/build_techdata.py; copy, do not edit) */
(function () {
  const $ = id => document.getElementById(id), D = window.ARROW_TECH, P = PPR, { esc, fmt, INCH } = P;
  const S = Object.assign({ tab: "chem", q: "", svc: "cold", od: 50, hot: 0, out: 0, pod: 50, pl: 20, pi: 0, pipe: "6", sf: 1.5, lt: 60, lp: 10, sod: 32, sti: 35, stw: 65, sl: 20 }, P.store.get("arrow_web_tech", {}));
  const h = location.hash.slice(1); const TABS = ["chem", "life", "support", "ins", "paint"]; if (TABS.includes(h)) S.tab = h;
  const LV = { R: ["ok", "Resistant", "ทนได้"], P: ["warn", "Partly", "บางส่วน"], N: ["bad", "Not resistant", "ไม่ทน"], "-": ["none", "No data", "ไม่มีข้อมูล"] };
  const CONC = { TR: ["technically pure", "สารบริสุทธิ์ทางเทคนิค"], GL: ["saturated solution", "สารละลายอิ่มตัว"], L: ["solution over 10 %", "สารละลาย > 10 %"], VL: ["solution up to 10 %", "สารละลาย ≤ 10 %"], H: ["commercial grade", "ตามการใช้งานทั่วไป"], TA: ["traces", "ปริมาณตกค้าง"], All: ["any concentration", "ทุกความเข้มข้น"], AR: ["residual gas", "ก๊าซตกค้าง"] };
  const norm = s => String(s).toLowerCase().replace(/[\s()\-,./]+/g, ""), ROWS = D.chem.map(r => [r, norm(r[0] + r[4])]);
  const SZ = Object.keys(INCH).map(Number).filter(o => o <= 160), band = (t, o) => t.find(r => o >= r[0] && o <= r[1]), rng = r => r[0] === r[1] ? INCH[r[0]] : `${INCH[r[0]]} – ${INCH[r[1]]}`;
  const chips = (id, a, cur) => $(id).innerHTML = a.map(o => `<button class="chip${o === cur ? " on" : ""}" data-v="${o}"><b>ø${o}</b><span>${INCH[o]}</span></button>`).join("");
  const on = (id, v) => [...$(id).children].forEach(b => b.classList.toggle("on", b.dataset.v === String(v)));
  const row = (k, f, v, u) => `<div class="r"><span class="k">${k}${f ? `<small>${f}</small>` : ""}</span><span class="v">${v}<small>${u || ""}</small></span></div>`;
  function chem() {
    const q = norm(S.q), hit = q ? ROWS.filter(r => r[1].includes(q)) : ROWS;
    $("count").textContent = L(`${hit.length} of ${ROWS.length} entries`, `${hit.length} จาก ${ROWS.length} รายการ`);
    $("chem").innerHTML = hit.length ? `<tr><th>${L("Chemical", "สารเคมี")}</th><th>${L("Concentration", "ความเข้มข้น")}</th><th>20 °C</th><th>60 °C</th><th>100 °C</th></tr>` + hit.map(([r]) => `<tr><td><b>${esc(r[0])}${r[3] ? " †" : ""}</b>${r[4] ? `<span class="in">${esc(r[4])}</span>` : ""}</td><td class="muted">${esc(r[1] || "–")}${CONC[r[1]] ? " · " + L(...CONC[r[1]]) : ""}</td>${[0, 1, 2].map(i => { const v = LV[r[2][i]] || LV["-"]; return `<td><span class="lv ${v[0]}">${L(v[1], v[2])}</span></td>`; }).join("")}</tr>`).join("") : `<tr><td>${L("Nothing found. Try the English name, or ask ARROW.", "ไม่พบ ลองพิมพ์ชื่อภาษาอังกฤษ หรือสอบถาม ARROW")}</td></tr>`;
  }
  function ins() {
    on("svc", S.svc); on("hot", S.hot); on("out", S.out); $("hotR").hidden = S.svc !== "hot"; $("outR").hidden = S.svc !== "cond";
    const sz = S.svc === "cond" ? SZ.filter(o => o <= 110) : SZ; if (!sz.includes(S.od)) S.od = 110; chips("isz", sz, S.od);
    const T = (h, b) => `<table class="t"><tr>${h.map(x => `<th>${x}</th>`).join("")}</tr>${b}</table>`, cur = x => S.od >= x[0] && S.od <= x[1] ? ' class="on"' : "";
    let t, sub, ex = "", tab;
    if (S.svc === "cold") {
      const r = D.chilled.find(x => x[0] === S.od); t = r[3]; sub = L("6 °C water, air at 40 °C and 85 %RH", "น้ำ 6 °C อากาศ 40 °C / 85 %RH");
      ex = row(L("Calculated minimum", "ค่าคำนวณ"), "", r[2].toFixed(1), "mm") + row(L("Insulation surface", "ผิวฉนวน"), L("must stay at or above the 37.0 °C dew point", "ต้องไม่ต่ำกว่าจุดน้ำค้าง 37.0 °C"), r[1].toFixed(1), "°C") + row(L("Steel pipe, same size", "ท่อเหล็กขนาดเดียวกัน"), "", r[5], "mm");
      tab = T([L("Size", "ขนาด"), L("Surface °C", "ผิวฉนวน °C"), "PP-R mm", L("Steel mm", "เหล็ก มม.")], D.chilled.map(x => `<tr${x[0] === S.od ? ' class="on"' : ""}><td><b>ø${x[0]}</b><span class="in">${INCH[x[0]]}</span></td><td>${x[1].toFixed(1)}</td><td><b>${x[3]}</b></td><td>${x[5]}</td></tr>`).join(""));
    } else if (S.svc === "hot") {
      t = band(D.hot, S.od)[2 + S.hot]; sub = L("ASHRAE 90.1, table 7.4 (energy rule)", "ASHRAE 90.1 ตาราง 7.4 (เกณฑ์พลังงาน)");
      ex = `<div class="alert bad" style="margin-top:16px"><div><b>${L("Use SDR 6 / PN 20 for hot water", "น้ำร้อนต้องใช้ท่อ SDR 6 / PN 20")}</b>${L("SDR 11 / PN 10 is only good to 60 °C.", "SDR 11 / PN 10 ใช้ได้ถึง 60 °C")}</div></div>`;
      tab = T([L("Size", "ขนาด"), "41–60 °C", "61–80 °C"], D.hot.map(x => `<tr${cur(x)}><td><b>${rng(x)}</b></td><td>${x[2]} mm</td><td>${x[3]} mm</td></tr>`).join(""));
    } else {
      t = band(D.cond, S.od)[2 + S.out]; sub = L(`Air-conditioner drain, 13 °C water, air at ${S.out ? 38 : 35} °C and 85 %RH`, `ท่อน้ำทิ้งแอร์ น้ำ 13 °C อากาศ ${S.out ? 38 : 35} °C / 85 %RH`);
      tab = T([L("Size", "ขนาด"), L("Indoors", "ในอาคาร"), L("Outdoors", "นอกอาคาร")], D.cond.map(x => `<tr${cur(x)}><td><b>${rng(x)}</b></td><td>${x[2]} mm</td><td>${x[3]} mm</td></tr>`).join(""));
    }
    $("ihero").innerHTML = `<div class="res"><div><span class="flabel">${L("Insulation for", "ฉนวนสำหรับ")} ø${S.od} ${INCH[S.od]}</span><div class="bigv" style="margin-top:10px">${t}<small>mm</small></div><p class="muted" style="margin:10px 0 0">${sub}</p></div><div class="kv">${ex}</div></div>`; $("itab").innerHTML = tab;
  }
  function paint() {
    chips("psz", SZ, S.pod); if (document.activeElement !== $("pl")) $("pl").value = S.pl; if (document.activeElement !== $("pi")) $("pi").value = S.pi;
    const len = Math.max(0, +S.pl || 0), dia = (S.pod + 2 * Math.max(0, +S.pi || 0)) / 1000, A = Math.PI * dia * len;
    const nm = p => L(p.en, p.layer);
    $("pout").innerHTML = row(L("Area to paint", "พื้นที่ที่ต้องทา"), `π × ${fmt(dia * 1000, 0)} mm × ${len} m`, fmt(A, 1), "m²") + D.paint.map(p => row(nm(p) + " · " + esc(p.name), `${p.coats} ${L("coat(s)", "เที่ยว")} · ${p.cov[0]}–${p.cov[1]} m²/L`, `${fmt(A * p.coats / p.cov[1], 1)} – ${fmt(A * p.coats / p.cov[0], 1)}`, "L")).join("");
    const hr = s => L(s.replace(/ทาทับได้หลัง /, "after ").replace(/ไม่เกิน /, "max ").replace(/ชม\./g, "h").replace(/ วัน/g, " days"), s);
    $("psys").innerHTML = D.paint.map(p => `<div class="panel"><h2>${nm(p)}</h2><p class="sub">${esc(p.name)} · ${esc(p.type)}</p><div class="kv">${row(L("Mix A : B", "ผสม A : B"), "", p.mix)}${row(L("Coats", "จำนวนเที่ยว"), "", p.coats)}${row(L("Dry film", "ความหนาฟิล์มแห้ง"), "", L(p.dft.replace("เที่ยว", "coat"), p.dft))}${row(L("Use within", "ผสมแล้วใช้ภายใน"), "", hr(p.pot))}${row(L("Recoat", "ทาทับ"), hr(p.recoat), "")}</div></div>`).join("");
  }
  /* ---- service life + support spacing (tables and formulas: pipedata.js) ---- */
  const Q = window.PIPE, PNAME = { 11: "SDR 11 / PN 10", 6: "SDR 6 / PN 20", f: "Fiber Composite SDR 6 / PN 20" }, num = v => v === "" || v == null ? NaN : +v;
  const al = (c, b, t) => `<div class="alert ${c}" style="margin-top:18px"><div><b>${b}</b>${t}</div></div>`;
  const keepIn = (id, v) => { if (document.activeElement !== $(id)) $(id).value = v; };
  const hero = (label, big, unit, sub, kv, msg) => `<div class="res"><div><span class="flabel">${label}</span><div class="bigv" style="margin-top:10px">${big}<small>${unit}</small></div><p class="muted" style="margin:10px 0 0">${sub}</p></div><div class="kv">${kv}</div></div>${msg}`;
  const hot60 = () => al("bad", L("Use SDR 6 or Fiber above 60 °C", "น้ำเกิน 60 °C ต้องใช้ SDR 6 หรือ Fiber"), L("SDR 11 / PN 10 is made for 3–60 °C.", "SDR 11 / PN 10 ใช้ได้ที่ 3–60 °C"));
  function life() {
    on("lpipe", S.pipe); on("lsf", S.sf); keepIn("lt", S.lt); keepIn("lp", S.lp);
    const sdr = S.pipe === "f" ? 6 : +S.pipe, t = num(S.lt), p = num(S.lp), max = Q.MAXT[S.pipe], label = L("Service life", "อายุการใช้งาน") + " · " + PNAME[S.pipe];
    const yr = n => L(n === 1 ? "year" : "years", "ปี"), okT = t >= 3 && t <= max; let big = "—", sub = "", kv = "", msg = "";
    if (t > 60 && t <= 95 && !okT) msg = hot60();
    else if (!okT) sub = L(`Enter a water temperature from 3 to ${max} °C.`, `ใส่อุณหภูมิน้ำ 3 ถึง ${max} °C`);
    else {
      const a = Q.pressures(S.sf, sdr, t), n = a.length;
      kv = a.map((v, i) => [v, Q.YEARS[i]]).slice(-3).reverse().map(([v, y], i) => row(L(`Highest pressure for ${y} ${yr(y)}`, `แรงดันสูงสุดที่ ${y} ปี`), "", fmt(Math.floor(v * 10 + 1e-6) / 10, 1), "bar")).join("");
      if (!(p > 0)) sub = L("Enter the working pressure.", "ใส่แรงดันใช้งาน");
      else {
        const r = Q.life(S.sf, sdr, t, p), y = Math.floor(r.y + 1e-6);
        kv += row(L("Stress in the pipe wall", "ความเค้นในผนังท่อ"), `${p} × (${sdr} − 1) ÷ 20`, fmt(p * (sdr - 1) / 20, 2), "MPa");
        big = r.end ? `${y}+` : y < 1 ? "&lt; 1" : y; sub = L(`At ${t} °C and ${p} bar, all the time`, `ที่ ${t} °C และ ${p} bar ต่อเนื่องตลอดเวลา`);
        if (r.end && n < 5) sub += "<br>" + L(`The table stops at ${y} years for this temperature.`, `ที่อุณหภูมินี้ ตารางมีค่าถึง ${y} ปี`);
        if (y < 1) msg = al("bad", L("The pressure is too high", "แรงดันสูงเกินไป"), sdr === 11 ? L("Lower the pressure or use SDR 6.", "ลดแรงดัน หรือเปลี่ยนเป็น SDR 6") : L("Lower the pressure or the temperature.", "ลดแรงดัน หรือลดอุณหภูมิ"));
        else if (y < 25 && !r.end) msg = al("warn", L("Shorter than 25 years", "อายุน้อยกว่า 25 ปี"), L("Lower the pressure or temperature for a longer life.", "ลดแรงดันหรืออุณหภูมิ ถ้าต้องการให้ใช้ได้นานขึ้น"));
        big = [big, r.end ? L("years", "ปี") : yr(Math.max(1, y))];
      }
    }
    $("lhero").innerHTML = hero(label, Array.isArray(big) ? big[0] : big, Array.isArray(big) ? big[1] : "", sub, kv, msg);
    const T = Q.BAR[S.sf][sdr], ks = Object.keys(T).map(Number), cur = okT ? ks.find(k => k >= t) : 0, fx = [];
    $("lcap").textContent = `${PNAME[S.pipe]} · ${L("safety factor", "ค่าเผื่อความปลอดภัย")} ${S.sf}`;
    $("lifeT").innerHTML = `<tr><th>${L("Water", "น้ำ")}</th>${Q.YEARS.map(y => `<th>${y} ${yr(y)}</th>`).join("")}</tr>` + ks.map(k => `<tr class="${k === cur ? "on" : ""}${k > max ? " dim" : ""}"><td><b>${k} °C</b></td>${Q.YEARS.map((y, i) => { const f = Q.FIX[[S.sf, sdr, k, y].join("|")]; if (f) fx.push(L(`${k} °C, ${y} ${yr(y)}: ${fmt(f, 1)}`, `${k} °C ${y} ปี: ${fmt(f, 1)}`)); return `<td>${T[k][i] == null ? "–" : fmt(T[k][i], 1) + (f ? "<sup>†</sup>" : "")}</td>`; }).join("")}</tr>`).join("");
    $("lnote").innerHTML = [max < 95 ? L("Grey rows are above the 60 °C limit of SDR 11 and are for reference only.", "แถวสีเทาเกิน 60 °C ซึ่งเป็นขีดจำกัดของ SDR 11 แสดงไว้อ้างอิงเท่านั้น") : "", fx.length ? L("† Corrected to match DIN 8078, waiting for ARROW to confirm. The printed catalogue shows ", "† ปรับให้ตรงกับ DIN 8078 รอ ARROW ยืนยัน ในแคตตาล็อกพิมพ์ว่า ") + fx.join(", ") + " bar" : ""].filter(Boolean).join("<br>");
  }
  function support() {
    const A = Q.SUP[S.pipe], sz = Object.keys(A).map(Number); if (!sz.includes(S.sod)) S.sod = 110;
    on("spipe", S.pipe); chips("ssz", sz, S.sod); keepIn("sti", S.sti); keepIn("stw", S.stw); keepIn("sl", S.sl);
    const ti = num(S.sti), tw = num(S.stw), len = num(S.sl), max = Q.MAXT[S.pipe], label = `${L("Support spacing", "ระยะห่างซัพพอร์ต")} · ø${S.sod} ${INCH[S.sod]} ${PNAME[S.pipe]}`;
    const okI = S.sti !== "" && ti >= -10 && ti <= 60, okW = tw >= 3 && tw <= max; let r = { i: -1 }, big = "—", unit = "", sub = "", kv = "", msg = "";
    if (tw > 60 && tw <= 95 && !okW) msg = hot60();
    else if (!okW) sub = L(`Enter a water temperature from 3 to ${max} °C.`, `ใส่อุณหภูมิน้ำ 3 ถึง ${max} °C`);
    else if (!okI) sub = L("Enter the temperature when installed, up to 60 °C.", "ใส่อุณหภูมิตอนติดตั้ง ไม่เกิน 60 °C");
    else {
      r = Q.support(S.pipe, S.sod, ti, tw, len);
      kv = row(L("Temperature difference Δt", "ผลต่างอุณหภูมิ Δt"), `${tw} − ${ti}`, fmt(r.dt, Number.isInteger(r.dt) ? 0 : 1).replace("-", "−"), "K");
      if (r.i < 0) msg = al("bad", L("Δt is over 70 K", "Δt เกิน 70 K"), L("The catalogue table stops at 70 K. Ask ARROW.", "ตารางในแคตตาล็อกมีถึง 70 K กรุณาสอบถาม ARROW"));
      else {
        big = r.cm; unit = L("cm", "ซม."); sub = L("Widest spacing between supports", "ระยะห่างสูงสุดระหว่างซัพพอร์ต");
        kv += row(L("Table column used", "ช่องในตารางที่ใช้"), "", "Δt " + Q.DT[r.i], "K");
        if (r.n) kv += row(L(`Supports for ${len} m`, `จำนวนซัพพอร์ต ท่อยาว ${len} ม.`), `${fmt(len * 100, 0)} ÷ ${r.cm} → ${r.n - 1} ${L("gaps", "ช่วง")} + 1`, fmt(r.n, 0), L("points", "จุด")) + row(L("Even spacing", "ระยะเมื่อแบ่งเท่ากัน"), "", fmt(Math.floor(r.real * 10 + 1e-6) / 10, 1), L("cm", "ซม."));
      }
    }
    $("shero").innerHTML = hero(label, big, unit, sub, kv, msg);
    const solid = S.pipe !== "f", mk = (o, d) => solid && +o === 40 && Q.FIX40[d];
    $("scap").textContent = PNAME[S.pipe] + L(" · columns are Δt in K", " · หัวคอลัมน์คือ Δt หน่วย K");
    $("supT").innerHTML = `<tr><th>Δt</th>${Q.DT.map(d => `<th>${d}</th>`).join("")}</tr>` + sz.map(o => `<tr data-od="${o}" class="${o === S.sod ? "on" : ""}"><td><b>ø${o}</b>${solid && o === 125 ? "<sup>‡</sup>" : ""}</td>${A[o].map((v, i) => `<td${o === S.sod && i === r.i ? ' class="hit"' : ""}>${v}${mk(o, Q.DT[i]) ? "<sup>†</sup>" : ""}</td>`).join("")}</tr>`).join("");
    $("snote").innerHTML = !solid ? "" : L("† The printed catalogue shows 110, 110, 100, 95 for ø40. These are the ø50 figures, and at 40–50 K they are wider than at 30 K (100). The ø32 spacing is used until ARROW confirms.", "† ในแคตตาล็อก ø40 พิมพ์ว่า 110, 110, 100, 95 ซึ่งเป็นค่าเดียวกับ ø50 และที่ 40–50 K ห่างกว่าที่ 30 K (100) จึงใช้ระยะของ ø32 ไปก่อน รอ ARROW ยืนยัน") + (sz.includes(125) ? "<br>" + L("‡ ø125 is not in the catalogue table. The ø110 spacing is used.", "‡ ø125 ไม่มีในตารางแคตตาล็อก ใช้ระยะของ ø110") : "");
  }
  function render() { P.store.set("arrow_web_tech", S); on("tab", S.tab); TABS.forEach(k => $("p-" + k).hidden = k !== S.tab); ({ chem, life, support, ins, paint })[S.tab](); }
  const click = (id, k, n) => $(id).addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (b) { S[k] = n ? +b.dataset.v : b.dataset.v; render(); } });
  click("tab", "tab"); click("svc", "svc"); click("hot", "hot", 1); click("out", "out", 1); click("isz", "od", 1); click("psz", "pod", 1); click("lpipe", "pipe"); click("spipe", "pipe"); click("lsf", "sf", 1); click("ssz", "sod", 1);
  $("supT").addEventListener("click", e => { const b = e.target.closest("[data-od]"); if (b) { S.sod = +b.dataset.od; render(); } });
  [["lt", life], ["lp", life], ["sti", support], ["stw", support], ["sl", support]].forEach(([k, f]) => $(k).addEventListener("input", e => { S[k] = e.target.value; P.store.set("arrow_web_tech", S); f(); }));
  $("q").value = S.q; $("q").addEventListener("input", e => { S.q = e.target.value; P.store.set("arrow_web_tech", S); chem(); });
  $("pl").addEventListener("input", e => { S.pl = e.target.value; paint(); }); $("pi").addEventListener("input", e => { S.pi = e.target.value; paint(); });
  window.addEventListener("hashchange", () => { const t = location.hash.slice(1); if (TABS.includes(t)) { S.tab = t; render(); } });
  document.addEventListener("langchange", render);
})();
