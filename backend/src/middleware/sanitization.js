/**
 * Request Sanitization Middleware
 * Sanitizes and normalizes input data to prevent security issues
 */

const { logSecurityEvent, LOG_LEVELS } = require('./logger');

/**
 * Sanitize string by trimming whitespace and removing null bytes
 * @param {string} str - String to sanitize
 * @returns {string} Sanitized string
 */
function sanitizeString(str) {
  if (typeof str !== 'string') {
    return str;
  }
  
  return str
    .trim()
    .replace(/\0/g, '') // Remove null bytes
    .replace(/\x08/g, '') // Remove backspace characters
    .replace(/\x09/g, ' ') // Replace tabs with spaces
    .replace(/\x0A/g, ' ') // Replace line feeds with spaces in single-line fields
    .replace(/\x0D/g, ' ') // Replace carriage returns with spaces
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, ''); // Remove other control characters
}

/**
 * Sanitize object recursively
 * @param {any} obj - Object to sanitize
 * @returns {any} Sanitized object
 */
function sanitizeObject(obj) {
  if (obj === null || obj === undefined) {
    return obj;
  }
  
  if (typeof obj === 'string') {
    return sanitizeString(obj);
  }
  
  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject);
  }
  
  if (typeof obj === 'object') {
    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      const sanitizedKey = sanitizeString(key);
      sanitized[sanitizedKey] = sanitizeObject(value);
    }
    return sanitized;
  }
  
  return obj;
}

/**
 * Middleware to sanitize request body, query, and params
 */
function sanitizeRequest(req, res, next) {
  try {
    // Sanitize request body
    if (req.body && typeof req.body === 'object') {
      req.body = sanitizeObject(req.body);
    } else if (req.body === null || req.body === undefined) {
      // Convert null/undefined to empty object for consistent validation handling
      req.body = {};
    }
    
    // Sanitize query parameters
    if (req.query && typeof req.query === 'object') {
      req.query = sanitizeObject(req.query);
    }
    
    // Sanitize route parameters
    if (req.params && typeof req.params === 'object') {
      req.params = sanitizeObject(req.params);
    }
    
    next();
  } catch (error) {
    // Log sanitization error but don't block the request
    console.error('Request sanitization error:', error);
    next();
  }
}

/**
 * Validate and sanitize todo-specific fields
 */
function sanitizeTodoFields(req, res, next) {
  if (req.body) {
    const { title, description } = req.body;
    
    // Special handling for title and description
    if (title !== undefined && typeof title === 'string') {
      // Preserve single line breaks but normalize multiple whitespace
      req.body.title = title
        .trim()
        .replace(/\s+/g, ' ') // Replace multiple whitespace with single space
        .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, ''); // Remove control characters
    }
    
    if (description !== undefined && typeof description === 'string') {
      if (description.trim() === '') {
        // Keep empty strings as empty strings
        req.body.description = '';
      } else {
        // For description, preserve line breaks but limit consecutive ones
        req.body.description = description
          .trim()
          .replace(/[ \t]+(?!\n)/g, ' ') // Replace multiple spaces/tabs with single space, but not before newlines
          .replace(/\n{3,}/g, '\n\n') // Limit consecutive line breaks to 2
          .replace(/[ \t]+\n/g, '\n') // Remove trailing spaces before newlines
          .replace(/\n[ \t]+/g, '\n') // Remove leading spaces after newlines
          .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, ''); // Remove control characters except \n
      }
    }
  }
  
  next();
}

module.exports = {
  sanitizeRequest,
  sanitizeTodoFields,
  sanitizeString,
  sanitizeObject
};