/* =========================================================================
   EKOSHIELD — ADMIN DASHBOARD SHARED CONTROLLER
   Shared sidebar navigation config + role-based auth guard for every page
   under /admin. Only accounts with role "admin" may access these pages.
   ========================================================================= */
(function (global) {
  "use strict";

  var NAV_ITEMS = [
    { href: "index.html", label: "Overview", icon: "layout-dashboard" },
    { section: "Management" },
    { href: "customers.html", label: "Customers", icon: "users" },
    { href: "products.html", label: "Products", icon: "package" },
    { href: "policies.html", label: "Policies", icon: "shield-check" },
    { href: "quotes.html", label: "Quotes", icon: "file-text" },
    { href: "claims.html", label: "Claims", icon: "life-buoy" },
    { href: "payments.html", label: "Payments", icon: "credit-card" },
    { section: "Insights" },
    { href: "reports.html", label: "Reports & Analytics", icon: "bar-chart-3" },
    { href: "roles.html", label: "Roles & Permissions", icon: "shield" },
    { href: "audit-logs.html", label: "Audit Logs", icon: "scroll-text" }
  ];

  function init(activeHref, pageTitle) {
    var user = EKO_AUTH.requireAuth("admin", "../login.html");
    if (!user) return null;
    EKO_UI.renderAppShell({
      items: NAV_ITEMS,
      activeHref: activeHref,
      basePath: "../",
      user: user,
      title: "Admin",
      pageTitle: pageTitle,
      logoutHref: "login.html"
    });
    return user;
  }

  global.EKO_ADMIN = { init: init, NAV_ITEMS: NAV_ITEMS };
})(window);
