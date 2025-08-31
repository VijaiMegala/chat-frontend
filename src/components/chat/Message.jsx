import React, { useState, useEffect, useRef } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { useAuth } from '../../contexts/AuthContext';
import { MoreVertical, Reply } from 'lucide-react';
import MessageActions from './MessageActions';
import EditMessageModal from './EditMessageModal';
import FlagMessageModal from './FlagMessageModal';

const Message = ({ message, isOwnMessage, showAvatar, showTimestamp, formatTime }) => {
  const { user } = useAuth();
  const [showActions, setShowActions] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showFlagModal, setShowFlagModal] = useState(false);
  const actionsRef = useRef(null);

  // Close actions menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (actionsRef.current && !actionsRef.current.contains(event.target)) {
        setShowActions(false);
      }
    };

    if (showActions) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showActions]);

  // Modal handlers
  const handleEditClick = () => {
    setShowEditModal(true);
    setShowActions(false);
  };

  const handleFlagClick = () => {
    setShowFlagModal(true);
    setShowActions(false);
  };

  return (
    <>
      <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
        <div className={`flex ${isOwnMessage ? 'flex-row-reverse' : 'flex-row'} items-end space-x-2 max-w-xs lg:max-w-md`}>
          {/* Avatar */}
          {showAvatar && (
            <div className="flex-shrink-0">
              <div className="h-8 w-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-medium">
                  {message.user_id?.username?.charAt(0).toUpperCase()}
                </span>
              </div>
            </div>
          )}
          
          {/* Message content */}
          <div className={`relative group ${!showAvatar ? 'ml-10' : ''}`}>
            <div className={`px-4 py-2 rounded-lg ${
              isOwnMessage 
                ? 'bg-blue-600 text-white' 
                : 'bg-white text-gray-900 border border-gray-200'
            }`}>
              {/* Always show username for clear sender identification */}
              <div className={`text-xs font-medium mb-1 flex items-center space-x-2 ${
                isOwnMessage ? 'text-blue-100' : 'text-gray-500'
              }`}>
                <span>{message.user_id?.username || 'Unknown User'}</span>
                {isOwnMessage && (
                  <span className="text-blue-200 text-xs">(You)</span>
                )}
              </div>
              
              {/* Message content */}
              <div className="text-sm whitespace-pre-wrap break-words">
                {message.content}
              </div>
              
              {/* Reply indicator */}
              {message.reply_to && (
                <div className={`text-xs mt-1 ${
                  isOwnMessage ? 'text-blue-100' : 'text-gray-500'
                }`}>
                  Replying to a message
                </div>
              )}
            </div>

            {/* Message actions */}
            <div ref={actionsRef} className={`absolute top-0 ${isOwnMessage ? 'left-0' : '-right-10'} transform -translate-y-full opacity-0 group-hover:opacity-100 transition-opacity`}>
              <div className="flex items-center space-x-1 bg-gray-800 text-white rounded-lg px-2 py-1 text-xs">
                <button 
                  className="p-1 hover:bg-gray-700 rounded transition-colors cursor-pointer"
                  onClick={() => setShowActions(!showActions)}
                  title="More options"
                >
                  <MoreVertical className="h-3 w-3" />
                </button>
                <button 
                  className="p-1 hover:bg-gray-700 rounded transition-colors cursor-pointer"
                  title="Reply to message"
                >
                  <Reply className="h-3 w-3" />
                </button>
              </div>
              
              {/* Message actions dropdown */}
              {showActions && (
                <MessageActions 
                  message={message} 
                  onClose={() => setShowActions(false)}
                  onEdit={handleEditClick}
                  onFlag={handleFlagClick}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Timestamp */}
      {showTimestamp && (
        <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mt-1`}>
          <span className="text-xs text-gray-500">
            {formatTime(message.created_at)}
          </span>
        </div>
      )}

      {/* Modals */}
      <EditMessageModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        message={message}
        onSave={async (newContent) => {
          // This will be handled by the ChatContext when implemented
          console.log('Edit message:', newContent);
          setShowEditModal(false);
        }}
        canEditTime={true} // You can calculate this based on message timestamp
      />

      <FlagMessageModal
        isOpen={showFlagModal}
        onClose={() => setShowFlagModal(false)}
        message={message}
        onFlag={async (reason) => {
          // This will be handled by the ChatContext when implemented
          console.log('Flag message:', reason);
          setShowFlagModal(false);
        }}
      />
    </>
  );
};

export default Message;
