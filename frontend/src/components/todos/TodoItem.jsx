import { useState, useEffect, useRef } from 'react';
import { TODO_STATUS } from '../../utils/constants';

const TodoItem = ({ todo, onToggleComplete, onDelete, onEdit }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text || todo.title || '');

  const handleToggleComplete = async () => {
    const success = await onToggleComplete(todo.id);
    
    if (!success) {
      // Revert optimistic update if it failed
      console.error('Failed to update todo status');
    }
  };

  const editInputRef = useRef(null);
  const [originalText, setOriginalText] = useState('');

  const handleEdit = () => {
    setIsEditing(true);
    setEditText(todo.text || todo.title || '');
    setOriginalText(todo.text || todo.title || '');
  };

  const handleSaveEdit = async () => {
    const trimmedText = editText.trim();
    
    // Don't save if text is empty or unchanged
    if (trimmedText === '' || trimmedText === originalText) {
      handleCancelEdit();
      return;
    }

    const success = await onEdit(todo.id, trimmedText);

    if (success) {
      setIsEditing(false);
      setOriginalText(trimmedText);
    } else {
      // Keep editing mode if update failed
      console.error('Failed to update todo text');
    }
  };

  const handleCancelEdit = () => {
    setEditText(originalText);
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancelEdit();
    }
  };

  const handleDoubleClick = () => {
    if (!isEditing) {
      handleEdit();
    }
  };

  // Focus the input when entering edit mode
  useEffect(() => {
    if (isEditing && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [isEditing]);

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
          ref={editInputRef}
          type="text"
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          onBlur={handleSaveEdit}
          onKeyDown={handleKeyDown}
          className="todo-text todo-text-input"
          aria-label="Edit todo text"
          maxLength={255}
        />
      ) : (
        <span 
          className="todo-text"
          onDoubleClick={handleDoubleClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleEdit();
            }
          }}
          title="Double-click or press Enter/Space to edit"
          aria-label={`Todo: ${todo.text || todo.title}. Double-click to edit.`}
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