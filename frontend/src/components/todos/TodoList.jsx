import { useState } from 'react';
import { useTodos } from '../../hooks/useTodos';
import { useToast } from '../common/ToastContainer';
import TodoItem from './TodoItem';
import AddTodo from './AddTodo';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import ConfirmDialog from '../common/ConfirmDialog';
import TodoSkeleton from '../common/TodoSkeleton';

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

  const { showSuccess, showError } = useToast();

  const [filter, setFilter] = useState('all'); // 'all', 'active', 'completed'
  const [sortBy, setSortBy] = useState('newest'); // 'newest', 'oldest', 'alphabetical'
  const [confirmDelete, setConfirmDelete] = useState(null);

  const handleAddTodo = async (todoData) => {
    const result = await addTodo(todoData);
    if (result.success) {
      showSuccess('Todo added successfully!');
    } else {
      showError(result.error || 'Failed to add todo');
    }
    return result.success;
  };

  const handleDeleteTodo = async (id) => {
    const todo = todos.find(t => t.id === id);
    setConfirmDelete({ id, title: todo?.text || todo?.title || 'this todo' });
  };

  const confirmDeleteTodo = async () => {
    if (confirmDelete) {
      const result = await deleteTodo(confirmDelete.id);
      if (result.success) {
        showSuccess('Todo deleted successfully!');
      } else {
        showError(result.error || 'Failed to delete todo');
      }
      setConfirmDelete(null);
    }
  };

  const handleToggleComplete = async (id) => {
    const result = await toggleComplete(id);
    const todo = todos.find(t => t.id === id);
    if (result.success && todo) {
      const message = !todo.completed ? 'Todo completed!' : 'Todo marked as active';
      showSuccess(message);
    } else {
      showError(result.error || 'Failed to update todo');
    }
    return result.success;
  };

  const handleEditTodo = async (id, newText) => {
    const result = await editTodo(id, newText);
    if (result.success) {
      showSuccess('Todo updated successfully!');
    } else {
      showError(result.error || 'Failed to update todo');
    }
    return result.success;
  };

  const displayedTodos = getFilteredAndSortedTodos(filter, sortBy);
  const todoStats = getTodoStats();

  if (loading) {
    return (
      <div className="todo-app">
        <div className="todo-header">
          <h1>My Todo List</h1>
          <p>Keep track of your tasks and stay organized</p>
        </div>
        <TodoSkeleton count={3} />
      </div>
    );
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

      <ConfirmDialog
        isOpen={!!confirmDelete}
        title="Delete Todo"
        message={`Are you sure you want to delete "${confirmDelete?.title}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={confirmDeleteTodo}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default TodoList;