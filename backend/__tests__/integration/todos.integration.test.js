const request = require('supertest');
const { createTestApp, setupTestDatabase, cleanupTestDatabase, createSampleTodos } = require('../utils/testApp');

describe('Todo API Integration Tests', () => {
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

  describe('Complete CRUD Operations Flow', () => {
    test('should handle complete todo lifecycle: create -> read -> update -> delete', async () => {
      // 1. CREATE: Create a new todo
      const newTodo = {
        title: 'Integration Test Todo',
        description: 'This todo tests the complete lifecycle',
        completed: false
      };

      const createResponse = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect(201);

      expect(createResponse.body.success).toBe(true);
      const todoId = createResponse.body.data.id;
      expect(todoId).toBeDefined();
      expect(createResponse.body.data).toMatchObject({
        title: 'Integration Test Todo',
        description: 'This todo tests the complete lifecycle',
        completed: false
      });

      // 2. READ: Get the created todo by ID
      const getResponse = await request(app)
        .get(`/api/todos/${todoId}`)
        .expect(200);

      expect(getResponse.body.success).toBe(true);
      expect(getResponse.body.data.id).toBe(todoId);
      expect(getResponse.body.data.title).toBe('Integration Test Todo');

      // 3. READ: Verify it appears in the list
      const getAllResponse = await request(app)
        .get('/api/todos')
        .expect(200);

      expect(getAllResponse.body.success).toBe(true);
      expect(getAllResponse.body.data).toHaveLength(1);
      expect(getAllResponse.body.data[0].id).toBe(todoId);

      // 4. UPDATE: Update the todo
      const updateData = {
        title: 'Updated Integration Test Todo',
        description: 'Updated description',
        completed: true
      };

      const updateResponse = await request(app)
        .put(`/api/todos/${todoId}`)
        .send(updateData)
        .expect(200);

      expect(updateResponse.body.success).toBe(true);
      expect(updateResponse.body.data.id).toBe(todoId);
      expect(updateResponse.body.data).toMatchObject({
        title: 'Updated Integration Test Todo',
        description: 'Updated description',
        completed: true
      });

      // 5. READ: Verify the update persisted
      const getUpdatedResponse = await request(app)
        .get(`/api/todos/${todoId}`)
        .expect(200);

      expect(getUpdatedResponse.body.data).toMatchObject({
        id: todoId,
        title: 'Updated Integration Test Todo',
        description: 'Updated description',
        completed: true
      });

      // 6. DELETE: Delete the todo
      const deleteResponse = await request(app)
        .delete(`/api/todos/${todoId}`)
        .expect(200);

      expect(deleteResponse.body.success).toBe(true);
      expect(deleteResponse.body.data.id).toBe(todoId);

      // 7. READ: Verify it's deleted
      await request(app)
        .get(`/api/todos/${todoId}`)
        .expect(404);

      // 8. READ: Verify it's not in the list
      const getFinalResponse = await request(app)
        .get('/api/todos')
        .expect(200);

      expect(getFinalResponse.body.data).toHaveLength(0);
    });

    test('should handle multiple todos with concurrent operations', async () => {
      // Create multiple todos
      const todosToCreate = [
        { title: 'Todo 1', description: 'First todo', completed: false },
        { title: 'Todo 2', description: 'Second todo', completed: true },
        { title: 'Todo 3', description: 'Third todo', completed: false }
      ];

      const createPromises = todosToCreate.map(todo =>
        request(app).post('/api/todos').send(todo).expect(201)
      );

      const createResponses = await Promise.all(createPromises);

      // Verify all created successfully
      createResponses.forEach((response, index) => {
        expect(response.body.success).toBe(true);
        expect(response.body.data.title).toBe(todosToCreate[index].title);
      });

      // Get all todos
      const getAllResponse = await request(app)
        .get('/api/todos')
        .expect(200);

      expect(getAllResponse.body.data).toHaveLength(3);

      // Update todos concurrently
      const updatePromises = createResponses.map(response =>
        request(app)
          .put(`/api/todos/${response.body.data.id}`)
          .send({ completed: !response.body.data.completed })
          .expect(200)
      );

      const updateResponses = await Promise.all(updatePromises);

      // Verify updates
      updateResponses.forEach((response, index) => {
        expect(response.body.success).toBe(true);
        expect(response.body.data.completed).toBe(!todosToCreate[index].completed);
      });

      // Delete some todos
      const todoIdsToDelete = [createResponses[0].body.data.id, createResponses[2].body.data.id];
      const deletePromises = todoIdsToDelete.map(id =>
        request(app).delete(`/api/todos/${id}`).expect(200)
      );

      await Promise.all(deletePromises);

      // Verify remaining todos
      const finalGetAllResponse = await request(app)
        .get('/api/todos')
        .expect(200);

      expect(finalGetAllResponse.body.data).toHaveLength(1);
      expect(finalGetAllResponse.body.data[0].id).toBe(createResponses[1].body.data.id);
    });
  });

  describe('Database Persistence Tests', () => {
    test('should persist data across multiple operations', async () => {
      // Create initial todo
      const todo = {
        title: 'Persistent Todo',
        description: 'This should persist',
        completed: false
      };

      const createResponse = await request(app)
        .post('/api/todos')
        .send(todo)
        .expect(201);

      const todoId = createResponse.body.data.id;

      // Perform multiple updates
      const updates = [
        { title: 'Updated Title 1' },
        { description: 'Updated Description' },
        { completed: true },
        { title: 'Final Title', description: 'Final Description', completed: false }
      ];

      for (let i = 0; i < updates.length; i++) {
        const updateResponse = await request(app)
          .put(`/api/todos/${todoId}`)
          .send(updates[i])
          .expect(200);

        expect(updateResponse.body.success).toBe(true);

        // Verify persistence after each update
        const getResponse = await request(app)
          .get(`/api/todos/${todoId}`)
          .expect(200);

        Object.keys(updates[i]).forEach(key => {
          expect(getResponse.body.data[key]).toBe(updates[i][key]);
        });
      }
    });

    test('should maintain data integrity with transactions', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      // Get initial state
      const initialResponse = await request(app)
        .get('/api/todos')
        .expect(200);

      const initialCount = initialResponse.body.data.length;
      expect(initialCount).toBe(3);

      // Perform mixed operations
      const operations = [
        () => request(app).post('/api/todos').send({ title: 'New Todo 1' }).expect(201),
        () => request(app).put('/api/todos/1').send({ title: 'Updated Todo' }).expect(200),
        () => request(app).delete('/api/todos/2').expect(200),
        () => request(app).post('/api/todos').send({ title: 'New Todo 2' }).expect(201)
      ];

      // Execute operations sequentially to ensure data consistency
      for (const operation of operations) {
        await operation();
      }

      // Verify final state
      const finalResponse = await request(app)
        .get('/api/todos')
        .expect(200);

      // Should have 4 todos: original 3 - 1 deleted + 2 new = 4
      expect(finalResponse.body.data).toHaveLength(4);

      // Verify specific changes
      const todos = finalResponse.body.data;
      const updatedTodo = todos.find(t => t.id === 1);
      expect(updatedTodo.title).toBe('Updated Todo');

      const deletedTodo = todos.find(t => t.id === 2);
      expect(deletedTodo).toBeUndefined();

      const newTodos = todos.filter(t => t.title.startsWith('New Todo'));
      expect(newTodos).toHaveLength(2);
    });
  });

  describe('Data Validation Integration', () => {
    test('should enforce validation rules consistently across operations', async () => {
      // Test title length validation
      const longTitle = 'A'.repeat(201);
      
      // Should fail on create
      await request(app)
        .post('/api/todos')
        .send({ title: longTitle })
        .expect(400);

      // Create valid todo first
      const createResponse = await request(app)
        .post('/api/todos')
        .send({ title: 'Valid Todo' })
        .expect(201);

      const todoId = createResponse.body.data.id;

      // Should fail on update
      await request(app)
        .put(`/api/todos/${todoId}`)
        .send({ title: longTitle })
        .expect(400);

      // Verify original data is unchanged
      const getResponse = await request(app)
        .get(`/api/todos/${todoId}`)
        .expect(200);

      expect(getResponse.body.data.title).toBe('Valid Todo');
    });

    test('should handle sanitization consistently', async () => {
      // Create todo with data that needs sanitization
      const todoWithWhitespace = {
        title: '   Todo with spaces   ',
        description: '  Description\n\n\nwith whitespace  '
      };

      const createResponse = await request(app)
        .post('/api/todos')
        .send(todoWithWhitespace)
        .expect(201);

      // Verify sanitization on create
      expect(createResponse.body.data.title).toBe('Todo with spaces');
      expect(createResponse.body.data.description).toBe('Description\n\nwith whitespace');

      // Update with more data needing sanitization
      const updateData = {
        title: '  Updated   Title  ',
        description: '  Updated\n\n\n\ndescription  '
      };

      const updateResponse = await request(app)
        .put(`/api/todos/${createResponse.body.data.id}`)
        .send(updateData)
        .expect(200);

      // Verify sanitization on update
      expect(updateResponse.body.data.title).toBe('Updated Title');
      expect(updateResponse.body.data.description).toBe('Updated\n\ndescription');

      // Verify persistence of sanitized data
      const getResponse = await request(app)
        .get(`/api/todos/${createResponse.body.data.id}`)
        .expect(200);

      expect(getResponse.body.data.title).toBe('Updated Title');
      expect(getResponse.body.data.description).toBe('Updated\n\ndescription');
    });
  });

  describe('Error Handling Integration', () => {
    test('should maintain consistency during error scenarios', async () => {
      const sampleTodos = createSampleTodos();
      await testDb.seed(sampleTodos);

      // Get initial state
      const initialResponse = await request(app)
        .get('/api/todos')
        .expect(200);

      const initialCount = initialResponse.body.data.length;

      // Try operations that should fail
      await request(app)
        .post('/api/todos')
        .send({}) // Missing title
        .expect(400);

      await request(app)
        .put('/api/todos/999')
        .send({ title: 'Updated' }) // Non-existent ID
        .expect(404);

      await request(app)
        .delete('/api/todos/999') // Non-existent ID
        .expect(404);

      // Verify no data was corrupted
      const afterErrorsResponse = await request(app)
        .get('/api/todos')
        .expect(200);

      expect(afterErrorsResponse.body.data).toHaveLength(initialCount);
      
      // Verify original data is intact
      afterErrorsResponse.body.data.forEach(todo => {
        const originalTodo = initialResponse.body.data.find(t => t.id === todo.id);
        expect(todo).toMatchObject(originalTodo);
      });
    });

    test('should handle validation errors without affecting other operations', async () => {
      // Create valid todo
      const validTodo = await request(app)
        .post('/api/todos')
        .send({ title: 'Valid Todo' })
        .expect(201);

      // Try invalid operations
      await request(app)
        .post('/api/todos')
        .send({ title: 'A'.repeat(201) }) // Too long
        .expect(400);

      await request(app)
        .put(`/api/todos/${validTodo.body.data.id}`)
        .send({ title: '' }) // Empty
        .expect(400);

      // Verify the valid todo is still accessible and unchanged
      const getResponse = await request(app)
        .get(`/api/todos/${validTodo.body.data.id}`)
        .expect(200);

      expect(getResponse.body.data.title).toBe('Valid Todo');

      // Verify we can still perform valid operations
      const updateResponse = await request(app)
        .put(`/api/todos/${validTodo.body.data.id}`)
        .send({ title: 'Updated Valid Todo' })
        .expect(200);

      expect(updateResponse.body.data.title).toBe('Updated Valid Todo');
    });
  });

  describe('Performance and Load Testing', () => {
    test('should handle bulk operations efficiently', async () => {
      const startTime = Date.now();

      // Create many todos
      const bulkTodos = Array.from({ length: 50 }, (_, i) => ({
        title: `Bulk Todo ${i + 1}`,
        description: `Description for todo ${i + 1}`,
        completed: i % 3 === 0
      }));

      // Create todos in parallel
      const createPromises = bulkTodos.map(todo =>
        request(app).post('/api/todos').send(todo).expect(201)
      );

      const createResponses = await Promise.all(createPromises);

      // Verify all created
      expect(createResponses).toHaveLength(50);
      createResponses.forEach(response => {
        expect(response.body.success).toBe(true);
      });

      // Get all todos and verify
      const getAllResponse = await request(app)
        .get('/api/todos')
        .expect(200);

      expect(getAllResponse.body.data).toHaveLength(50);

      // Update some todos in parallel
      const updatePromises = createResponses.slice(0, 20).map(response =>
        request(app)
          .put(`/api/todos/${response.body.data.id}`)
          .send({ completed: true })
          .expect(200)
      );

      await Promise.all(updatePromises);

      // Delete some todos in parallel
      const deletePromises = createResponses.slice(30, 50).map(response =>
        request(app)
          .delete(`/api/todos/${response.body.data.id}`)
          .expect(200)
      );

      await Promise.all(deletePromises);

      // Verify final state
      const finalResponse = await request(app)
        .get('/api/todos')
        .expect(200);

      expect(finalResponse.body.data).toHaveLength(30); // 50 - 20 deleted

      const endTime = Date.now();
      const duration = endTime - startTime;

      // Should complete within reasonable time (adjust as needed)
      expect(duration).toBeLessThan(10000); // 10 seconds
    });

    test('should handle complex filtering and sorting with large dataset', async () => {
      // Create diverse dataset
      const todos = [];
      for (let i = 1; i <= 30; i++) {
        todos.push({
          title: `Todo ${String(i).padStart(2, '0')}`,
          description: i % 2 === 0 ? `Even description ${i}` : null,
          completed: i % 3 === 0
        });
      }

      // Create all todos
      const createPromises = todos.map(todo =>
        request(app).post('/api/todos').send(todo).expect(201)
      );

      await Promise.all(createPromises);

      // Test various filtering and sorting combinations
      const testCases = [
        { query: '?completed=true&orderBy=title&order=ASC' },
        { query: '?completed=false&orderBy=created_at&order=DESC' },
        { query: '?orderBy=completed&order=ASC' },
        { query: '?completed=true' },
        { query: '?orderBy=title&order=DESC' }
      ];

      for (const testCase of testCases) {
        const response = await request(app)
          .get(`/api/todos${testCase.query}`)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(Array.isArray(response.body.data)).toBe(true);
        expect(response.body.data.length).toBeGreaterThan(0);
      }
    });
  });

  describe('Health Check Integration', () => {
    test('should verify API health while performing database operations', async () => {
      // Check health initially
      let healthResponse = await request(app)
        .get('/api/health')
        .expect(200);

      expect(healthResponse.body).toEqual({
        status: 'OK',
        message: 'Test server is running!'
      });

      // Perform database operations
      await request(app)
        .post('/api/todos')
        .send({ title: 'Health Test Todo' })
        .expect(201);

      // Check health again
      healthResponse = await request(app)
        .get('/api/health')
        .expect(200);

      expect(healthResponse.body).toEqual({
        status: 'OK',
        message: 'Test server is running!'
      });
    });

    test('should maintain API consistency across different endpoints', async () => {
      const newTodo = {
        title: 'Consistency Test Todo',
        description: 'Testing consistency',
        completed: false
      };

      // Create todo
      const createResponse = await request(app)
        .post('/api/todos')
        .send(newTodo)
        .expect(201);

      const todoId = createResponse.body.data.id;

      // Check all endpoints return consistent data structure
      const endpoints = [
        { method: 'get', url: '/api/todos', expectedStatus: 200 },
        { method: 'get', url: `/api/todos/${todoId}`, expectedStatus: 200 },
        { method: 'put', url: `/api/todos/${todoId}`, body: { title: 'Updated' }, expectedStatus: 200 },
        { method: 'delete', url: `/api/todos/${todoId}`, expectedStatus: 200 }
      ];

      for (const endpoint of endpoints) {
        const response = endpoint.body 
          ? await request(app)[endpoint.method](endpoint.url).send(endpoint.body)
          : await request(app)[endpoint.method](endpoint.url);

        expect(response.status).toBe(endpoint.expectedStatus);
        expect(response.body).toHaveProperty('success');
        expect(response.body).toHaveProperty(response.body.success ? 'data' : 'error');
      }
    });
  });
});