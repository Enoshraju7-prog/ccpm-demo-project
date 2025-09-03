const sqlite3 = require('sqlite3').verbose();
const path = require('path');

/**
 * Database connection management module
 * Handles SQLite database connections with proper error handling
 */

class DatabaseConnection {
  constructor() {
    this.db = null;
    this.dbPath = path.join(__dirname, '..', 'data', 'todos.db');
  }

  /**
   * Initialize and open database connection
   * @returns {Promise<sqlite3.Database>} Database instance
   */
  async connect() {
    return new Promise((resolve, reject) => {
      // Create data directory if it doesn't exist
      const dataDir = path.dirname(this.dbPath);
      const fs = require('fs');
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }

      this.db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) {
          console.error('Error opening database:', err.message);
          reject(err);
        } else {
          console.log('Connected to SQLite database');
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
      throw new Error('Database not connected. Call connect() first.');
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
            console.error('Error closing database:', err.message);
            reject(err);
          } else {
            console.log('Database connection closed');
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
}

// Export singleton instance
const dbConnection = new DatabaseConnection();
module.exports = dbConnection;