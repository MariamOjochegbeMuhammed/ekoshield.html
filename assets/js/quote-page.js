/* =========================================================================
   EKOSHIELD — QUOTE CALCULATOR PAGE CONTROLLER
   Wires the product picker, dynamic per-product form, pricing engine
   (calculator.js) and the quote result / save / download / continue
   application actions used on quote.html.
   ========================================================================= */
(function () {
  "use strict";

  var ICONS = { car: "car", "heart-pulse": "heart-pulse", home: "home", briefcase: "briefcase", "shield-plus": "shield-plus" };
  var products = EKO_STORE.getProducts();
  var activeProduct = null;
  var lastQuote = null;

  EKO_UI.renderHeader("");
  EKO_UI.renderFooter();
  EKO_UI.renderFloatingClaimsButton();

  /* ------------------------------ Product picker --------------------------- */
  var cardsEl = document.getElementById("productSelectCards");
  cardsEl.innerHTML = products.map(function (p) {
    return (
      '<div class="select-card" data-slug="' + p.slug + '" role="button" tabindex="0">' +
        '<i data-lucide="' + (ICONS[p.icon] || "shield") + '" style="display:block;margin:0 auto .5rem"></i>' +
        p.name +
      '</div>'
    );
  }).join("");

  cardsEl.querySelectorAll(".select-card").forEach(function (card) {
    card.addEventListener("click", function () { selectProduct(card.dataset.slug); });
    card.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectProduct(card.dataset.slug); } });
  });
  EKO_UI.refreshIcons();

  function selectProduct(slug) {
    activeProduct = products.filter(function (p) { return p.slug === slug; })[0];
    cardsEl.querySelectorAll(".select-card").forEach(function (c) { c.classList.toggle("active", c.dataset.slug === slug); });
    document.getElementById("dynamicFormCard").style.display = "block";
    document.getElementById("quoteResultWrap").style.display = "none";
    document.getElementById("dynamicFormTitle").textContent = "2. Tell us about your " + activeProduct.category.toLowerCase() + " cover";
    renderDynamicForm(activeProduct);
    document.getElementById("dynamicFormCard").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  var preselect = EKO_UTILS.qs("product");
  if (preselect && products.some(function (p) { return p.slug === preselect; })) {
    selectProduct(preselect);
  }

  /* ------------------------------ Dynamic forms ------------------------------ */
  function selectCardsField(name, options, defaultValue) {
    return (
      '<div class="form-field">' +
        '<input type="hidden" name="' + name + '" value="' + (defaultValue || options[0]) + '">' +
        '<div class="select-cards" data-group="' + name + '">' +
        options.map(function (opt) {
          return '<div class="select-card' + (opt === defaultValue ? " active" : "") + '" data-value="' + opt + '">' + opt + '</div>';
        }).join("") +
        '</div>' +
      '</div>'
    );
  }

  function frequencyField(defaultValue) {
    return (
      '<div class="form-field">' +
        '<label for="qf-frequency">Payment frequency</label>' +
        '<select id="qf-frequency" name="frequency">' +
          '<option value="annual"' + (defaultValue === "annual" ? " selected" : "") + '>Annual</option>' +
          '<option value="quarterly"' + (defaultValue === "quarterly" ? " selected" : "") + '>Quarterly</option>' +
          '<option value="monthly"' + (defaultValue === "monthly" ? " selected" : "") + '>Monthly</option>' +
        '</select>' +
      '</div>'
    );
  }

  function renderDynamicForm(product) {
    var form = document.getElementById("quoteForm");
    var type = product.pricing.type;
    var html = "";

    if (type === "auto") {
      html +=
        '<div class="form-field"><label>Coverage type</label>' + selectCardsField("coverageType", product.coverageTypes, "Third Party") + '</div>' +
        '<div class="form-field" id="vehicleValueField" style="display:none">' +
          '<label for="qf-vehicleValue">Estimated vehicle value (₦)</label>' +
          '<input type="number" id="qf-vehicleValue" name="vehicleValue" min="0" step="10000" placeholder="e.g. 6500000">' +
          '<p class="field-error" data-error-for="vehicleValue"></p>' +
        '</div>' +
        (product.addons.length ? (
          '<div class="form-field"><label>Optional add-ons</label>' +
          '<div style="display:grid;gap:.5rem;margin-top:.4rem">' +
          product.addons.map(function (a) {
            return '<label class="checkbox-row"><input type="checkbox" name="addons" value="' + a.name + '"><span>' + a.name + ' — ' + EKO_UTILS.formatNaira(a.flatFeeNGN) + '<br><span class="muted" style="font-size:.78rem">' + a.description + '</span></span></label>';
          }).join("") +
          '</div></div>'
        ) : "") +
        frequencyField("annual");
    } else if (type === "health") {
      html +=
        '<div class="form-field"><label>Plan type</label>' + selectCardsField("planType", product.coverageTypes, "Individual") + '</div>' +
        '<div class="form-field" id="familySizeField" style="display:none">' +
          '<label for="qf-familySize">Number of family members (incl. you)</label>' +
          '<input type="number" id="qf-familySize" name="familySize" min="1" max="12" value="2">' +
          '<p class="field-error" data-error-for="familySize"></p>' +
        '</div>' +
        '<div class="form-field" id="employeeCountField" style="display:none">' +
          '<label for="qf-employeeCount">Number of employees</label>' +
          '<input type="number" id="qf-employeeCount" name="employeeCount" min="1" value="5">' +
          '<p class="field-error" data-error-for="employeeCount"></p>' +
        '</div>' +
        frequencyField("annual");
    } else if (type === "property") {
      html +=
        '<div class="form-row">' +
          '<div class="form-field">' +
            '<label for="qf-propertyType">Property type</label>' +
            '<select id="qf-propertyType" name="propertyType">' +
              Object.keys(EKO_CALC.PROPERTY_TYPE_MULTIPLIER).map(function (t) { return '<option>' + t + '</option>'; }).join("") +
            '</select>' +
          '</div>' +
          '<div class="form-field">' +
            '<label for="qf-location">Property location</label>' +
            '<select id="qf-location" name="location">' +
              EKO_DATA.LAGOS_AREAS.map(function (a) { return '<option>' + a + '</option>'; }).join("") +
            '</select>' +
            '<p class="hint">Flood-prone areas: ' + EKO_CALC.FLOOD_PRONE_AREAS.join(", ") + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="form-field">' +
          '<label for="qf-propertyValue">Estimated property value (₦)</label>' +
          '<input type="number" id="qf-propertyValue" name="propertyValue" min="0" step="50000" placeholder="e.g. 35000000">' +
          '<p class="field-error" data-error-for="propertyValue"></p>' +
        '</div>' +
        '<div class="form-field"><label>Occupancy status</label>' + selectCardsField("occupancy", product.coverageTypes, "Owner-Occupied") + '</div>' +
        frequencyField("annual");
    } else if (type === "sme") {
      html +=
        '<div class="form-field">' +
          '<label for="qf-businessType">Business category</label>' +
          '<select id="qf-businessType" name="businessType">' +
            product.coverageTypes.map(function (t) { return '<option>' + t + '</option>'; }).join("") +
          '</select>' +
        '</div>' +
        '<div class="form-row">' +
          '<div class="form-field">' +
            '<label for="qf-employeeCount">Number of employees</label>' +
            '<input type="number" id="qf-employeeCount" name="employeeCount" min="0" value="3">' +
          '</div>' +
          '<div class="form-field">' +
            '<label for="qf-assetValue">Estimated business assets (₦)</label>' +
            '<input type="number" id="qf-assetValue" name="assetValue" min="0" step="50000" placeholder="e.g. 4000000">' +
            '<p class="field-error" data-error-for="assetValue"></p>' +
          '</div>' +
        '</div>' +
        '<label class="checkbox-row"><input type="checkbox" name="groupLife"><span>Add Employee Group Life cover (+' + EKO_UTILS.formatNaira(product.pricing.groupLifeAddonNGN) + '/year)</span></label>' +
        frequencyField("annual");
    } else if (type === "life") {
      html +=
        '<div class="form-row">' +
          '<div class="form-field">' +
            '<label for="qf-age">Your age</label>' +
            '<input type="number" id="qf-age" name="age" min="18" max="75" value="30">' +
            '<p class="field-error" data-error-for="age"></p>' +
          '</div>' +
          '<div class="form-field">' +
            '<label for="qf-coverageAmount">Desired coverage amount (₦)</label>' +
            '<input type="number" id="qf-coverageAmount" name="coverageAmount" min="1000000" step="1000000" placeholder="e.g. 20000000">' +
            '<p class="field-error" data-error-for="coverageAmount"></p>' +
          '</div>' +
        '</div>' +
        '<label class="checkbox-row"><input type="checkbox" name="educationRider"><span>Add Children\'s Education Trust rider (+' + EKO_UTILS.formatNaira(product.pricing.educationRiderMonthlyNGN) + '/month)</span></label>' +
        frequencyField("monthly");
    }

    html += '<button type="submit" class="btn btn-primary btn-block" style="margin-top:1rem">Calculate My Premium</button>';
    form.innerHTML = html;
    bindSelectCards(form);
    bindConditionalFields(form, type);
    form.onsubmit = function (e) { e.preventDefault(); handleCalculate(product, type); };
  }

  function bindSelectCards(form) {
    form.querySelectorAll(".select-cards").forEach(function (group) {
      var name = group.dataset.group;
      var hidden = form.querySelector('input[type="hidden"][name="' + name + '"]');
      group.querySelectorAll(".select-card").forEach(function (card) {
        card.addEventListener("click", function () {
          group.querySelectorAll(".select-card").forEach(function (c) { c.classList.remove("active"); });
          card.classList.add("active");
          hidden.value = card.dataset.value;
          form.dispatchEvent(new Event("eko:fieldchange"));
        });
      });
    });
  }

  function bindConditionalFields(form, type) {
    function refresh() {
      var data = Object.fromEntries(new FormData(form).entries());
      if (type === "auto") {
        document.getElementById("vehicleValueField").style.display = data.coverageType === "Comprehensive" ? "block" : "none";
      } else if (type === "health") {
        document.getElementById("familySizeField").style.display = data.planType === "Family" ? "block" : "none";
        document.getElementById("employeeCountField").style.display = data.planType === "Corporate" ? "block" : "none";
      }
    }
    form.addEventListener("eko:fieldchange", refresh);
    refresh();
  }

  /* ------------------------------ Calculate --------------------------------- */
  function handleCalculate(product, type) {
    var form = document.getElementById("quoteForm");
    var R = EKO_VALIDATE.RULES;
    var rules = {};
    if (type === "auto") {
      rules.vehicleValue = [{ test: function (v, d) { return d.coverageType !== "Comprehensive" || R.positiveNumber(v); }, message: "Enter the estimated vehicle value." }];
    } else if (type === "property") {
      rules.propertyValue = [{ test: R.positiveNumber, message: "Enter the estimated property value." }];
    } else if (type === "sme") {
      rules.assetValue = [{ test: R.number, message: "Enter your estimated business assets (or 0)." }];
    } else if (type === "life") {
      rules.age = [{ test: function (v) { return R.number(v) && Number(v) >= 18; }, message: "Minimum age is 18." }];
      rules.coverageAmount = [{ test: R.positiveNumber, message: "Enter your desired coverage amount." }];
    }
    var result = EKO_VALIDATE.validate(form, rules);
    if (!result.valid) return;

    var data = result.data;
    data.addons = new FormData(form).getAll("addons");
    data.groupLife = data.groupLife === "on";
    data.educationRider = data.educationRider === "on";

    var quote = EKO_CALC.calculatePremium(product, data);
    lastQuote = {
      id: EKO_UTILS.genId("qte"),
      quoteReference: EKO_UTILS.genRef("QTE-EKO"),
      productId: product.id,
      productName: product.name,
      calculatedPremium: quote.frequencyAmount,
      annualEquivalent: quote.annual,
      premiumFrequency: quote.frequency,
      breakdown: quote.breakdown,
      inputSummary: summarise(product, data),
      rawInput: data,
      status: "Generated",
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    };
    renderResult(lastQuote);
  }

  function summarise(product, data) {
    var parts = [product.category];
    if (data.coverageType) parts.push(data.coverageType);
    if (data.planType) parts.push(data.planType + " plan");
    if (data.occupancy) parts.push(data.occupancy);
    if (data.businessType) parts.push(data.businessType);
    if (data.age) parts.push("Age " + data.age);
    if (data.coverageAmount) parts.push(EKO_UTILS.formatNaira(data.coverageAmount) + " cover");
    return parts.join(" · ");
  }

  function renderResult(quote) {
    document.getElementById("quoteResultWrap").style.display = "block";
    document.getElementById("qrProductName").textContent = quote.productName;
    document.getElementById("qrReference").textContent = quote.quoteReference;
    document.getElementById("qrSummary").textContent = quote.inputSummary;
    document.getElementById("qrFrequencyLabel").textContent = quote.premiumFrequency;
    document.getElementById("qrAmount").textContent = EKO_UTILS.formatNaira(quote.calculatedPremium);
    document.getElementById("qrAnnualNote").textContent = quote.premiumFrequency === "annual" ? "" : "Annual equivalent: " + EKO_UTILS.formatNaira(quote.annualEquivalent);
    document.getElementById("qrDate").textContent = EKO_UTILS.formatDate(quote.createdAt);
    document.getElementById("qrExpiry").textContent = EKO_UTILS.formatDate(quote.expiresAt);

    var maxAmount = Math.max.apply(null, quote.breakdown.map(function (b) { return Math.abs(b.amount); })) || 1;
    document.getElementById("qrBreakdown").innerHTML = quote.breakdown.map(function (b) {
      var pct = Math.min(100, Math.round((Math.abs(b.amount) / maxAmount) * 100));
      return (
        '<div class="bar-row">' +
          '<span>' + b.label + '</span>' +
          '<span class="bar-track"><span class="bar-fill' + (b.amount < 0 ? " navy" : "") + '" style="width:' + pct + '%"></span></span>' +
          '<span>' + EKO_UTILS.formatNaira(b.amount) + '</span>' +
        '</div>'
      );
    }).join("");

    document.getElementById("quoteResultWrap").scrollIntoView({ behavior: "smooth", block: "start" });
    EKO_UI.refreshIcons();
  }

  document.getElementById("saveQuoteBtn").addEventListener("click", function () {
    if (!lastQuote) return;
    if (!EKO_AUTH.isAuthenticated()) {
      EKO_UI.toast("Log in to save this quote", "Create a free account or log in, then recalculate to save your quote.", "error");
      setTimeout(function () { window.location.href = "register.html"; }, 1200);
      return;
    }
    var user = EKO_AUTH.getCurrentUser();
    EKO_STORE.saveQuote(Object.assign({ userId: user.id, status: "Saved" }, lastQuote));
    EKO_UI.toast("Quote saved", "View it anytime under My Quotes in your dashboard.", "success");
  });

  document.getElementById("downloadQuoteBtn").addEventListener("click", function () {
    if (!lastQuote) return;
    window.print();
  });

  var applyModal = document.getElementById("applyModal");
  document.getElementById("continueApplicationBtn").addEventListener("click", function () {
    if (!lastQuote) return;
    if (!EKO_AUTH.isAuthenticated()) {
      EKO_UI.toast("Create an account to continue", "Log in or register to complete your application.", "error");
      setTimeout(function () { window.location.href = "register.html"; }, 1200);
      return;
    }
    document.getElementById("applySummary").textContent = lastQuote.productName + " — " + EKO_UTILS.formatNaira(lastQuote.calculatedPremium) + " / " + lastQuote.premiumFrequency;
    document.getElementById("applyStatus").textContent = "";
    applyModal.classList.add("open");
  });
  document.getElementById("closeApplyModal").addEventListener("click", function () { applyModal.classList.remove("open"); });

  applyModal.querySelectorAll("[data-provider]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var provider = btn.dataset.provider;
      var statusEl = document.getElementById("applyStatus");
      applyModal.querySelectorAll("[data-provider]").forEach(function (b) { b.disabled = true; });
      statusEl.textContent = "Verifying demo payment with " + provider + "…";
      setTimeout(function () {
        var user = EKO_AUTH.getCurrentUser();
        var policyNumber = "EKO-" + new Date().getFullYear() + "-" + Math.floor(10000 + Math.random() * 89999);
        var policy = EKO_STORE.createPolicy({
          id: EKO_UTILS.genId("pol"),
          policyNumber: policyNumber,
          userId: user.id,
          productId: activeProduct.id,
          productName: activeProduct.name,
          category: activeProduct.category,
          coverageType: (lastQuote.rawInput && (lastQuote.rawInput.coverageType || lastQuote.rawInput.planType || lastQuote.rawInput.occupancy || lastQuote.rawInput.businessType)) || activeProduct.coverageTypes[0],
          premium: lastQuote.calculatedPremium,
          premiumFrequency: lastQuote.premiumFrequency,
          status: "Active",
          startDate: new Date().toISOString().slice(0, 10),
          expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
          addons: []
        });
        EKO_STORE.createPayment({
          id: EKO_UTILS.genId("pay"),
          userId: user.id,
          policyNumber: policy.policyNumber,
          amount: lastQuote.calculatedPremium,
          currency: "NGN",
          provider: provider,
          reference: provider.indexOf("Paystack") === 0 ? EKO_UTILS.genRef("PSK-DEMO") : EKO_UTILS.genRef("FLW-DEMO"),
          status: "Successful",
          createdAt: new Date().toISOString()
        });
        EKO_STORE.createNotification({
          id: EKO_UTILS.genId("ntf"), userId: user.id, title: "Policy activated",
          message: "Your " + activeProduct.name + " policy " + policy.policyNumber + " is now active (DEMO).",
          isRead: false, createdAt: new Date().toISOString()
        });
        EKO_STORE.addAuditLog(user.fullName, "POLICY_PURCHASED_DEMO", "Policy", policy.policyNumber, "Simulated payment via " + provider);
        statusEl.textContent = "Demo payment verified. Redirecting to your dashboard…";
        setTimeout(function () { window.location.href = "dashboard/policies.html"; }, 900);
      }, 1200);
    });
  });
})();
