/* =========================================================================
   EKOSHIELD — SIMULATED AUTHENTICATION
   Demonstration-only authentication for a static site. Credentials are
   stored in plain text in localStorage via store.js — this is clearly NOT
   secure and must never be used for real user data. A production build
   would replace this with Auth.js + hashed passwords on a real backend.
   ========================================================================= */
(function (global) {
  "use strict";

  var S = global.EKO_STORE;
  var U = global.EKO_UTILS;

  function validateRegistration(data) {
    var errors = {};
    if (!data.fullName || data.fullName.trim().length < 3) errors.fullName = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || "")) errors.email = "Enter a valid email address.";
    if (!global.EKO_VALIDATE.RULES.phone(data.phone)) errors.phone = "Enter a valid phone number.";
    if (!data.password || data.password.length < 8) errors.password = "Password must be at least 8 characters.";
    if (data.password !== data.confirmPassword) errors.confirmPassword = "Passwords do not match.";
    if (!data.terms) errors.terms = "You must accept the Terms and Conditions.";
    if (S.findUserByEmail(data.email)) errors.email = "An account with this email already exists.";
    return errors;
  }

  function register(data) {
    var errors = validateRegistration(data);
    if (Object.keys(errors).length) return { ok: false, errors: errors };

    var user = {
      id: U.genId("usr").toUpperCase(),
      fullName: data.fullName.trim(),
      email: data.email.trim().toLowerCase(),
      phone: data.phone.trim(),
      password: data.password, // DEMO ONLY — never store plaintext passwords in production
      role: "customer",
      createdAt: new Date().toISOString()
    };
    S.createUser(user);
    S.createNotification({
      id: U.genId("ntf"), userId: user.id, title: "Welcome to EkoShield",
      message: "Your demo account was created successfully. Explore your dashboard to manage policies and claims.",
      isRead: false, createdAt: new Date().toISOString()
    });
    S.addAuditLog(user.fullName, "CUSTOMER_REGISTERED", "User", user.id, "New customer account created.");
    setSession(user);
    return { ok: true, user: user };
  }

  function login(email, password, remember) {
    var user = S.findUserByEmail(email);
    if (!user || user.password !== password) {
      return { ok: false, error: "Incorrect email or password." };
    }
    setSession(user, remember);
    S.addAuditLog(user.fullName, "LOGIN", "User", user.id, "User signed in.");
    return { ok: true, user: user };
  }

  function setSession(user, remember) {
    S.setSession({
      userId: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      remember: !!remember,
      issuedAt: new Date().toISOString()
    });
  }

  function logout() {
    var session = S.getSession();
    if (session) S.addAuditLog(session.fullName, "LOGOUT", "User", session.userId, "User signed out.");
    S.clearSession();
  }

  function getCurrentUser() {
    var session = S.getSession();
    if (!session) return null;
    var user = S.findUserById(session.userId);
    return user ? Object.assign({}, user, { role: session.role }) : null;
  }

  function isAuthenticated() { return !!S.getSession(); }
  function isAdmin() {
    var session = S.getSession();
    return !!session && session.role === "admin";
  }

  /**
   * Route guard. Call at the top of protected pages.
   * @param {("customer"|"admin")} requiredRole
   * @param {string} loginPath relative path to the login page from the current page
   */
  function requireAuth(requiredRole, loginPath) {
    var session = S.getSession();
    if (!session) {
      window.location.replace(loginPath || "login.html");
      return null;
    }
    if (requiredRole && session.role !== requiredRole) {
      window.location.replace(loginPath || "login.html");
      return null;
    }
    return getCurrentUser();
  }

  global.EKO_AUTH = {
    register: register,
    login: login,
    logout: logout,
    getCurrentUser: getCurrentUser,
    isAuthenticated: isAuthenticated,
    isAdmin: isAdmin,
    requireAuth: requireAuth,
    validateRegistration: validateRegistration
  };
})(window);
