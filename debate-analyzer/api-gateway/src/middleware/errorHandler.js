/**
 * Centralised error handler middleware for Express API Gateway.
 * Must be registered LAST: app.use(errorHandler)
 */
export function errorHandler(err, req, res, next) {
  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal server error";

  console.error(`[ERROR] ${req.method} ${req.path} → ${status}: ${message}`);

  res.status(status).json({
    error: message,
    path: req.path,
    timestamp: new Date().toISOString(),
  });
}

/**
 * 404 handler — catches unknown routes.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.path}`,
  });
}
