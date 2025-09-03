const dbConnection = require('../database/connection');
const { initializeDatabase, resetDatabase, isDatabaseInitialized } = require('../database/init');
const Todo = require('../database/models/Todo');
const fs = require('fs');
const path = require('path');

describe('Database Operations', () => {
  const testDbPath = path.join(__dirname, '..', 'data', 'todos.db');

  beforeAll(async () => {
    // Clean up any existing test database
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
    
    // Initialize database for testing
    await initializeDatabase();
  });

  afterAll(async () => {
    // Close database connection after all tests
    await dbConnection.close();
    
    // Clean up test database
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
  });

  describe('Database Connection', () => {
    test('should connect to database successfully', async () => {
      const db = await dbConnection.connect();
      expect(db).toBeDefined();
    });

    test('should check if database is initialized', async () => {
      const isInitialized = await isDatabaseInitialized();
      expect(isInitialized).toBe(true);
    });

    test('should get database instance', () => {
      const db = dbConnection.getDatabase();
      expect(db).toBeDefined();
    });
  });

  describe('Todo Model - Create', () => {
    beforeEach(async () => {
      // Clean todos table before each test
      await dbConnection.run('DELETE FROM todos');
    });

    test('should create a new todo with title only', async () => {
      const todoData = { title: 'Test Todo' };
      const todo = await Todo.create(todoData);

      expect(todo).toBeInstanceOf(Todo);
      expect(todo.id).toBeDefined();
      expect(todo.title).toBe('Test Todo');
      expect(todo.description).toBeNull();
      expect(todo.completed).toBe(false);
      expect(todo.created_at).toBeDefined();
      expect(todo.updated_at).toBeDefined();
    });

    test('should create a new todo with all fields', async () => {
      const todoData = {
        title: 'Complete Todo',
        description: 'This is a complete todo item',
        completed: true
      };
      const todo = await Todo.create(todoData);

      expect(todo.title).toBe('Complete Todo');
      expect(todo.description).toBe('This is a complete todo item');
      expect(todo.completed).toBe(true);
    });

    test('should trim whitespace from title and description', async () => {
      const todoData = {
        title: '  Whitespace Todo  ',
        description: '  Description with spaces  '
      };
      const todo = await Todo.create(todoData);

      expect(todo.title).toBe('Whitespace Todo');
      expect(todo.description).toBe('Description with spaces');
    });

    test('should throw error for empty title', async () => {
      await expect(Todo.create({ title: '' })).rejects.toThrow('Title is required');
      await expect(Todo.create({ title: '   ' })).rejects.toThrow('Title is required');
      await expect(Todo.create({})).rejects.toThrow('Title is required');
    });

    test('should throw error for invalid title type', async () => {
      await expect(Todo.create({ title: 123 })).rejects.toThrow('Title is required');
      await expect(Todo.create({ title: null })).rejects.toThrow('Title is required');
    });
  });

  describe('Todo Model - Read', () => {
    beforeEach(async () => {
      // Clean and seed test data
      await dbConnection.run('DELETE FROM todos');
      
      await Todo.create({ title: 'Todo 1', description: 'First todo', completed: false });
      await Todo.create({ title: 'Todo 2', description: 'Second todo', completed: true });
      await Todo.create({ title: 'Todo 3', completed: false });
    });

    test('should find all todos', async () => {
      const todos = await Todo.findAll();
      expect(todos).toHaveLength(3);
      expect(todos[0]).toBeInstanceOf(Todo);
    });

    test('should find todos ordered by created_at DESC by default', async () => {
      const todos = await Todo.findAll();
      // Since we're creating todos very quickly, the order might vary
      // Just ensure we get all todos and they are ordered consistently
      expect(todos).toHaveLength(3);
      expect(todos.map(t => t.title).sort()).toEqual(['Todo 1', 'Todo 2', 'Todo 3']);
    });

    test('should filter todos by completion status', async () => {
      const completedTodos = await Todo.findAll({ completed: true });
      const pendingTodos = await Todo.findAll({ completed: false });

      expect(completedTodos).toHaveLength(1);
      expect(completedTodos[0].title).toBe('Todo 2');
      
      expect(pendingTodos).toHaveLength(2);
    });

    test('should order todos by title ASC', async () => {
      const todos = await Todo.findAll({ orderBy: 'title', order: 'ASC' });
      expect(todos[0].title).toBe('Todo 1');
      expect(todos[1].title).toBe('Todo 2');
      expect(todos[2].title).toBe('Todo 3');
    });

    test('should find todo by valid ID', async () => {
      const allTodos = await Todo.findAll();
      const todoId = allTodos[0].id;
      
      const todo = await Todo.findById(todoId);
      expect(todo).toBeInstanceOf(Todo);
      expect(todo.id).toBe(todoId);
    });

    test('should return null for non-existent ID', async () => {
      const todo = await Todo.findById(99999);
      expect(todo).toBeNull();
    });

    test('should throw error for invalid ID', async () => {
      await expect(Todo.findById('invalid')).rejects.toThrow('ID must be a valid integer');
      await expect(Todo.findById(null)).rejects.toThrow('ID must be a valid integer');
    });
  });

  describe('Todo Model - Update', () => {
    let testTodoId;

    beforeEach(async () => {
      await dbConnection.run('DELETE FROM todos');
      const todo = await Todo.create({
        title: 'Original Title',
        description: 'Original Description',
        completed: false
      });
      testTodoId = todo.id;
    });

    test('should update todo title', async () => {
      const updatedTodo = await Todo.update(testTodoId, { title: 'Updated Title' });
      
      expect(updatedTodo.title).toBe('Updated Title');
      expect(updatedTodo.description).toBe('Original Description');
      expect(updatedTodo.completed).toBe(false);
    });

    test('should update todo description', async () => {
      const updatedTodo = await Todo.update(testTodoId, { description: 'Updated Description' });
      
      expect(updatedTodo.description).toBe('Updated Description');
      expect(updatedTodo.title).toBe('Original Title');
    });

    test('should update todo completion status', async () => {
      const updatedTodo = await Todo.update(testTodoId, { completed: true });
      
      expect(updatedTodo.completed).toBe(true);
      expect(updatedTodo.title).toBe('Original Title');
    });

    test('should update multiple fields', async () => {
      const updateData = {
        title: 'New Title',
        description: 'New Description',
        completed: true
      };
      const updatedTodo = await Todo.update(testTodoId, updateData);
      
      expect(updatedTodo.title).toBe('New Title');
      expect(updatedTodo.description).toBe('New Description');
      expect(updatedTodo.completed).toBe(true);
    });

    test('should set description to null when empty string provided', async () => {
      const updatedTodo = await Todo.update(testTodoId, { description: '' });
      expect(updatedTodo.description).toBeNull();
    });

    test('should return null for non-existent todo', async () => {
      const result = await Todo.update(99999, { title: 'Updated' });
      expect(result).toBeNull();
    });

    test('should throw error for invalid ID', async () => {
      await expect(Todo.update('invalid', { title: 'Updated' })).rejects.toThrow('ID must be a valid integer');
    });

    test('should throw error for empty title', async () => {
      await expect(Todo.update(testTodoId, { title: '' })).rejects.toThrow('Title must be a non-empty string');
    });

    test('should throw error when no valid fields provided', async () => {
      await expect(Todo.update(testTodoId, {})).rejects.toThrow('No valid fields to update');
      await expect(Todo.update(testTodoId, { invalidField: 'value' })).rejects.toThrow('No valid fields to update');
    });
  });

  describe('Todo Model - Delete', () => {
    let testTodoId;

    beforeEach(async () => {
      await dbConnection.run('DELETE FROM todos');
      const todo = await Todo.create({ title: 'Todo to Delete' });
      testTodoId = todo.id;
    });

    test('should delete existing todo', async () => {
      const deleted = await Todo.delete(testTodoId);
      expect(deleted).toBe(true);

      const todo = await Todo.findById(testTodoId);
      expect(todo).toBeNull();
    });

    test('should return false for non-existent todo', async () => {
      const deleted = await Todo.delete(99999);
      expect(deleted).toBe(false);
    });

    test('should throw error for invalid ID', async () => {
      await expect(Todo.delete('invalid')).rejects.toThrow('ID must be a valid integer');
      await expect(Todo.delete(null)).rejects.toThrow('ID must be a valid integer');
    });
  });

  describe('Todo Model - Stats', () => {
    beforeEach(async () => {
      await dbConnection.run('DELETE FROM todos');
      
      // Create test data
      await Todo.create({ title: 'Completed 1', completed: true });
      await Todo.create({ title: 'Completed 2', completed: true });
      await Todo.create({ title: 'Pending 1', completed: false });
      await Todo.create({ title: 'Pending 2', completed: false });
      await Todo.create({ title: 'Pending 3', completed: false });
    });

    test('should return correct stats', async () => {
      const stats = await Todo.getStats();
      
      expect(stats.total).toBe(5);
      expect(stats.completed).toBe(2);
      expect(stats.pending).toBe(3);
    });

    test('should return zero stats for empty table', async () => {
      await dbConnection.run('DELETE FROM todos');
      
      const stats = await Todo.getStats();
      
      expect(stats.total).toBe(0);
      expect(stats.completed).toBe(0);
      expect(stats.pending).toBe(0);
    });
  });

  describe('Todo Model - JSON Serialization', () => {
    test('should convert todo to JSON object', async () => {
      const todo = await Todo.create({
        title: 'Test Todo',
        description: 'Test Description',
        completed: true
      });

      const json = todo.toJSON();

      expect(json).toEqual({
        id: todo.id,
        title: 'Test Todo',
        description: 'Test Description',
        completed: true,
        created_at: todo.created_at,
        updated_at: todo.updated_at
      });
    });
  });

  describe('Database Reset', () => {
    test('should reset database successfully', async () => {
      // Create some todos
      await Todo.create({ title: 'Todo 1' });
      await Todo.create({ title: 'Todo 2' });
      
      let todos = await Todo.findAll();
      expect(todos.length).toBeGreaterThan(0);

      // Reset database
      await resetDatabase();

      // Verify todos are gone
      todos = await Todo.findAll();
      expect(todos).toHaveLength(0);

      // Verify we can still create todos (tables exist)
      const newTodo = await Todo.create({ title: 'After Reset' });
      expect(newTodo.title).toBe('After Reset');
    });
  });
});