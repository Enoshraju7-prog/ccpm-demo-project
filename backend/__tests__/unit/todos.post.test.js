const request = require('supertest');
const { createTestApp, setupTestDatabase, cleanupTestDatabase } = require('../utils/testApp');

describe('POST /api/todos', () => {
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
    test('should create a new todo with required fields only', async () => {
      const newTodo = {
        title: 'New Todo'
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: expect.any(Number),
        title: 'New Todo',
        description: null,
        completed: false
      });
      expect(response.body.data).toHaveProperty('created_at');
      expect(response.body.data).toHaveProperty('updated_at');
      expect(typeof response.body.data.created_at).toBe('string');
      expect(typeof response.body.data.updated_at).toBe('string');
    });

    test('should create a new todo with all fields', async () => {
      const newTodo = {
        title: 'Complete Todo',
        description: 'This todo has all fields',
        completed: true
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: expect.any(Number),
        title: 'Complete Todo',
        description: 'This todo has all fields',
        completed: true
      });
    });

    test('should create todo with description as null explicitly', async () => {
      const newTodo = {
        title: 'Todo with null description',
        description: null,
        completed: false
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: expect.any(Number),
        title: 'Todo with null description',
        description: null,
        completed: false
      });
    });

    test('should create todo with empty description', async () => {
      const newTodo = {
        title: 'Todo with empty description',
        description: '',
        completed: false
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.description).toBe('');
    });

    test('should create todo with maximum length title (200 chars)', async () => {
      const maxTitle = 'A'.repeat(200);
      const newTodo = {
        title: maxTitle
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(maxTitle);
      expect(response.body.data.title.length).toBe(200);
    });

    test('should create todo with maximum length description (1000 chars)', async () => {
      const maxDescription = 'A'.repeat(1000);
      const newTodo = {
        title: 'Todo with max description',
        description: maxDescription
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.description).toBe(maxDescription);
      expect(response.body.data.description.length).toBe(1000);
    });

    test('should handle multiple todos creation', async () => {
      const todo1 = { title: 'First Todo' };
      const todo2 = { title: 'Second Todo', completed: true };

      const response1 = await request(app)
        .post('/api/todos')
        .send(todo1)
        .expect(201);

      const response2 = await request(app)
        .post('/api/todos')
        .send(todo2)
        .expect(201);

      expect(response1.body.data.id).not.toBe(response2.body.data.id);
      expect(response1.body.data.title).toBe('First Todo');
      expect(response2.body.data.title).toBe('Second Todo');
      expect(response2.body.data.completed).toBe(true);
    });
  });

  describe('Validation Errors', () => {
    test('should return validation error when title is missing', async () => {
      const newTodo = {
        description: 'Todo without title'
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toEqual({
        success: false,
        error: {
          message: 'Validation failed',
          code: 'VALIDATION_ERROR',
          details: {
            errors: [{
              field: 'title',
              message: 'Title is required'
            }]
          }
        }
      });
    });

    test('should return validation error when title is empty string', async () => {
      const newTodo = {
        title: ''
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details.errors).toContainEqual({
        field: 'title',
        message: 'Title cannot be empty'
      });
    });

    test('should return validation error when title is only whitespace', async () => {
      const newTodo = {
        title: '   '
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details.errors).toContainEqual({
        field: 'title',
        message: 'Title cannot be empty'
      });
    });

    test('should return validation error when title exceeds 200 characters', async () => {
      const longTitle = 'A'.repeat(201);
      const newTodo = {
        title: longTitle
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details.errors).toContainEqual({
        field: 'title',
        message: 'Title cannot exceed 200 characters'
      });
    });

    test('should return validation error when title is not a string', async () => {
      const newTodo = {
        title: 123
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details.errors).toContainEqual({
        field: 'title',
        message: 'Title must be a string'
      });
    });

    test('should return validation error when description exceeds 1000 characters', async () => {
      const longDescription = 'A'.repeat(1001);
      const newTodo = {
        title: 'Valid Title',
        description: longDescription
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details.errors).toContainEqual({
        field: 'description',
        message: 'Description cannot exceed 1000 characters'
      });
    });

    test('should return validation error when description is not a string or null', async () => {
      const newTodo = {
        title: 'Valid Title',
        description: 123
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details.errors).toContainEqual({
        field: 'description',
        message: 'Description must be a string or null'
      });
    });

    test('should return validation error when completed is not a boolean', async () => {
      const newTodo = {
        title: 'Valid Title',
        completed: 'true'
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details.errors).toContainEqual({
        field: 'completed',
        message: 'Completed must be a boolean'
      });
    });

    test('should return multiple validation errors', async () => {
      const newTodo = {
        title: 'A'.repeat(201), // Too long
        description: 123, // Wrong type
        completed: 'invalid' // Wrong type
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details.errors).toHaveLength(3);

      const errorFields = response.body.error.details.errors.map(e => e.field);
      expect(errorFields).toContain('title');
      expect(errorFields).toContain('description');
      expect(errorFields).toContain('completed');
    });
  });

  describe('Sanitization Tests', () => {
    test('should sanitize title by trimming whitespace', async () => {
      const newTodo = {
        title: '  Test Todo  '
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Test Todo');
    });

    test('should sanitize description by trimming and normalizing whitespace', async () => {
      const newTodo = {
        title: 'Test Todo',
        description: '  This is a\n\n\ntest description  '
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.description).toBe('This is a test description');
    });

    test('should remove control characters from title', async () => {
      const newTodo = {
        title: 'Test\x00Todo\x08'
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('TestTodo');
    });

    test('should handle multiple whitespace normalization', async () => {
      const newTodo = {
        title: 'Test     Todo     Item'
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Test Todo Item');
    });
  });

  describe('Edge Cases', () => {
    test('should handle empty request body', async () => {
      const response = await request(app)
        .post('/api/todos')
        .send({})
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    test('should ignore unknown fields in request', async () => {
      const newTodo = {
        title: 'Valid Todo',
        unknownField: 'should be ignored',
        anotherField: 123
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Valid Todo');
      expect(response.body.data).not.toHaveProperty('unknownField');
      expect(response.body.data).not.toHaveProperty('anotherField');
    });

    test('should handle malformed JSON gracefully', async () => {
      const response = await request(app)
        .post('/api/todos')
        .set('Content-Type', 'application/json')
        .send('{"title": "Incomplete JSON"')
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('INVALID_JSON');
    });

    test('should handle null request body', async () => {
      const response = await request(app)
        .post('/api/todos')
        .send(null)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('Database Error Handling', () => {
    test('should handle database connection errors gracefully', async () => {
      // Close the database connection to simulate an error
      await testDb.close();

      const newTodo = {
        title: 'Test Todo'
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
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
      const newTodo = {
        title: 'Test Todo',
        description: 'Test description'
      };

      const response = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('success');
      expect(response.body).toHaveProperty('data');
      expect(response.body.success).toBe(true);
      expect(typeof response.body.data).toBe('object');
      expect(response.body.data).not.toBeNull();

      // Verify all required fields are present
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('title');
      expect(response.body.data).toHaveProperty('description');
      expect(response.body.data).toHaveProperty('completed');
      expect(response.body.data).toHaveProperty('created_at');
      expect(response.body.data).toHaveProperty('updated_at');
    });

    test('should always return consistent response format for validation errors', async () => {
      const response = await request(app)
        .post('/api/todos')
        .send({})
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toHaveProperty('success');
      expect(response.body).toHaveProperty('error');
      expect(response.body.success).toBe(false);
      expect(response.body.error).toHaveProperty('message');
      expect(response.body.error).toHaveProperty('code');
      expect(response.body.error).toHaveProperty('details');
      expect(response.body.error.details).toHaveProperty('errors');
      expect(Array.isArray(response.body.error.details.errors)).toBe(true);
    });
  });
});