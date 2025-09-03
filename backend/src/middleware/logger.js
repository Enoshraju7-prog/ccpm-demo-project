/**
 * Enhanced Logging Middleware
 * Provides structured logging for requests, errors, and application events
 */

const fs = require('fs');
const path = require('path');

// Create logs directory if it doesn't exist
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

/**
 * Log levels
 */
const LOG_LEVELS = {
  ERROR: 'error',
  WARN: 'warn',
  INFO: 'info',
  DEBUG: 'debug'
};

/**
 * Create a structured log entry
 */
function createLogEntry(level, message, meta = {}) {
  return {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...meta
  };
}

/**
 * Write log to file
 */
function writeToFile(filename, logEntry) {
  const logPath = path.join(logsDir, filename);
  const logLine = JSON.stringify(logEntry) + '\n';
  
  fs.appendFile(logPath, logLine, (err) => {
    if (err) {
      console.error('Failed to write to log file:', err);
    }
  });
}

/**
 * Enhanced request logger with more details
 */
function enhancedRequestLogger(req, res, next) {
  const startTime = Date.now();
  
  // Log the incoming request
  const requestLog = createLogEntry(LOG_LEVELS.INFO, 'Incoming request', {
    method: req.method,
    url: req.url,
    userAgent: req.get('User-Agent'),
    ip: req.ip || req.connection.remoteAddress,
    contentType: req.get('Content-Type'),
    contentLength: req.get('Content-Length'),
    query: req.query,
    params: req.params,
    // Only log body for POST/PUT/PATCH, excluding sensitive data
    body: ['POST', 'PUT', 'PATCH'].includes(req.method) ? 
      sanitizeLogData(req.body) : undefined
  });
  
  console.log('Request:', requestLog);
  
  if (process.env.NODE_ENV !== 'test') {
    writeToFile('requests.log', requestLog);
  }
  
  // Override res.end to log response
  const originalEnd = res.end;
  res.end = function(...args) {
    const duration = Date.now() - startTime;
    
    const responseLog = createLogEntry(LOG_LEVELS.INFO, 'Response sent', {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      contentLength: res.get('Content-Length')
    });
    
    console.log('Response:', responseLog);
    
    if (process.env.NODE_ENV !== 'test') {
      writeToFile('requests.log', responseLog);
    }
    
    originalEnd.apply(res, args);
  };
  
  next();
}

/**
 * Enhanced error logger with detailed context
 */
function enhancedErrorLogger(err, req, res, next) {
  const errorLog = createLogEntry(LOG_LEVELS.ERROR, 'Error occurred', {
    error: {
      name: err.name,
      message: err.message,
      stack: err.stack,
      code: err.code,
      status: err.status || err.statusCode
    },
    request: {
      method: req.method,
      url: req.url,
      userAgent: req.get('User-Agent'),
      ip: req.ip || req.connection.remoteAddress,
      query: req.query,
      params: req.params,
      body: sanitizeLogData(req.body)
    },
    context: {
      timestamp: new Date().toISOString(),
      nodeVersion: process.version,
      environment: process.env.NODE_ENV || 'development'
    }
  });
  
  console.error('Error:', errorLog);
  
  // Write to error log file
  if (process.env.NODE_ENV !== 'test') {
    writeToFile('errors.log', errorLog);
  }
  
  next(err);
}

/**
 * Log validation errors
 */
function logValidationError(req, errors) {
  const validationLog = createLogEntry(LOG_LEVELS.WARN, 'Validation error', {
    url: req.url,
    method: req.method,
    errors,
    body: sanitizeLogData(req.body),
    query: req.query,
    params: req.params
  });
  
  console.warn('Validation Error:', validationLog);
  
  if (process.env.NODE_ENV !== 'test') {
    writeToFile('validation-errors.log', validationLog);
  }
}

/**
 * Log security events (sanitization, suspicious requests)
 */
function logSecurityEvent(level, message, req, details = {}) {
  const securityLog = createLogEntry(level, message, {
    request: {
      method: req.method,
      url: req.url,
      userAgent: req.get('User-Agent'),
      ip: req.ip || req.connection.remoteAddress,
      headers: sanitizeHeaders(req.headers)
    },
    details,
    timestamp: new Date().toISOString()
  });
  
  console.log('Security Event:', securityLog);
  
  if (process.env.NODE_ENV !== 'test') {
    writeToFile('security.log', securityLog);
  }
}

/**
 * Sanitize data for logging (remove sensitive information)
 */
function sanitizeLogData(data) {
  if (!data || typeof data !== 'object') {
    return data;
  }
  
  const sensitiveFields = ['password', 'token', 'secret', 'key', 'auth'];
  const sanitized = { ...data };
  
  for (const field of sensitiveFields) {
    if (sanitized[field]) {
      sanitized[field] = '[REDACTED]';
    }
  }
  
  return sanitized;
}

/**
 * Sanitize headers for logging
 */
function sanitizeHeaders(headers) {
  if (!headers || typeof headers !== 'object') {
    return headers;
  }
  
  const sensitiveHeaders = ['authorization', 'cookie', 'set-cookie'];
  const sanitized = { ...headers };
  
  for (const header of sensitiveHeaders) {
    if (sanitized[header]) {
      sanitized[header] = '[REDACTED]';
    }
  }
  
  return sanitized;
}

/**
 * Application logger for general use
 */
const logger = {
  error: (message, meta = {}) => {
    const log = createLogEntry(LOG_LEVELS.ERROR, message, meta);
    console.error(log);
    if (process.env.NODE_ENV !== 'test') {
      writeToFile('application.log', log);
    }
  },
  
  warn: (message, meta = {}) => {
    const log = createLogEntry(LOG_LEVELS.WARN, message, meta);
    console.warn(log);
    if (process.env.NODE_ENV !== 'test') {
      writeToFile('application.log', log);
    }
  },
  
  info: (message, meta = {}) => {
    const log = createLogEntry(LOG_LEVELS.INFO, message, meta);
    console.info(log);
    if (process.env.NODE_ENV !== 'test') {
      writeToFile('application.log', log);
    }
  },
  
  debug: (message, meta = {}) => {
    if (process.env.NODE_ENV === 'development') {
      const log = createLogEntry(LOG_LEVELS.DEBUG, message, meta);
      console.debug(log);
      writeToFile('debug.log', log);
    }
  }
};

module.exports = {
  enhancedRequestLogger,
  enhancedErrorLogger,
  logValidationError,
  logSecurityEvent,
  logger,
  LOG_LEVELS
};