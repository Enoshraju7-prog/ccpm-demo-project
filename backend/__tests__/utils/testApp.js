const express = require('express');
const cors = require('cors');
const TestDatabaseConnection = require('./testDb');

// Import routes and middleware
const todoRoutes = require('../../src/routes/todos');
const { errorHandler, notFoundHandler } = require('../../src/middleware/errorHandler');

/**
 * Create test Express application
 * Sets up a minimal Express app for testing API endpoints
 * @returns {Object} Object containing app and testDb instances
 */
function createTestApp() {
  const app = express();
  const testDb = new TestDatabaseConnection();

  // Middleware
  app.use(cors());
  app.use(express.json());

  // Mock the database connection to use test database
  const originalDbConnection = require('../../database/connection');
  
  // Override database connection methods to use test database
  jest.spyOn(originalDbConnection, 'run').mockImplementation((...args) => testDb.run(...args));
  jest.spyOn(originalDbConnection, 'get').mockImplementation((...args) => testDb.get(...args));
  jest.spyOn(originalDbConnection, 'all').mockImplementation((...args) => testDb.all(...args));
  jest.spyOn(originalDbConnection, 'connect').mockImplementation(() => testDb.connect());
  jest.spyOn(originalDbConnection, 'close').mockImplementation(() => testDb.close());

  // Basic health check route
  app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Test server is running!' });
  });

  // API routes
  app.use('/api/todos', todoRoutes);

  // 404 handler for undefined routes
  app.use(notFoundHandler);

  // Global error handler (must be last)
  app.use(errorHandler);

  return { app, testDb };
}

/**
 * Setup test database for testing
 * @param {TestDatabaseConnection} testDb Test database instance
 * @returns {Promise<void>}
 */
async function setupTestDatabase(testDb) {
  await testDb.connect();
  await testDb.initializeSchema();
  await testDb.clearData();
}

/**
 * Cleanup test database after testing
 * @param {TestDatabaseConnection} testDb Test database instance
 * @returns {Promise<void>}
 */
async function cleanupTestDatabase(testDb) {
  await testDb.cleanup();
  
  // Restore original database connection
  jest.restoreAllMocks();
}

/**
 * Create sample todo data for testing
 * @returns {Array} Array of sample todo objects
 */
function createSampleTodos() {
  return [
    {
      title: 'Test Todo 1',
      description: 'This is a test todo',
      completed: false
    },
    {
      title: 'Test Todo 2', 
      description: 'This is another test todo',
      completed: true
    },
    {
      title: 'Test Todo 3',
      description: null,
      completed: false
    }
  ];
}

/**
 * Normalize todo object for comparison
 * Removes dynamic fields like timestamps for consistent testing
 * @param {Object} todo Todo object
 * @returns {Object} Normalized todo object
 */
function normalizeTodo(todo) {
  const { created_at, updated_at, ...normalized } = todo;
  return {
    ...normalized,
    // Ensure boolean conversion
    completed: Boolean(normalized.completed)
  };
}

/**
 * Normalize array of todos for comparison
 * @param {Array} todos Array of todo objects
 * @returns {Array} Array of normalized todo objects
 */
function normalizeTodos(todos) {
  return todos.map(normalizeTodo);
}

module.exports = {
  createTestApp,
  setupTestDatabase,
  cleanupTestDatabase,
  createSampleTodos,
  normalizeTodo,
  normalizeTodos
};