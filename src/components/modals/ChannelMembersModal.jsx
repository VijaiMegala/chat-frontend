import React, { useState, useEffect } from 'react';
import { Users, UserPlus, X, Crown, Shield, User, UserMinus, Search, Mail } from 'lucide-react';
import toast from 'react-hot-toast';

const ChannelMembersModal = ({ 
  isOpen, 
  onClose, 
  channel,
  members = [],
  loadingMembers = false,
  canManageMembers = false,
  onRefreshMembers,
  onAddMember,
  onRemoveMember,
  onChangeMemberRole,
  onBanUser,
  onUnbanUser,
  availableUsers = []
}) => {
  const [showAddSection, setShowAddSection] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [emailInput, setEmailInput] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [memberSearchTerm, setMemberSearchTerm] = useState('');
  const [banReason, setBanReason] = useState('');
  const [showBanModal, setShowBanModal] = useState(false);
  const [userToBan, setUserToBan] = useState(null);
  const [isBanning, setIsBanning] = useState(false);

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin':
        return <Crown className="h-4 w-4 text-yellow-500" />;
      case 'moderator':
        return <Shield className="h-4 w-4 text-blue-500" />;
      default:
        return <User className="h-4 w-4 text-gray-500" />;
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case 'admin':
        return 'Admin';
      case 'moderator':
        return 'Moderator';
      default:
        return 'Member';
    }
  };

  // Filter users who are not already members
  const filteredAvailableUsers = availableUsers.filter(user =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter existing members for search
  const filteredMembers = members.filter(member =>
    member.user_id.username.toLowerCase().includes(memberSearchTerm.toLowerCase()) ||
    member.user_id.email?.toLowerCase().includes(memberSearchTerm.toLowerCase())
  );

  const handleBanUser = (member) => {
    setUserToBan(member);
    setBanReason('');
    setShowBanModal(true);
  };

  const handleConfirmBan = async () => {
    if (!userToBan || !banReason.trim()) {
      toast.error('Please provide a reason for banning');
      return;
    }

    setIsBanning(true);
    try {
      await onBanUser(userToBan.user_id.id, banReason.trim());
      setShowBanModal(false);
      setUserToBan(null);
      setBanReason('');
      toast.success('User banned successfully');
    } catch (error) {
      toast.error('Failed to ban user');
    } finally {
      setIsBanning(false);
    }
  };

  const handleUnbanUser = async (userId) => {
    try {
      await onUnbanUser(userId);
      toast.success('User unbanned successfully');
    } catch (error) {
      toast.error('Failed to unban user');
    }
  };

  const handleUserSelect = (user) => {
    setSelectedUser(user);
    setSearchTerm('');
  };

  const handleEmailAdd = async () => {
    if (!emailInput.trim()) {
      toast.error('Please enter an email address');
      return;
    }

    if (!emailInput.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsAdding(true);
    try {
      const tempUser = { email: emailInput.trim(), isEmailInvite: true };
      await onAddMember(tempUser);
      setEmailInput('');
      setSelectedUser(null);
      setShowAddSection(false);
      toast.success('Member added successfully via email');
    } catch (error) {
      toast.error('Failed to add member via email');
    } finally {
      setIsAdding(false);
    }
  };

  const handleUserAdd = async () => {
    if (!selectedUser) {
      toast.error('Please select a user to add');
      return;
    }

    setIsAdding(true);
    try {
      await onAddMember(selectedUser);
      setSelectedUser(null);
      setSearchTerm('');
      setShowInviteSection(false);
      toast.success('User invited successfully');
    } catch (error) {
      toast.error('Failed to invite user');
    } finally {
      setIsInviting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-2xl mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Users className="h-6 w-6 text-gray-600" />
            <h2 className="text-xl font-semibold text-gray-900">Channel Members</h2>
          </div>
          <div className="flex items-center space-x-3">
            {canManageMembers && (
              <button
                onClick={() => setShowAddSection(!showAddSection)}
                className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 cursor-pointer"
              >
                <UserPlus className="h-4 w-4" />
                <span>{showAddSection ? 'Hide Add' : 'Add Member'}</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Members ({members.length})</h3>
            <button
              onClick={onRefreshMembers}
              disabled={loadingMembers}
              className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
              title="Refresh members"
            >
              <div className={`h-4 w-4 ${loadingMembers ? 'animate-spin' : ''}`}>
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
            </button>
          </div>

          {/* Member Search Bar */}
          <div className="mb-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search members..."
                value={memberSearchTerm}
                onChange={(e) => setMemberSearchTerm(e.target.value)}
                className="w-full pl-10 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          
          {loadingMembers ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-500 mt-2">Loading members...</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMembers.map((member) => (
                <div key={member.user_id.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-medium">
                        {member.user_id.username.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{member.user_id.username}</p>
                      <div className="flex items-center space-x-2">
                        {getRoleIcon(member.role)}
                        <span className="text-sm text-gray-500">{getRoleLabel(member.role)}</span>
                        {member.is_banned && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            Banned
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {/* Role management - only for admins/moderators */}
                    {canManageMembers && member.user_id.id !== channel?.created_by?.id && (
                      <select
                        value={member.role}
                        onChange={(e) => onChangeMemberRole(member.user_id.id, e.target.value)}
                        className="px-2 py-1 text-xs border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="member">Member</option>
                        <option value="moderator">Moderator</option>
                        <option value="admin">Admin</option>
                      </select>
                    )}
                    
                    {/* Ban user - only for admins/moderators */}
                    {canManageMembers && member.user_id._id !== channel?.created_by._id && (
                      <button
                        onClick={() => handleBanUser(member)}
                        className="p-2 text-orange-600 hover:text-orange-700 hover:bg-orange-50 rounded transition-colors cursor-pointer"
                        title="Ban user"
                      >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L5.636 5.636" />
                        </svg>
                      </button>
                    )}
                    
                    {/* Unban user - only for admins/moderators */}
                    {canManageMembers && member.user_id._id !== channel?.created_by._id && member.is_banned && (
                      <button
                        onClick={() => handleUnbanUser(member.user_id.id)}
                        className="p-2 text-green-600 hover:text-green-700 hover:bg-green-50 rounded transition-colors cursor-pointer"
                        title="Unban user"
                      >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </button>
                    )}
                    
                    {/* Remove member - only for admins/moderators */}
                    {canManageMembers && member.user_id._id !== channel?.created_by?._id && (
                      <button
                        onClick={() => onRemoveMember(member.user_id.id)}
                        className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded transition-colors cursor-pointer"
                        title="Remove member"
                      >
                        <UserMinus className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add Member Section */}
          {showAddSection && canManageMembers && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <h4 className="text-lg font-medium text-gray-900 mb-4">Add New Members</h4>
              
              <div className="space-y-4">
                {/* User Search */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Search Users
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search by username or email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Search Results */}
                {searchTerm && (
                  <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-lg bg-white">
                    {filteredAvailableUsers.length === 0 ? (
                      <div className="p-4 text-center text-gray-500">
                        No users found
                      </div>
                    ) : (
                      <div className="divide-y divide-gray-200">
                        {filteredAvailableUsers.map((user) => (
                          <button
                            key={user.id}
                            onClick={() => handleUserSelect(user)}
                            className={`w-full p-3 text-left hover:bg-gray-50 transition-colors ${
                              selectedUser?.id === user.id ? 'bg-blue-50 border-blue-200' : ''
                            }`}
                          >
                            <div className="flex items-center space-x-3">
                              <div className="h-8 w-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                                <span className="text-white text-sm font-medium">
                                  {user.username.charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">{user.username}</p>
                                <p className="text-sm text-gray-500">{user.email}</p>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Email Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Or invite by email
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="email"
                      placeholder="Enter email address..."
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full pl-10 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Selected User Display */}
                {selectedUser && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800">
                      Selected: <span className="font-medium">{selectedUser.username}</span>
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      setShowAddSection(false);
                      setSelectedUser(null);
                      setSearchTerm('');
                      setEmailInput('');
                    }}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUserAdd}
                    disabled={!selectedUser || isAdding}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center"
                  >
                    <UserPlus className="h-4 w-4 mr-2" />
                    {isAdding ? 'Adding...' : 'Add User'}
                  </button>
                  <button
                    onClick={handleEmailAdd}
                    disabled={!emailInput.trim() || isAdding}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center cursor-pointer"
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    {isAdding ? 'Adding...' : 'Add by Email'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Ban Confirmation Modal */}
      {showBanModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Ban User
            </h3>
            
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">
                Are you sure you want to ban <span className="font-medium">{userToBan?.user_id?.username}</span> from this channel?
              </p>
              
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for banning
              </label>
              <textarea
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                placeholder="Enter reason for banning..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                rows="3"
              />
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowBanModal(false);
                  setUserToBan(null);
                  setBanReason('');
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                disabled={isBanning}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmBan}
                disabled={!banReason.trim() || isBanning}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center"
              >
                {isBanning ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Banning...
                  </>
                ) : (
                  'Ban User'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChannelMembersModal;
