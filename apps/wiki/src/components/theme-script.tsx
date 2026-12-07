// Inline no-flash script for <head>. Restores color-mode and Helical theme from
// localStorage before the browser paints the first frame.
export const THEME_INIT_SCRIPT = `try {
  var root = document.documentElement;
  var mq = window.matchMedia("(prefers-color-scheme: dark)");
  function applyMode() {
    var mode = localStorage.getItem("diffwiki:color-mode") || "system";
    var dark = mode === "dark" || (mode === "system" && mq.matches);
    root.classList.toggle("dark", dark);
  }
  applyMode();
  mq.addEventListener("change", function() {
    var mode = localStorage.getItem("diffwiki:color-mode") || "system";
    if (mode === "system") applyMode();
  });
  var theme = localStorage.getItem("diffwiki:theme") || "helical-ui";
  var toRemove = [];
  root.classList.forEach(function(cls) {
    if (cls.indexOf("theme-") === 0) toRemove.push(cls);
  });
  for (var i = 0; i < toRemove.length; i++) root.classList.remove(toRemove[i]);
  root.classList.add("theme-" + theme);
} catch (e) { /* localStorage unavailable — non-fatal */ }`;
