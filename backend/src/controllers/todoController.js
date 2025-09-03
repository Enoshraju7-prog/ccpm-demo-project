const Todo = require('../../database/models/Todo');

/**
 * Todo Controller
 * Handles all CRUD operations for todos
 */
class TodoController {
  /**
   * Get all todos
   * GET /api/todos
   */
  static async getAllTodos(req, res, next) {
    try {
      const { completed, orderBy, order } = req.query;
      
      const options = {};
      
      // Parse completed filter
      if (completed !== undefined) {
        if (completed === 'true') {
          options.completed = true;
        } else if (completed === 'false') {
          options.completed = false;
        }
      }
      
      // Parse order options
      if (orderBy) {
        options.orderBy = orderBy;
      }
      if (order) {
        options.order = order.toUpperCase();
      }

      const todos = await Todo.findAll(options);
      
      res.status(200).json({
        success: true,
        data: todos.map(todo => todo.toJSON())
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get a single todo by ID
   * GET /api/todos/:id
   */
  static async getTodoById(req, res, next) {
    try {
      const { id } = req.params;
      const todo = await Todo.findById(id);
      
      if (!todo) {
        return res.status(404).json({
          success: false,
          error: {
            message: 'Todo not found',
            code: 'TODO_NOT_FOUND',
            details: { id }
          }
        });
      }
      
      res.status(200).json({
        success: true,
        data: todo.toJSON()
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create a new todo
   * POST /api/todos
   */
  static async createTodo(req, res, next) {
    try {
      const { title, description, completed } = req.body;
      
      const todo = await Todo.create({
        title,
        description,
        completed
      });
      
      res.status(201).json({
        success: true,
        data: todo.toJSON()
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update a todo by ID
   * PUT /api/todos/:id
   */
  static async updateTodo(req, res, next) {
    try {
      const { id } = req.params;
      const { title, description, completed } = req.body;
      
      const todo = await Todo.update(id, {
        title,
        description,
        completed
      });
      
      if (!todo) {
        return res.status(404).json({
          success: false,
          error: {
            message: 'Todo not found',
            code: 'TODO_NOT_FOUND',
            details: { id }
          }
        });
      }
      
      res.status(200).json({
        success: true,
        data: todo.toJSON()
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete a todo by ID
   * DELETE /api/todos/:id
   */
  static async deleteTodo(req, res, next) {
    try {
      const { id } = req.params;
      const deleted = await Todo.delete(id);
      
      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: {
            message: 'Todo not found',
            code: 'TODO_NOT_FOUND',
            details: { id }
          }
        });
      }
      
      res.status(200).json({
        success: true,
        data: {
          message: 'Todo deleted successfully',
          id: parseInt(id)
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get todo statistics
   * GET /api/todos/stats
   */
  static async getTodoStats(req, res, next) {
    try {
      const stats = await Todo.getStats();
      
      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = TodoController;