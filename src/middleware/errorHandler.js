const { isProd } = require("../config/env");

// Single place where every error becomes { error: "message" }
module.exports = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message;

  if (err.name === "ValidationError") { status = 400; message = Object.values(err.errors).map((e) => e.message).join(" "); }
  else if (err.name === "CastError") { status = 400; message = `Invalid value for ${err.path}.`; }
  else if (err.code === 11000) { status = 409; message = "Duplicate entry."; }
  else if (err.type === "entity.parse.failed") { status = 400; message = "Invalid JSON body."; }
  else if (err.type === "entity.too.large") { status = 413; message = "Request body too large."; }

  if (status >= 500) {
    console.error(err);
    if (isProd) message = "Something went wrong. Please try again.";
  }
  res.status(status).json({ error: message });
};
