import { useState, useEffect } from 'react';
import { todoAPI } from '../../services/api';
import { ERROR_MESSAGES } from '../../utils/constants';
import TodoItem from './TodoItem';
import AddTodo from './AddTodo';
import LoadingSpinner from '../common/LoadingSpinner';

const TodoList = () => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all'); // 'all', 'active', 'completed'
  const [sortBy, setSortBy] = useState('newest'); // 'newest', 'oldest', 'alphabetical'

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await todoAPI.getAllTodos();
      setTodos(response.data);
    } catch (err) {
      console.error('Failed to fetch todos:', err);
      setError(ERROR_MESSAGES.TODO_FETCH_FAILED);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTodo = async (todoData) => {
    try {
      setError(null);
      const response = await todoAPI.createTodo(todoData);
      setTodos(prev => [response.data, ...prev]);
      return true;
    } catch (err) {
      console.error('Failed to create todo:', err);
      setError(ERROR_MESSAGES.TODO_CREATE_FAILED);
      return false;
    }
  };

  const handleUpdateTodo = async (id, updatedData) => {
    try {
      setError(null);
      const response = await todoAPI.updateTodo(id, updatedData);
      setTodos(prev => 
        prev.map(todo => 
          todo.id === id ? response.data : todo
        )
      );
      return true;
    } catch (err) {
      console.error('Failed to update todo:', err);
      setError(ERROR_MESSAGES.TODO_UPDATE_FAILED);
      return false;
    }
  };

  const handleDeleteTodo = async (id) => {
    if (!window.confirm('Are you sure you want to delete this todo?')) {
      return;
    }

    try {
      setError(null);
      await todoAPI.deleteTodo(id);
      setTodos(prev => prev.filter(todo => todo.id !== id));
    } catch (err) {
      console.error('Failed to delete todo:', err);
      setError(ERROR_MESSAGES.TODO_DELETE_FAILED);
    }
  };

  const handleToggleComplete = async (id) => {
    const todo = todos.find(t => t.id === id);
    if (!todo) return false;
    
    return await handleUpdateTodo(id, {
      ...todo,
      completed: !todo.completed
    });
  };

  const handleEditTodo = async (id, newText) => {
    const todo = todos.find(t => t.id === id);
    if (!todo) return false;
    
    return await handleUpdateTodo(id, {
      ...todo,
      text: newText,
      title: newText
    });
  };

  // Filter and sort todos
  const getFilteredAndSortedTodos = () => {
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
  };

  const displayedTodos = getFilteredAndSortedTodos();
  const todoStats = {
    total: todos.length,
    completed: todos.filter(todo => todo.completed).length,
    active: todos.filter(todo => !todo.completed).length
  };

  if (loading) {
    return <LoadingSpinner text="Loading todos..." />;
  }

  return (
    <div className="todo-app">
      <div className="todo-header">
        <h1>My Todo List</h1>
        <p>Keep track of your tasks and stay organized</p>
      </div>

      {error && (
        <div className="error-state">
          <strong>Error:</strong> {error}
        </div>
      )}

      <AddTodo onAdd={handleAddTodo} />

      {todos.length > 0 && (
        <div className="todo-controls">
          <div className="todo-stats">
            <span>Total: {todoStats.total}</span>
            <span>Active: {todoStats.active}</span>
            <span>Completed: {todoStats.completed}</span>
          </div>
          
          <div className="todo-filters">
            <label>Filter:</label>
            <select 
              value={filter} 
              onChange={(e) => setFilter(e.target.value)}
              aria-label="Filter todos"
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
            
            <label>Sort:</label>
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort todos"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="alphabetical">Alphabetical</option>
            </select>
          </div>
        </div>
      )}

      {todos.length === 0 ? (
        <div className="empty-state">
          <h3>No todos yet</h3>
          <p>Add your first todo item above to get started!</p>
        </div>
      ) : displayedTodos.length === 0 ? (
        <div className="empty-state">
          <h3>No todos match your filter</h3>
          <p>Try changing your filter settings or add a new todo.</p>
        </div>
      ) : (
        <div className="todo-list">
          {displayedTodos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggleComplete={handleToggleComplete}
              onDelete={handleDeleteTodo}
              onEdit={handleEditTodo}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default TodoList;