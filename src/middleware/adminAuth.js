const crypto = require("crypto");
const { ADMIN_KEY } = require("../config/env");
const ApiError = require("../utils/ApiError");

// Shared-secret guard. Dashboard sends the key in the x-admin-key header.
module.exports = (req, res, next) => {
  const given = Buffer.from(req.get("x-admin-key") || "");
  const real = Buffer.from(ADMIN_KEY);
  const ok = given.length === real.length && crypto.timingSafeEqual(given, real);
  next(ok ? undefined : new ApiError(401, "Unauthorized"));
};
