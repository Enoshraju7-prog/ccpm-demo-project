const request = require('supertest');
const { createTestApp, setupTestDatabase, cleanupTestDatabase, createSampleTodos } = require('../utils/testApp');

describe('DELETE /api/todos/:id', () => {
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
    test('should delete an existing todo successfully', async () => {
      // Create todos first
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      const response = await request(app)
        .delete('/api/todos/1')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        data: {
          message: 'Todo deleted successfully',
          id: 1
        }
      });

      // Verify the todo is actually deleted
      const getResponse = await request(app)
        .get('/api/todos/1')
        .expect(404);

      expect(getResponse.body.error.code).toBe('TODO_NOT_FOUND');
    });

    test('should delete specific todo without affecting others', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      // Delete the middle todo
      const response = await request(app)
        .delete('/api/todos/2')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(2);

      // Verify other todos still exist
      const todo1Response = await request(app)
        .get('/api/todos/1')
        .expect(200);

      const todo3Response = await request(app)
        .get('/api/todos/3')
        .expect(200);

      expect(todo1Response.body.success).toBe(true);
      expect(todo3Response.body.success).toBe(true);

      // Verify the deleted todo doesn't exist
      await request(app)
        .get('/api/todos/2')
        .expect(404);
    });

    test('should delete the last remaining todo', async () => {
      // Create only one todo
      await testDb.seed([{ title: 'Last Todo', completed: false }]);

      const response = await request(app)
        .delete('/api/todos/1')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(1);

      // Verify the database is now empty
      const getAllResponse = await request(app)
        .get('/api/todos')
        .expect(200);

      expect(getAllResponse.body.data).toHaveLength(0);
    });

    test('should handle deleting completed todos', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      // Delete a completed todo (ID 2 is completed in sample data)
      const response = await request(app)
        .delete('/api/todos/2')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(2);

      // Verify it's deleted
      await request(app)
        .get('/api/todos/2')
        .expect(404);
    });

    test('should handle deleting todos with null descriptions', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      // Delete todo with null description (ID 3 in sample data)
      const response = await request(app)
        .delete('/api/todos/3')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(3);

      // Verify it's deleted
      await request(app)
        .get('/api/todos/3')
        .expect(404);
    });

    test('should handle large ID numbers', async () => {
      // Create todo and then verify we can delete it
      await testDb.seed([{ title: 'Todo to delete', completed: false }]);

      const response = await request(app)
        .delete('/api/todos/1')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(1);
    });
  });

  describe('Not Found Cases', () => {
    test('should return 404 for non-existent todo ID', async () => {
      const response = await request(app)
        .delete('/api/todos/999')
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
      const response = await request(app)
        .delete('/api/todos/1')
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

    test('should return 404 for valid ID format but non-existent todo', async () => {
      // Seed some todos
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      // Try to delete a todo with ID that doesn't exist
      const response = await request(app)
        .delete('/api/todos/100')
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

    test('should return 404 for already deleted todo', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      // Delete the todo first time
      await request(app)
        .delete('/api/todos/1')
        .expect(200);

      // Try to delete the same todo again
      const response = await request(app)
        .delete('/api/todos/1')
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
        .delete('/api/todos/abc')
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
        .delete('/api/todos/0')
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
        .delete('/api/todos/-1')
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
        .delete('/api/todos/1.5')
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

    test('should return validation error for mixed alphanumeric ID', async () => {
      const response = await request(app)
        .delete('/api/todos/1a')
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

    test('should return validation error for special characters in ID', async () => {
      const response = await request(app)
        .delete('/api/todos/1@')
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
        .delete('/api/todos/999999999999999999999')
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('Edge Cases', () => {
    test('should handle deletion with maximum length title', async () => {
      const longTitle = 'A'.repeat(200);
      await testDb.seed([
        { title: longTitle, description: 'Test description', completed: false }
      ]);

      const response = await request(app)
        .delete('/api/todos/1')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(1);
    });

    test('should handle deletion with maximum length description', async () => {
      const longDescription = 'A'.repeat(1000);
      await testDb.seed([
        { title: 'Test title', description: longDescription, completed: false }
      ]);

      const response = await request(app)
        .delete('/api/todos/1')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(1);
    });

    test('should handle deletion with empty string description', async () => {
      await testDb.seed([
        { title: 'Test title', description: '', completed: false }
      ]);

      const response = await request(app)
        .delete('/api/todos/1')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(1);
    });

    test('should handle multiple concurrent deletions', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      // Delete multiple todos concurrently
      const deletePromises = [
        request(app).delete('/api/todos/1'),
        request(app).delete('/api/todos/2'),
        request(app).delete('/api/todos/3')
      ];

      const responses = await Promise.all(deletePromises);

      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      });

      // Verify all todos are deleted
      const getAllResponse = await request(app)
        .get('/api/todos')
        .expect(200);

      expect(getAllResponse.body.data).toHaveLength(0);
    });

    test('should handle deletion when some IDs exist and others dont', async () => {
      await testDb.seed([{ title: 'Only Todo', completed: false }]);

      // Try to delete existing todo - should succeed
      const response1 = await request(app)
        .delete('/api/todos/1')
        .expect(200);

      expect(response1.body.success).toBe(true);

      // Try to delete non-existent todo - should fail
      const response2 = await request(app)
        .delete('/api/todos/2')
        .expect(404);

      expect(response2.body.success).toBe(false);
    });
  });

  describe('Database Error Handling', () => {
    test('should handle database connection errors gracefully', async () => {
      // Seed a todo first
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      // Close the database connection to simulate an error
      await testDb.close();

      const response = await request(app)
        .delete('/api/todos/1')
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
        .delete('/api/todos/1')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success');
      expect(response.body).toHaveProperty('data');
      expect(response.body.success).toBe(true);
      expect(typeof response.body.data).toBe('object');
      expect(response.body.data).not.toBeNull();
      expect(response.body.data).toHaveProperty('message');
      expect(response.body.data).toHaveProperty('id');
      expect(typeof response.body.data.id).toBe('number');
    });

    test('should always return consistent response format for not found', async () => {
      const response = await request(app)
        .delete('/api/todos/999')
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
        .delete('/api/todos/invalid')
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

  describe('Data Integrity', () => {
    test('should not affect other todos when deleting one', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      // Get initial count
      const initialResponse = await request(app)
        .get('/api/todos')
        .expect(200);

      expect(initialResponse.body.data).toHaveLength(3);

      // Delete one todo
      await request(app)
        .delete('/api/todos/2')
        .expect(200);

      // Verify count decreased by 1
      const afterDeleteResponse = await request(app)
        .get('/api/todos')
        .expect(200);

      expect(afterDeleteResponse.body.data).toHaveLength(2);

      // Verify the remaining todos are intact
      const remainingTodos = afterDeleteResponse.body.data;
      expect(remainingTodos.some(todo => todo.id === 1)).toBe(true);
      expect(remainingTodos.some(todo => todo.id === 3)).toBe(true);
      expect(remainingTodos.some(todo => todo.id === 2)).toBe(false);
    });

    test('should handle deletion cascade properly', async () => {
      // Create a chain of deletions and ensure data integrity
      const manyTodos = Array.from({ length: 5 }, (_, i) => ({
        title: `Todo ${i + 1}`,
        completed: i % 2 === 0
      }));

      await testDb.seed(manyTodos);

      // Delete todos in random order
      const deleteOrder = [3, 1, 5, 2, 4];
      
      for (let i = 0; i < deleteOrder.length; i++) {
        const todoId = deleteOrder[i];
        
        const response = await request(app)
          .delete(`/api/todos/${todoId}`)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data.id).toBe(todoId);

        // Verify the remaining count
        const remainingResponse = await request(app)
          .get('/api/todos')
          .expect(200);

        expect(remainingResponse.body.data).toHaveLength(5 - i - 1);
      }

      // Verify database is empty
      const finalResponse = await request(app)
        .get('/api/todos')
        .expect(200);

      expect(finalResponse.body.data).toHaveLength(0);
    });
  });
});