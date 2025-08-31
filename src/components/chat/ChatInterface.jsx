import React, { useState, useEffect, useRef } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { useAuth } from '../../contexts/AuthContext';
import MessageList from './MessageList';
import MessageComposition from './MessageComposition';
import { Hash, Users, Info, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import ChannelMembersModal from '../modals/ChannelMembersModal';

const ChatInterface = () => {
  const { 
    currentChannel, 
    messages, 
    fetchChannelMessages, 
    messageLoadingStates, 
    invalidateChannelCache,
    getChannelMembers,
    addMemberToChannel,
    removeMemberFromChannel,
    changeMemberRole,
    banUserFromChannel,
    unbanUserFromChannel,
    users,
  } = useChat();
  const { user } = useAuth();
  const [channelInfo, setChannelInfo] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [channelMembers, setChannelMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [isInviting, setIsInviting] = useState(false);
  const messagesEndRef = useRef(null);
  const lastFetchedChannel = useRef(null);

  useEffect(() => {
    if (currentChannel && currentChannel.id !== lastFetchedChannel.current) {
      console.log(`Switching to channel: ${currentChannel.id}`);
      lastFetchedChannel.current = currentChannel.id;
      fetchChannelMessages(currentChannel.id);
      setChannelInfo(currentChannel);
    }
  }, [currentChannel?.id, fetchChannelMessages]);

  // Fetch users when component mounts to ensure we have user data for invitations
  useEffect(() => {
    console.log('Users loaded:', users.length, users);
    if (users.length === 0) {
      // If no users loaded, we might need to fetch them
      console.log('No users loaded, user management features may not work properly');
    }
  }, [users]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages[currentChannel?.id]]);

  // Listen for WebSocket scroll events
  useEffect(() => {
    const handleScrollToBottom = () => {
      scrollToBottom();
    };

    window.addEventListener('scrollToBottom', handleScrollToBottom);
    return () => {
      window.removeEventListener('scrollToBottom', handleScrollToBottom);
    };
  }, []);

  const handleRefreshMessages = async () => {
    if (currentChannel) {
      console.log(`Refreshing messages for channel: ${currentChannel.id}`);
      invalidateChannelCache(currentChannel.id);
      await fetchChannelMessages(currentChannel.id);
    }
  };

  const fetchChannelMembers = async () => {
    if (!currentChannel) return;
    
    setLoadingMembers(true);
    try {
      const result = await getChannelMembers(currentChannel.id);
      if (result.success) {
        setChannelMembers(result.members);
      }
    } catch (error) {
      console.error('Error fetching channel members:', error);
    } finally {
      setLoadingMembers(false);
    }
  };

  const handleShowUsers = () => {
    console.log('Opening user modal, users available:', users.length);
    console.log('Current channel:', currentChannel);
    setShowUserModal(true);
    fetchChannelMembers();
  };

  const handleAddMember = async (user) => {
    if (!user) {
      toast.error('Please select a user to add');
      return;
    }

    setIsInviting(true);
    try {
      let result;
      
      if (user.isEmailInvite) {
        // Handle email-based member addition
        result = await addMemberToChannel(currentChannel.id, { email: user.email });
      } else {
        // Handle user-based member addition
        result = await addMemberToChannel(currentChannel.id, { userId: user.id });
      }
      
      if (result.success) {
        toast.success('Member added successfully');
        fetchChannelMembers(); // Refresh member list
      } else {
        toast.error(result.error || 'Failed to add member');
      }
    } catch (error) {
      toast.error('Failed to add member');
    } finally {
      setIsInviting(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!confirm('Are you sure you want to remove this member from the channel?')) {
      return;
    }

    try {
      const result = await removeMemberFromChannel(currentChannel.id, memberId);
      if (result.success) {
        toast.success('Member removed successfully');
        fetchChannelMembers(); // Refresh member list
      } else {
        toast.error(result.error || 'Failed to remove member');
      }
    } catch (error) {
      toast.error('Failed to remove member');
    }
  };

  const handleChangeMemberRole = async (memberId, newRole) => {
    try {
      const result = await changeMemberRole(currentChannel.id, memberId, newRole);
      if (result.success) {
        toast.success('Member role updated successfully');
        fetchChannelMembers(); // Refresh member list
      } else {
        toast.error(result.error || 'Failed to update member role');
      }
    } catch (error) {
      toast.error('Failed to update member role');
    }
  };

  const handleBanUser = async (userId, reason) => {
    try {
      const result = await banUserFromChannel(currentChannel.id, userId, reason);
      if (result.success) {
        toast.success('User banned successfully');
        fetchChannelMembers(); // Refresh member list
      } else {
        toast.error(result.error || 'Failed to ban user');
      }
    } catch (error) {
      toast.error('Failed to ban user');
    }
  };

  const handleUnbanUser = async (userId) => {
    try {
      const result = await unbanUserFromChannel(currentChannel.id, userId);
      if (result.success) {
        toast.success('User unbanned successfully');
        fetchChannelMembers(); // Refresh member list
      } else {
        toast.error(result.error || 'Failed to unban user');
      }
    } catch (error) {
      toast.error('Failed to unban user');
    }
  };



  const canManageMembers = user?.id === currentChannel?.created_by?._id || user?.role === 'moderator' || user?.role === 'admin';

  // Filter users who are not already members
  const availableUsers = users.filter(user => 
    !channelMembers.some(member => member.user_id.id === user.id)
  );

  if (!currentChannel) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Hash className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No channel selected</h3>
          <p className="mt-1 text-sm text-gray-500">
            Select a channel from the sidebar to start chatting
          </p>
        </div>
      </div>
    );
  }

  const currentMessages = messages[currentChannel.id] || [];

  return (
    <div className="flex-1 flex flex-col bg-white h-full">
      {/* Channel header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-white">
        <div className="flex items-center space-x-3">
          <div className="h-8 w-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
            <Hash className="h-4 w-4 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">{currentChannel.name}</h1>
            {currentChannel.description && (
              <p className="text-sm text-gray-500">{currentChannel.description}</p>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          
          <button 
            onClick={handleShowUsers}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            title="View Channel Members"
          >
            <Users className="h-5 w-5" />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <Info className="h-5 w-5" />
          </button>
          <button 
            onClick={handleRefreshMessages} 
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            title="Refresh Messages"
          >
            <RefreshCw className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto bg-gray-50">
        {messageLoadingStates[currentChannel.id] ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
              <p className="text-sm text-gray-500">Loading messages...</p>
            </div>
          </div>
        ) : currentMessages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Hash className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No messages yet</h3>
              <p className="mt-1 text-sm text-gray-500">
                Be the first to start the conversation!
              </p>
            </div>
          </div>
        ) : (
          <MessageList 
            messages={currentMessages} 
            currentUser={user}
            channelId={currentChannel.id}
          />
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message composition */}
      <div className="border-t border-gray-200 bg-white">
        <MessageComposition 
          channelId={currentChannel.id}
          disabled={!currentChannel}
        />
      </div>

      {/* Channel Members Modal */}
      <ChannelMembersModal
        isOpen={showUserModal}
        onClose={() => setShowUserModal(false)}
        channel={currentChannel}
        members={channelMembers}
        loadingMembers={loadingMembers}
        canManageMembers={canManageMembers}
        onRefreshMembers={fetchChannelMembers}
        onAddMember={handleAddMember}
        onRemoveMember={handleRemoveMember}
        onChangeMemberRole={handleChangeMemberRole}
        onBanUser={handleBanUser}
        onUnbanUser={handleUnbanUser}
        availableUsers={availableUsers}
      />


    </div>
  );
};

export default ChatInterface;
