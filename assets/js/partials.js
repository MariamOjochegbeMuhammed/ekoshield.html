/* =========================================================================
   EKOSHIELD — SHARED UI PARTIALS
   Renders the public header/announcement bar/footer, the dashboard &
   admin "app shell" (sidebar + topbar), toast notifications and small
   interactive behaviours (mobile nav, accordion, reveal-on-scroll).
   Keeping this in one place avoids duplicating navigation markup across
   30+ pages.
   ========================================================================= */
(function (global) {
  "use strict";

  var AUTH = global.EKO_AUTH;
  var D = global.EKO_DATA;
  var U = global.EKO_UTILS;

  var PUBLIC_NAV = [
    { href: "index.html", label: "Home", key: "home" },
    { href: "products.html", label: "Insurance Products", key: "products" },
    { href: "claims.html", label: "Claims Centre", key: "claims" },
    { href: "about.html", label: "About Us", key: "about" },
    { href: "resources.html", label: "Resources", key: "resources" },
    { href: "contact.html", label: "Contact", key: "contact" }
  ];

  function refreshIcons() {
    if (global.lucide && typeof global.lucide.createIcons === "function") {
      global.lucide.createIcons();
    }
  }

  /* ------------------------------ Public header --------------------------- */
  function renderHeader(activeKey) {
    var mount = document.getElementById("site-header");
    if (!mount) return;
    var user = AUTH.getCurrentUser();

    var navHtml = PUBLIC_NAV.map(function (item) {
      return '<a href="' + item.href + '" class="' + (item.key === activeKey ? "active" : "") + '">' + item.label + "</a>";
    }).join("");

    var mobileNavHtml = PUBLIC_NAV.map(function (item) {
      return '<a href="' + item.href + '">' + item.label + "</a>";
    }).join("");

    var rightActions, mobileActions;
    if (user) {
      var dashHref = user.role === "admin" ? "admin/index.html" : "dashboard/index.html";
      rightActions =
        '<a href="' + dashHref + '" class="btn btn-outline-navy btn-sm hide-mobile">Dashboard</a>' +
        '<a href="quote.html" class="btn btn-primary btn-sm">Get a Quote</a>';
      mobileActions =
        '<a href="' + dashHref + '" class="btn btn-outline-navy btn-block">Dashboard</a>' +
        '<a href="quote.html" class="btn btn-primary btn-block">Get a Quote</a>';
    } else {
      rightActions =
        '<a href="login.html" class="btn btn-ghost btn-sm hide-mobile">Login</a>' +
        '<a href="quote.html" class="btn btn-primary btn-sm">Get a Quote</a>';
      mobileActions =
        '<a href="login.html" class="btn btn-outline-navy btn-block">Login</a>' +
        '<a href="register.html" class="btn btn-ghost btn-block">Create account</a>' +
        '<a href="quote.html" class="btn btn-primary btn-block">Get a Quote</a>';
    }

    mount.innerHTML =
      '<div class="announcement">' +
        "Your protection, simplified. Explore smarter insurance solutions for everyday Lagos." +
        '<a href="products.html">Explore products →</a>' +
      "</div>" +
      '<header class="site-header" id="siteHeaderEl">' +
        '<div class="container nav-row">' +
          '<a href="index.html" class="brand">' +
            brandMark() +
            '<span>EkoShield<span class="brand-tag">Assurance Plc</span></span>' +
          "</a>" +
          '<nav class="primary-nav" aria-label="Primary">' + navHtml + "</nav>" +
          '<div class="nav-actions">' +
            '<span class="hotline-chip hide-mobile" title="24/7 Claims Hotline"><i data-lucide="phone-call" width="14" height="14"></i>' + D.COMPANY.claimsHotline + "</span>" +
            rightActions +
            '<button class="menu-toggle" id="mobileMenuToggle" aria-label="Open menu" aria-expanded="false" aria-controls="mobileNav"><i data-lucide="menu"></i></button>' +
          "</div>" +
        "</div>" +
      "</header>" +
      '<div class="mobile-nav" id="mobileNav">' +
        '<nav aria-label="Mobile">' + mobileNavHtml + "</nav>" +
        '<div class="mobile-actions">' + mobileActions + "</div>" +
        '<p class="muted" style="margin-top:1.5rem;font-size:.85rem">24/7 Claims Hotline<br><strong style="color:var(--navy)">' + D.COMPANY.claimsHotline + "</strong></p>" +
      "</div>";

    initMobileNav();
    initScrollHeader();
    refreshIcons();
  }

  function brandMark() {
    return '<svg width="30" height="30" viewBox="0 0 48 48" fill="none" aria-hidden="true">' +
      '<path d="M24 4 L42 11 V22 C42 33 34.5 41 24 44 C13.5 41 6 33 6 22 V11 Z" fill="#0A2540"/>' +
      '<path d="M24 4 L42 11 V22 C42 33 34.5 41 24 44 Z" fill="#00B87C" opacity="0.18"/>' +
      '<path d="M16 23.5 L21.5 29 L33 16" stroke="#00B87C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      "</svg>";
  }

  /** Logo variant tuned for dark/navy backgrounds (footer, sidebars). */
  function brandMarkOnDark() {
    return '<svg width="30" height="30" viewBox="0 0 48 48" fill="none" aria-hidden="true">' +
      '<path d="M24 4 L42 11 V22 C42 33 34.5 41 24 44 C13.5 41 6 33 6 22 V11 Z" fill="#ffffff" fill-opacity="0.1" stroke="#ffffff" stroke-opacity="0.35"/>' +
      '<path d="M16 23.5 L21.5 29 L33 16" stroke="#00B87C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      "</svg>";
  }

  /** Small inline brand glyphs for the footer social row (Lucide 0.4xx dropped brand icons). */
  var SOCIAL_PATHS = {
    x: '<path d="M4 4 L20 20 M20 4 L4 20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    facebook: '<path d="M14 8.5h2.2V5.6h-2.5c-2.1 0-3.4 1.4-3.4 3.5v1.6H8v3h2.3V19h3V13.7h2.2l.4-3h-2.6V9.3c0-.5.3-.8.7-.8Z" fill="currentColor"/>',
    instagram: '<rect x="4.5" y="4.5" width="15" height="15" rx="4" stroke="currentColor" stroke-width="1.6" fill="none"/><circle cx="12" cy="12" r="3.6" stroke="currentColor" stroke-width="1.6" fill="none"/><circle cx="16.6" cy="7.4" r="1" fill="currentColor"/>',
    linkedin: '<rect x="4.5" y="4.5" width="15" height="15" rx="2.5" stroke="currentColor" stroke-width="1.6" fill="none"/><circle cx="8.3" cy="8.7" r="1.1" fill="currentColor"/><path d="M8.3 11.3v6.2M12 11.3v6.2M12 14c0-1.7 3.7-1.9 3.7 0v3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/>'
  };
  function socialIcon(name) {
    return '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">' + (SOCIAL_PATHS[name] || "") + "</svg>";
  }

  function initMobileNav() {
    var btn = document.getElementById("mobileMenuToggle");
    var nav = document.getElementById("mobileNav");
    if (!btn || !nav) return;
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.innerHTML = open ? '<i data-lucide="x"></i>' : '<i data-lucide="menu"></i>';
      document.body.style.overflow = open ? "hidden" : "";
      refreshIcons();
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { nav.classList.remove("open"); document.body.style.overflow = ""; });
    });
  }

  function initScrollHeader() {
    var header = document.getElementById("siteHeaderEl");
    if (!header) return;
    function onScroll() {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ------------------------------ Public footer ---------------------------- */
  function renderFooter() {
    var mount = document.getElementById("site-footer");
    if (!mount) return;
    var year = new Date().getFullYear();
    var productLinks = D.PRODUCTS.map(function (p) {
      return '<li><a href="product.html?slug=' + p.slug + '">' + p.name + "</a></li>";
    }).join("");

    mount.innerHTML =
      '<div class="container footer-grid">' +
        '<div class="footer-brand">' +
          '<a href="index.html" class="brand" style="color:#fff">' + brandMarkOnDark() + '<span>EkoShield<span class="brand-tag" style="color:#9fb3c8">Assurance Plc</span></span></a>' +
          "<p>" + D.COMPANY.tagline + "</p>" +
          '<div class="footer-social">' +
            '<a href="' + D.COMPANY.social.twitter + '" aria-label="X (Twitter)">' + socialIcon("x") + '</a>' +
            '<a href="' + D.COMPANY.social.facebook + '" aria-label="Facebook">' + socialIcon("facebook") + '</a>' +
            '<a href="' + D.COMPANY.social.instagram + '" aria-label="Instagram">' + socialIcon("instagram") + '</a>' +
            '<a href="' + D.COMPANY.social.linkedin + '" aria-label="LinkedIn">' + socialIcon("linkedin") + '</a>' +
          "</div>" +
        "</div>" +
        '<div><h4>Quick Links</h4><ul>' +
          '<li><a href="about.html">About Us</a></li>' +
          '<li><a href="how-it-works.html">How It Works</a></li>' +
          '<li><a href="resources.html">Resources &amp; Blog</a></li>' +
          '<li><a href="faq.html">FAQ</a></li>' +
          '<li><a href="contact.html">Contact Us</a></li>' +
        "</ul></div>" +
        '<div><h4>Insurance Products</h4><ul>' + productLinks + "</ul></div>" +
        '<div><h4>Customer Support</h4><ul>' +
          '<li><a href="claims.html">Claims Centre</a></li>' +
          '<li><a href="login.html">Customer Login</a></li>' +
          '<li><a href="register.html">Create Account</a></li>' +
          '<li><a href="' + U.telHref(D.COMPANY.claimsHotline) + '">24/7 Claims Hotline</a></li>' +
        "</ul></div>" +
        '<div><h4>Contact</h4><ul>' +
          '<li>' + D.COMPANY.address + "</li>" +
          '<li><a href="' + U.telHref(D.COMPANY.phone) + '">' + D.COMPANY.phone + "</a></li>" +
          '<li><a href="mailto:' + D.COMPANY.email + '">' + D.COMPANY.email + "</a></li>" +
          '<li><a href="mailto:' + D.COMPANY.claimsEmail + '">' + D.COMPANY.claimsEmail + "</a></li>" +
        "</ul></div>" +
      "</div>" +
      '<div class="footer-disclaimer"><div class="container">EkoShield Assurance Plc is a fictional company created for portfolio/demonstration purposes only. Fictional licence reference ' + D.COMPANY.naicomRef + '. No real insurance coverage is offered, sold or administered through this website, and all customer accounts, policies, claims and payments are simulated demo content.</div></div>' +
      '<div class="container footer-bottom">' +
        '<span>© <span data-year>' + year + '</span> EkoShield Assurance Plc. All rights reserved. (Demo project)</span>' +
        '<div class="legal-links">' +
          '<a href="privacy.html">Privacy Policy</a>' +
          '<a href="terms.html">Terms &amp; Conditions</a>' +
          '<a href="cookies.html">Cookie Policy</a>' +
          '<a href="disclaimer.html">Disclaimer</a>' +
        "</div>" +
      "</div>";
    refreshIcons();
  }

  /* ------------------------------ Floating claims btn ----------------------- */
  function renderFloatingClaimsButton() {
    var mount = document.getElementById("floating-claim-root");
    if (!mount) return;
    mount.innerHTML = '<a href="claims.html" class="btn btn-navy floating-claim-btn"><i data-lucide="life-buoy" width="18" height="18"></i><span class="hide-mobile">File a Claim</span></a>';
    refreshIcons();
  }

  /* ------------------------------ App shell (dashboard/admin) ---------------- */
  function renderAppShell(config) {
    var sidebarMount = document.getElementById("app-sidebar");
    var topbarMount = document.getElementById("app-topbar");
    var backdropMount = document.getElementById("sidebar-backdrop");
    if (!sidebarMount || !topbarMount) return;

    var user = config.user || {};
    var basePath = config.basePath || "";

    var navHtml = config.items.map(function (item) {
      if (item.section) return '<div class="nav-section-title">' + item.section + "</div>";
      var active = item.href === config.activeHref;
      return '<a href="' + item.href + '" class="' + (active ? "active" : "") + '"><i data-lucide="' + item.icon + '" width="18" height="18"></i><span>' + item.label + "</span></a>";
    }).join("");

    sidebarMount.innerHTML =
      '<a href="' + basePath + 'index.html" class="brand"><span>' + brandMarkOnDark() + '</span><span>EkoShield<span class="brand-tag">' + (config.title || "Dashboard") + '</span></span></a>' +
      '<nav class="app-nav" aria-label="' + (config.title || "Dashboard") + ' navigation">' + navHtml + "</nav>" +
      '<div class="sidebar-footer">' +
        '<div class="sidebar-user">' +
          '<span class="author-avatar">' + U.initials(user.fullName) + "</span>" +
          '<span class="meta"><strong>' + U.escapeHtml(user.fullName || "Guest") + '</strong><span>' + U.escapeHtml(user.email || "") + "</span></span>" +
        "</div>" +
        '<button class="btn btn-outline btn-sm btn-block" id="appLogoutBtn" style="margin-top:.9rem;border-color:rgba(255,255,255,.3)"><i data-lucide="log-out" width="16" height="16"></i> Log out</button>' +
        '<a href="' + basePath + 'index.html" class="btn btn-ghost btn-sm btn-block" style="margin-top:.5rem;color:#cbd9e8">← Back to public site</a>' +
      "</div>";

    topbarMount.innerHTML =
      '<div class="flex" style="gap:.75rem;align-items:center">' +
        '<button class="btn btn-ghost sidebar-toggle" id="sidebarToggle" aria-label="Open navigation"><i data-lucide="menu"></i></button>' +
        "<h2 style=\"font-size:1.05rem\">" + (config.pageTitle || "") + "</h2>" +
      "</div>" +
      '<div class="flex" style="gap:.6rem;align-items:center">' +
        (config.showDemoBadge !== false ? '<span class="tag-pill">DEMO SESSION</span>' : "") +
        '<a href="' + (config.notificationsHref || "notifications.html") + '" class="btn btn-ghost btn-sm" aria-label="Notifications"><i data-lucide="bell" width="18" height="18"></i></a>' +
      "</div>";

    document.getElementById("appLogoutBtn").addEventListener("click", function () {
      AUTH.logout();
      window.location.href = basePath + (config.logoutHref || "login.html");
    });

    var toggle = document.getElementById("sidebarToggle");
    if (toggle && backdropMount) {
      toggle.addEventListener("click", function () {
        sidebarMount.classList.add("open");
        backdropMount.classList.add("open");
      });
      backdropMount.addEventListener("click", function () {
        sidebarMount.classList.remove("open");
        backdropMount.classList.remove("open");
      });
    }

    refreshIcons();
  }

  /* ------------------------------ Toasts ------------------------------------ */
  function ensureToastRegion() {
    var region = document.getElementById("toastRegion");
    if (!region) {
      region = document.createElement("div");
      region.id = "toastRegion";
      region.className = "toast-region";
      region.setAttribute("aria-live", "polite");
      document.body.appendChild(region);
    }
    return region;
  }

  function toast(title, message, type) {
    var region = ensureToastRegion();
    var el = document.createElement("div");
    el.className = "toast" + (type ? " " + type : "");
    el.innerHTML = "<div><strong>" + U.escapeHtml(title) + "</strong>" + (message ? "<p>" + U.escapeHtml(message) + "</p>" : "") + "</div>";
    region.appendChild(el);
    setTimeout(function () {
      el.style.transition = "opacity .3s ease";
      el.style.opacity = "0";
      setTimeout(function () { el.remove(); }, 300);
    }, 4200);
  }

  /* ------------------------------ Accordion ---------------------------------- */
  function initAccordion(root) {
    var items = (root || document).querySelectorAll(".accordion-item");
    items.forEach(function (item) {
      var trigger = item.querySelector(".accordion-trigger");
      var panel = item.querySelector(".accordion-panel");
      if (!trigger || !panel) return;
      trigger.addEventListener("click", function () {
        var expanded = trigger.getAttribute("aria-expanded") === "true";
        trigger.setAttribute("aria-expanded", expanded ? "false" : "true");
        panel.style.maxHeight = expanded ? "0px" : panel.scrollHeight + 40 + "px";
      });
    });
  }

  /* ------------------------------ Reveal on scroll ---------------------------- */
  function initRevealOnScroll() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || !els.length) {
      els.forEach(function (el) { el.classList.add("in-view"); });
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { obs.observe(el); });
  }

  function initYear() {
    document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  global.EKO_UI = {
    renderHeader: renderHeader,
    renderFooter: renderFooter,
    renderFloatingClaimsButton: renderFloatingClaimsButton,
    renderAppShell: renderAppShell,
    toast: toast,
    initAccordion: initAccordion,
    initRevealOnScroll: initRevealOnScroll,
    initYear: initYear,
    refreshIcons: refreshIcons
  };
})(window);
