import { useState } from 'react';
import { useTodos } from '../../hooks/useTodos';
import TodoItem from './TodoItem';
import AddTodo from './AddTodo';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';

const TodoList = () => {
  const {
    todos,
    loading,
    error,
    addTodo,
    deleteTodo,
    toggleComplete,
    editTodo,
    getFilteredAndSortedTodos,
    getTodoStats,
    refreshTodos,
    clearError
  } = useTodos();

  const [filter, setFilter] = useState('all'); // 'all', 'active', 'completed'
  const [sortBy, setSortBy] = useState('newest'); // 'newest', 'oldest', 'alphabetical'

  const handleAddTodo = async (todoData) => {
    const result = await addTodo(todoData);
    return result.success;
  };

  const handleDeleteTodo = async (id) => {
    if (!window.confirm('Are you sure you want to delete this todo?')) {
      return;
    }
    await deleteTodo(id);
  };

  const handleToggleComplete = async (id) => {
    const result = await toggleComplete(id);
    return result.success;
  };

  const handleEditTodo = async (id, newText) => {
    const result = await editTodo(id, newText);
    return result.success;
  };

  const displayedTodos = getFilteredAndSortedTodos(filter, sortBy);
  const todoStats = getTodoStats();

  if (loading) {
    return <LoadingSpinner text="Loading todos..." />;
  }

  return (
    <div className="todo-app">
      <div className="todo-header">
        <h1>My Todo List</h1>
        <p>Keep track of your tasks and stay organized</p>
      </div>

      <ErrorMessage 
        error={error}
        onRetry={refreshTodos}
        onDismiss={clearError}
        autoHide={true}
        autoHideDelay={8000}
      />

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