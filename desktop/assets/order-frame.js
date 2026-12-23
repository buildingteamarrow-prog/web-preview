/* the order module is the app's own (copy of arrow-ppr-flow/order): keep it light and in the site's language */
(function () {
  const f = document.getElementById("ord"), say = m => f.contentWindow.postMessage(m, location.protocol === "file:" ? "*" : location.origin),
    sync = () => { say({ type: "arrow-theme", dark: false }); say({ type: "arrow-lang", lang: LANG() }); };
  addEventListener("message", e => { if (e.source === f.contentWindow && e.data && e.data.type === "arrow-order-ready") sync(); });
  f.addEventListener("load", sync); document.addEventListener("langchange", sync);
})();
