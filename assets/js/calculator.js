/* =========================================================================
   EKOSHIELD — INSTANT QUOTE PRICING ENGINE
   Pure, well-documented, illustrative premium calculation functions. These
   mirror the "trusted backend service" described in the spec — in this
   static demo they run in the browser, but are deliberately isolated from
   the UI code so they could be lifted into a real server-side API route
   with no changes to their signatures.

   ALL RESULTS ARE ILLUSTRATIVE DEMONSTRATION PRICING, NOT ACTUARIAL RATES.
   ========================================================================= */
(function (global) {
  "use strict";

  var FLOOD_PRONE_AREAS = ["Lekki Phase 1", "Ajah", "Victoria Island", "Apapa", "Ojota"];
  var PROPERTY_TYPE_MULTIPLIER = { "Apartment": 1.0, "Detached House": 1.1, "Duplex": 1.15, "Shop / Commercial": 1.3 };

  function round(n) { return Math.round(n); }

  /** Converts an annual-equivalent premium into the requested payment frequency. */
  function toFrequency(annual, frequency) {
    if (frequency === "monthly") return annual / 12;
    if (frequency === "quarterly") return annual / 4;
    return annual;
  }

  /* --------------------------------- Auto ---------------------------------- */
  function calcAuto(input) {
    var product = input.product;
    var breakdown = [];
    var base;
    if (input.coverageType === "Third Party") {
      base = product.pricing.thirdPartyFlatNGN;
      breakdown.push({ label: "Third Party base premium", amount: base });
    } else {
      var value = Math.max(0, Number(input.vehicleValue) || 0);
      base = value * product.pricing.comprehensiveRate;
      breakdown.push({ label: "Comprehensive (" + (product.pricing.comprehensiveRate * 100).toFixed(1) + "% of ₦" + value.toLocaleString("en-NG") + ")", amount: base });
    }
    var addonsTotal = 0;
    (input.addons || []).forEach(function (addonName) {
      var addon = product.addons.filter(function (a) { return a.name === addonName; })[0];
      if (addon) { addonsTotal += addon.flatFeeNGN; breakdown.push({ label: addon.name, amount: addon.flatFeeNGN }); }
    });
    var annual = base + addonsTotal;
    return finalize(annual, input.frequency, breakdown);
  }

  /* -------------------------------- Health ---------------------------------- */
  function calcHealth(input) {
    var product = input.product;
    var breakdown = [];
    var annual;
    if (input.planType === "Corporate") {
      var employees = Math.max(1, parseInt(input.employeeCount, 10) || 1);
      annual = employees * product.pricing.corporatePerEmployeeNGN;
      breakdown.push({ label: employees + " employee(s) × ₦" + product.pricing.corporatePerEmployeeNGN.toLocaleString("en-NG"), amount: annual });
    } else {
      var members = Math.max(1, parseInt(input.familySize, 10) || 1);
      annual = product.pricing.baseNGN;
      breakdown.push({ label: "Base premium (1st member)", amount: annual });
      if (input.planType === "Family" && members > 1) {
        var extra = (members - 1) * product.pricing.perExtraMemberNGN;
        annual += extra;
        breakdown.push({ label: (members - 1) + " additional family member(s)", amount: extra });
      }
    }
    return finalize(annual, input.frequency, breakdown);
  }

  /* ------------------------------- Property ---------------------------------- */
  function calcProperty(input) {
    var product = input.product;
    var breakdown = [];
    var value = Math.max(0, Number(input.propertyValue) || 0);
    var typeMultiplier = PROPERTY_TYPE_MULTIPLIER[input.propertyType] || 1;
    var base = (product.pricing.baseNGN + value * product.pricing.valueRate) * typeMultiplier;
    breakdown.push({ label: "Base + value-based premium (" + input.propertyType + ")", amount: base });

    var floodProne = FLOOD_PRONE_AREAS.indexOf(input.location) !== -1;
    if (floodProne) {
      var loading = base * product.pricing.floodProneLoading;
      base += loading;
      breakdown.push({ label: "Flood-prone location loading (" + input.location + ")", amount: loading });
    }
    if (input.occupancy === "Tenant") {
      var discount = -(base * product.pricing.tenantDiscount);
      base += discount;
      breakdown.push({ label: "Tenant discount", amount: discount });
    }
    return finalize(base, input.frequency, breakdown);
  }

  /* ---------------------------------- SME ------------------------------------ */
  function calcSme(input) {
    var product = input.product;
    var breakdown = [];
    var employees = Math.max(0, parseInt(input.employeeCount, 10) || 0);
    var assets = Math.max(0, Number(input.assetValue) || 0);
    var annual = product.pricing.baseNGN + employees * product.pricing.perEmployeeNGN + assets * product.pricing.assetRate;
    breakdown.push({ label: "Base premium", amount: product.pricing.baseNGN });
    if (employees) breakdown.push({ label: employees + " employee(s) × ₦" + product.pricing.perEmployeeNGN.toLocaleString("en-NG"), amount: employees * product.pricing.perEmployeeNGN });
    if (assets) breakdown.push({ label: "Estimated assets (1% of ₦" + assets.toLocaleString("en-NG") + ")", amount: assets * product.pricing.assetRate });
    if (input.groupLife) {
      annual += product.pricing.groupLifeAddonNGN;
      breakdown.push({ label: "Employee Group Life add-on", amount: product.pricing.groupLifeAddonNGN });
    }
    return finalize(annual, input.frequency, breakdown);
  }

  /* --------------------------------- Life ------------------------------------- */
  function calcLife(input) {
    var product = input.product;
    var breakdown = [];
    var age = Math.max(18, parseInt(input.age, 10) || 18);
    var coverage = Math.max(0, Number(input.coverageAmount) || 0);
    var coveragePortion = (coverage / 1000000) * product.pricing.perMillionCoverageNGN;
    var monthly = product.pricing.baseMonthlyNGN + coveragePortion;
    breakdown.push({ label: "Base monthly premium", amount: product.pricing.baseMonthlyNGN });
    if (coveragePortion) breakdown.push({ label: "Coverage loading (₦" + coverage.toLocaleString("en-NG") + " @ ₦" + product.pricing.perMillionCoverageNGN + "/₦1m)", amount: coveragePortion });

    if (age > 40) {
      var ageLoading = monthly * product.pricing.ageLoadingOver40;
      monthly += ageLoading;
      breakdown.push({ label: "Age loading (over 40)", amount: ageLoading });
    }
    if (input.educationRider) {
      monthly += product.pricing.educationRiderMonthlyNGN;
      breakdown.push({ label: "Children's Education Trust rider", amount: product.pricing.educationRiderMonthlyNGN });
    }
    var annualEquivalent = monthly * 12;
    var frequencyAmount = input.frequency === "quarterly" ? monthly * 3 : input.frequency === "annual" ? annualEquivalent : monthly;
    return { annual: round(annualEquivalent), frequencyAmount: round(frequencyAmount), frequency: input.frequency, breakdown: breakdown.map(roundItem) };
  }

  function roundItem(item) { return { label: item.label, amount: round(item.amount) }; }

  function finalize(annual, frequency, breakdown) {
    return {
      annual: round(annual),
      frequencyAmount: round(toFrequency(annual, frequency)),
      frequency: frequency,
      breakdown: breakdown.map(roundItem)
    };
  }

  var CALCULATORS = {
    auto: calcAuto,
    health: calcHealth,
    property: calcProperty,
    sme: calcSme,
    life: calcLife
  };

  /** Simulates a trusted backend pricing call. Always calculate server-side in a real deployment. */
  function calculatePremium(product, input) {
    var fn = CALCULATORS[product.pricing.type];
    if (!fn) throw new Error("Unsupported product pricing type: " + product.pricing.type);
    return fn(Object.assign({ product: product }, input));
  }

  global.EKO_CALC = {
    calculatePremium: calculatePremium,
    FLOOD_PRONE_AREAS: FLOOD_PRONE_AREAS,
    PROPERTY_TYPE_MULTIPLIER: PROPERTY_TYPE_MULTIPLIER
  };
})(window);
