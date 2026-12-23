/* Phones and upright tablets get mobile/, computers get desktop/. ?view=desktop or ?view=mobile overrides it for this visit.
   A mobile page opened from disk or inside a frame stays put, so it can be previewed on a computer. */
(function () {
  var here = document.documentElement.dataset.v || "desktop", q = /[?&]view=(desktop|mobile)/.exec(location.search), pref;
  try { if (q) sessionStorage.setItem("arrow_web_view", q[1]); pref = sessionStorage.getItem("arrow_web_view"); } catch (e) { pref = q && q[1]; }
  var want = pref || (matchMedia("(pointer:coarse)").matches && innerWidth < 1024 ? "mobile" : "desktop");
  if (want === here || (here === "mobile" && (location.protocol === "file:" || top !== self))) return;
  location.replace("../" + want + "/" + (location.pathname.split("/").pop() || "index.html") + location.search.replace(/[?&]view=\w+/, "") + location.hash);
})();
