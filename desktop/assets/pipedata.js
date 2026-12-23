/* Service life and support spacing — ARROW PP-R catalogue August 2026.
   Pressure: page 10 (bar, DIN 8077). Support: page 8 (cm).
   Cells listed in FIX / FIX40 differ from the printed catalogue. If the catalogue is confirmed or corrected, change them here only. */
window.PIPE = (function () {
  const YEARS = [1, 5, 10, 25, 50];
  /* BAR[safety factor][SDR][°C] = allowable working pressure for 1, 5, 10, 25, 50 years */
  const BAR = {
    1.5: {
      11: { 10: [17.6, 16.6, 16.1, 15.6, 15.2], 20: [15.0, 14.1, 13.7, 13.3, 12.9], 30: [12.8, 12.0, 11.6, 11.2, 10.9], 40: [10.8, 10.1, 9.8, 9.4, 9.2], 50: [9.2, 8.5, 8.2, 8.0, 7.7], 60: [7.7, 7.2, 6.9, 6.7, 6.4], 70: [6.5, 6.0, 5.9, 5.1, 4.3], 80: [5.5, 4.8, 4.0, 3.2], 95: [3.9, 2.5] },
      6: { 10: [35.0, 33.2, 32.1, 31.1, 30.3], 20: [30.0, 28.1, 27.3, 26.5, 25.7], 30: [25.5, 23.9, 23.1, 22.3, 21.8], 40: [21.5, 20.2, 19.6, 18.8, 18.3], 50: [18.3, 17.0, 16.5, 15.9, 15.4], 60: [15.4, 14.3, 13.8, 13.3, 12.7], 70: [13.0, 11.9, 11.7, 10.1, 8.5], 80: [10.9, 9.6, 8.0, 6.4], 95: [7.7, 5.0] } },
    1.25: {
      11: { 10: [21.1, 20.0, 19.3, 18.7, 18.2], 20: [18.0, 16.9, 16.4, 16.0, 15.5], 30: [15.3, 14.4, 13.9, 13.4, 13.1], 40: [12.9, 12.1, 11.8, 11.3, 11.0], 50: [11.0, 10.2, 9.9, 9.6, 9.3], 60: [9.3, 8.6, 8.3, 8.0, 7.7], 70: [7.8, 7.2, 7.0, 6.1, 5.1], 80: [6.5, 5.7, 4.8, 3.8], 95: [4.6, 3.0] },
      6: { 10: [42.0, 39.8, 38.5, 37.3, 36.3], 20: [36.0, 33.8, 32.8, 31.8, 30.8], 30: [30.6, 28.7, 27.7, 26.8, 26.1], 40: [25.8, 24.2, 23.6, 22.6, 22.0], 50: [22.0, 20.4, 19.7, 19.1, 18.5], 60: [18.5, 17.2, 16.6, 15.9, 15.3], 70: [15.6, 14.3, 14.0, 12.1, 10.2], 80: [13.1, 11.5, 9.6, 7.6], 95: [9.2, 6.1] } }
  };
  /* printed values that break the pattern of their own table and do not fit the DIN 8078 equation (every other cell fits within 5 %) */
  const FIX = { "1.25|6|20|25": 26.5, "1.25|6|20|50": 25.7, "1.25|11|60|10": 8.9, "1.5|6|80|1": 8.9 };

  const DT = [0, 20, 30, 40, 50, 60, 70];
  /* SUP[pipe][ø] = support spacing in cm for each DT */
  const SOLID = { 20: [85, 60, 60, 60, 60, 55, 50], 25: [105, 75, 75, 70, 70, 65, 60], 32: [125, 90, 90, 80, 80, 75, 70], 40: [140, 100, 100, 80, 80, 75, 70], 50: [165, 120, 120, 110, 110, 100, 95], 63: [190, 140, 140, 130, 130, 115, 105], 75: [205, 150, 150, 140, 140, 125, 115], 90: [220, 160, 160, 150, 150, 140, 125], 110: [250, 180, 180, 170, 170, 160, 140], 125: [250, 180, 180, 170, 170, 160, 140], 160: [260, 220, 220, 210, 210, 200, 170], 200: [270, 230, 230, 220, 220, 210, 180], 250: [280, 240, 240, 230, 230, 220, 190] };
  const FIBER = { 20: [120, 90, 90, 85, 85, 80, 70], 25: [140, 105, 105, 95, 95, 90, 80], 32: [160, 120, 120, 110, 110, 105, 95], 40: [180, 135, 135, 125, 125, 120, 110], 50: [205, 155, 155, 145, 145, 135, 130], 63: [230, 175, 175, 165, 165, 155, 145], 75: [245, 185, 185, 175, 175, 165, 155], 90: [260, 195, 195, 185, 185, 175, 165], 110: [290, 215, 210, 200, 190, 180, 170], 160: [340, 270, 245, 235, 205, 195, 185] };
  /* ø40 at 40 K and above is printed wider than at 30 K (same figures as ø50): the ø32 spacing is used until ARROW confirms. ø125 is not printed: ø110 is used. */
  const FIX40 = { 40: 110, 50: 110, 60: 100, 70: 95 };
  const pick = (o, f) => Object.fromEntries(Object.entries(o).filter(([k]) => f(+k)));
  const SUP = { 11: SOLID, 6: pick(SOLID, k => k <= 160 && k !== 125), f: FIBER };
  const MAXT = { 11: 60, 6: 95, f: 95 };

  /* pressures for temperature t: straight line in log(bar) between the two table temperatures; only years that both have */
  function pressures(sf, sdr, t) {
    const T = BAR[sf][sdr], K = Object.keys(T).map(Number).sort((a, b) => a - b); t = Math.max(t, K[0]);
    const hi = K.find(k => k >= t), lo = K.filter(k => k <= t).pop(), n = Math.min(T[hi].length, T[lo].length), x = hi === lo ? 0 : (t - lo) / (hi - lo);
    return T[lo].slice(0, n).map((p, i) => p * Math.pow(T[hi][i] / p, x));
  }
  /* years at p bar: straight line in log-log between table years */
  function life(sf, sdr, t, p) {
    const a = pressures(sf, sdr, t), n = a.length - 1, e = 1e-9;
    if (p <= a[n] + e) return { a, y: YEARS[n], end: true };
    if (p > a[0] + e) return { a, y: 0 };
    const i = a.findIndex((v, k) => p <= v + e && p > a[k + 1] + e);
    return { a, y: Math.exp(Math.log(YEARS[i]) + Math.log(YEARS[i + 1] / YEARS[i]) * Math.log(a[i] / p) / Math.log(a[i] / a[i + 1])) };
  }
  /* difference between table rows goes to the next warmer row; water colder than the installation counts as 0 */
  function support(pipe, od, ti, tw, len) {
    const dt = tw - ti, i = DT.findIndex(d => Math.max(0, dt) <= d + 1e-9);
    if (i < 0) return { dt, i };
    const cm = SUP[pipe][od][i], gaps = len > 0 ? Math.ceil(len * 100 / cm - 1e-9) : 0;
    return { dt, i, cm, n: gaps ? gaps + 1 : 0, real: gaps ? len * 100 / gaps : 0 };
  }
  return { YEARS, BAR, FIX, DT, SUP, FIX40, MAXT, pressures, life, support };
})();
