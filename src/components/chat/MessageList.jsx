import React from 'react';
import Message from './Message';

const MessageList = ({ messages, currentUser, channelId }) => {
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  const groupMessagesByDate = (messages) => {
    const groups = {};
    
    // Ensure messages are sorted by creation time (oldest first)
    const sortedMessages = [...messages].sort((a, b) => 
      new Date(a.created_at) - new Date(b.created_at)
    );
    
    sortedMessages.forEach(message => {
      const date = new Date(message.created_at).toDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(message);
    });
    
    return groups;
  };

  const messageGroups = groupMessagesByDate(messages);

  return (
    <div className="p-4 space-y-6">
      {Object.entries(messageGroups).map(([date, dateMessages]) => (
        <div key={date} className="space-y-4">
          {/* Date separator */}
          <div className="flex items-center justify-center">
            <div className="bg-gray-200 px-3 py-1 rounded-full">
              <span className="text-xs text-gray-600 font-medium">
                {new Date(date).toLocaleDateString([], { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </span>
            </div>
          </div>
          
          {/* Messages for this date */}
          <div className="space-y-4">
            {dateMessages.map((message, index) => {
              console.log(message.user_id?.id, currentUser?.id);
              const isOwnMessage = message.user_id?._id === currentUser?.id;
              const showAvatar = index === 0 || 
                dateMessages[index - 1]?.user_id?._id !== message.user_id?._id;
              
              return (
                <Message
                  key={message.id}
                  message={message}
                  isOwnMessage={isOwnMessage}
                  showAvatar={showAvatar}
                  showTimestamp={index === dateMessages.length - 1 || 
                    dateMessages[index + 1]?.user_id?.id !== message.user_id?.id}
                  formatTime={formatTime}
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default MessageList;
