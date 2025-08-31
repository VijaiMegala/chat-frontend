import React from 'react';
import Modal from '../common/Modal';

const ConfirmationModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "default",
  loading = false,
  destructive = false
}) => {
  const handleConfirm = () => {
    onConfirm();
  };

  const getVariantClasses = () => {
    if (destructive) {
      return {
        button: 'bg-red-600 hover:bg-red-700 text-white',
        variant: 'error'
      };
    }
    
    switch (variant) {
      case 'success':
        return {
          button: 'bg-green-600 hover:bg-green-700 text-white',
          variant: 'success'
        };
      case 'warning':
        return {
          button: 'bg-yellow-600 hover:bg-yellow-700 text-white',
          variant: 'warning'
        };
      case 'error':
        return {
          button: 'bg-red-600 hover:bg-red-700 text-white',
          variant: 'error'
        };
      default:
        return {
          button: 'bg-blue-600 hover:bg-blue-700 text-white',
          variant: 'default'
        };
    }
  };

  const { button: buttonClasses, variant: modalVariant } = getVariantClasses();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="md"
      variant={modalVariant}
    >
      <div className="space-y-4">
        <div className="text-center">
          <p className="text-gray-700">{message}</p>
        </div>
        
        <div className="flex space-x-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className={`flex-1 px-4 py-2 rounded-lg transition-colors ${buttonClasses} disabled:opacity-50`}
          >
            {loading ? 'Processing...' : confirmText}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmationModal;
