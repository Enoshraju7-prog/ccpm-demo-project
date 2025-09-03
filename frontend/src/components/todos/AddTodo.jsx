import { useState } from 'react';
import { UI_CONSTANTS } from '../../utils/constants';

const AddTodo = ({ onAdd }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState('');

  const validateForm = () => {
    const trimmedTitle = title.trim();
    
    if (!trimmedTitle) {
      setValidationError('Title is required');
      return false;
    }
    
    if (trimmedTitle.length < 3) {
      setValidationError('Title must be at least 3 characters long');
      return false;
    }
    
    if (trimmedTitle.length > UI_CONSTANTS.MAX_TODO_LENGTH) {
      setValidationError(`Title must be ${UI_CONSTANTS.MAX_TODO_LENGTH} characters or less`);
      return false;
    }
    
    if (description.length > UI_CONSTANTS.MAX_TODO_LENGTH * 2) {
      setValidationError(`Description must be ${UI_CONSTANTS.MAX_TODO_LENGTH * 2} characters or less`);
      return false;
    }
    
    setValidationError('');
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    const todoData = {
      text: title.trim(),
      title: title.trim(),
      description: description.trim() || undefined,
      completed: false,
      createdAt: new Date().toISOString()
    };

    const success = await onAdd(todoData);
    
    if (success) {
      setTitle('');
      setDescription('');
      setValidationError('');
    }
    
    setIsSubmitting(false);
  };

  const handleTitleChange = (e) => {
    const value = e.target.value;
    setTitle(value);
    if (validationError && value.trim()) {
      validateForm();
    }
  };

  const handleDescriptionChange = (e) => {
    const value = e.target.value;
    setDescription(value);
    if (validationError && value.length <= UI_CONSTANTS.MAX_TODO_LENGTH * 2) {
      validateForm();
    }
  };

  const isTitleTooLong = title.length > UI_CONSTANTS.MAX_TODO_LENGTH;
  const isDescriptionTooLong = description.length > UI_CONSTANTS.MAX_TODO_LENGTH * 2;
  const titleRemainingChars = UI_CONSTANTS.MAX_TODO_LENGTH - title.length;
  const descriptionRemainingChars = (UI_CONSTANTS.MAX_TODO_LENGTH * 2) - description.length;

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <h2>Add New Todo</h2>
      
      {validationError && (
        <div className="error-message" role="alert">
          {validationError}
        </div>
      )}
      
      <div className="form-group">
        <label htmlFor="todo-title">Title *</label>
        <input
          id="todo-title"
          type="text"
          value={title}
          onChange={handleTitleChange}
          placeholder="What needs to be done?"
          disabled={isSubmitting}
          required
          aria-describedby={title ? 'title-char-count' : undefined}
          style={{
            borderColor: isTitleTooLong || validationError ? 'var(--danger-color)' : undefined
          }}
        />
        {title && (
          <div 
            id="title-char-count"
            className="char-count"
            style={{ 
              color: isTitleTooLong ? 'var(--danger-color)' : 'var(--text-muted)'
            }}
          >
            {isTitleTooLong 
              ? `Title is ${Math.abs(titleRemainingChars)} characters too long`
              : `${titleRemainingChars} characters remaining`
            }
          </div>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="todo-description">Description (optional)</label>
        <textarea
          id="todo-description"
          value={description}
          onChange={handleDescriptionChange}
          placeholder="Add more details about this todo..."
          disabled={isSubmitting}
          rows={3}
          aria-describedby={description ? 'desc-char-count' : undefined}
          style={{
            borderColor: isDescriptionTooLong ? 'var(--danger-color)' : undefined
          }}
        />
        {description && (
          <div 
            id="desc-char-count"
            className="char-count"
            style={{ 
              color: isDescriptionTooLong ? 'var(--danger-color)' : 'var(--text-muted)'
            }}
          >
            {isDescriptionTooLong 
              ? `Description is ${Math.abs(descriptionRemainingChars)} characters too long`
              : `${descriptionRemainingChars} characters remaining`
            }
          </div>
        )}
      </div>
      
      <div className="form-actions">
        <button
          type="submit"
          className="primary"
          disabled={!title.trim() || isSubmitting || isTitleTooLong || isDescriptionTooLong}
          aria-label="Add new todo"
        >
          {isSubmitting ? (
            <>
              <span className="loading-spinner" />
              Adding...
            </>
          ) : (
            'Add Todo'
          )}
        </button>
        
        {(title || description) && !isSubmitting && (
          <button
            type="button"
            onClick={() => {
              setTitle('');
              setDescription('');
              setValidationError('');
            }}
            aria-label="Clear form"
          >
            Clear
          </button>
        )}
      </div>
    </form>
  );
};

export default AddTodo;