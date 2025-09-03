import Skeleton from './Skeleton';

const TodoSkeleton = ({ count = 3 }) => {
  return (
    <div className="todo-skeleton-container">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="todo-skeleton-item">
          <div className="todo-skeleton-checkbox">
            <Skeleton variant="circular" width="1.25rem" height="1.25rem" />
          </div>
          <div className="todo-skeleton-text">
            <Skeleton 
              width={`${60 + Math.random() * 30}%`} 
              height="1.2rem" 
            />
          </div>
          <div className="todo-skeleton-actions">
            <Skeleton width="3rem" height="1.5rem" />
            <Skeleton width="3.5rem" height="1.5rem" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default TodoSkeleton;