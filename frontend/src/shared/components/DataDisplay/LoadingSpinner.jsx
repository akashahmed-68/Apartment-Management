import React from 'react';

const LoadingSpinner = ({
  size = 'md',
  variant = 'primary',
  text = 'Loading...',
  centered = true,
  className = ''
}) => {
  const sizeClasses = {
    sm: { width: '24px', height: '24px', borderWidth: '2px' },
    md: { width: '40px', height: '40px', borderWidth: '4px' },
    lg: { width: '56px', height: '56px', borderWidth: '5px' }
  };

  const variantColors = {
    primary: 'var(--primary-500)',
    success: 'var(--success-500)',
    warning: 'var(--warning-500)',
    danger: 'var(--error-500)',
    secondary: 'var(--gray-500)'
  };

  const spinnerStyle = {
    ...sizeClasses[size],
    border: `${sizeClasses[size].borderWidth} solid #f3f4f6`,
    borderTop: `${sizeClasses[size].borderWidth} solid ${variantColors[variant] || variantColors.primary}`,
    borderRadius: '50%',
    boxShadow: `0 4px 12px rgba(59, 130, 246, 0.3)`,
    animation: 'spin 1s linear infinite'
  };

  const content = (
    <div className={`d-flex align-items-center ${className}`}>
      <div 
        className="loading-spinner"
        style={spinnerStyle}
        role="status"
        aria-label="Loading"
      >
        <span className="visually-hidden">Loading...</span>
      </div>
      {text && (
        <span 
          className={`${text ? 'ms-3' : ''} text-muted font-medium`}
          style={{ 
            fontSize: '0.875rem',
            animation: 'pulse 1.5s infinite',
            color: 'var(--gray-600)'
          }}
        >
          {text}
        </span>
      )}
    </div>
  );

  if (centered) {
    return (
      <div className="d-flex justify-content-center align-items-center py-4">
        {content}
      </div>
    );
  }

  return content;
};

// Enhanced Loading Skeleton Component
export const LoadingSkeleton = ({ width = '100%', height = '20px', className = '', rounded = false }) => {
  const skeletonStyle = {
    width,
    height,
    borderRadius: rounded ? '50%' : '8px',
    background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
    backgroundSize: '200px 100%',
    animation: 'shimmer 1.5s infinite'
  };

  return (
    <div 
      className={`loading-skeleton ${className}`}
      style={skeletonStyle}
      aria-label="Loading content"
    />
  );
};

// Enhanced Loading Card Component
export const LoadingCard = ({ className = '' }) => {
  return (
    <div className={`card ${className}`} style={{ animation: 'fadeIn 0.3s ease-out' }}>
      <div className="card-body">
        <div className="d-flex align-items-center mb-3">
          <LoadingSkeleton width="48px" height="48px" rounded className="me-3" />
          <div style={{ flex: 1 }}>
            <LoadingSkeleton width="60%" height="16px" className="mb-2" />
            <LoadingSkeleton width="40%" height="14px" />
          </div>
        </div>
        <LoadingSkeleton width="100%" height="14px" className="mb-2" />
        <LoadingSkeleton width="80%" height="14px" className="mb-2" />
        <LoadingSkeleton width="90%" height="14px" />
      </div>
    </div>
  );
};

export default LoadingSpinner;