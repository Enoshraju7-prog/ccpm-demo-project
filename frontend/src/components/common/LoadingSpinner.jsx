const LoadingSpinner = ({ size = 'medium', text = 'Loading...' }) => {
  const sizeClasses = {
    small: { width: '1rem', height: '1rem' },
    medium: { width: '2rem', height: '2rem' },
    large: { width: '3rem', height: '3rem' }
  };

  return (
    <div className="loading-state">
      <div 
        className="loading"
        style={sizeClasses[size]}
        aria-label="Loading"
      />
      {text && (
        <span style={{ 
          color: 'var(--text-secondary)',
          fontSize: '0.875rem'
        }}>
          {text}
        </span>
      )}
    </div>
  );
};

export default LoadingSpinner;