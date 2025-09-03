const request = require('supertest');
const { createTestApp, setupTestDatabase, cleanupTestDatabase, createSampleTodos, normalizeTodos } = require('../utils/testApp');

describe('GET /api/todos', () => {
  let app, testDb;

  beforeAll(async () => {
    const testSetup = createTestApp();
    app = testSetup.app;
    testDb = testSetup.testDb;
    await setupTestDatabase(testDb);
  });

  afterAll(async () => {
    await cleanupTestDatabase(testDb);
  });

  beforeEach(async () => {
    await testDb.clearData();
  });

  describe('Success Cases', () => {
    test('should return empty array when no todos exist', async () => {
      const response = await request(app)
        .get('/api/todos')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        data: []
      });
    });

    test('should return all todos with default ordering (created_at DESC)', async () => {
      // Seed with sample data
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      const response = await request(app)
        .get('/api/todos')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(3);
      
      // Verify structure of each todo
      response.body.data.forEach(todo => {
        expect(todo).toHaveProperty('id');
        expect(todo).toHaveProperty('title');
        expect(todo).toHaveProperty('description');
        expect(todo).toHaveProperty('completed');
        expect(todo).toHaveProperty('created_at');
        expect(todo).toHaveProperty('updated_at');
        
        expect(typeof todo.id).toBe('number');
        expect(typeof todo.title).toBe('string');
        expect(typeof todo.completed).toBe('boolean');
      });

      // Verify todos are ordered by created_at DESC (newest first)
      const todos = response.body.data;
      for (let i = 0; i < todos.length - 1; i++) {
        expect(new Date(todos[i].created_at).getTime())
          .toBeGreaterThanOrEqual(new Date(todos[i + 1].created_at).getTime());
      }
    });

    test('should filter todos by completion status (completed=true)', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      const response = await request(app)
        .get('/api/todos?completed=true')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].completed).toBe(true);
      expect(response.body.data[0].title).toBe('Test Todo 2');
    });

    test('should filter todos by completion status (completed=false)', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      const response = await request(app)
        .get('/api/todos?completed=false')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      response.body.data.forEach(todo => {
        expect(todo.completed).toBe(false);
      });
    });

    test('should sort todos by title ASC', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      const response = await request(app)
        .get('/api/todos?orderBy=title&order=ASC')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(3);
      
      const titles = response.body.data.map(todo => todo.title);
      expect(titles).toEqual(['Test Todo 1', 'Test Todo 2', 'Test Todo 3']);
    });

    test('should sort todos by title DESC', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      const response = await request(app)
        .get('/api/todos?orderBy=title&order=DESC')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(3);
      
      const titles = response.body.data.map(todo => todo.title);
      expect(titles).toEqual(['Test Todo 3', 'Test Todo 2', 'Test Todo 1']);
    });

    test('should sort todos by completed status ASC (false first)', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      const response = await request(app)
        .get('/api/todos?orderBy=completed&order=ASC')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(3);
      
      const completedStatuses = response.body.data.map(todo => todo.completed);
      expect(completedStatuses).toEqual([false, false, true]);
    });

    test('should combine filtering and sorting', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      const response = await request(app)
        .get('/api/todos?completed=false&orderBy=title&order=DESC')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      
      response.body.data.forEach(todo => {
        expect(todo.completed).toBe(false);
      });
      
      const titles = response.body.data.map(todo => todo.title);
      expect(titles).toEqual(['Test Todo 3', 'Test Todo 1']);
    });

    test('should handle empty results with filters', async () => {
      // Add only incomplete todos
      await testDb.seed([
        { title: 'Incomplete Todo', completed: false }
      ]);

      const response = await request(app)
        .get('/api/todos?completed=true')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        data: []
      });
    });
  });

  describe('Query Parameter Validation', () => {
    test('should return validation error for invalid completed parameter', async () => {
      const response = await request(app)
        .get('/api/todos?completed=invalid')
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toEqual({
        success: false,
        error: {
          message: 'Invalid query parameters',
          code: 'VALIDATION_ERROR',
          details: {
            errors: [{
              field: 'completed',
              message: 'Completed filter must be "true" or "false"'
            }]
          }
        }
      });
    });

    test('should return validation error for invalid orderBy parameter', async () => {
      const response = await request(app)
        .get('/api/todos?orderBy=invalid_field')
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toEqual({
        success: false,
        error: {
          message: 'Invalid query parameters',
          code: 'VALIDATION_ERROR',
          details: {
            errors: [{
              field: 'orderBy',
              message: 'Order by must be one of: id, title, created_at, updated_at, completed'
            }]
          }
        }
      });
    });

    test('should return validation error for invalid order parameter', async () => {
      const response = await request(app)
        .get('/api/todos?order=invalid')
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toEqual({
        success: false,
        error: {
          message: 'Invalid query parameters',
          code: 'VALIDATION_ERROR',
          details: {
            errors: [{
              field: 'order',
              message: 'Order must be "ASC" or "DESC"'
            }]
          }
        }
      });
    });

    test('should return multiple validation errors', async () => {
      const response = await request(app)
        .get('/api/todos?completed=maybe&orderBy=invalid&order=wrong')
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details.errors).toHaveLength(3);
      
      const errorFields = response.body.error.details.errors.map(e => e.field);
      expect(errorFields).toContain('completed');
      expect(errorFields).toContain('orderBy');
      expect(errorFields).toContain('order');
    });

    test('should ignore case for order parameter', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      // Test lowercase
      const response1 = await request(app)
        .get('/api/todos?orderBy=title&order=asc')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response1.body.success).toBe(true);
      
      // Test mixed case
      const response2 = await request(app)
        .get('/api/todos?orderBy=title&order=AsC')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response2.body.success).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    test('should handle todos with null descriptions', async () => {
      await testDb.seed([
        { title: 'Todo with null description', description: null, completed: false }
      ]);

      const response = await request(app)
        .get('/api/todos')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].description).toBeNull();
    });

    test('should handle todos with empty string descriptions', async () => {
      await testDb.seed([
        { title: 'Todo with empty description', description: '', completed: false }
      ]);

      const response = await request(app)
        .get('/api/todos')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].description).toBe('');
    });

    test('should handle large number of todos', async () => {
      // Create 100 todos
      const largeTodoSet = Array.from({ length: 100 }, (_, i) => ({
        title: `Todo ${i + 1}`,
        description: `Description for todo ${i + 1}`,
        completed: i % 2 === 0
      }));

      await testDb.seed(largeTodoSet);

      const response = await request(app)
        .get('/api/todos')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(100);
    });

    test('should handle todos with very long titles', async () => {
      const longTitle = 'A'.repeat(255); // Maximum allowed title length
      await testDb.seed([
        { title: longTitle, completed: false }
      ]);

      const response = await request(app)
        .get('/api/todos')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].title).toBe(longTitle);
    });

    test('should handle todos with very long descriptions', async () => {
      const longDescription = 'A'.repeat(1000); // Maximum allowed description length
      await testDb.seed([
        { title: 'Todo with long description', description: longDescription, completed: false }
      ]);

      const response = await request(app)
        .get('/api/todos')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].description).toBe(longDescription);
    });
  });

  describe('Database Error Handling', () => {
    test('should handle database connection errors gracefully', async () => {
      // Close the database connection to simulate an error
      await testDb.close();

      const response = await request(app)
        .get('/api/todos')
        .expect('Content-Type', /json/)
        .expect(500);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toMatch(/database|error/i);
      
      // Reconnect for cleanup
      await testDb.connect();
      await testDb.initializeSchema();
    });
  });
});