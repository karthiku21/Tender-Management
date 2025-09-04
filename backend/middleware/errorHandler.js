// Global error handling middleware
const errorHandler = (err, req, res, next) => {
  console.error('Error details:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    body: req.body,
    params: req.params,
    query: req.query,
    headers: req.headers,
    timestamp: new Date().toISOString()
  });

  // Default error response
  let error = {
    message: 'Internal Server Error',
    status: 500
  };

  // Handle different types of errors
  if (err.name === 'ValidationError') {
    // Mongoose validation error
    error.message = 'Validation Error';
    error.status = 400;
    error.details = Object.values(err.errors).map(e => e.message);
  } else if (err.name === 'CastError') {
    // Mongoose cast error (invalid ObjectId)
    error.message = 'Invalid ID format';
    error.status = 400;
  } else if (err.code === 11000) {
    // MongoDB duplicate key error
    error.message = 'Duplicate field value';
    error.status = 400;
    const field = Object.keys(err.keyValue)[0];
    error.details = `${field} already exists`;
  } else if (err.name === 'JsonWebTokenError') {
    // JWT error
    error.message = 'Invalid token';
    error.status = 401;
  } else if (err.name === 'TokenExpiredError') {
    // JWT expired error
    error.message = 'Token expired';
    error.status = 401;
  } else if (err.name === 'MulterError') {
    // File upload errors
    error.status = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      error.message = 'File too large';
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      error.message = 'Too many files';
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      error.message = 'Unexpected file field';
    } else {
      error.message = 'File upload error';
    }
  } else if (err.status || err.statusCode) {
    // Custom error with status
    error.message = err.message || 'Request failed';
    error.status = err.status || err.statusCode;
  } else if (process.env.NODE_ENV === 'development') {
    // In development, show the actual error message
    error.message = err.message;
  }

  // Send error response
  res.status(error.status).json({
    error: error.message,
    ...(error.details && { details: error.details }),
    ...(process.env.NODE_ENV === 'development' && { 
      stack: err.stack,
      originalError: err.message 
    })
  });
};

// 404 handler for undefined routes
const notFoundHandler = (req, res, next) => {
  const error = new Error(`Route ${req.originalUrl} not found`);
  error.status = 404;
  next(error);
};

// Async error wrapper
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = {
  errorHandler,
  notFoundHandler,
  asyncHandler
};
