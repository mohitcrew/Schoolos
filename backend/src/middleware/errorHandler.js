/**
 * Centralized Express error handler.
 * Maps Mongoose validation, duplicate key, and cast errors to clean HTTP responses.
 */
export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  // Mongoose duplicate key
  if (err?.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      message: `Duplicate value for ${field}`,
      field,
    });
  }

  // Mongoose validation error
  if (err?.name === 'ValidationError') {
    const errors = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({
      message: errors[0] || 'Validation failed',
      errors,
    });
  }

  // Mongoose invalid ObjectId
  if (err?.name === 'CastError') {
    return res.status(400).json({
      message: `Invalid identifier format for ${err.path}`,
    });
  }

  const status = err.statusCode || 500;
  res.status(status).json({
    message: err.message || 'Internal server error',
  });
}

export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}
