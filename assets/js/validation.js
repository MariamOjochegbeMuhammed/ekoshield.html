/* =========================================================================
   EKOSHIELD — SHARED FORM VALIDATION HELPERS
   Generic, dependency-free validators reused by the contact form, quote
   calculator, claims submission form and auth forms. Pairs with markup
   that places a `<p class="field-error" data-error-for="fieldName">`
   element beneath each input.
   ========================================================================= */
(function (global) {
  "use strict";

  var RULES = {
    required: function (v) { return v !== undefined && v !== null && String(v).trim().length > 0; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || ""); },
    phone: function (v) {
      var str = String(v || "");
      if (!/^\+?[0-9\s-]+$/.test(str)) return false;
      var digits = str.replace(/[^0-9]/g, "");
      return digits.length >= 7 && digits.length <= 15;
    },
    minLength: function (v, n) { return String(v || "").trim().length >= n; },
    number: function (v) { return v !== "" && !isNaN(Number(v)); },
    positiveNumber: function (v) { return RULES.number(v) && Number(v) > 0; }
  };

  var MAX_FILE_MB = 8;
  var ALLOWED_DOC_TYPES = ["image/jpeg", "image/png", "image/webp", "video/mp4", "application/pdf"];
  var ALLOWED_DOC_EXT = [".jpg", ".jpeg", ".png", ".webp", ".mp4", ".pdf"];

  function validateFile(file) {
    var sizeOk = file.size <= MAX_FILE_MB * 1024 * 1024;
    var ext = "." + file.name.split(".").pop().toLowerCase();
    var typeOk = ALLOWED_DOC_TYPES.indexOf(file.type) !== -1 || ALLOWED_DOC_EXT.indexOf(ext) !== -1;
    if (!typeOk) return { ok: false, error: file.name + ": unsupported file type. Use JPG, PNG, WEBP, MP4 or PDF." };
    if (!sizeOk) return { ok: false, error: file.name + ": file exceeds the " + MAX_FILE_MB + "MB limit." };
    return { ok: true };
  }

  function showError(form, field, message) {
    var errorEl = form.querySelector('[data-error-for="' + field + '"]');
    var inputEl = form.querySelector('[name="' + field + '"]');
    if (errorEl) errorEl.textContent = message || "";
    if (inputEl) inputEl.classList.toggle("invalid", !!message);
  }

  function clearErrors(form) {
    form.querySelectorAll(".field-error").forEach(function (el) { el.textContent = ""; });
    form.querySelectorAll(".invalid").forEach(function (el) { el.classList.remove("invalid"); });
  }

  /**
   * Validate a form against a rules map and surface errors inline.
   * rules: { fieldName: [{ test: fn(value, formData)=>bool, message: string }] }
   * Returns true if the form is valid.
   */
  function validate(form, rules) {
    clearErrors(form);
    var data = Object.fromEntries(new FormData(form).entries());
    var valid = true;
    Object.keys(rules).forEach(function (field) {
      var value = data[field];
      var checks = rules[field];
      for (var i = 0; i < checks.length; i++) {
        if (!checks[i].test(value, data)) {
          showError(form, field, checks[i].message);
          valid = false;
          break;
        }
      }
    });
    return { valid: valid, data: data };
  }

  global.EKO_VALIDATE = {
    RULES: RULES,
    MAX_FILE_MB: MAX_FILE_MB,
    validateFile: validateFile,
    showError: showError,
    clearErrors: clearErrors,
    validate: validate
  };
})(window);
