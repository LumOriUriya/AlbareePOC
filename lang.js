// language: ?lang= → saved choice → browser languages → English; direction and motion follow
(function () {
  var L = ["he", "en", "ru", "ar"], h = document.documentElement;
  var q = new URLSearchParams(location.search).get("lang"), s = null, m = null;
  try { s = localStorage.getItem("siteLang"); m = localStorage.getItem("siteMotion"); } catch (e) {}
  var nav = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""])
    .map(function (x) { x = String(x).slice(0, 2).toLowerCase(); return x === "iw" ? "he" : x; })
    .filter(function (x) { return L.indexOf(x) >= 0; })[0];
  var l = [q, s, nav, "en"].filter(function (x) { return L.indexOf(x) >= 0; })[0];
  if (q && L.indexOf(q) >= 0) try { localStorage.setItem("siteLang", q); } catch (e) {}
  h.lang = l; h.dir = (l === "he" || l === "ar") ? "rtl" : "ltr";
  h.dataset.motion = m || (matchMedia("(prefers-reduced-motion: reduce)").matches ? "off" : "on");
})();
