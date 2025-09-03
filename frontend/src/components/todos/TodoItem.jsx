import { useState } from 'react';
import { TODO_STATUS } from '../../utils/constants';

const TodoItem = ({ todo, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text || todo.title || '');

  const handleToggleComplete = async () => {
    const newStatus = todo.completed ? TODO_STATUS.PENDING : TODO_STATUS.COMPLETED;
    const success = await onUpdate(todo.id, {
      ...todo,
      completed: !todo.completed,
      status: newStatus
    });
    
    if (!success) {
      // Revert optimistic update if it failed
      console.error('Failed to update todo status');
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setEditText(todo.text || todo.title || '');
  };

  const handleSaveEdit = async () => {
    if (editText.trim() === '') {
      setEditText(todo.text || todo.title || '');
      setIsEditing(false);
      return;
    }

    const success = await onUpdate(todo.id, {
      ...todo,
      text: editText.trim(),
      title: editText.trim()
    });

    if (success) {
      setIsEditing(false);
    } else {
      // Keep editing mode if update failed
      console.error('Failed to update todo text');
    }
  };

  const handleCancelEdit = () => {
    setEditText(todo.text || todo.title || '');
    setIsEditing(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      handleCancelEdit();
    }
  };

  return (
    <div className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      <input
        type="checkbox"
        className="todo-checkbox"
        checked={todo.completed || false}
        onChange={handleToggleComplete}
        aria-label={`Mark "${todo.text || todo.title}" as ${todo.completed ? 'incomplete' : 'complete'}`}
      />

      {isEditing ? (
        <input
          type="text"
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          onBlur={handleSaveEdit}
          onKeyDown={handleKeyPress}
          className="todo-text"
          style={{ flex: 1, margin: 0 }}
          autoFocus
          aria-label="Edit todo text"
        />
      ) : (
        <span 
          className="todo-text"
          onClick={handleEdit}
          style={{ cursor: 'text' }}
          title="Click to edit"
        >
          {todo.text || todo.title}
        </span>
      )}

      <div className="todo-actions">
        {isEditing ? (
          <>
            <button
              onClick={handleSaveEdit}
              className="primary"
              aria-label="Save changes"
            >
              Save
            </button>
            <button
              onClick={handleCancelEdit}
              aria-label="Cancel editing"
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              onClick={handleEdit}
              aria-label="Edit todo"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete(todo.id)}
              className="btn-danger"
              aria-label="Delete todo"
            >
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default TodoItem;