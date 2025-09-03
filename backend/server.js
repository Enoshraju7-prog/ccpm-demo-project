const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Import routes and middleware
const todoRoutes = require('./src/routes/todos');
const { errorHandler, notFoundHandler } = require('./src/middleware/errorHandler');
const { enhancedRequestLogger } = require('./src/middleware/logger');
const { initializeDatabase } = require('./database/init');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Request logging (only in development)
if (process.env.NODE_ENV !== 'production') {
  app.use(enhancedRequestLogger);
}

// Basic health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running!' });
});

// API routes
app.use('/api/todos', todoRoutes);

// 404 handler for undefined routes
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(errorHandler);

// Initialize database and start server
async function startServer() {
  try {
    // Initialize database
    await initializeDatabase();
    
    // Start server
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Start the application
startServer();

module.exports = app;