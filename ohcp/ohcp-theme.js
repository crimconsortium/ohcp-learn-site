// OHCP design kit: light and dark switch. For new sites only; a tool that already has a switch keeps its own script.
// Load in <head> without defer, so the page never flashes the wrong colours.
// It follows the device setting and stores nothing. To remember a visitor's choice in their own browser,
// add data-remember="your-site:theme" to the script tag.
(function () {
  var root = document.documentElement, me = document.currentScript;
  var key = me && me.getAttribute("data-remember"), chosen = null;
  var device = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
  if (key) try { var kept = localStorage.getItem(key); if (kept === "light" || kept === "dark") chosen = kept; } catch (e) {}
  function apply() {
    var dark = (chosen || (device && device.matches ? "dark" : "light")) === "dark";
    root.setAttribute("data-theme", dark ? "dark" : "light");
    Array.prototype.forEach.call(document.querySelectorAll("[data-ohcp-theme]"), function (b) {
      b.hidden = false;
      b.title = dark ? "Switch to light mode" : "Switch to dark mode";
      b.setAttribute("aria-label", b.title);
    });
  }
  apply();
  document.addEventListener("DOMContentLoaded", apply);
  if (device && device.addEventListener) device.addEventListener("change", apply);
  document.addEventListener("click", function (e) {
    if (!e.target.closest || !e.target.closest("[data-ohcp-theme]")) return;
    chosen = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    if (key) try { localStorage.setItem(key, chosen); } catch (x) {}
    apply();
  });
})();
