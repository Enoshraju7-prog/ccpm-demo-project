import { useState, useEffect } from 'react';

const Toast = ({ 
  message, 
  type = 'info', 
  duration = 4000, 
  onClose 
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, 300); // Match exit animation duration
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      handleClose();
    }
  };

  if (!isVisible) return null;

  return (
    <div
      className={`toast toast--${type} ${isExiting ? 'toast--exiting' : 'toast--entering'}`}
      role="alert"
      aria-live="polite"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
    >
      <div className="toast__content">
        <div className="toast__icon" aria-hidden="true">
          {type === 'success' && '✓'}
          {type === 'error' && '⚠'}
          {type === 'warning' && '!'}
          {type === 'info' && 'i'}
        </div>
        <div className="toast__message">{message}</div>
        <button
          className="toast__close"
          onClick={handleClose}
          aria-label="Close notification"
          type="button"
        >
          ✕
        </button>
      </div>
    </div>
  );
};

export default Toast;