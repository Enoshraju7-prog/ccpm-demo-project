const express = require('express');
const TodoController = require('../controllers/todoController');
const { 
  validateCreateTodo, 
  validateUpdateTodo, 
  validateTodoId, 
  validateTodoQuery 
} = require('../middleware/validation');
const { sanitizeRequest, sanitizeTodoFields } = require('../middleware/sanitization');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

/**
 * GET /api/todos/stats
 * Get todo statistics (total, completed, pending)
 * Note: This route is defined before /:id to avoid conflicts
 */
router.get('/stats', asyncHandler(TodoController.getTodoStats));

/**
 * GET /api/todos
 * Get all todos with optional filtering and sorting
 * Query parameters:
 * - completed: true/false (filter by completion status)
 * - orderBy: id/title/created_at/updated_at/completed (sort field)
 * - order: ASC/DESC (sort direction)
 */
router.get('/', validateTodoQuery, asyncHandler(TodoController.getAllTodos));

/**
 * GET /api/todos/:id
 * Get a single todo by ID
 */
router.get('/:id', validateTodoId, asyncHandler(TodoController.getTodoById));

/**
 * POST /api/todos
 * Create a new todo
 * Body: { title: string, description?: string, completed?: boolean }
 */
router.post('/', sanitizeRequest, sanitizeTodoFields, validateCreateTodo, asyncHandler(TodoController.createTodo));

/**
 * PUT /api/todos/:id
 * Update an existing todo
 * Body: { title?: string, description?: string, completed?: boolean }
 */
router.put('/:id', sanitizeRequest, sanitizeTodoFields, validateTodoId, validateUpdateTodo, asyncHandler(TodoController.updateTodo));

/**
 * DELETE /api/todos/:id
 * Delete a todo by ID
 */
router.delete('/:id', validateTodoId, asyncHandler(TodoController.deleteTodo));

module.exports = router;