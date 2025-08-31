import React, { useEffect } from 'react';
import { X } from 'lucide-react';

const Modal = ({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  size = 'md', 
  showCloseButton = true,
  className = '',
  zIndex = 50,
  variant = 'default',
  closeOnBackdropClick = true,
  closeOnEscape = true,
  showBackdrop = true
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e) => {
      if (e.key === 'Escape' && closeOnEscape) {
        onClose();
      }
    };

    if (closeOnEscape) {
      document.addEventListener('keydown', handleEscape);
    }

    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';

    return () => {
      if (closeOnEscape) {
        document.removeEventListener('keydown', handleEscape);
      }
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose, closeOnEscape]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-2xl',
    '2xl': 'max-w-4xl',
    '3xl': 'max-w-6xl',
    full: 'max-w-full mx-4'
  };

  const variantClasses = {
    default: 'bg-white border border-gray-200 shadow-xl',
    dark: 'bg-gray-800 border border-gray-700 shadow-2xl',
    success: 'bg-green-50 border border-green-200 shadow-xl',
    warning: 'bg-yellow-50 border border-yellow-200 shadow-xl',
    error: 'bg-red-50 border border-red-200 shadow-xl'
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && closeOnBackdropClick) {
      onClose();
    }
  };

  return (
    <div 
      className={`fixed inset-0 flex items-center justify-center z-[${zIndex}] p-4`}
      onClick={handleBackdropClick}
    >
      {showBackdrop && (
        <div className="absolute inset-0 bg-black bg-opacity-50 transition-opacity" />
      )}
      
      <div 
        className={`relative ${sizeClasses[size]} w-full mx-auto max-h-[90vh] overflow-hidden rounded-lg ${variantClasses[variant]} ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        {title && (
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
            {showCloseButton && (
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100"
                aria-label="Close modal"
              >
                <X className="h-6 w-6" />
              </button>
            )}
          </div>
        )}
        
        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[70vh]">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
