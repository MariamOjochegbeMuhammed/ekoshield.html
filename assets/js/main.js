/* =========================================================================
   EKOSHIELD — PAGE BOOTSTRAP
   Runs on every page after header/footer partials are rendered: wires up
   FAQ accordions, scroll-reveal animations, password visibility toggles,
   footer year and (re)renders any Lucide icons inserted dynamically.
   ========================================================================= */
(function () {
  "use strict";

  function initPasswordToggles() {
    document.querySelectorAll(".js-toggle-password").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var wrap = btn.closest(".input-icon-wrap");
        var input = wrap && wrap.querySelector("input");
        if (!input) return;
        var showing = input.type === "text";
        input.type = showing ? "password" : "text";
        btn.innerHTML = showing ? '<i data-lucide="eye" width="18" height="18"></i>' : '<i data-lucide="eye-off" width="18" height="18"></i>';
        window.EKO_UI && window.EKO_UI.refreshIcons();
      });
    });
  }

  function init() {
    if (window.EKO_UI) {
      window.EKO_UI.initAccordion(document);
      window.EKO_UI.initRevealOnScroll();
      window.EKO_UI.initYear();
      window.EKO_UI.refreshIcons();
    }
    initPasswordToggles();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
