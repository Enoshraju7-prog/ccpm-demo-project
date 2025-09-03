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

      {todos.length === 0 ? (
        <div className="empty-state">
          <h3>No todos yet</h3>
          <p>Add your first todo item above to get started!</p>
        </div>
      ) : (
        <div className="todo-list">
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onUpdate={handleUpdateTodo}
              onDelete={handleDeleteTodo}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default TodoList;