/* Floating LINE / Facebook / website circles, bottom right, on every page of both versions. Change the addresses here.
   Wide windows show all three; narrow windows and phones show one button that opens them, so nothing underneath is covered. */
(function () {
  const LINKS = [
    ["line", "https://line.me/R/ti/p/%40arrowppr", "LINE @arrowppr", "LINE @arrowppr", '<path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314"/>'],
    ["fb", "https://www.facebook.com/arrowsyndicate/", "Facebook", "Facebook", '<path d="M14 8h3V4h-3c-2.8 0-5 2.2-5 5v2H7v4h2v9h4v-9h3l1-4h-4V9c0-.6.4-1 1-1z"/>'],
    ["web", "https://www.arrowpipe.com/", "arrowpipe.com", "เว็บไซต์ arrowpipe.com", '<g fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></g>']];
  const st = document.createElement("style");
  st.textContent = `.soc{position:fixed;right:22px;bottom:22px;z-index:45;display:grid;gap:10px;justify-items:end}
.soc a,.soc>button{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;color:#fff;border:0;padding:0;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.22);transition:transform .2s;position:relative}
.soc a:hover,.soc>button:hover{transform:scale(1.08)}.soc svg{width:25px;height:25px;fill:currentColor;display:block}
.soc .line{background:#06c755}.soc .fb{background:#0866ff}.soc .web{background:#e1251b}.soc>button{background:#1d1d1f;display:none}
.soc a span{position:absolute;right:58px;top:50%;transform:translateY(-50%);background:#1d1d1f;color:#fff;font-size:13.5px;font-weight:500;padding:6px 12px;border-radius:8px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .15s}
.soc a:hover span,.soc a:focus-visible span,.soc.open a span{opacity:1}
@media(max-width:1330px){.soc>button{display:grid;width:52px;height:52px}.soc a{display:none;margin-right:2px}.soc.open a{display:grid}body[data-page=order] .soc{bottom:96px}}
html[data-v=mobile] .soc{right:16px;bottom:calc(16px + env(safe-area-inset-bottom))}html[data-v=mobile] body[data-page=order] .soc,html.menu .soc{display:none}
@media print{.soc{display:none}}`;
  document.head.appendChild(st);
  const d = document.createElement("div"); d.className = "soc";
  const chat = '<svg viewBox="0 0 24 24"><path d="M12 3C6.5 3 2 6.700 2 11.200c0 2.600 1.500 4.900 3.800 6.400L5 21.500l4.300-2.300c.9.200 1.800.3 2.700.3 5.500 0 10-3.700 10-8.300S17.500 3 12 3z"/></svg>', cross = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg>';
  function draw() {
    const o = d.classList.contains("open");
    d.innerHTML = LINKS.map(l => `<a class="${l[0]}" href="${l[1]}" target="_blank" rel="noopener" aria-label="${L(l[2], l[3])}"><svg viewBox="0 0 24 24">${l[4]}</svg><span>${L(l[2], l[3])}</span></a>`).join("") +
      `<button type="button" aria-expanded="${o}" aria-label="${o ? L("Close", "ปิด") : L("Contact ARROW", "ติดต่อ ARROW")}">${o ? cross : chat}</button>`;
  }
  const set = o => { if (d.classList.contains("open") !== o) { d.classList.toggle("open", o); draw(); } };
  document.addEventListener("click", e => { const b = e.target.closest(".soc>button"); if (b) { set(b.getAttribute("aria-expanded") !== "true"); d.querySelector("button").focus({ preventScroll: true }); } else set(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
  document.body.appendChild(d); draw(); document.addEventListener("langchange", draw);
})();
