// Throw this anywhere; middleware/errorHandler turns it into a clean JSON response.
class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
module.exports = ApiError;
