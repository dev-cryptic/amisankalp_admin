// Forwards rejected promises to Express' error handler, so controllers need no try/catch.
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
