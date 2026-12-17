/* =========================================================================
   EKOSHIELD — SHARED UTILITIES
   Small, framework-free helpers reused by every page: currency/date
   formatting, id/reference generation, query-string parsing and HTML
   escaping. Kept dependency-free on purpose.
   ========================================================================= */
(function (global) {
  "use strict";

  function formatNaira(amount) {
    var n = Number(amount) || 0;
    return "₦" + n.toLocaleString("en-NG", { maximumFractionDigits: 0 });
  }

  function formatDate(value) {
    if (!value) return "—";
    var d = new Date(value);
    if (isNaN(d.getTime())) return String(value);
    return d.toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" });
  }

  function formatDateTime(value) {
    if (!value) return "—";
    var d = new Date(value);
    if (isNaN(d.getTime())) return String(value);
    return d.toLocaleString("en-NG", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  function genId(prefix) {
    return (prefix || "id") + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function genRef(prefix) {
    var digits = Math.floor(10000 + Math.random() * 89999);
    return prefix + "-" + digits;
  }

  function qs(name) {
    var params = new URLSearchParams(window.location.search);
    return params.get(name);
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (ch) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch];
    });
  }

  function debounce(fn, wait) {
    var t;
    return function () {
      var args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, wait || 200);
    };
  }

  function initials(fullName) {
    if (!fullName) return "?";
    var parts = String(fullName).trim().split(/\s+/);
    var out = parts[0].charAt(0);
    if (parts.length > 1) out += parts[parts.length - 1].charAt(0);
    return out.toUpperCase();
  }

  /** Normalises a display phone number into a dialable tel: href (keeps leading +, strips spaces/brackets/dashes). */
  function telHref(phone) {
    return "tel:" + String(phone || "").replace(/[^\d+]/g, "");
  }

  global.EKO_UTILS = {
    formatNaira: formatNaira,
    formatDate: formatDate,
    formatDateTime: formatDateTime,
    genId: genId,
    genRef: genRef,
    qs: qs,
    escapeHtml: escapeHtml,
    debounce: debounce,
    initials: initials,
    telHref: telHref
  };
})(window);
