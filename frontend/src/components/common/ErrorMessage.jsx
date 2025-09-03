import { useState, useEffect } from 'react';

const ErrorMessage = ({ 
  error, 
  onRetry, 
  onDismiss, 
  autoHide = false, 
  autoHideDelay = 5000,
  className = ''
}) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (autoHide && autoHideDelay > 0) {
      const timer = setTimeout(() => {
        setVisible(false);
        if (onDismiss) {
          onDismiss();
        }
      }, autoHideDelay);

      return () => clearTimeout(timer);
    }
  }, [autoHide, autoHideDelay, onDismiss]);

  if (!error || !visible) return null;

  const handleDismiss = () => {
    setVisible(false);
    if (onDismiss) {
      onDismiss();
    }
  };

  return (
    <div className={`error-message ${className}`} role="alert">
      <div className="error-content">
        <div className="error-icon">⚠️</div>
        <div className="error-text">
          <strong>Error:</strong> {error}
        </div>
      </div>
      
      <div className="error-actions">
        {onRetry && (
          <button 
            onClick={onRetry}
            className="error-retry"
            aria-label="Retry action"
          >
            Try Again
          </button>
        )}
        <button 
          onClick={handleDismiss}
          className="error-dismiss"
          aria-label="Dismiss error"
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default ErrorMessage;