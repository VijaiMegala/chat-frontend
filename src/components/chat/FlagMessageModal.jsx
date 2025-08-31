import React, { useState } from 'react';
import { AlertTriangle, Flag } from 'lucide-react';
import Modal from '../common/Modal';
import toast from 'react-hot-toast';

const FlagMessageModal = ({ isOpen, onClose, message, onFlag }) => {
  const [flagReason, setFlagReason] = useState('');
  const [isFlagging, setIsFlagging] = useState(false);

  const handleFlag = async () => {
    if (!flagReason.trim()) {
      toast.error('Please provide a reason for flagging');
      return;
    }

    setIsFlagging(true);
    try {
      await onFlag(flagReason);
      setFlagReason('');
      onClose();
    } catch (error) {
      console.error('Error flagging message:', error);
    } finally {
      setIsFlagging(false);
    }
  };

  const handleClose = () => {
    setFlagReason('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={
        <div className="flex items-center">
          <AlertTriangle className="h-10 w-10 text-yellow-500 mr-2" />
          Flag Message
        </div>
      }
      size="md"
    >
      <div className="space-y-4">
        <div>
          <p className="text-gray-600 mb-3">
            Please provide a reason for flagging this message from{' '}
            <span className="font-medium">{message?.user_id?.username}</span>:
          </p>
          
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Reason for flagging
          </label>
          <select
            value={flagReason}
            onChange={(e) => setFlagReason(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select a reason...</option>
            <option value="inappropriate">Inappropriate content</option>
            <option value="spam">Spam</option>
            <option value="harassment">Harassment</option>
            <option value="violence">Violence</option>
            <option value="copyright">Copyright violation</option>
            <option value="other">Other</option>
          </select>
          
          {flagReason === 'other' && (
            <div className="mt-3">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Please specify the reason
              </label>
              <textarea
                value={flagReason}
                onChange={(e) => setFlagReason(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows="2"
                placeholder="Please provide details..."
              />
            </div>
          )}
        </div>
        
        <div className="flex justify-end space-x-3">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleFlag}
            disabled={!flagReason.trim() || isFlagging}
            className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            <Flag className="h-4 w-4 mr-2" />
            {isFlagging ? 'Flagging...' : 'Flag Message'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default FlagMessageModal;
