/**
 * Validation Middleware
 * Provides input validation for API requests
 */

const { logValidationError } = require('./logger');

/**
 * Validate todo creation data
 * Used for POST /api/todos
 */
function validateCreateTodo(req, res, next) {
  const { title, description, completed } = req.body;
  const errors = [];

  // Validate title (required)
  if (!title) {
    errors.push({
      field: 'title',
      message: 'Title is required'
    });
  } else if (typeof title !== 'string') {
    errors.push({
      field: 'title',
      message: 'Title must be a string'
    });
  } else if (title.trim().length === 0) {
    errors.push({
      field: 'title',
      message: 'Title cannot be empty'
    });
  } else if (title.length > 200) {
    errors.push({
      field: 'title',
      message: 'Title cannot exceed 200 characters'
    });
  }

  // Validate description (optional)
  if (description !== undefined) {
    if (typeof description !== 'string' && description !== null) {
      errors.push({
        field: 'description',
        message: 'Description must be a string or null'
      });
    } else if (typeof description === 'string' && description.length > 1000) {
      errors.push({
        field: 'description',
        message: 'Description cannot exceed 1000 characters'
      });
    }
  }

  // Validate completed (optional)
  if (completed !== undefined && typeof completed !== 'boolean') {
    errors.push({
      field: 'completed',
      message: 'Completed must be a boolean'
    });
  }

  if (errors.length > 0) {
    logValidationError(req, errors);
    return res.status(400).json({
      success: false,
      error: {
        message: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: { errors }
      }
    });
  }

  next();
}

/**
 * Validate todo update data
 * Used for PUT /api/todos/:id
 */
function validateUpdateTodo(req, res, next) {
  const { title, description, completed } = req.body;
  const errors = [];

  // Check if at least one field is provided
  if (title === undefined && description === undefined && completed === undefined) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'At least one field must be provided for update',
        code: 'VALIDATION_ERROR',
        details: {}
      }
    });
  }

  // Validate title if provided
  if (title !== undefined) {
    if (typeof title !== 'string') {
      errors.push({
        field: 'title',
        message: 'Title must be a string'
      });
    } else if (title.trim().length === 0) {
      errors.push({
        field: 'title',
        message: 'Title cannot be empty'
      });
    } else if (title.length > 200) {
      errors.push({
        field: 'title',
        message: 'Title cannot exceed 200 characters'
      });
    }
  }

  // Validate description if provided
  if (description !== undefined) {
    if (typeof description !== 'string' && description !== null) {
      errors.push({
        field: 'description',
        message: 'Description must be a string or null'
      });
    } else if (typeof description === 'string' && description.length > 1000) {
      errors.push({
        field: 'description',
        message: 'Description cannot exceed 1000 characters'
      });
    }
  }

  // Validate completed if provided
  if (completed !== undefined && typeof completed !== 'boolean') {
    errors.push({
      field: 'completed',
      message: 'Completed must be a boolean'
    });
  }

  if (errors.length > 0) {
    logValidationError(req, errors);
    return res.status(400).json({
      success: false,
      error: {
        message: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: { errors }
      }
    });
  }

  next();
}

/**
 * Validate todo ID parameter
 * Used for GET/PUT/DELETE /api/todos/:id
 */
function validateTodoId(req, res, next) {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Todo ID is required',
        code: 'VALIDATION_ERROR',
        details: {}
      }
    });
  }

  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Todo ID must be a positive integer',
        code: 'VALIDATION_ERROR',
        details: { id }
      }
    });
  }

  next();
}

/**
 * Validate query parameters for filtering todos
 * Used for GET /api/todos
 */
function validateTodoQuery(req, res, next) {
  const { completed, orderBy, order } = req.query;
  const errors = [];

  // Validate completed filter
  if (completed !== undefined) {
    if (completed !== 'true' && completed !== 'false') {
      errors.push({
        field: 'completed',
        message: 'Completed filter must be "true" or "false"'
      });
    }
  }

  // Validate orderBy
  if (orderBy !== undefined) {
    const allowedOrderBy = ['id', 'title', 'created_at', 'updated_at', 'completed'];
    if (!allowedOrderBy.includes(orderBy)) {
      errors.push({
        field: 'orderBy',
        message: `Order by must be one of: ${allowedOrderBy.join(', ')}`
      });
    }
  }

  // Validate order
  if (order !== undefined) {
    const normalizedOrder = order.toUpperCase();
    if (normalizedOrder !== 'ASC' && normalizedOrder !== 'DESC') {
      errors.push({
        field: 'order',
        message: 'Order must be "ASC" or "DESC"'
      });
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Invalid query parameters',
        code: 'VALIDATION_ERROR',
        details: { errors }
      }
    });
  }

  next();
}

module.exports = {
  validateCreateTodo,
  validateUpdateTodo,
  validateTodoId,
  validateTodoQuery
};