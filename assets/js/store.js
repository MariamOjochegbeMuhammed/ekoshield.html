/* =========================================================================
   EKOSHIELD — CLIENT-SIDE MOCK DATA STORE
   ---------------------------------------------------------------------
   IMPORTANT: This is a demonstration persistence adapter ONLY. It uses the
   browser's localStorage to simulate a backend database (users, policies,
   quotes, claims, payments, notifications, audit logs) so the static
   EkoShield site can demonstrate full workflows without a real server.

   This is NOT a secure or production data layer:
   - Nothing here is encrypted; do not enter real personal or payment data.
   - Data lives only in this browser and resets if storage is cleared.
   - "Payments" are simulated DEMO transactions, never real charges.

   A production build of this project would replace this file with real
   API calls to a Next.js/Prisma/PostgreSQL backend (see README.md).
   ========================================================================= */
(function (global) {
  "use strict";

  var D = global.EKO_DATA;
  var U = global.EKO_UTILS;

  var KEYS = {
    seeded: "eko_seeded_v1",
    users: "eko_users",
    session: "eko_session",
    policies: "eko_policies",
    quotes: "eko_quotes",
    claims: "eko_claims",
    payments: "eko_payments",
    notifications: "eko_notifications",
    auditLogs: "eko_audit_logs",
    productOverrides: "eko_product_overrides",
    contactMessages: "eko_contact_messages"
  };

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
  }

  function seedIfNeeded() {
    if (localStorage.getItem(KEYS.seeded)) return;

    var users = [
      { id: D.SEED_USER.id, fullName: D.SEED_USER.fullName, email: D.SEED_USER.email, phone: D.SEED_USER.phone, password: D.SEED_USER.password, role: "customer", createdAt: D.SEED_USER.createdAt },
      { id: D.SEED_ADMIN.id, fullName: D.SEED_ADMIN.fullName, email: D.SEED_ADMIN.email, phone: "+234 701 555 2200", password: D.SEED_ADMIN.password, role: "admin", createdAt: D.SEED_ADMIN.createdAt }
    ];

    write(KEYS.users, users);
    write(KEYS.policies, D.SEED_POLICIES.slice());
    write(KEYS.quotes, D.SEED_QUOTES.slice());
    write(KEYS.claims, D.SEED_CLAIMS.slice());
    write(KEYS.payments, D.SEED_PAYMENTS.slice());
    write(KEYS.notifications, D.SEED_NOTIFICATIONS.slice());
    write(KEYS.auditLogs, [
      { id: U.genId("aud"), actorId: D.SEED_ADMIN.id, actorName: D.SEED_ADMIN.fullName, action: "SEED_DATA_LOADED", entityType: "System", entityId: "-", metadata: "Initial demo dataset loaded.", createdAt: new Date().toISOString() }
    ]);
    write(KEYS.productOverrides, {});
    write(KEYS.contactMessages, []);
    localStorage.setItem(KEYS.seeded, "1");
  }

  function resetDemoData() {
    Object.keys(KEYS).forEach(function (k) { localStorage.removeItem(KEYS[k]); });
    seedIfNeeded();
  }

  /* ------------------------------- Users -------------------------------- */
  function getUsers() { return read(KEYS.users, []); }
  function saveUsers(list) { write(KEYS.users, list); }
  function findUserByEmail(email) {
    var e = String(email || "").trim().toLowerCase();
    return getUsers().filter(function (u) { return u.email.toLowerCase() === e; })[0] || null;
  }
  function findUserById(id) {
    return getUsers().filter(function (u) { return u.id === id; })[0] || null;
  }
  function createUser(user) {
    var users = getUsers();
    users.push(user);
    saveUsers(users);
    return user;
  }
  function updateUser(id, patch) {
    var users = getUsers();
    var updated = null;
    users = users.map(function (u) {
      if (u.id === id) { updated = Object.assign({}, u, patch); return updated; }
      return u;
    });
    saveUsers(users);
    return updated;
  }

  /* ------------------------------ Session -------------------------------- */
  function getSession() { return read(KEYS.session, null); }
  function setSession(session) { write(KEYS.session, session); }
  function clearSession() { localStorage.removeItem(KEYS.session); }

  /* ------------------------------ Policies -------------------------------- */
  function getAllPolicies() { return read(KEYS.policies, []); }
  function getPoliciesForUser(userId) { return getAllPolicies().filter(function (p) { return p.userId === userId; }); }
  function getPolicyByNumber(policyNumber) {
    return getAllPolicies().filter(function (p) { return p.policyNumber === policyNumber; })[0] || null;
  }
  function createPolicy(policy) {
    var all = getAllPolicies();
    all.unshift(policy);
    write(KEYS.policies, all);
    return policy;
  }
  function updatePolicy(id, patch) {
    var all = getAllPolicies();
    var updated = null;
    all = all.map(function (p) {
      if (p.id === id) { updated = Object.assign({}, p, patch); return updated; }
      return p;
    });
    write(KEYS.policies, all);
    return updated;
  }

  /* ------------------------------- Quotes --------------------------------- */
  function getAllQuotes() { return read(KEYS.quotes, []); }
  function getQuotesForUser(userId) { return getAllQuotes().filter(function (q) { return q.userId === userId; }); }
  function saveQuote(quote) {
    var all = getAllQuotes();
    all.unshift(quote);
    write(KEYS.quotes, all);
    return quote;
  }

  /* ------------------------------- Claims --------------------------------- */
  function getAllClaims() { return read(KEYS.claims, []); }
  function getClaimsForUser(userId) { return getAllClaims().filter(function (c) { return c.userId === userId; }); }
  function getClaimByReference(ref) {
    var r = String(ref || "").trim().toUpperCase();
    return getAllClaims().filter(function (c) { return c.claimReference.toUpperCase() === r; })[0] || null;
  }
  function createClaim(claim) {
    var all = getAllClaims();
    all.unshift(claim);
    write(KEYS.claims, all);
    return claim;
  }
  function updateClaimStatus(id, status, note, actorName) {
    var all = getAllClaims();
    var updated = null;
    all = all.map(function (c) {
      if (c.id === id) {
        var history = (c.statusHistory || []).concat([{ status: status, date: new Date().toISOString(), note: note || "" }]);
        updated = Object.assign({}, c, { status: status, statusHistory: history });
        return updated;
      }
      return c;
    });
    write(KEYS.claims, all);
    if (updated) {
      addAuditLog(actorName || "Admin", "CLAIM_STATUS_UPDATED", "Claim", updated.claimReference, "Status changed to " + status + (note ? (" — " + note) : ""));
    }
    return updated;
  }

  /* ------------------------------ Payments --------------------------------- */
  function getAllPayments() { return read(KEYS.payments, []); }
  function getPaymentsForUser(userId) { return getAllPayments().filter(function (p) { return p.userId === userId; }); }
  function createPayment(payment) {
    var all = getAllPayments();
    all.unshift(payment);
    write(KEYS.payments, all);
    return payment;
  }

  /* --------------------------- Notifications ------------------------------- */
  function getNotificationsForUser(userId) {
    return read(KEYS.notifications, []).filter(function (n) { return n.userId === userId; });
  }
  function createNotification(notification) {
    var all = read(KEYS.notifications, []);
    all.unshift(notification);
    write(KEYS.notifications, all);
    return notification;
  }
  function markNotificationRead(id) {
    var all = read(KEYS.notifications, []).map(function (n) {
      return n.id === id ? Object.assign({}, n, { isRead: true }) : n;
    });
    write(KEYS.notifications, all);
  }
  function markAllNotificationsRead(userId) {
    var all = read(KEYS.notifications, []).map(function (n) {
      return n.userId === userId ? Object.assign({}, n, { isRead: true }) : n;
    });
    write(KEYS.notifications, all);
  }

  /* ----------------------------- Audit logs --------------------------------- */
  function getAuditLogs() { return read(KEYS.auditLogs, []); }
  function addAuditLog(actorName, action, entityType, entityId, metadata) {
    var all = getAuditLogs();
    all.unshift({ id: U.genId("aud"), actorName: actorName, action: action, entityType: entityType, entityId: entityId, metadata: metadata || "", createdAt: new Date().toISOString() });
    write(KEYS.auditLogs, all);
  }

  /* --------------------------- Product overrides ----------------------------- */
  function getProductOverrides() { return read(KEYS.productOverrides, {}); }
  function getProducts() {
    var overrides = getProductOverrides();
    return D.PRODUCTS.map(function (p) {
      return Object.assign({}, p, overrides[p.id] || {});
    });
  }
  function getProduct(idOrSlug) {
    return getProducts().filter(function (p) { return p.id === idOrSlug || p.slug === idOrSlug; })[0] || null;
  }
  function updateProductOverride(id, patch) {
    var overrides = getProductOverrides();
    overrides[id] = Object.assign({}, overrides[id] || {}, patch);
    write(KEYS.productOverrides, overrides);
    addAuditLog("Admin", "PRODUCT_UPDATED", "InsuranceProduct", id, "Updated fields: " + Object.keys(patch).join(", "));
  }

  /* --------------------------- Contact messages ------------------------------ */
  function getContactMessages() { return read(KEYS.contactMessages, []); }
  function createContactMessage(msg) {
    var all = getContactMessages();
    all.unshift(msg);
    write(KEYS.contactMessages, all);
    return msg;
  }

  global.EKO_STORE = {
    seedIfNeeded: seedIfNeeded,
    resetDemoData: resetDemoData,
    getUsers: getUsers, findUserByEmail: findUserByEmail, findUserById: findUserById, createUser: createUser, updateUser: updateUser,
    getSession: getSession, setSession: setSession, clearSession: clearSession,
    getAllPolicies: getAllPolicies, getPoliciesForUser: getPoliciesForUser, getPolicyByNumber: getPolicyByNumber, createPolicy: createPolicy, updatePolicy: updatePolicy,
    getAllQuotes: getAllQuotes, getQuotesForUser: getQuotesForUser, saveQuote: saveQuote,
    getAllClaims: getAllClaims, getClaimsForUser: getClaimsForUser, getClaimByReference: getClaimByReference, createClaim: createClaim, updateClaimStatus: updateClaimStatus,
    getAllPayments: getAllPayments, getPaymentsForUser: getPaymentsForUser, createPayment: createPayment,
    getNotificationsForUser: getNotificationsForUser, createNotification: createNotification, markNotificationRead: markNotificationRead, markAllNotificationsRead: markAllNotificationsRead,
    getAuditLogs: getAuditLogs, addAuditLog: addAuditLog,
    getProducts: getProducts, getProduct: getProduct, updateProductOverride: updateProductOverride,
    getContactMessages: getContactMessages, createContactMessage: createContactMessage
  };

  seedIfNeeded();
})(window);
