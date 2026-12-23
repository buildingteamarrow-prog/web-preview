/* Mobile version: its own top bar, menu and footer (used by site.js), plus small layout moves the tool pages need on a phone. */
(function () {
  window.BASE = "../desktop/";
  const $ = i => document.getElementById(i), add = (ref, html) => ref.insertAdjacentHTML("afterend", html);
  if ($("stats")) {                       // Flow: velocity + loss stay in view, the four numbers move under the form
    $("big").insertAdjacentHTML("afterend", '<div id="bigLoss"></div>');
    add(document.querySelector("form.panel"), '<div class="panel" id="statsP"></div>'); $("statsP").append($("stats"));
  }
  if ($("status")) add(document.querySelector("form.panel"), '<div id="statusP"></div>'), $("statusP").append($("status"));
  window.SHELL = {
    nav: (NAV, page) => `<div class="in"><a class="logo" href="index.html" aria-label="ARROW PP-R home"><img src="${BASE}assets/img/arrow-ppr.png" alt="ARROW PP-R"></a>
      <a class="btn primary sm" href="order.html" data-th="สั่งซื้อ">Order</a>
      <button class="burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="mmenu"><i></i><i></i></button></div>
      <div class="mmenu" id="mmenu" hidden><nav>${[...NAV.slice(0, 1), ["order.html", "order", "Order", "สั่งซื้อ"], ...NAV.slice(1)].map(([h, k, en, th]) => `<a href="${h}" class="${k === page ? "on" : ""}" data-th="${th}">${en}</a>`).join("")}</nav>
      <div class="lang" role="group" aria-label="Language"><button data-l="en">English</button><button data-l="th">ไทย</button></div></div>`,
    foot: () => `<div class="wrap"><div class="co"><img src="${BASE}assets/img/arrow.png" alt="Arrow Syndicate">
      <p data-th="บริษัท แอร์โรว์ ซินดิเคท จำกัด (มหาชน)">Arrow Syndicate Public Company Limited</p>
      <p data-th="31 หมู่ 1 ต.พานทอง อ.พานทอง จ.ชลบุรี 20160">31 Moo 1, Phan Thong, Phan Thong, Chon Buri 20160, Thailand</p></div>
      <div class="ct"><a href="tel:027498135">02-749-8135</a><a href="mailto:sales@arrowpipe.com">sales@arrowpipe.com</a></div>
      <div class="bot"><a class="dv" href="${BASE}index.html?view=desktop" data-th="ดูเวอร์ชันคอมพิวเตอร์">View the desktop version</a><span>© ${new Date().getFullYear()} Arrow Syndicate PCL</span></div></div>`,
    ready: nav => {
      const b = nav.querySelector(".burger"), m = nav.querySelector(".mmenu");
      const set = o => { m.hidden = !o; b.setAttribute("aria-expanded", o); document.documentElement.classList.toggle("menu", o); };
      b.addEventListener("click", () => set(m.hidden)); m.addEventListener("click", e => { if (e.target.closest("nav a")) set(false); });
      document.addEventListener("keydown", e => { if (e.key === "Escape" && !m.hidden) { set(false); b.focus(); } });
    }
  };
})();
