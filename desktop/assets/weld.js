/* Welding times — ARROW PP-R catalogue 08.2026, page 7. [od, depth mm, heat s, join s, cool min, heat s for SDR 11 if different] */
(function () {
  const T = [[20, 14, 5, 4, 2, 3], [25, 15, 7, 4, 2, 5], [32, 16.5, 8, 6, 4], [40, 18, 12, 6, 4], [50, 20, 18, 6, 4], [63, 24, 24, 8, 6], [75, 26, 30, 8, 8], [90, 29, 40, 8, 8], [110, 32.5, 50, 10, 8], [160, 48, 80, 20, 15]];
  const M = [["Welding S", 20, 32], ["Welding M", 20, 63], ["Welding L", 75, 110], ["Welding XL", 160, 160]];
  const $ = i => document.getElementById(i), S = Object.assign({ od: 20, sdr: 6 }, PPR.store.get("arrow_web_weld", {}));
  const heat = r => S.sdr === 11 && r[5] ? r[5] : r[2], q = o => PPR.INCH[o];
  function render() {
    PPR.store.set("arrow_web_weld", S); const r = T.find(x => x[0] === S.od) || T[0], h = [L("Weld depth", "ความลึกในการเชื่อม"), L("Heating time", "เวลาให้ความร้อน"), L("Time to join", "ช่วงเวลาในการเชื่อม"), L("Cooling time", "เวลาปล่อยให้เย็น")], s = L("s", "วินาที"), m = L("min", "นาที");
    [...$("wp").children].forEach(b => b.classList.toggle("on", +b.dataset.v === S.sdr));
    $("wz").innerHTML = T.map(x => `<button class="chip${x[0] === S.od ? " on" : ""}" data-v="${x[0]}"><b>ø${x[0]}</b><span>${q(x[0])}</span></button>`).join("");
    $("wout").innerHTML = `<h2 style="margin-bottom:26px">ø${r[0]} · ${q(r[0])}</h2><div class="w4 num"><div><span>${h[0]}</span><b>${r[1]}</b><small>${L("mm", "มม.")}</small></div><div><span>${h[1]}</span><b style="color:var(--red)">${heat(r)}</b><small>${s}</small></div><div><span>${h[2]}</span><b>${r[3]}</b><small>${s}</small></div><div><span>${h[3]}</span><b style="color:var(--blue)">${r[4]}</b><small>${m}</small></div></div>`;
    $("wt").innerHTML = `<tr><th>${L("Size", "ขนาด")}</th><th>${h[0]} (${L("mm", "มม.")})</th><th>${h[1]} (${s})</th><th>${h[2]} (${s})</th><th>${h[3]} (${m})</th></tr>` + T.map(x => `<tr${x === r ? ' class="on"' : ""}><td><b>ø${x[0]}</b> <span class="muted">${q(x[0])}</span></td><td>${x[1]}</td><td>${x[2]}${x[5] ? ` <span class="muted">(SDR 11: ${x[5]})</span>` : ""}</td><td>${x[3]}</td><td>${x[4]}</td></tr>`).join("");
    $("wm").innerHTML = `<tr><th>${L("Model", "รุ่น")}</th><th>${L("Pipe size", "ขนาดท่อ")}</th></tr>` + M.map(x => `<tr${S.od >= x[1] && S.od <= x[2] ? ' class="on"' : ""}><td><b>${x[0]}</b></td><td>ø${x[1]}${x[2] > x[1] ? "–" + x[2] : ""} ${L("mm", "มม.")}</td></tr>`).join("");
  }
  $("wz").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (b) { S.od = +b.dataset.v; render(); } });
  $("wp").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (b) { S.sdr = +b.dataset.v; render(); } });
  document.addEventListener("langchange", render);
})();
