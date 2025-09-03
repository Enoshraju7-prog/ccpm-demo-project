const dbConnection = require('../connection');

/**
 * Todo model class
 * Provides CRUD operations for todo items
 */
class Todo {
  constructor(data = {}) {
    this.id = data.id;
    this.title = data.title;
    this.description = data.description;
    this.completed = Boolean(data.completed); // Convert SQLite integer to boolean
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  /**
   * Create a new todo item
   * @param {Object} todoData - Todo data object
   * @param {string} todoData.title - Todo title (required)
   * @param {string} todoData.description - Todo description (optional)
   * @param {boolean} todoData.completed - Completion status (default: false)
   * @returns {Promise<Todo>} Created todo instance
   */
  static async create(todoData) {
    // Validation
    if (!todoData.title || typeof todoData.title !== 'string' || todoData.title.trim().length === 0) {
      throw new Error('Title is required and must be a non-empty string');
    }

    const title = todoData.title.trim();
    const description = todoData.description === null || todoData.description === undefined ? null : 
                       (typeof todoData.description === 'string' ? todoData.description.trim() : String(todoData.description));
    const completed = todoData.completed === true;

    try {
      const result = await dbConnection.run(
        'INSERT INTO todos (title, description, completed) VALUES (?, ?, ?)',
        [title, description, completed]
      );

      // Fetch the created todo
      const createdTodo = await Todo.findById(result.lastID);
      if (!createdTodo) {
        throw new Error('Failed to create todo');
      }

      return createdTodo;
    } catch (error) {
      throw new Error(`Failed to create todo: ${error.message}`);
    }
  }

  /**
   * Find all todo items
   * @param {Object} options - Query options
   * @param {boolean} options.completed - Filter by completion status
   * @param {string} options.orderBy - Order by field (default: 'created_at')
   * @param {string} options.order - Order direction 'ASC' or 'DESC' (default: 'DESC')
   * @returns {Promise<Todo[]>} Array of todo instances
   */
  static async findAll(options = {}) {
    let sql = 'SELECT * FROM todos';
    const params = [];

    // Add WHERE clause for completed filter
    if (typeof options.completed === 'boolean') {
      sql += ' WHERE completed = ?';
      params.push(options.completed);
    }

    // Add ORDER BY clause
    const orderBy = options.orderBy || 'created_at';
    const order = options.order === 'ASC' ? 'ASC' : 'DESC';
    sql += ` ORDER BY ${orderBy} ${order}`;

    try {
      const rows = await dbConnection.all(sql, params);
      return rows.map(row => new Todo(row));
    } catch (error) {
      throw new Error(`Failed to fetch todos: ${error.message}`);
    }
  }

  /**
   * Find a todo item by ID
   * @param {number} id - Todo ID
   * @returns {Promise<Todo|null>} Todo instance or null if not found
   */
  static async findById(id) {
    if (!id || !Number.isInteger(Number(id))) {
      throw new Error('ID must be a valid integer');
    }

    try {
      const row = await dbConnection.get('SELECT * FROM todos WHERE id = ?', [id]);
      return row ? new Todo(row) : null;
    } catch (error) {
      throw new Error(`Failed to fetch todo: ${error.message}`);
    }
  }

  /**
   * Update a todo item
   * @param {number} id - Todo ID
   * @param {Object} updateData - Data to update
   * @param {string} updateData.title - New title
   * @param {string} updateData.description - New description
   * @param {boolean} updateData.completed - New completion status
   * @returns {Promise<Todo|null>} Updated todo instance or null if not found
   */
  static async update(id, updateData) {
    if (!id || !Number.isInteger(Number(id))) {
      throw new Error('ID must be a valid integer');
    }

    if (!updateData || typeof updateData !== 'object') {
      throw new Error('Update data must be provided as an object');
    }

    // Check if todo exists
    const existingTodo = await Todo.findById(id);
    if (!existingTodo) {
      return null;
    }

    // Build dynamic update query
    const updates = [];
    const params = [];

    if (updateData.title !== undefined) {
      if (typeof updateData.title !== 'string' || updateData.title.trim().length === 0) {
        throw new Error('Title must be a non-empty string');
      }
      updates.push('title = ?');
      params.push(updateData.title.trim());
    }

    if (updateData.description !== undefined) {
      updates.push('description = ?');
      const descriptionValue = updateData.description === null || updateData.description === undefined ? null : 
                              (typeof updateData.description === 'string' ? updateData.description.trim() : String(updateData.description));
      params.push(descriptionValue);
    }

    if (updateData.completed !== undefined) {
      updates.push('completed = ?');
      params.push(updateData.completed === true);
    }

    if (updates.length === 0) {
      throw new Error('No valid fields to update');
    }

    // Add ID parameter for WHERE clause
    params.push(id);

    const sql = `UPDATE todos SET ${updates.join(', ')} WHERE id = ?`;

    try {
      await dbConnection.run(sql, params);
      
      // Return updated todo
      return await Todo.findById(id);
    } catch (error) {
      throw new Error(`Failed to update todo: ${error.message}`);
    }
  }

  /**
   * Delete a todo item
   * @param {number} id - Todo ID
   * @returns {Promise<boolean>} True if deleted, false if not found
   */
  static async delete(id) {
    if (!id || !Number.isInteger(Number(id))) {
      throw new Error('ID must be a valid integer');
    }

    try {
      const result = await dbConnection.run('DELETE FROM todos WHERE id = ?', [id]);
      return result.changes > 0;
    } catch (error) {
      throw new Error(`Failed to delete todo: ${error.message}`);
    }
  }

  /**
   * Get count of todos by completion status
   * @returns {Promise<Object>} Object with total, completed, and pending counts
   */
  static async getStats() {
    try {
      const totalResult = await dbConnection.get('SELECT COUNT(*) as count FROM todos');
      const completedResult = await dbConnection.get('SELECT COUNT(*) as count FROM todos WHERE completed = true');
      
      const total = totalResult.count;
      const completed = completedResult.count;
      const pending = total - completed;

      return { total, completed, pending };
    } catch (error) {
      throw new Error(`Failed to get todo stats: ${error.message}`);
    }
  }

  /**
   * Convert todo instance to plain object
   * @returns {Object} Plain object representation
   */
  toJSON() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      completed: this.completed,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}

module.exports = Todo;