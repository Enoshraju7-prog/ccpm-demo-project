const request = require('supertest');
const { createTestApp, setupTestDatabase, cleanupTestDatabase, createSampleTodos } = require('../utils/testApp');

describe('PUT /api/todos/:id', () => {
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
    test('should update todo title only', async () => {
      // Create a todo first
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      const updateData = {
        title: 'Updated Title'
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: 1,
        title: 'Updated Title',
        description: 'This is a test todo',
        completed: false
      });
      expect(response.body.data).toHaveProperty('created_at');
      expect(response.body.data).toHaveProperty('updated_at');
    });

    test('should update todo description only', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      const updateData = {
        description: 'Updated description'
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: 1,
        title: 'Test Todo 1',
        description: 'Updated description',
        completed: false
      });
    });

    test('should update todo completed status only', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      const updateData = {
        completed: true
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: 1,
        title: 'Test Todo 1',
        description: 'This is a test todo',
        completed: true
      });
    });

    test('should update all fields at once', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      const updateData = {
        title: 'Completely Updated Todo',
        description: 'Completely updated description',
        completed: true
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: 1,
        title: 'Completely Updated Todo',
        description: 'Completely updated description',
        completed: true
      });
    });

    test('should set description to null', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      const updateData = {
        description: null
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.description).toBeNull();
    });

    test('should set description to empty string', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      const updateData = {
        description: ''
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.description).toBe('');
    });

    test('should update todo with maximum length title (200 chars)', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      const maxTitle = 'B'.repeat(200);
      const updateData = {
        title: maxTitle
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(maxTitle);
      expect(response.body.data.title.length).toBe(200);
    });

    test('should update todo with maximum length description (1000 chars)', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      const maxDescription = 'B'.repeat(1000);
      const updateData = {
        description: maxDescription
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.description).toBe(maxDescription);
      expect(response.body.data.description.length).toBe(1000);
    });

    test('should toggle completion status', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      // First toggle false to true
      const response1 = await request(app)
        .put('/api/todos/1')
        .send({ completed: true })
        .expect(200);

      expect(response1.body.data.completed).toBe(true);

      // Then toggle true to false
      const response2 = await request(app)
        .put('/api/todos/1')
        .send({ completed: false })
        .expect(200);

      expect(response2.body.data.completed).toBe(false);
    });
  });

  describe('Not Found Cases', () => {
    test('should return 404 for non-existent todo ID', async () => {
      const updateData = {
        title: 'Updated Title'
      };

      const response = await request(app)
        .put('/api/todos/999')
        .send(updateData)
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

    test('should return 404 when database is empty', async () => {
      const updateData = {
        title: 'Updated Title'
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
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
    beforeEach(async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);
    });

    test('should return validation error for invalid ID (non-numeric)', async () => {
      const updateData = {
        title: 'Updated Title'
      };

      const response = await request(app)
        .put('/api/todos/abc')
        .send(updateData)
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
      const updateData = {
        title: 'Updated Title'
      };

      const response = await request(app)
        .put('/api/todos/0')
        .send(updateData)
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
      const updateData = {
        title: 'Updated Title'
      };

      const response = await request(app)
        .put('/api/todos/-1')
        .send(updateData)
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

    test('should return validation error when no fields provided for update', async () => {
      const response = await request(app)
        .put('/api/todos/1')
        .send({})
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toEqual({
        success: false,
        error: {
          message: 'At least one field must be provided for update',
          code: 'VALIDATION_ERROR',
          details: {}
        }
      });
    });

    test('should return validation error when title is empty string', async () => {
      const updateData = {
        title: ''
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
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
      const updateData = {
        title: '   '
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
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
      const updateData = {
        title: longTitle
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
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
      const updateData = {
        title: 123
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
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
      const updateData = {
        description: longDescription
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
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
      const updateData = {
        description: 123
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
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
      const updateData = {
        completed: 'true'
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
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
      const updateData = {
        title: 'A'.repeat(201), // Too long
        description: 123, // Wrong type
        completed: 'invalid' // Wrong type
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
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
    beforeEach(async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);
    });

    test('should sanitize title by trimming whitespace', async () => {
      const updateData = {
        title: '  Updated Todo  '
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Updated Todo');
    });

    test('should sanitize description by trimming and normalizing whitespace', async () => {
      const updateData = {
        description: '  This is an\n\n\nupdated description  '
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.description).toBe('This is an updated description');
    });

    test('should remove control characters from title', async () => {
      const updateData = {
        title: 'Updated\x00Todo\x08'
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('UpdatedTodo');
    });

    test('should handle multiple whitespace normalization', async () => {
      const updateData = {
        title: 'Updated     Todo     Item'
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Updated Todo Item');
    });
  });

  describe('Edge Cases', () => {
    beforeEach(async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);
    });

    test('should ignore unknown fields in request', async () => {
      const updateData = {
        title: 'Updated Todo',
        unknownField: 'should be ignored',
        anotherField: 123
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Updated Todo');
      expect(response.body.data).not.toHaveProperty('unknownField');
      expect(response.body.data).not.toHaveProperty('anotherField');
    });

    test('should handle malformed JSON gracefully', async () => {
      const response = await request(app)
        .put('/api/todos/1')
        .set('Content-Type', 'application/json')
        .send('{"title": "Incomplete JSON"')
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('INVALID_JSON');
    });

    test('should handle null request body', async () => {
      const response = await request(app)
        .put('/api/todos/1')
        .send(null)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    test('should update the updated_at timestamp', async () => {
      // Get the original todo
      const originalResponse = await request(app)
        .get('/api/todos/1')
        .expect(200);

      const originalUpdatedAt = originalResponse.body.data.updated_at;

      // Wait a moment to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 10));

      // Update the todo
      const updateData = {
        title: 'Updated Title'
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.updated_at).not.toBe(originalUpdatedAt);
      expect(new Date(response.body.data.updated_at).getTime())
        .toBeGreaterThan(new Date(originalUpdatedAt).getTime());
    });
  });

  describe('Database Error Handling', () => {
    test('should handle database connection errors gracefully', async () => {
      // Seed a todo first
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      // Close the database connection to simulate an error
      await testDb.close();

      const updateData = {
        title: 'Updated Title'
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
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
    beforeEach(async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);
    });

    test('should always return consistent response format for success', async () => {
      const updateData = {
        title: 'Updated Title',
        description: 'Updated description'
      };

      const response = await request(app)
        .put('/api/todos/1')
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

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

    test('should always return consistent response format for not found', async () => {
      const updateData = {
        title: 'Updated Title'
      };

      const response = await request(app)
        .put('/api/todos/999')
        .send(updateData)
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
        .put('/api/todos/1')
        .send({})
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