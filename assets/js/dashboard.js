/* =========================================================================
   EKOSHIELD — CUSTOMER DASHBOARD SHARED CONTROLLER
   Shared sidebar navigation config + auth guard bootstrap reused by every
   page under /dashboard. "File a Claim" and "Track Claims" intentionally
   route to the public Claims Centre (claims.html) rather than duplicating
   the claim submission UI inside the dashboard shell.
   ========================================================================= */
(function (global) {
  "use strict";

  var NAV_ITEMS = [
    { href: "index.html", label: "Dashboard", icon: "layout-dashboard" },
    { section: "Insurance" },
    { href: "policies.html", label: "My Policies", icon: "shield-check" },
    { href: "quotes.html", label: "My Quotes", icon: "file-text" },
    { section: "Claims" },
    { href: "../claims.html", label: "File a Claim", icon: "life-buoy" },
    { href: "../claims.html?tab=track", label: "Track Claims", icon: "activity" },
    { section: "Account" },
    { href: "payments.html", label: "Payment History", icon: "credit-card" },
    { href: "notifications.html", label: "Notifications", icon: "bell" },
    { href: "profile.html", label: "Profile & Settings", icon: "user-cog" }
  ];

  /**
   * Guards a dashboard page (redirects to login if not an authenticated
   * customer) and renders the shared sidebar/topbar.
   * @returns {object|null} current user, or null if redirected away.
   */
  function init(activeHref, pageTitle) {
    var user = EKO_AUTH.requireAuth("customer", "../login.html");
    if (!user) return null;
    EKO_UI.renderAppShell({
      items: NAV_ITEMS,
      activeHref: activeHref,
      basePath: "../",
      user: user,
      title: "Customer",
      pageTitle: pageTitle,
      logoutHref: "login.html"
    });
    return user;
  }

  global.EKO_DASHBOARD = { init: init, NAV_ITEMS: NAV_ITEMS };
})(window);
