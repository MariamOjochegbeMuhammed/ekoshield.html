/* =========================================================================
   EKOSHIELD — CLAIMS CENTRE CONTROLLER
   Handles the submit-new-claim / track-existing-claim tabs on claims.html:
   policy selection, client-side file validation, claim creation, and the
   visual claim status tracker.
   ========================================================================= */
(function () {
  "use strict";

  EKO_UI.renderHeader("claims");
  EKO_UI.renderFooter();

  document.getElementById("claimsHotlineText").textContent = EKO_DATA.COMPANY.claimsHotline;

  var submitPanel = document.getElementById("submitPanel");
  var trackPanel = document.getElementById("trackPanel");
  var tabSubmit = document.getElementById("tabSubmit");
  var tabTrack = document.getElementById("tabTrack");

  function showTab(which) {
    var submitting = which === "submit";
    submitPanel.style.display = submitting ? "block" : "none";
    trackPanel.style.display = submitting ? "none" : "block";
    tabSubmit.className = "btn btn-sm " + (submitting ? "btn-primary" : "btn-outline-navy");
    tabTrack.className = "btn btn-sm " + (submitting ? "btn-outline-navy" : "btn-primary");
  }
  tabSubmit.addEventListener("click", function () { showTab("submit"); });
  tabTrack.addEventListener("click", function () { showTab("track"); });
  showTab(new URLSearchParams(location.search).get("tab") === "track" ? "track" : "submit");

  /* ------------------------------ Submit claim ------------------------------ */
  var user = EKO_AUTH.getCurrentUser();
  var claimForm = document.getElementById("claimForm");

  if (!user) {
    claimForm.style.display = "none";
    document.getElementById("submitLoggedOut").style.display = "block";
  } else {
    var policySelect = document.getElementById("cl-policyNumber");
    var policies = EKO_STORE.getPoliciesForUser(user.id);
    if (!policies.length) {
      policySelect.innerHTML = '<option value="">No policies found — purchase a policy first</option>';
    } else {
      policySelect.innerHTML = policies.map(function (p) {
        return '<option value="' + p.policyNumber + '">' + p.policyNumber + " — " + p.productName + "</option>";
      }).join("");
    }

    var selectedFiles = [];
    var fileDrop = document.getElementById("fileDrop");
    var fileInput = document.getElementById("fileInput");
    var fileList = document.getElementById("fileList");
    var fileError = document.getElementById("fileError");

    fileDrop.addEventListener("click", function () { fileInput.click(); });
    fileDrop.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInput.click(); } });
    ["dragover", "dragenter"].forEach(function (evt) {
      fileDrop.addEventListener(evt, function (e) { e.preventDefault(); fileDrop.classList.add("drag-over"); });
    });
    ["dragleave", "drop"].forEach(function (evt) {
      fileDrop.addEventListener(evt, function (e) { e.preventDefault(); fileDrop.classList.remove("drag-over"); });
    });
    fileDrop.addEventListener("drop", function (e) { handleFiles(e.dataTransfer.files); });
    fileInput.addEventListener("change", function () { handleFiles(fileInput.files); fileInput.value = ""; });

    function handleFiles(fileListInput) {
      fileError.textContent = "";
      Array.prototype.forEach.call(fileListInput, function (file) {
        var check = EKO_VALIDATE.validateFile(file);
        if (!check.ok) { fileError.textContent = check.error; return; }
        if (selectedFiles.length >= 6) { fileError.textContent = "You can attach up to 6 files per claim."; return; }
        selectedFiles.push(file);
      });
      renderFileList();
    }

    function renderFileList() {
      fileList.innerHTML = selectedFiles.map(function (f, i) {
        return '<div class="file-chip"><span><i data-lucide="file" width="14" height="14"></i> ' + f.name + ' (' + (f.size / 1024).toFixed(0) + ' KB)</span><button type="button" data-index="' + i + '">Remove</button></div>';
      }).join("");
      fileList.querySelectorAll("button[data-index]").forEach(function (btn) {
        btn.addEventListener("click", function () { selectedFiles.splice(Number(btn.dataset.index), 1); renderFileList(); });
      });
      EKO_UI.refreshIcons();
    }

    var R = EKO_VALIDATE.RULES;
    claimForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var result = EKO_VALIDATE.validate(claimForm, {
        policyNumber: [{ test: R.required, message: "Select the policy this claim relates to." }],
        incidentDate: [{ test: R.required, message: "Enter the incident date." }, { test: function (v) { return new Date(v) <= new Date(); }, message: "Incident date cannot be in the future." }],
        incidentLocation: [{ test: R.required, message: "Enter the incident location." }],
        description: [{ test: R.required, message: "Describe what happened." }, { test: function (v) { return R.minLength(v, 15); }, message: "Please provide a bit more detail (15+ characters)." }],
        estimatedLoss: [{ test: R.required, message: "Enter the estimated loss amount." }, { test: R.positiveNumber, message: "Enter a valid amount." }],
        contactPhone: [{ test: R.required, message: "Enter a contact phone number." }, { test: R.phone, message: "Enter a valid phone number." }]
      });
      if (!result.valid) return;

      var btn = document.getElementById("claimSubmitBtn");
      btn.disabled = true;
      btn.textContent = "Submitting…";

      setTimeout(function () {
        var claim = EKO_STORE.createClaim({
          id: EKO_UTILS.genId("clm"),
          claimReference: EKO_UTILS.genRef("CLM-EKO"),
          policyNumber: result.data.policyNumber,
          userId: user.id,
          category: result.data.category,
          description: result.data.description,
          incidentDate: result.data.incidentDate,
          incidentLocation: result.data.incidentLocation,
          estimatedLoss: Number(result.data.estimatedLoss),
          contactPhone: result.data.contactPhone,
          documents: selectedFiles.map(function (f) { return f.name; }),
          status: "Submitted",
          statusHistory: [{ status: "Submitted", date: new Date().toISOString(), note: "Claim submitted via Claims Centre (web)." }]
        });
        EKO_STORE.createNotification({
          id: EKO_UTILS.genId("ntf"), userId: user.id, title: "Claim submitted",
          message: "Your claim " + claim.claimReference + " has been submitted and is awaiting review.",
          isRead: false, createdAt: new Date().toISOString()
        });
        EKO_STORE.addAuditLog(user.fullName, "CLAIM_SUBMITTED", "Claim", claim.claimReference, "New claim submitted with " + selectedFiles.length + " document(s).");

        btn.disabled = false;
        btn.textContent = "Submit Claim";
        claimForm.reset();
        selectedFiles = [];
        renderFileList();
        EKO_UI.toast("Claim submitted", "Reference " + claim.claimReference + ". You can track it anytime.", "success");

        document.getElementById("tr-ref").value = claim.claimReference;
        document.getElementById("tr-policy").value = claim.policyNumber;
        showTab("track");
        renderTrack(claim);
      }, 800);
    });
  }

  /* ------------------------------ Track claim -------------------------------- */
  var trackForm = document.getElementById("trackForm");
  trackForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var R = EKO_VALIDATE.RULES;
    var result = EKO_VALIDATE.validate(trackForm, {
      claimReference: [{ test: R.required, message: "Enter your claim reference." }],
      policyNumber: [{ test: R.required, message: "Enter the related policy number." }]
    });
    if (!result.valid) return;

    var claim = EKO_STORE.getClaimByReference(result.data.claimReference);
    var resultEl = document.getElementById("trackResult");
    if (!claim || claim.policyNumber.toUpperCase() !== result.data.policyNumber.trim().toUpperCase()) {
      resultEl.style.display = "block";
      resultEl.innerHTML = '<div class="empty-state"><div class="icon-badge" style="margin:0 auto"><i data-lucide="search-x"></i></div><h3 style="margin-top:1rem">No matching claim found</h3><p class="muted" style="margin-top:.5rem">Double-check your claim reference and policy number, or call our 24/7 claims hotline.</p></div>';
      EKO_UI.refreshIcons();
      return;
    }
    renderTrack(claim);
  });

  function renderTrack(claim) {
    var resultEl = document.getElementById("trackResult");
    resultEl.style.display = "block";

    var statuses = EKO_DATA.CLAIM_STATUSES.filter(function (s) { return s !== "Rejected"; });
    var currentIndex = statuses.indexOf(claim.status);
    var rejected = claim.status === "Rejected";

    var trackerHtml = statuses.map(function (s, i) {
      var cls = rejected ? (i === 0 ? "complete" : "") : (i < currentIndex ? "complete" : i === currentIndex ? "active" : "");
      return '<div class="tracker-step ' + cls + '"><div class="tracker-dot">' + (cls === "complete" ? '<i data-lucide="check" width="16" height="16"></i>' : (i + 1)) + '</div><div class="tracker-label">' + s + '</div></div>';
    }).join("");

    var historyHtml = (claim.statusHistory || []).slice().reverse().map(function (h) {
      return '<div class="card" style="margin-bottom:.6rem"><div class="flex-between"><strong>' + h.status + '</strong><span class="muted" style="font-size:.78rem">' + EKO_UTILS.formatDateTime(h.date) + '</span></div><p class="muted" style="font-size:.85rem;margin-top:.3rem">' + (h.note || "") + '</p></div>';
    }).join("");

    resultEl.innerHTML =
      '<div class="flex-between" style="flex-wrap:wrap;gap:.5rem">' +
        '<div><h3>Claim ' + claim.claimReference + '</h3><p class="muted" style="font-size:.85rem">' + claim.category + ' · Policy ' + claim.policyNumber + '</p></div>' +
        statusBadge(claim.status) +
      '</div>' +
      (rejected ? '<div class="tracker" style="margin-top:1.5rem"><div class="tracker-step complete"><div class="tracker-dot" style="background:var(--danger);border-color:var(--danger);color:#fff">!</div><div class="tracker-label">Rejected</div></div></div>' : '<div class="tracker">' + trackerHtml + '</div>') +
      '<p class="callout" style="margin-top:1rem">' + (EKO_DATA.CLAIM_STATUS_COPY[claim.status] || "") + '</p>' +
      '<h4 style="margin-top:var(--space-6)">Status history</h4>' +
      '<div style="margin-top:.75rem">' + historyHtml + '</div>';
    EKO_UI.refreshIcons();
  }

  function statusBadge(status) {
    var map = { "Settled": "success", "Approved": "success", "Rejected": "danger", "Payment Processing": "warning", "Under Review": "warning", "Additional Information Required": "warning", "Submitted": "neutral" };
    var cls = map[status] || "neutral";
    return '<span class="badge badge-' + cls + '"><span class="badge-dot"></span>' + status + '</span>';
  }

  var prefillRef = EKO_UTILS.qs("ref");
  if (prefillRef) {
    document.getElementById("tr-ref").value = prefillRef;
    var c = EKO_STORE.getClaimByReference(prefillRef);
    if (c) { document.getElementById("tr-policy").value = c.policyNumber; showTab("track"); renderTrack(c); }
  }
})();
