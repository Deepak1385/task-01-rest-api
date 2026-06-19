/**
 * Global Error Handling Middleware
 * Catches all errors passed to next() and returns a structured JSON response.
 */
const errorHandler = (err, req, res, next) => {
  // Log the error stack in development for debugging
  console.error(`[Error]: ${err.message}`);
  if (process.env.NODE_ENV !== 'production' && err.stack) {
    console.error(err.stack);
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    error: {
      status: statusCode,
      message: message,
      details: err.errors || undefined
    }
  });
};

module.exports = errorHandler;
