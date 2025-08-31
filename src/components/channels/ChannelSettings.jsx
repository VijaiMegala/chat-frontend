import React, { useState } from 'react';
import { X, Edit, Trash2, Users, Settings, AlertTriangle } from 'lucide-react';
import { useChat } from '../../contexts/ChatContext';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const ChannelSettings = ({ isOpen, onClose, channel }) => {
  const { user } = useAuth();
  const { 
    updateChannel, 
    deleteChannel, 
    leaveChannel,
    getChannelMembers,
    addMemberToChannel,
    removeMemberFromChannel,
    changeMemberRole,
    users
  } = useChat();
  
  const [activeTab, setActiveTab] = useState('general');
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    name: channel?.name || '',
    description: channel?.description || ''
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteSearchTerm, setInviteSearchTerm] = useState('');
  const [selectedUserToInvite, setSelectedUserToInvite] = useState(null);
  const [isInviting, setIsInviting] = useState(false);

  const canManageChannel = user?.id === channel?.created_by?._id || user?.role === 'moderator' || user?.role === 'admin';
  const canLeaveChannel = user?.id !== channel?.created_by?._id;

  React.useEffect(() => {
    if (isOpen && channel) {
      fetchMembers();
    }
  }, [isOpen, channel]);

  const fetchMembers = async () => {
    if (!channel) return;
    
    setLoadingMembers(true);
    try {
      const result = await getChannelMembers(channel.id);
      if (result.success) {
        setMembers(result.members);
      }
    } catch (error) {
      console.error('Error fetching members:', error);
    } finally {
      setLoadingMembers(false);
    }
  };

  const handleEditChannel = () => {
    setEditData({
      name: channel.name,
      description: channel.description
    });
    setIsEditing(true);
  };

  const handleSaveChannelEdit = async () => {
    if (!editData.name.trim()) {
      toast.error('Channel name cannot be empty');
      return;
    }

    setIsSaving(true);
    try {
      const result = await updateChannel(channel.id, editData);
      if (result.success) {
        toast.success('Channel updated successfully');
        setIsEditing(false);
        onClose();
      } else {
        toast.error(result.error || 'Failed to update channel');
      }
    } catch (error) {
      toast.error('Failed to update channel');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteChannel = async () => {
    if (!confirm('Are you sure you want to delete this channel? This action cannot be undone.')) {
      return;
    }

    setIsDeleting(true);
    try {
      const result = await deleteChannel(channel.id);
      if (result.success) {
        toast.success('Channel deleted successfully');
        onClose();
      } else {
        toast.error(result.error || 'Failed to delete channel');
      }
    } catch (error) {
      toast.error('Failed to delete channel');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleLeaveChannel = async () => {
    if (!confirm('Are you sure you want to leave this channel?')) {
      return;
    }

    setIsLeaving(true);
    try {
      const result = await leaveChannel(channel.id);
      if (result.success) {
        toast.success('Left channel successfully');
        onClose();
      } else {
        toast.error(result.error || 'Failed to leave channel');
      }
    } catch (error) {
      toast.error('Failed to leave channel');
    } finally {
      setIsLeaving(false);
    }
  };

  const handleInviteMember = async (user) => {
    if (!user) {
      toast.error('Please select a user to invite');
      return;
    }

    setIsInviting(true);
    try {
      let result;
      
      if (user.isEmailInvite) {
        result = await addMemberToChannel(channel.id, { email: user.email });
      } else {
        result = await addMemberToChannel(channel.id, { userId: user.id });
      }
      
      if (result.success) {
        toast.success('Member invited successfully');
        setShowInviteModal(false);
        fetchMembers();
      } else {
        toast.error(result.error || 'Failed to invite member');
      }
    } catch (error) {
      toast.error('Failed to invite member');
    } finally {
      setIsInviting(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!confirm('Are you sure you want to remove this member from the channel?')) {
      return;
    }

    try {
      const result = await removeMemberFromChannel(channel.id, memberId);
      if (result.success) {
        toast.success('Member removed successfully');
        fetchMembers();
      } else {
        toast.error(result.error || 'Failed to remove member');
      }
    } catch (error) {
      toast.error('Failed to remove member');
    }
  };

  const handleChangeMemberRole = async (memberId, newRole) => {
    try {
      const result = await changeMemberRole(channel.id, memberId, newRole);
      if (result.success) {
        toast.success('Member role updated successfully');
        fetchMembers();
      } else {
        toast.error(result.error || 'Failed to update member role');
      }
    } catch (error) {
      toast.error('Failed to update member role');
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin': return '👑';
      case 'moderator': return '🛡️';
      case 'user': return '👤';
      default: return '👤';
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case 'admin': return 'Admin';
      case 'moderator': return 'Moderator';
      case 'user': return 'User';
      default: return 'User';
    }
  };

  if (!isOpen || !channel) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-4xl mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Settings className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Channel Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('general')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'general'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            General
          </button>
          <button
            onClick={() => setActiveTab('members')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'members'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Members ({members.length})
          </button>
          <button
            onClick={() => setActiveTab('danger')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'danger'
                ? 'border-red-500 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Danger Zone
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {activeTab === 'general' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Channel Information</h3>
                
                {isEditing ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Channel Name
                      </label>
                      <input
                        type="text"
                        value={editData.name}
                        onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        maxLength={50}
                      />
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-xs text-gray-500">
                          {editData.name.length}/50 characters
                        </span>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                      </label>
                      <textarea
                        value={editData.description}
                        onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        rows={3}
                        maxLength={200}
                      />
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-xs text-gray-500">
                          {editData.description.length}/200 characters
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex justify-end space-x-3">
                      <button
                        onClick={() => setIsEditing(false)}
                        className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveChannelEdit}
                        disabled={isSaving || !editData.name.trim()}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                      >
                        {isSaving ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Channel Name
                      </label>
                      <p className="text-gray-900">{channel.name}</p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                      </label>
                      <p className="text-gray-900">{channel.description || 'No description'}</p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Created By:</span>
                        <p className="text-gray-900">{channel.created_by?.username || 'Unknown'}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Member Count:</span>
                        <p className="text-gray-900">{members.length}</p>
                      </div>
                    </div>
                    
                    {canManageChannel && (
                      <button
                        onClick={handleEditChannel}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Channel
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'members' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Channel Members</h3>
                <div className="flex space-x-3">
                  <button
                    onClick={fetchMembers}
                    className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
                  >
                    Refresh
                  </button>
                  {canManageChannel && (
                    <button
                      onClick={() => setShowInviteModal(true)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                    >
                      <Users className="h-4 w-4 mr-2" />
                      Invite Member
                    </button>
                  )}
                </div>
              </div>

              {loadingMembers ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                  <p className="text-sm text-gray-500">Loading members...</p>
                </div>
              ) : members.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="mx-auto h-12 w-12 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500">No members found</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {members.map((member) => (
                    <div key={member.user_id.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-medium">
                            {member.user_id.username.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{member.user_id.username}</p>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-500">
                              {getRoleIcon(member.role)} {getRoleLabel(member.role)}
                            </span>
                            {member.user_id.id === channel.created_by?._id && (
                              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                                Creator
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {canManageChannel && member.user_id.id !== channel.created_by?._id && (
                        <div className="flex items-center space-x-2">
                          <select
                            value={member.role}
                            onChange={(e) => handleChangeMemberRole(member.user_id.id, e.target.value)}
                            className="text-sm border border-gray-300 rounded px-2 py-1"
                          >
                            <option value="user">User</option>
                            <option value="moderator">Moderator</option>
                            <option value="admin">Admin</option>
                          </select>
                          <button
                            onClick={() => handleRemoveMember(member.user_id.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Remove member"
                          >
                            <Users className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'danger' && (
            <div className="space-y-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  <h3 className="text-lg font-medium text-red-800">Danger Zone</h3>
                </div>
                <p className="text-red-700 text-sm">
                  These actions are irreversible. Please proceed with caution.
                </p>
              </div>

              <div className="space-y-4">
                {canLeaveChannel && (
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-2">Leave Channel</h4>
                    <p className="text-gray-600 text-sm mb-3">
                      You will no longer have access to this channel and its messages.
                    </p>
                    <button
                      onClick={handleLeaveChannel}
                      disabled={isLeaving}
                      className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLeaving ? 'Leaving...' : 'Leave Channel'}
                    </button>
                  </div>
                )}

                {canManageChannel && (
                  <div className="border border-red-200 rounded-lg p-4">
                    <h4 className="font-medium text-red-900 mb-2">Delete Channel</h4>
                    <p className="text-red-700 text-sm mb-3">
                      This will permanently delete the channel and all its messages. This action cannot be undone.
                    </p>
                    <button
                      onClick={handleDeleteChannel}
                      disabled={isDeleting}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      {isDeleting ? 'Deleting...' : 'Delete Channel'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Invite Member Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Invite Member</h3>
              <button
                onClick={() => setShowInviteModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search Users
                </label>
                <input
                  type="text"
                  value={inviteSearchTerm}
                  onChange={(e) => setInviteSearchTerm(e.target.value)}
                  placeholder="Search by username or email..."
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div className="max-h-40 overflow-y-auto space-y-2">
                {users
                  .filter(user => 
                    !members.some(member => member.user_id.id === user.id) &&
                    (user.username?.toLowerCase().includes(inviteSearchTerm.toLowerCase()) ||
                     user.email?.toLowerCase().includes(inviteSearchTerm.toLowerCase()))
                  )
                  .map(user => (
                    <div
                      key={user.id}
                      onClick={() => setSelectedUserToInvite(user)}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        selectedUserToInvite?.id === user.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-medium">
                            {user.username?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{user.username || 'No username'}</p>
                          <p className="text-sm text-gray-500">{user.email}</p>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowInviteModal(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleInviteMember(selectedUserToInvite)}
                  disabled={!selectedUserToInvite || isInviting}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isInviting ? 'Inviting...' : 'Invite Member'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChannelSettings;
