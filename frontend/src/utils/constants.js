// API Configuration
export const API_BASE_URL = 'http://localhost:3001/api';

// Todo Status
export const TODO_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed'
};

// Routes
export const ROUTES = {
  HOME: '/',
  TODOS: '/todos',
  ABOUT: '/about'
};

// UI Constants
export const UI_CONSTANTS = {
  MAX_TODO_LENGTH: 255,
  ITEMS_PER_PAGE: 20,
  DEBOUNCE_DELAY: 300
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  TODO_CREATE_FAILED: 'Failed to create todo item.',
  TODO_UPDATE_FAILED: 'Failed to update todo item.',
  TODO_DELETE_FAILED: 'Failed to delete todo item.',
  TODO_FETCH_FAILED: 'Failed to fetch todo items.',
  VALIDATION_ERROR: 'Please check your input and try again.'
};