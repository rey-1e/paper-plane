const { validateToken } = require("../services/authentication");

/** Populate req.user and res.locals.user when a valid auth cookie is present. */
function checkForAuthenticationCookie(cookieName) {
  return (req, res, next) => {
    const tokenCookieValue = req.cookies?.[cookieName];
    if (!tokenCookieValue) {
      return next();
    }

    try {
      const userPayload = validateToken(tokenCookieValue);
      req.user = userPayload;
      res.locals.user = userPayload;
    } catch (error) {
      // Ignore invalid or expired tokens and continue unauthenticated.
    }

    return next();
  };
}

/** Redirect unauthenticated visitors to the sign-in page. */
function requireAuth(req, res, next) {
  if (!req.user) {
    return res.redirect("/user/signin");
  }
  return next();
}

/** Redirect already-authenticated users away from guest-only auth pages. */
function redirectIfAuthenticated(req, res, next) {
  if (req.user) {
    return res.redirect("/");
  }
  return next();
}

module.exports = {
  checkForAuthenticationCookie,
  requireAuth,
  redirectIfAuthenticated,
};
