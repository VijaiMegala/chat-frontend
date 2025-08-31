import React, { useState, useEffect, useRef } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { Hash, Plus, Search, X, MessageCircle, Settings, User, MoreVertical, Edit, Trash2, Save, UserMinus } from 'lucide-react';
import ProfileSettings from '../auth/ProfileSettings';
import ChannelSettings from '../channels/ChannelSettings';
import toast from 'react-hot-toast';

const Sidebar = ({ user, onLogout, onClose }) => {
  const { channels, currentChannel, switchChannel, deleteChannel, updateChannel, leaveChannel, wsConnected } = useChat();
  const [searchTerm, setSearchTerm] = useState('');
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  const [showChannelSettings, setShowChannelSettings] = useState(false);
  const [showChannelMenu, setShowChannelMenu] = useState(null);
  const [editingChannel, setEditingChannel] = useState(null);
  const [editChannelData, setEditChannelData] = useState({ name: '', description: '' });

  const filteredChannels = channels.filter(channel =>
    channel.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleChannelSelect = (channel) => {
    switchChannel(channel);
    if (onClose) onClose();
  };

  const handleEditChannel = (channel) => {
    // Check if user can actually edit this channel
    if (!canManageChannel(channel)) {
      toast.error('You can only edit channels you created or if you are an admin');
      return;
    }
    
    setEditingChannel(channel);
    setEditChannelData({
      name: channel.name,
      description: channel.description || ''
    });
    setShowChannelMenu(null);
  };

  const handleSaveChannelEdit = async () => {
    if (!editChannelData.name.trim()) {
      toast.error('Channel name is required');
      return;
    }

    try {
      const result = await updateChannel(editingChannel.id, editChannelData);
      if (result.success) {
        toast.success('Channel updated successfully');
        setEditingChannel(null);
        setEditChannelData({ name: '', description: '' });
      } else {
        toast.error(result.error || 'Failed to update channel');
      }
    } catch (error) {
      toast.error('Failed to update channel');
    }
  };

  const handleDeleteChannel = async (channel) => {
    if (!confirm(`Are you sure you want to delete the channel "${channel.name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const result = await deleteChannel(channel.id);
      if (result.success) {
        toast.success('Channel deleted successfully');
        setShowChannelMenu(null);
      } else {
        toast.error(result.error || 'Failed to delete channel');
      }
    } catch (error) {
      toast.error('Failed to delete channel');
    }
  };

  const handleLeaveChannel = async (channel) => {
    if (!confirm(`Are you sure you want to leave the channel "${channel.name}"?`)) {
      return;
    }

    try {
      const result = await leaveChannel(channel.id);
      if (result.success) {
        toast.success('Left channel successfully');
        setShowChannelMenu(null);
      } else {
        toast.error(result.error || 'Failed to leave channel');
      }
    } catch (error) {
      toast.error('Failed to leave channel');
    }
  };

  const canManageChannel = (channel) => {
    return user?.id === channel?.created_by?._id || user?.role === 'admin';
  };

  const canLeaveChannel = (channel) => {
    return user?.id !== channel?.created_by?._id; // Can't leave if you're the creator
  };

  // Close channel menu when clicking outside
  const menuRef = useRef(null);
  
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowChannelMenu(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
            <MessageCircle className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">Chat App</h1>
            <div className="flex items-center space-x-2">
              <p className="text-sm text-gray-500">Welcome back!</p>
            </div>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Search */}
      <div className="p-4 border-b border-gray-200">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search channels..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Channels */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
              Channels
            </h2>
            <div className="flex space-x-1">
              {currentChannel && (
                <button 
                  onClick={() => setShowChannelSettings(true)}
                  className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded cursor-pointer"
                  title="Channel Settings"
                >
                  <Settings className="h-4 w-4" />
                </button>
              )}
              <button className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded cursor-pointer">
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
          
          <div className="space-y-1">
            {filteredChannels.length === 0 ? (
              <p className="text-sm text-gray-500 py-2">No channels found</p>
            ) : (
              filteredChannels.map((channel) => (
                <div
                  key={channel.id}
                  className={`relative group ${
                    currentChannel?.id === channel.id
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  } rounded-lg transition-colors`}
                >
                  <div className="flex items-center space-x-3 px-3 py-2">
                    <button
                      onClick={() => handleChannelSelect(channel)}
                      className="flex-1 flex items-center space-x-3 text-left min-w-0"
                    >
                      <Hash className="h-4 w-4 text-gray-400 flex-shrink-0" />
                      <div className="flex-1 min-w-0 cursor-pointer">
                        <p className="text-sm font-medium truncate">{channel.name}</p>
                        {channel.description && (
                          <p className="text-xs text-gray-500 truncate">{channel.description}</p>
                        )}
                      </div>
                    </button>
                    
                    
                     {/* Channel Menu Icon - Show for ALL channels */}
                     <div className="relative flex-shrink-0">
                       <button
                         onClick={(e) => {
                           e.stopPropagation();
                           setShowChannelMenu(showChannelMenu === channel.id ? null : channel.id);
                         }}
                         className="p-1 text-gray-400 hover:text-gray-600 rounded opacity-0 group-hover:opacity-100 transition-all hover:cursor-pointer"
                       >
                         <MoreVertical className="h-4 w-4" />
                       </button>
                       
                       {/* Channel Menu Dropdown */}
                       {showChannelMenu === channel.id && (
                         <div ref={menuRef} className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-20">
                           <div className="py-1">
                             {/* Edit Channel - Show for everyone, but handle permissions in the function */}
                             <button
                               onClick={() => handleEditChannel(channel)}
                               className="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                             >
                               <Edit className="h-4 w-4 mr-2" />
                               Edit Channel
                             </button>
                             
                             {/* Leave Channel - For all members except creators */}
                             {canLeaveChannel(channel) && (
                               <button
                                 onClick={() => handleLeaveChannel(channel)}
                                 className="w-full flex items-center px-4 py-2 text-sm text-orange-600 hover:bg-orange-50 transition-colors"
                               >
                                 <UserMinus className="h-4 w-4 mr-2" />
                                 Leave Channel
                               </button>
                             )}
                             
                             {/* Delete Channel - Only for creators and admins */}
                             {canManageChannel(channel) && (
                               <button
                                 onClick={() => handleDeleteChannel(channel)}
                                 className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                               >
                                 <Trash2 className="h-4 w-4 mr-2" />
                                 Delete Channel
                               </button>
                             )}
                           </div>
                         </div>
                       )}
                     </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* User info */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-medium">
              {user?.username?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{user?.username}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
          <div className="flex space-x-1">
            <button
              onClick={() => setShowProfileSettings(true)}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
              title="Profile Settings"
            >
              <User className="h-4 w-4" />
            </button>
            <button
              onClick={onLogout}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
              title="Logout"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ProfileSettings 
        isOpen={showProfileSettings} 
        onClose={() => setShowProfileSettings(false)} 
      />
      
      <ChannelSettings 
        channel={currentChannel}
        isOpen={showChannelSettings} 
        onClose={() => setShowChannelSettings(false)} 
      />

      {/* Edit Channel Modal */}
      {editingChannel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Edit Channel</h3>
              <button
                onClick={() => setEditingChannel(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Channel Name
                </label>
                <input
                  type="text"
                  value={editChannelData.name}
                  onChange={(e) => setEditChannelData({ ...editChannelData, name: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter channel name"
                  maxLength={100}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {editChannelData.name.length}/100 characters
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={editChannelData.description}
                  onChange={(e) => setEditChannelData({ ...editChannelData, description: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Enter channel description"
                  maxLength={500}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {editChannelData.description.length}/500 characters
                </p>
              </div>
              
              <div className="flex space-x-3">
                <button
                  onClick={() => setEditingChannel(null)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveChannelEdit}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Save className="h-4 w-4 inline mr-2" />
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
