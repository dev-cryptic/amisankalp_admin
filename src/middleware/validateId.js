const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError");

module.exports = (req, res, next) =>
  next(mongoose.isValidObjectId(req.params.id) ? undefined : new ApiError(404, "Campaign not found."));
