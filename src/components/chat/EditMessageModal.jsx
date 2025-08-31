import React, { useState } from 'react';
import { Edit, Check } from 'lucide-react';
import Modal from '../common/Modal';
import toast from 'react-hot-toast';

const EditMessageModal = ({ isOpen, onClose, message, onSave, canEditTime }) => {
  const [editContent, setEditContent] = useState(message?.content || '');
  const [isSaving, setIsSaving] = useState(false);

  React.useEffect(() => {
    if (message) {
      setEditContent(message.content || '');
    }
  }, [message]);

  const handleSave = async () => {
    if (!editContent.trim()) {
      toast.error('Message cannot be empty');
      return;
    }

    if (editContent === message.content) {
      toast.error('No changes made');
      return;
    }

    setIsSaving(true);
    try {
      await onSave(editContent);
      onClose();
    } catch (error) {
      console.error('Error saving message:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    setEditContent(message?.content || '');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={
        <div className="flex items-center">
          <Edit className="h-5 w-5 text-blue-500 mr-2" />
          Edit Message
        </div>
      }
      size="md"
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Message Content
          </label>
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows="3"
            placeholder="Edit your message..."
            autoFocus
          />
          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-gray-500">
              {editContent.length} characters
            </span>
            <span className={`text-xs ${canEditTime ? 'text-green-600' : 'text-red-600'}`}>
              {canEditTime ? 'Editing allowed' : 'Editing time expired'}
            </span>
          </div>
        </div>
        
        <div className="flex justify-end space-x-3">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!editContent.trim() || editContent === message?.content || !canEditTime || isSaving}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            <Check className="h-4 w-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default EditMessageModal;
