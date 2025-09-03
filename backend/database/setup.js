#!/usr/bin/env node

/**
 * Database setup script
 * Run this script to initialize the database with tables and sample data
 */

const { initializeDatabase, seedDatabase, isDatabaseInitialized } = require('./init');
const dbConnection = require('./connection');

async function setup() {
  try {
    console.log('Starting database setup...');
    
    // Check if database is already initialized
    const isInitialized = await isDatabaseInitialized();
    
    if (!isInitialized) {
      console.log('Database not initialized, creating tables...');
      await initializeDatabase();
    } else {
      console.log('Database already initialized');
    }
    
    // Ask user if they want to seed with sample data
    const args = process.argv.slice(2);
    if (args.includes('--seed')) {
      console.log('Seeding database with sample data...');
      await seedDatabase();
    }
    
    console.log('Database setup completed successfully!');
    
  } catch (error) {
    console.error('Database setup failed:', error.message);
    process.exit(1);
  } finally {
    // Close database connection
    await dbConnection.close();
  }
}

// Run setup if called directly
if (require.main === module) {
  setup();
}

module.exports = { setup };