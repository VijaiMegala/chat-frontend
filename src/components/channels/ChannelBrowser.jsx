import React, { useState, useEffect } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { useAuth } from '../../contexts/AuthContext';
import { Hash, Plus, Search, Users, Lock, Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import { CreateChannelModal } from '../modals';

const ChannelBrowser = () => {
  const { channels, createChannel, joinChannel } = useChat();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [loading, setLoading] = useState(false);

  const filteredChannels = channels.filter(channel =>
    channel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    channel.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateChannel = async (formData) => {
    setLoading(true);

    // Validation
    if (!formData.name.trim()) {
      toast.error('Channel name is required');
      setLoading(false);
      return;
    }

    if (formData.name.length < 3) {
      toast.error('Channel name must be at least 3 characters long');
      setLoading(false);
      return;
    }

    if (formData.name.length > 50) {
      toast.error('Channel name must be less than 50 characters');
      setLoading(false);
      return;
    }

    if (formData.description && formData.description.length > 200) {
      toast.error('Description must be less than 200 characters');
      setLoading(false);
      return;
    }

    const result = await createChannel(formData);
    
    if (result.success) {
      toast.success('Channel created successfully!');
      setShowCreateModal(false);
    } else {
      toast.error(result.error || 'Failed to create channel');
    }
    
    setLoading(false);
  };

  const handleJoinChannel = async (channelId) => {
    const result = await joinChannel(channelId);
    if (result.success) {
      toast.success('Successfully joined channel!');
    } else {
      toast.error(result.error || 'Failed to join channel');
    }
  };

  const isAlreadyMember = (channel) => {
    return channels.some(c => c.id === channel.id);
  };

  return (
    <div className="flex-1 bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Channels</h1>
          <p className="text-gray-600">Discover and join channels to connect with others</p>
        </div>

        {/* Search and Create */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search channels..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Create Channel</span>
          </button>
        </div>

        {/* Channels Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredChannels.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <Hash className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No channels found</h3>
              <p className="text-gray-500">
                {searchTerm ? 'Try adjusting your search terms' : 'Be the first to create a channel!'}
              </p>
            </div>
          ) : (
            filteredChannels.map((channel) => (
              <div
                key={channel.id}
                className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
                      <Hash className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{channel.name}</h3>
                      <div className="flex items-center space-x-2 text-sm text-gray-500">
                        {channel.is_private ? (
                          <Lock className="h-4 w-4" />
                        ) : (
                          <Globe className="h-4 w-4" />
                        )}
                        <span>{channel.is_private ? 'Private' : 'Public'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {channel.description && (
                  <p className="text-gray-600 mb-4 line-clamp-2">{channel.description}</p>
                )}

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <Users className="h-4 w-4" />
                    <span>{channel.member_count || 0} members</span>
                  </div>

                  {isAlreadyMember(channel) ? (
                    <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">
                      Joined
                    </span>
                  ) : (
                    <button
                      onClick={() => handleJoinChannel(channel.id)}
                      className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Join Channel
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

            {/* Create Channel Modal */}
      <CreateChannelModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateChannel}
        loading={loading}
      />
    </div>
  );
};

export default ChannelBrowser;
