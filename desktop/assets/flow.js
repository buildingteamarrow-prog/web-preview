/* Flow page — UI only; every number comes from PPR.flow() in calc.js */
(function () {
  const $ = id => document.getElementById(id), P = PPR, { fmt } = P;
  const S = Object.assign({ sdr: 6, od: 63, temp: 20, mode: "q", qu: "Ls", vu: "ms", q: "2", v: "1.5", len: "", lu: "m", k: "", vmax: "3", lmax: "6" }, P.store.get("arrow_web_flow", {}));
  const dpF = x => fmt(x, x < 1 ? 3 : 2);
  const VT = { ok: ["Normal, up to 2 m/s", "ปกติ ไม่เกิน 2 m/s"], warn: ["Peak only, 2–3 m/s", "ช่วงพีค 2–3 m/s"], bad: ["Too fast, over 3 m/s", "เร็วเกิน 3 m/s"], neutral: ["Enter a value", "ใส่ค่า"] };
  const on = (box, v) => [...box.children].forEach(b => b.classList.toggle("on", b.dataset.v === String(v)));
  let ch = {};

  function inputs() {
    if (!P.DI[S.sdr][S.od]) S.od = 63;
    on($("sdr"), S.sdr); on($("mode"), S.mode);
    $("sizes").innerHTML = Object.keys(P.DI[S.sdr]).map(o => `<button type="button" class="chip${+o === S.od ? " on" : ""}" data-v="${o}"><b>ø${o}</b><span>${P.INCH[o]}</span></button>`).join("");
    $("temp").innerHTML = Object.keys(P.WATER).map(t => `<button type="button" data-v="${t}" class="${+t === S.temp ? "on" : ""}">${t}°C</button>`).join("");
    const U = S.mode === "q" ? P.QU : P.VU, cur = S.mode === "q" ? S.qu : S.vu;
    $("units").innerHTML = Object.keys(U).map(u => `<button type="button" data-v="${u}" class="${u === cur ? "on" : ""}">${U[u].l}</button>`).join("");
    $("valU").textContent = U[cur].l; $("val").value = S.mode === "q" ? S.q : S.v;
    ["len", "k", "vmax", "lmax"].forEach(i => $(i).value = S[i]);
  }
  function status(v, dp) {
    const vm = parseFloat(S.vmax) > 0 ? +S.vmax : 3, lm = parseFloat(S.lmax) > 0 ? +S.lmax : 6;
    if (v > 4) return ["bad", L("Too small", "ไม่พอ")];
    if (v <= vm && dp <= lm) return ["ok", L("Suitable", "แนะนำ")];
    if (v <= vm) return ["warn", L("High loss", "loss สูง")];
    if (dp <= lm) return ["warn", L("Fast", "เร็ว")];
    return ["bad", L("Fast, high loss", "เร็วและ loss สูง")];
  }
  function render() {
    P.store.set("arrow_web_flow", S);
    const c = P.flow(S), b = P.vBand(c.v), dp = c.dp / 1000;
    $("big").innerHTML = `<span class="tag ${b}">${L(...VT[b])}</span><div class="bigv" style="margin-top:14px">${c.ok ? fmt(c.v, 2) : "—"}<small>m/s</small></div>
      <div class="meter"><i style="left:${Math.min(100, Math.max(0, (c.v || 0) / 4 * 100))}%"></i></div><div class="mscale"><span>0</span><span>1</span><span>2</span><span>3</span><span>4 m/s</span></div>` + (S.sdr === 11 && S.temp > 60 ? `<div class="alert bad" style="margin-top:18px"><div><b>${L("Use SDR 6 or Fiber above 60 °C", "น้ำเกิน 60 °C ต้องใช้ SDR 6 หรือ Fiber")}</b>${L("SDR 11 / PN 10 is made for 3–60 °C.", "SDR 11 / PN 10 ใช้ได้ที่ 3–60 °C")}</div></div>` : "");
    if ($("bigLoss")) $("bigLoss").innerHTML = c.ok ? `<b>${dpF(dp)}</b> kPa/m` : "";   // mobile version
    const st = (k, v, u) => `<div class="stat"><span>${k}</span><b>${v}<small>${u}</small></b></div>`;
    $("stats").innerHTML = st(L("Pressure loss", "แรงดันสูญเสีย"), c.ok ? dpF(dp) : "—", "kPa/m") + st(L("Flow", "อัตราการไหล"), c.ok ? fmt(c.Q * 1000, 2) : "—", "L/s") +
      st(L("Flow", "อัตราการไหล"), c.ok ? fmt(c.Q * 3600, 2) : "—", "m³/h") + st(L("Inside diameter", "เส้นผ่านศูนย์กลางใน"), fmt(c.di, 1), "mm");
    $("totalP").hidden = !(c.ok && (c.L > 0 || c.K > 0));
    const r = (k, f, v, u, big) => `<div class="r"><span class="k">${k}${f ? `<small>${f}</small>` : ""}</span><span class="v${big ? " big" : ""}">${v}<small>${u}</small></span></div>`;
    $("total").innerHTML = r(L("Pipe friction", "แรงเสียดทานในท่อ"), "Δp × L", fmt(c.dpF / 1000, 2), "kPa") + r(L("Fittings and valves", "ข้อต่อและวาล์ว"), "ΣK · ρv²/2", fmt(c.dpM / 1000, 2), "kPa") +
      r(L("Total", "รวม"), `${fmt(c.dpT / 1000, 2)} kPa · ${fmt(c.dpT / (c.rho * P.G), 2)} m`, fmt(c.dpT / 1e5, 3), "bar", true);
    let rec = null;
    const rows = Object.keys(P.DI[S.sdr]).map(o => { const di = P.DI[S.sdr][o], v = c.Q / P.area(di), d = P.friction(v, di, c.rho, c.mu).dp / 1000, s = status(v, d); if (rec == null && c.ok && s[0] === "ok") rec = +o; return { o: +o, di, v, d, s }; });
    $("cmpSub").textContent = c.ok ? L(`At ${fmt(c.Q * 1000, 2)} L/s. ` + (rec ? `ø${rec} is the smallest size within your limits.` : "No size is within your limits."), `ที่ ${fmt(c.Q * 1000, 2)} L/s ` + (rec ? `ขนาดเล็กสุดที่อยู่ในเกณฑ์คือ ø${rec}` : "ไม่มีขนาดที่อยู่ในเกณฑ์")) : L("Enter a flow first.", "ใส่อัตราการไหลก่อน");
    $("cmp").innerHTML = `<tr><th>${L("Size", "ขนาด")}</th><th>ID mm</th><th>m/s</th><th>kPa/m</th><th>${L("Result", "ผล")}</th></tr>` + rows.map(x => `<tr data-od="${x.o}" class="${x.o === S.od ? "on" : ""}"><td><b>ø${x.o}</b><span class="in">${P.INCH[x.o]}</span></td><td>${fmt(x.di, 1)}</td><td>${c.ok ? fmt(x.v, 2) : "—"}</td><td>${c.ok ? dpF(x.d) : "—"}</td><td>${c.ok ? `<span class="tag ${x.s[0]}">${x.s[1]}</span>` : "—"}</td></tr>`).join("");
    const reg = c.Re > 4000 ? L("turbulent", "ปั่นป่วน") : c.Re > 2300 ? L("transitional", "ช่วงเปลี่ยน") : L("laminar", "ราบเรียบ");
    $("detail").innerHTML = c.ok ? r("Reynolds", reg, Math.round(c.Re).toLocaleString("en-US"), "") + r("Friction factor", "Churchill", fmt(c.f, 4), "") + r(L("Loss per 100 m", "สูญเสียต่อ 100 ม."), "", fmt(c.dp / 1000, 3), "bar") + r(L("Water density", "ความหนาแน่นน้ำ"), S.temp + " °C", fmt(c.rho, 1), "kg/m³") + r(L("Viscosity", "ความหนืด"), S.temp + " °C", fmt(c.mu * 1000, 3), "mPa·s") : "";
    chart(c);
  }
  const step = (m, n) => { const r = m / n, p = Math.pow(10, Math.floor(Math.log10(r))), x = r / p; return (x > 5 ? 10 : x > 2 ? 5 : x > 1 ? 2 : 1) * p; };
  function chart(c) {
    const W = 460, H = 290, l = 48, rr = 12, t = 12, b = 44, A = P.area(c.di), cur = c.ok ? c.Q * 1000 : 0;
    let qm = A * 3500; if (cur > qm * .92) qm = cur * 1.15;
    const f = q => P.friction(q / 1000 / A, c.di, c.rho, c.mu).dp / 1000, xs = step(qm, 5), xm = Math.ceil(qm / xs) * xs, ys = step(f(xm), 4), ym = Math.ceil(f(xm) / ys) * ys;
    const X = q => l + q / xm * (W - l - rr), Y = d => t + (1 - d / ym) * (H - t - b);
    ch = { inv: px => Math.min(xm, Math.max(0, (px * W - l) / (W - l - rr) * xm)), A };
    let s = "";
    for (let y = 0; y <= ym + 1e-9; y += ys) s += `<line x1="${l}" x2="${W - rr}" y1="${Y(y)}" y2="${Y(y)}" stroke="#e5e5ea"/><text x="${l - 8}" y="${Y(y) + 4}" text-anchor="end" font-size="11" fill="#6e6e73">${+y.toPrecision(3)}</text>`;
    for (let x = 0; x <= xm + 1e-9; x += xs) s += `<text x="${X(x)}" y="${H - b + 18}" text-anchor="middle" font-size="11" fill="#6e6e73">${+x.toPrecision(3)}</text>`;
    [2, 3].forEach(v => { const q = A * v * 1000; if (q < xm) s += `<line x1="${X(q)}" x2="${X(q)}" y1="${t}" y2="${Y(0)}" stroke="${v === 2 ? "#f0a33a" : "#e1251b"}" stroke-dasharray="3 4"/><text x="${X(q) - 5}" y="${t + 11}" text-anchor="end" font-size="11" fill="#6e6e73">${v} m/s</text>`; });
    let d = `M${X(0)} ${Y(0)}`; for (let i = 1; i <= 60; i++) { const q = xm * i / 60; d += `L${X(q).toFixed(1)} ${Y(f(q)).toFixed(1)}`; }
    s += `<path d="${d}L${X(xm)} ${Y(0)}Z" fill="#1a9b47" opacity=".08"/><path d="${d}" fill="none" stroke="#1a9b47" stroke-width="3" stroke-linecap="round"/>`;
    if (c.ok) s += `<circle cx="${X(cur)}" cy="${Y(c.dp / 1000)}" r="8" fill="#1d1d1f" stroke="#fff" stroke-width="3"/>`;
    s += `<text x="${l + (W - l - rr) / 2}" y="${H - 6}" text-anchor="middle" font-size="12" fill="#6e6e73">${L("Flow", "อัตราการไหล")} (L/s)  ·  ${L("vertical", "แกนตั้ง")} kPa/m</text>`;
    $("chart").innerHTML = s;
  }
  const click = (id, fn) => $(id).addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (b) { fn(b.dataset.v); inputs(); render(); } });
  click("sdr", v => S.sdr = +v); click("sizes", v => S.od = +v); click("temp", v => S.temp = +v);
  const sig = x => String(+x.toPrecision(5));                    // keeps small flows exact when the unit or mode changes
  click("mode", m => { if (m === S.mode) return; const c = P.flow(S); if (c.ok) { if (m === "v") S.v = sig(c.v / P.VU[S.vu].f); else S.q = sig(c.Q / P.QU[S.qu].f); } S.mode = m; });
  click("units", u => { const q = S.mode === "q", U = q ? P.QU : P.VU, a = q ? "q" : "v", k = q ? "qu" : "vu", x = parseFloat(S[a]); if (x > 0) S[a] = sig(x * U[S[k]].f / U[u].f); S[k] = u; });
  $("val").addEventListener("input", e => { S[S.mode] = e.target.value; render(); });
  ["len", "k", "vmax", "lmax"].forEach(i => $(i).addEventListener("input", e => { S[i] = e.target.value; render(); }));
  $("cmp").addEventListener("click", e => { const r = e.target.closest("tr[data-od]"); if (r) { S.od = +r.dataset.od; inputs(); render(); } });
  const sv = $("chart"); let drag = false;
  const set = e => { const b = sv.getBoundingClientRect(), q = ch.inv((e.clientX - b.left) / b.width); if (!(q > 0)) return; if (S.mode === "q") S.q = String(+(q / 1000 / P.QU[S.qu].f).toFixed(P.QU[S.qu].d)); else S.v = String(+(q / 1000 / ch.A / P.VU[S.vu].f).toFixed(2)); $("val").value = S[S.mode]; render(); };
  sv.addEventListener("pointerdown", e => { drag = true; sv.setPointerCapture(e.pointerId); set(e); });
  sv.addEventListener("pointermove", e => drag && set(e)); ["pointerup", "pointercancel"].forEach(n => sv.addEventListener(n, () => drag = false));
  const qs = new URLSearchParams(location.search);              // links from the home page carry ?sdr=&od=&q=
  if (P.DI[qs.get("sdr")]) S.sdr = +qs.get("sdr"); if (P.DI[S.sdr][qs.get("od")]) S.od = +qs.get("od"); if (+qs.get("q") > 0) { S.mode = "q"; S.qu = "Ls"; S.q = qs.get("q"); }
  inputs(); document.addEventListener("langchange", render);
})();
