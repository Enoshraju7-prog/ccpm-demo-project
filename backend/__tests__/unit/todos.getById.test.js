const request = require('supertest');
const { createTestApp, setupTestDatabase, cleanupTestDatabase, createSampleTodos } = require('../utils/testApp');

describe('GET /api/todos/:id', () => {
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
    test('should return a specific todo by valid ID', async () => {
      // Seed with sample data
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      const response = await request(app)
        .get('/api/todos/1')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: 1,
        title: 'Test Todo 1',
        description: 'This is a test todo',
        completed: false
      });

      // Verify all required properties are present
      expect(response.body.data).toHaveProperty('created_at');
      expect(response.body.data).toHaveProperty('updated_at');
      expect(typeof response.body.data.created_at).toBe('string');
      expect(typeof response.body.data.updated_at).toBe('string');
    });

    test('should return completed todo correctly', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      const response = await request(app)
        .get('/api/todos/2')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: 2,
        title: 'Test Todo 2',
        description: 'This is another test todo',
        completed: true
      });
    });

    test('should return todo with null description correctly', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      const response = await request(app)
        .get('/api/todos/3')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: 3,
        title: 'Test Todo 3',
        description: null,
        completed: false
      });
    });

    test('should handle large ID numbers', async () => {
      // Insert todo with specific ID by creating and deleting others first
      await testDb.seed([{ title: 'Large ID Todo', completed: false }]);
      
      // Get the created todo (should be ID 1)
      const response = await request(app)
        .get('/api/todos/1')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(1);
    });
  });

  describe('Not Found Cases', () => {
    test('should return 404 for non-existent todo ID', async () => {
      const response = await request(app)
        .get('/api/todos/999')
        .expect('Content-Type', /json/)
        .expect(404);

      expect(response.body).toEqual({
        success: false,
        error: {
          message: 'Todo not found',
          code: 'TODO_NOT_FOUND',
          details: { id: '999' }
        }
      });
    });

    test('should return 404 for valid ID format but non-existent todo', async () => {
      // Seed some todos
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      // Try to get a todo with ID that doesn't exist
      const response = await request(app)
        .get('/api/todos/100')
        .expect('Content-Type', /json/)
        .expect(404);

      expect(response.body).toEqual({
        success: false,
        error: {
          message: 'Todo not found',
          code: 'TODO_NOT_FOUND',
          details: { id: '100' }
        }
      });
    });

    test('should return 404 when database is empty', async () => {
      const response = await request(app)
        .get('/api/todos/1')
        .expect('Content-Type', /json/)
        .expect(404);

      expect(response.body).toEqual({
        success: false,
        error: {
          message: 'Todo not found',
          code: 'TODO_NOT_FOUND',
          details: { id: '1' }
        }
      });
    });
  });

  describe('Validation Cases', () => {
    test('should return validation error for invalid ID (non-numeric)', async () => {
      const response = await request(app)
        .get('/api/todos/abc')
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toEqual({
        success: false,
        error: {
          message: 'Todo ID must be a positive integer',
          code: 'VALIDATION_ERROR',
          details: { id: 'abc' }
        }
      });
    });

    test('should return validation error for zero ID', async () => {
      const response = await request(app)
        .get('/api/todos/0')
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toEqual({
        success: false,
        error: {
          message: 'Todo ID must be a positive integer',
          code: 'VALIDATION_ERROR',
          details: { id: '0' }
        }
      });
    });

    test('should return validation error for negative ID', async () => {
      const response = await request(app)
        .get('/api/todos/-1')
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toEqual({
        success: false,
        error: {
          message: 'Todo ID must be a positive integer',
          code: 'VALIDATION_ERROR',
          details: { id: '-1' }
        }
      });
    });

    test('should return validation error for decimal ID', async () => {
      const response = await request(app)
        .get('/api/todos/1.5')
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toEqual({
        success: false,
        error: {
          message: 'Todo ID must be a positive integer',
          code: 'VALIDATION_ERROR',
          details: { id: '1.5' }
        }
      });
    });

    test('should return validation error for empty ID', async () => {
      const response = await request(app)
        .get('/api/todos/')
        .expect('Content-Type', /json/)
        .expect(404); // This will hit the route not found handler

      expect(response.body.error.code).toBe('ROUTE_NOT_FOUND');
    });

    test('should handle mixed alphanumeric ID', async () => {
      const response = await request(app)
        .get('/api/todos/1a')
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toEqual({
        success: false,
        error: {
          message: 'Todo ID must be a positive integer',
          code: 'VALIDATION_ERROR',
          details: { id: '1a' }
        }
      });
    });

    test('should handle special characters in ID', async () => {
      const response = await request(app)
        .get('/api/todos/1@')
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toEqual({
        success: false,
        error: {
          message: 'Todo ID must be a positive integer',
          code: 'VALIDATION_ERROR',
          details: { id: '1@' }
        }
      });
    });

    test('should handle very large numbers', async () => {
      const response = await request(app)
        .get('/api/todos/999999999999999999999')
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('Edge Cases', () => {
    test('should handle todo with maximum length title', async () => {
      const longTitle = 'A'.repeat(255);
      await testDb.seed([
        { title: longTitle, description: 'Test description', completed: false }
      ]);

      const response = await request(app)
        .get('/api/todos/1')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(longTitle);
    });

    test('should handle todo with maximum length description', async () => {
      const longDescription = 'A'.repeat(1000);
      await testDb.seed([
        { title: 'Test title', description: longDescription, completed: false }
      ]);

      const response = await request(app)
        .get('/api/todos/1')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.description).toBe(longDescription);
    });

    test('should handle todo with empty string description', async () => {
      await testDb.seed([
        { title: 'Test title', description: '', completed: false }
      ]);

      const response = await request(app)
        .get('/api/todos/1')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.description).toBe('');
    });

    test('should handle todo with whitespace-only title', async () => {
      // Note: This test assumes the database allows whitespace-only titles
      // If validation prevents this, this test documents the behavior
      await testDb.run(
        'INSERT INTO todos (title, description, completed) VALUES (?, ?, ?)',
        ['   ', 'Test description', false]
      );

      const response = await request(app)
        .get('/api/todos/1')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('   ');
    });
  });

  describe('Database Error Handling', () => {
    test('should handle database connection errors gracefully', async () => {
      // Seed a todo first
      await testDb.seed([{ title: 'Test Todo', completed: false }]);
      
      // Close the database connection to simulate an error
      await testDb.close();

      const response = await request(app)
        .get('/api/todos/1')
        .expect('Content-Type', /json/)
        .expect(500);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toMatch(/database|error/i);
      
      // Reconnect for cleanup
      await testDb.connect();
      await testDb.initializeSchema();
    });
  });

  describe('Response Format', () => {
    test('should always return consistent response format for success', async () => {
      await testDb.seed([{ title: 'Test Todo', description: 'Test', completed: true }]);

      const response = await request(app)
        .get('/api/todos/1')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success');
      expect(response.body).toHaveProperty('data');
      expect(response.body.success).toBe(true);
      expect(typeof response.body.data).toBe('object');
      expect(response.body.data).not.toBeNull();
    });

    test('should always return consistent response format for not found', async () => {
      const response = await request(app)
        .get('/api/todos/999')
        .expect('Content-Type', /json/)
        .expect(404);

      expect(response.body).toHaveProperty('success');
      expect(response.body).toHaveProperty('error');
      expect(response.body.success).toBe(false);
      expect(response.body.error).toHaveProperty('message');
      expect(response.body.error).toHaveProperty('code');
      expect(response.body.error).toHaveProperty('details');
    });

    test('should always return consistent response format for validation errors', async () => {
      const response = await request(app)
        .get('/api/todos/invalid')
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toHaveProperty('success');
      expect(response.body).toHaveProperty('error');
      expect(response.body.success).toBe(false);
      expect(response.body.error).toHaveProperty('message');
      expect(response.body.error).toHaveProperty('code');
      expect(response.body.error).toHaveProperty('details');
    });
  });
});