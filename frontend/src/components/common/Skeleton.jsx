const Skeleton = ({ 
  width = '100%', 
  height = '1rem', 
  className = '',
  variant = 'text' // 'text', 'rectangular', 'circular'
}) => {
  const getVariantClass = () => {
    switch (variant) {
      case 'circular':
        return 'skeleton--circular';
      case 'rectangular':
        return 'skeleton--rectangular';
      default:
        return 'skeleton--text';
    }
  };

  const style = {
    width,
    height
  };

  return (
    <div 
      className={`skeleton ${getVariantClass()} ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
};

export default Skeleton;