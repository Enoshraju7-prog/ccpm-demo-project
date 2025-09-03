import { useState, useEffect, useCallback } from 'react';
import { todoAPI } from '../services/api';
import { ERROR_MESSAGES } from '../utils/constants';

export const useTodos = () => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTodos = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await todoAPI.getAllTodos();
      setTodos(response.data?.data || []);
    } catch (err) {
      console.error('Failed to fetch todos:', err);
      setError(ERROR_MESSAGES.TODO_FETCH_FAILED);
    } finally {
      setLoading(false);
    }
  }, []);

  const addTodo = useCallback(async (todoData) => {
    try {
      setError(null);
      const response = await todoAPI.createTodo(todoData);
      setTodos(prev => [response.data?.data, ...prev]);
      return { success: true, data: response.data?.data };
    } catch (err) {
      console.error('Failed to create todo:', err);
      setError(ERROR_MESSAGES.TODO_CREATE_FAILED);
      return { success: false, error: err };
    }
  }, []);

  const updateTodo = useCallback(async (id, updatedData) => {
    // Store original todo for rollback
    let originalTodo;
    setTodos(prev => {
      originalTodo = prev.find(todo => todo.id === id);
      return prev.map(todo => 
        todo.id === id ? { ...todo, ...updatedData } : todo
      );
    });
    
    try {
      setError(null);
      const response = await todoAPI.updateTodo(id, updatedData);
      // Update with server response to ensure consistency
      setTodos(prev => 
        prev.map(todo => 
          todo.id === id ? response.data?.data : todo
        )
      );
      return { success: true, data: response.data?.data };
    } catch (err) {
      console.error('Failed to update todo:', err);
      // Rollback optimistic update
      if (originalTodo) {
        setTodos(prev => 
          prev.map(todo => 
            todo.id === id ? originalTodo : todo
          )
        );
      }
      setError(ERROR_MESSAGES.TODO_UPDATE_FAILED);
      return { success: false, error: err };
    }
  }, []);

  const deleteTodo = useCallback(async (id) => {
    // Store original todos for rollback
    let deletedTodo;
    setTodos(prev => {
      deletedTodo = prev.find(todo => todo.id === id);
      return prev.filter(todo => todo.id !== id);
    });
    
    try {
      setError(null);
      await todoAPI.deleteTodo(id);
      return { success: true };
    } catch (err) {
      console.error('Failed to delete todo:', err);
      // Rollback optimistic deletion
      if (deletedTodo) {
        setTodos(prev => {
          // Find the correct position to insert back
          const sortedTodos = [...prev, deletedTodo].sort((a, b) => 
            new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
          );
          return sortedTodos;
        });
      }
      setError(ERROR_MESSAGES.TODO_DELETE_FAILED);
      return { success: false, error: err };
    }
  }, []);

  const toggleComplete = useCallback(async (id) => {
    const todo = todos.find(t => t.id === id);
    if (!todo) return { success: false, error: 'Todo not found' };
    
    return await updateTodo(id, { completed: !todo.completed });
  }, [todos, updateTodo]);

  const editTodo = useCallback(async (id, text) => {
    const todo = todos.find(t => t.id === id);
    if (!todo) return { success: false, error: 'Todo not found' };
    
    return await updateTodo(id, { title: text, text: text });
  }, [todos, updateTodo]);

  const getFilteredAndSortedTodos = useCallback((filter = 'all', sortBy = 'newest') => {
    let filtered = todos;
    
    // Apply filter
    switch (filter) {
      case 'active':
        filtered = todos.filter(todo => !todo.completed);
        break;
      case 'completed':
        filtered = todos.filter(todo => todo.completed);
        break;
      default:
        filtered = todos;
    }
    
    // Apply sorting
    switch (sortBy) {
      case 'oldest':
        filtered.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
        break;
      case 'alphabetical':
        filtered.sort((a, b) => (a.text || a.title || '').localeCompare(b.text || b.title || ''));
        break;
      default: // newest
        filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }
    
    return filtered;
  }, [todos]);

  const getTodoStats = useCallback(() => ({
    total: todos.length,
    completed: todos.filter(todo => todo.completed).length,
    active: todos.filter(todo => !todo.completed).length
  }), [todos]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  return {
    todos,
    loading,
    error,
    addTodo,
    updateTodo,
    deleteTodo,
    toggleComplete,
    editTodo,
    getFilteredAndSortedTodos,
    getTodoStats,
    refreshTodos: fetchTodos,
    clearError
  };
};