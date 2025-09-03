import { useState, useEffect, useRef } from 'react';
import { TODO_STATUS } from '../../utils/constants';

const TodoItem = ({ todo, onToggleComplete, onDelete, onEdit }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text || todo.title || '');
  const [isToggling, setIsToggling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleToggleComplete = async () => {
    setIsToggling(true);
    try {
      const success = await onToggleComplete(todo.id);
      
      if (!success) {
        // Revert optimistic update if it failed
        console.error('Failed to update todo status');
      }
    } finally {
      setIsToggling(false);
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

    setIsSaving(true);
    try {
      const success = await onEdit(todo.id, trimmedText);

      if (success) {
        setIsEditing(false);
        setOriginalText(trimmedText);
      } else {
        // Keep editing mode if update failed
        console.error('Failed to update todo text');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditText(originalText);
    setIsEditing(false);
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(todo.id);
    } finally {
      // Don't reset isDeleting here as the component might be unmounted
    }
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
    <div className={`todo-item ${todo.completed ? 'completed' : ''} ${isDeleting ? 'deleting' : ''}`}>
      <input
        type="checkbox"
        className="todo-checkbox"
        checked={todo.completed || false}
        onChange={handleToggleComplete}
        disabled={isToggling || isDeleting}
        aria-label={`Mark "${todo.text || todo.title}" as ${todo.completed ? 'incomplete' : 'complete'}`}
      />
      {isToggling && <span className="loading-spinner small" />}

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
              disabled={isSaving}
              aria-label="Save changes"
            >
              {isSaving ? (
                <>
                  <span className="loading-spinner small" />
                  Saving...
                </>
              ) : (
                'Save'
              )}
            </button>
            <button
              onClick={handleCancelEdit}
              disabled={isSaving}
              aria-label="Cancel editing"
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              onClick={handleEdit}
              disabled={isDeleting}
              aria-label="Edit todo"
            >
              Edit
            </button>
            <button
              onClick={handleDelete}
              className="btn-danger"
              disabled={isDeleting}
              aria-label="Delete todo"
            >
              {isDeleting ? (
                <>
                  <span className="loading-spinner small" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default TodoItem;