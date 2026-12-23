/* ARROW PP-R — calculation core shared by the website pages.
   Same formulas and tables as the ARROW PP-R app (arrow-ppr-flow/app.js) — keep the two in step. */
window.PPR = (function () {
  /* ID = OD − 2 × wall (ARROW PP-R catalogue / DIN 8077); sizes = what ARROW sells */
  const DI = {
    6:  { 20: 13.2, 25: 16.6, 32: 21.2, 40: 26.6, 50: 33.4, 63: 42.0, 75: 50.0, 90: 60.0, 110: 73.4, 160: 106.8 },
    11: { 20: 16.2, 25: 20.4, 32: 26.2, 40: 32.6, 50: 40.8, 63: 51.4, 75: 61.4, 90: 73.6, 110: 90.0, 125: 102.2, 160: 130.8, 200: 163.6 }
  };
  const INCH = { 20: '½"', 25: '¾"', 32: '1"', 40: '1¼"', 50: '1½"', 63: '2"', 75: '2½"', 90: '3"', 110: '4"', 125: '5"', 160: '6"', 200: '8"', 250: '10"', 315: '12"' };
  const PN = { 6: "PN 20", 11: "PN 10" };
  const WATER = { 20: [998.2, 0.001002], 30: [995.65, 0.000797], 40: [992.2, 0.000653], 50: [988.04, 0.000547], 60: [983.2, 0.000466], 70: [977.76, 0.000404] };
  const QU = { Ls: { f: 0.001, l: "L/s", d: 3 }, Lmin: { f: 1 / 60000, l: "L/min", d: 1 }, m3h: { f: 1 / 3600, l: "m³/h", d: 2 }, gpm: { f: 0.0000630902, l: "GPM", d: 1 } };
  const VU = { ms: { f: 1, l: "m/s", d: 2 }, fts: { f: 0.3048, l: "ft/s", d: 2 } };
  const LU = { m: { f: 1, l: "m" }, ft: { f: 0.3048, l: "ft" } };
  const EPS = 0.000007, G = 9.80665;

  /* Darcy friction factor — Churchill (1977), valid for laminar → turbulent */
  function friction(v, di, rho, mu) {
    if (!(v > 0)) return { Re: 0, f: 0, dp: 0 };
    const D = di / 1000, Re = rho * v * D / mu;
    const A = Math.pow(2.457 * Math.log(1 / (Math.pow(7 / Re, 0.9) + 0.27 * EPS / D)), 16);
    const B = Math.pow(37530 / Re, 16);
    const f = 8 * Math.pow(Math.pow(8 / Re, 12) + 1 / Math.pow(A + B, 1.5), 1 / 12);
    return { Re, f, dp: f * rho * v * v / (2 * D) };
  }
  const area = di => Math.PI * Math.pow(di / 1000, 2) / 4;

  /* s = { sdr, od, temp, mode:"q"|"v", qu, vu, q, v, len, lu, k } */
  function flow(s) {
    const di = DI[s.sdr][s.od], A = area(di), [rho, mu] = WATER[s.temp];
    let Q = NaN, v = NaN;
    if (s.mode === "q") { const x = parseFloat(s.q); if (x > 0) { Q = x * QU[s.qu].f; v = Q / A; } }
    else { const x = parseFloat(s.v); if (x > 0) { v = x * VU[s.vu].f; Q = v * A; } }
    const fr = friction(v, di, rho, mu);
    const L = parseFloat(s.len) > 0 ? parseFloat(s.len) * LU[s.lu].f : 0;
    const K = parseFloat(s.k) > 0 ? parseFloat(s.k) : 0;
    const dpF = fr.dp * L, dpM = K * rho * v * v / 2, dpT = dpF + (isFinite(dpM) ? dpM : 0);
    return { di, A, rho, mu, Q, v, ...fr, L, K, dpF, dpM, dpT, ok: v > 0 };
  }
  /* velocity band used by the app: ≤ 2 normal, 2–3 peak, > 3 over the limit */
  const vBand = v => v > 3 ? "bad" : v > 2 ? "warn" : v > 0 ? "ok" : "neutral";

  /* Expansion — as in the ARROW PP-R app / handbook: ΔL = α·L·ΔT, L_BS = K·√(d·ΔL), K = 15, SD 150, Amin ≥ 300 */
  const EK = 15, SD = 150, AMIN_MIN = 300;
  const EOD = [20, 25, 32, 40, 50, 63, 75, 90, 110, 125, 160, 200, 250, 315];
  function expansion(a, L, tw, ti, d) {
    const dt = tw - ti, dl = a * L * dt, mag = Math.abs(dl), dlel = dl / 2, magel = mag / 2, aminc = 2 * magel + SD;
    return { a, L, tw, ti, d, dt, dl, mag, dlel, lbs: EK * Math.sqrt(d * mag), aminc, amin: Math.max(aminc, AMIN_MIN),
      lbsl: EK * Math.sqrt(d * magel), lbsp: EK * Math.sqrt(d * magel / 2) };
  }

  const fmt = (x, d = 2) => (x == null || !isFinite(x)) ? "—" :
    x.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const fmtS = (x, d = 1) => (x == null || !isFinite(x)) ? "—" : (x < 0 ? "−" : x > 0 ? "+" : "") + fmt(Math.abs(x), d);
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const store = {
    get: (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  return { DI, INCH, PN, WATER, QU, VU, LU, G, friction, area, flow, vBand, EK, SD, AMIN_MIN, EOD, expansion, fmt, fmtS, esc, store };
})();
