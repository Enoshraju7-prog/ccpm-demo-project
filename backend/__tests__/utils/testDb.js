const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

/**
 * Test Database utility class
 * Provides isolated database setup and teardown for testing
 */
class TestDatabaseConnection {
  constructor() {
    this.db = null;
    this.dbPath = path.join(__dirname, '..', '..', 'data', 'test_todos.db');
  }

  /**
   * Initialize test database connection
   * @returns {Promise<sqlite3.Database>} Database instance
   */
  async connect() {
    return new Promise((resolve, reject) => {
      // Create data directory if it doesn't exist
      const dataDir = path.dirname(this.dbPath);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }

      this.db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) {
          reject(err);
        } else {
          resolve(this.db);
        }
      });
    });
  }

  /**
   * Get current database instance
   * @returns {sqlite3.Database} Database instance
   */
  getDatabase() {
    if (!this.db) {
      throw new Error('Test database not connected. Call connect() first.');
    }
    return this.db;
  }

  /**
   * Close database connection
   * @returns {Promise<void>}
   */
  async close() {
    return new Promise((resolve, reject) => {
      if (this.db) {
        this.db.close((err) => {
          if (err) {
            reject(err);
          } else {
            this.db = null;
            resolve();
          }
        });
      } else {
        resolve();
      }
    });
  }

  /**
   * Execute a SQL query with parameters
   * @param {string} sql SQL query
   * @param {Array} params Query parameters
   * @returns {Promise<Object>} Query result
   */
  async run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.getDatabase().run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ lastID: this.lastID, changes: this.changes });
        }
      });
    });
  }

  /**
   * Get a single row from database
   * @param {string} sql SQL query
   * @param {Array} params Query parameters
   * @returns {Promise<Object|undefined>} Single row or undefined
   */
  async get(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.getDatabase().get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  /**
   * Get all rows from database
   * @param {string} sql SQL query
   * @param {Array} params Query parameters
   * @returns {Promise<Array>} Array of rows
   */
  async all(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.getDatabase().all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows || []);
        }
      });
    });
  }

  /**
   * Initialize test database schema
   * @returns {Promise<void>}
   */
  async initializeSchema() {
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

    const CREATE_UPDATED_AT_TRIGGER = `
      CREATE TRIGGER IF NOT EXISTS update_todos_updated_at 
      AFTER UPDATE ON todos
      FOR EACH ROW
      BEGIN
        UPDATE todos SET updated_at = CURRENT_TIMESTAMP WHERE id = OLD.id;
      END
    `;

    await this.run(CREATE_TODOS_TABLE);
    await this.run(CREATE_UPDATED_AT_TRIGGER);
  }

  /**
   * Clear all data from test database
   * @returns {Promise<void>}
   */
  async clearData() {
    await this.run('DELETE FROM todos');
    await this.run('DELETE FROM sqlite_sequence WHERE name="todos"');
  }

  /**
   * Reset test database (drop and recreate tables)
   * @returns {Promise<void>}
   */
  async reset() {
    await this.run('DROP TABLE IF EXISTS todos');
    await this.initializeSchema();
  }

  /**
   * Seed test database with sample data
   * @param {Array} todos Array of todo objects
   * @returns {Promise<void>}
   */
  async seed(todos = []) {
    for (const todo of todos) {
      await this.run(
        'INSERT INTO todos (title, description, completed) VALUES (?, ?, ?)',
        [todo.title, todo.description || null, todo.completed || false]
      );
    }
  }

  /**
   * Remove test database file
   * @returns {Promise<void>}
   */
  async cleanup() {
    await this.close();
    
    return new Promise((resolve) => {
      if (fs.existsSync(this.dbPath)) {
        fs.unlink(this.dbPath, (err) => {
          // Ignore errors - file might already be deleted
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}

module.exports = TestDatabaseConnection;