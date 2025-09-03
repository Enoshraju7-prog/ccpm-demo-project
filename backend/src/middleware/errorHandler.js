/**
 * Error Handling Middleware
 * Centralized error handling for the API
 */

/**
 * Global error handler middleware
 * This should be the last middleware in the Express app
 */
function errorHandler(err, req, res, next) {
  // Log the error for debugging
  console.error('Error occurred:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    body: req.body,
    params: req.params,
    query: req.query,
    timestamp: new Date().toISOString()
  });

  // Default error response
  let statusCode = 500;
  let errorResponse = {
    success: false,
    error: {
      message: 'Internal server error',
      code: 'INTERNAL_ERROR',
      details: {}
    }
  };

  // Handle known error types
  if (err.message) {
    // Handle validation errors from the Todo model
    if (err.message.includes('Title is required') || 
        err.message.includes('Title must be') ||
        err.message.includes('ID must be') ||
        err.message.includes('Update data must be') ||
        err.message.includes('No valid fields to update')) {
      statusCode = 400;
      errorResponse.error.message = err.message;
      errorResponse.error.code = 'VALIDATION_ERROR';
    }
    
    // Handle database errors
    else if (err.message.includes('Failed to create') ||
             err.message.includes('Failed to fetch') ||
             err.message.includes('Failed to update') ||
             err.message.includes('Failed to delete')) {
      statusCode = 500;
      errorResponse.error.message = 'Database operation failed';
      errorResponse.error.code = 'DATABASE_ERROR';
      errorResponse.error.details = { originalMessage: err.message };
    }
    
    // Handle SQLite specific errors
    else if (err.code === 'SQLITE_ERROR' || err.code === 'SQLITE_CONSTRAINT') {
      statusCode = 500;
      errorResponse.error.message = 'Database error occurred';
      errorResponse.error.code = 'DATABASE_ERROR';
    }
    
    // Handle JSON parsing errors
    else if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      statusCode = 400;
      errorResponse.error.message = 'Invalid JSON in request body';
      errorResponse.error.code = 'INVALID_JSON';
    }
    
    // Generic error with custom message
    else {
      errorResponse.error.message = err.message;
    }
  }

  // Handle specific HTTP status codes
  if (err.status || err.statusCode) {
    statusCode = err.status || err.statusCode;
  }

  // Don't send stack trace in production
  if (process.env.NODE_ENV !== 'production') {
    errorResponse.error.stack = err.stack;
  }

  res.status(statusCode).json(errorResponse);
}

/**
 * 404 Not Found handler
 * Handles requests to non-existent endpoints
 */
function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: {
      message: `Route ${req.method} ${req.url} not found`,
      code: 'ROUTE_NOT_FOUND',
      details: {
        method: req.method,
        url: req.url
      }
    }
  });
}

/**
 * Async error wrapper
 * Wraps async route handlers to catch errors and pass them to error handler
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Request logging middleware
 * Logs incoming requests for debugging
 */
function requestLogger(req, res, next) {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`, {
    body: req.body,
    params: req.params,
    query: req.query
  });
  next();
}

module.exports = {
  errorHandler,
  notFoundHandler,
  asyncHandler,
  requestLogger
};