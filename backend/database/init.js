const dbConnection = require('./connection');

/**
 * Database initialization module
 * Handles database schema creation and initial setup
 */

/**
 * SQL schema for todos table
 */
const CREATE_TODOS_TABLE = `
  CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    completed BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`;

/**
 * Trigger to automatically update updated_at timestamp
 */
const CREATE_UPDATED_AT_TRIGGER = `
  CREATE TRIGGER IF NOT EXISTS update_todos_updated_at 
  AFTER UPDATE ON todos
  FOR EACH ROW
  BEGIN
    UPDATE todos SET updated_at = CURRENT_TIMESTAMP WHERE id = OLD.id;
  END
`;

/**
 * Initialize database with required tables and triggers
 * @returns {Promise<void>}
 */
async function initializeDatabase() {
  try {
    console.log('Initializing database...');
    
    // Connect to database
    await dbConnection.connect();
    
    // Create todos table
    await dbConnection.run(CREATE_TODOS_TABLE);
    console.log('Todos table created successfully');
    
    // Create updated_at trigger
    await dbConnection.run(CREATE_UPDATED_AT_TRIGGER);
    console.log('Updated_at trigger created successfully');
    
    console.log('Database initialization completed successfully');
    
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
}

/**
 * Reset database by dropping and recreating all tables
 * WARNING: This will delete all data!
 * @returns {Promise<void>}
 */
async function resetDatabase() {
  try {
    console.log('Resetting database...');
    
    // Connect to database
    await dbConnection.connect();
    
    // Drop existing tables
    await dbConnection.run('DROP TABLE IF EXISTS todos');
    console.log('Existing tables dropped');
    
    // Recreate tables
    await initializeDatabase();
    
    console.log('Database reset completed successfully');
    
  } catch (error) {
    console.error('Error resetting database:', error);
    throw error;
  }
}

/**
 * Seed database with sample data for testing
 * @returns {Promise<void>}
 */
async function seedDatabase() {
  try {
    console.log('Seeding database with sample data...');
    
    const sampleTodos = [
      {
        title: 'Learn React',
        description: 'Complete the React tutorial and build a simple app',
        completed: false
      },
      {
        title: 'Set up database',
        description: 'Configure SQLite database for the todo app',
        completed: true
      },
      {
        title: 'Create API endpoints',
        description: 'Build REST API endpoints for CRUD operations',
        completed: false
      }
    ];
    
    for (const todo of sampleTodos) {
      await dbConnection.run(
        'INSERT INTO todos (title, description, completed) VALUES (?, ?, ?)',
        [todo.title, todo.description, todo.completed]
      );
    }
    
    console.log(`Seeded database with ${sampleTodos.length} sample todos`);
    
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
}

/**
 * Check if database is properly initialized
 * @returns {Promise<boolean>}
 */
async function isDatabaseInitialized() {
  try {
    await dbConnection.connect();
    
    // Check if todos table exists
    const result = await dbConnection.get(`
      SELECT name FROM sqlite_master 
      WHERE type='table' AND name='todos'
    `);
    
    return !!result;
    
  } catch (error) {
    console.error('Error checking database initialization:', error);
    return false;
  }
}

module.exports = {
  initializeDatabase,
  resetDatabase,
  seedDatabase,
  isDatabaseInitialized
};