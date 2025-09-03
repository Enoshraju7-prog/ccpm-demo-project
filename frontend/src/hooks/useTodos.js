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
      setTodos(response.data || []);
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
      setTodos(prev => [response.data, ...prev]);
      return { success: true, data: response.data };
    } catch (err) {
      console.error('Failed to create todo:', err);
      setError(ERROR_MESSAGES.TODO_CREATE_FAILED);
      return { success: false, error: err };
    }
  }, []);

  const updateTodo = useCallback(async (id, updatedData) => {
    try {
      setError(null);
      const response = await todoAPI.updateTodo(id, updatedData);
      setTodos(prev => 
        prev.map(todo => 
          todo.id === id ? response.data : todo
        )
      );
      return { success: true, data: response.data };
    } catch (err) {
      console.error('Failed to update todo:', err);
      setError(ERROR_MESSAGES.TODO_UPDATE_FAILED);
      return { success: false, error: err };
    }
  }, []);

  const deleteTodo = useCallback(async (id) => {
    try {
      setError(null);
      await todoAPI.deleteTodo(id);
      setTodos(prev => prev.filter(todo => todo.id !== id));
      return { success: true };
    } catch (err) {
      console.error('Failed to delete todo:', err);
      setError(ERROR_MESSAGES.TODO_DELETE_FAILED);
      return { success: false, error: err };
    }
  }, []);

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
    refreshTodos: fetchTodos,
    clearError
  };
};