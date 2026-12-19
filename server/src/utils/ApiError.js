// Small error type so controllers can say "this is a 404" and the central
// error handler turns it into a consistent JSON response.
class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

module.exports = ApiError;
