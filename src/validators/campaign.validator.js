const ApiError = require("../utils/ApiError");
const { CATEGORIES } = require("../config/constants");

const fail = (msg) => { throw new ApiError(400, msg); };

// Turns raw JSON / multipart strings into a clean object with only the fields we allow.
function parse(body, { partial }) {
  const d = {};
  const str = (k, max) => {
    if (body[k] === undefined) return;
    const v = String(body[k]).trim();
    if (v.length > max) fail(`${k} is too long (max ${max} characters).`);
    d[k] = v;
  };
  str("name", 70); str("description", 600); str("location", 100);

  if (body.category !== undefined) {
    if (!CATEGORIES.includes(body.category)) fail("Choose a valid programme.");
    d.category = body.category;
  }
  if (body.goal !== undefined) {
    const g = Number(body.goal);
    if (!(g >= 1)) fail("Fund limit must be at least ₹1.");
    d.goal = g;
  }
  if (body.raised !== undefined) {
    const r = Number(body.raised || 0);
    if (!(r >= 0)) fail("Raised cannot be negative.");
    d.raised = r;
  }
  if (body.endDate !== undefined) {
    if (!body.endDate) d.endDate = null;
    else {
      const dt = new Date(`${String(body.endDate).slice(0, 10)}T23:59:59+05:30`); // end of day, IST
      if (isNaN(dt)) fail("Invalid end date.");
      d.endDate = dt;
    }
  }
  if (body.isPublished !== undefined) d.isPublished = body.isPublished === true || body.isPublished === "true";

  if (!partial) { for (const k of ["name", "goal", "category"]) if (d[k] === undefined || d[k] === "") fail(`${k} is required.`); }
  else if (d.name === "") fail("name cannot be empty.");
  return d;
}

exports.validateCreate = (req, res, next) => { req.data = parse(req.body, { partial: false }); next(); };
exports.validateUpdate = (req, res, next) => { req.data = parse(req.body, { partial: true }); next(); };

exports.validateOfflineDonation = (req, res, next) => {
  const amount = Number(req.body.amount);
  if (!(amount >= 1)) fail("Enter a valid amount.");
  req.data = { amount, name: String(req.body.name || "").trim().slice(0, 100) };
  next();
};
