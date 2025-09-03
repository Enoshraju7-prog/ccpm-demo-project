import { useState } from 'react';
import { UI_CONSTANTS } from '../../utils/constants';

const AddTodo = ({ onAdd }) => {
  const [text, setText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const trimmedText = text.trim();
    if (!trimmedText) {
      return;
    }

    if (trimmedText.length > UI_CONSTANTS.MAX_TODO_LENGTH) {
      alert(`Todo text must be ${UI_CONSTANTS.MAX_TODO_LENGTH} characters or less`);
      return;
    }

    setIsSubmitting(true);
    
    const todoData = {
      text: trimmedText,
      title: trimmedText, // Some APIs might expect 'title' instead of 'text'
      completed: false,
      createdAt: new Date().toISOString()
    };

    const success = await onAdd(todoData);
    
    if (success) {
      setText('');
    }
    
    setIsSubmitting(false);
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    // Allow typing but show warning if too long
    setText(value);
  };

  const isTextTooLong = text.length > UI_CONSTANTS.MAX_TODO_LENGTH;
  const remainingChars = UI_CONSTANTS.MAX_TODO_LENGTH - text.length;

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <input
          type="text"
          value={text}
          onChange={handleInputChange}
          placeholder="What needs to be done?"
          disabled={isSubmitting}
          aria-label="New todo text"
          style={{
            borderColor: isTextTooLong ? 'var(--danger-color)' : undefined
          }}
        />
        <button
          type="submit"
          className="primary"
          disabled={!text.trim() || isSubmitting || isTextTooLong}
          aria-label="Add new todo"
        >
          {isSubmitting ? (
            <>
              <span className="loading" style={{ width: '1rem', height: '1rem', marginRight: '0.5rem' }} />
              Adding...
            </>
          ) : (
            'Add Todo'
          )}
        </button>
      </div>
      
      {text && (
        <div style={{ 
          marginTop: '0.5rem', 
          fontSize: '0.75rem',
          color: isTextTooLong ? 'var(--danger-color)' : 'var(--text-muted)'
        }}>
          {isTextTooLong 
            ? `Text is ${Math.abs(remainingChars)} characters too long`
            : `${remainingChars} characters remaining`
          }
        </div>
      )}
    </form>
  );
};

export default AddTodo;