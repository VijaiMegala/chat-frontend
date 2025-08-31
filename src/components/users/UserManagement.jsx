import React, { useState } from 'react';
import { X, Crown, Shield, User, Trash2, Ban, UserCheck, AlertTriangle } from 'lucide-react';
import { useChat } from '../../contexts/ChatContext';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const UserManagement = ({ isOpen, onClose, user: targetUser }) => {
  const { currentUser } = useAuth();
  const { 
    updateUserRole, 
    banUser, 
    unbanUser, 
    deleteUser 
  } = useChat();
  
  const [isUpdatingRole, setIsUpdatingRole] = useState(false);
  const [isBanning, setIsBanning] = useState(false);
  const [isUnbanning, setIsUnbanning] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showBanModal, setShowBanModal] = useState(false);
  const [banReason, setBanReason] = useState('');
  const [selectedRole, setSelectedRole] = useState(targetUser?.role || 'user');

  React.useEffect(() => {
    if (targetUser) {
      setSelectedRole(targetUser.role || 'user');
    }
  }, [targetUser]);

  const canManageUser = currentUser?.role === 'admin' || currentUser?.role === 'moderator';
  const canChangeRole = currentUser?.role === 'admin';
  const canBanUser = canManageUser && targetUser?.id !== currentUser?.id;
  const canDeleteUser = currentUser?.role === 'admin' && targetUser?.id !== currentUser?.id;

  const handleRoleChange = async () => {
    if (!canChangeRole) {
      toast.error('You do not have permission to change user roles');
      return;
    }

    setIsUpdatingRole(true);
    try {
      const result = await updateUserRole(targetUser.id, selectedRole);
      if (result.success) {
        toast.success(`User role updated to ${selectedRole}`);
        onClose();
      } else {
        toast.error(result.error || 'Failed to update user role');
      }
    } catch (error) {
      toast.error('Failed to update user role');
    } finally {
      setIsUpdatingRole(false);
    }
  };

  const handleBanUser = async () => {
    if (!canBanUser) {
      toast.error('You do not have permission to ban this user');
      return;
    }

    if (!banReason.trim()) {
      toast.error('Please provide a reason for banning');
      return;
    }

    setIsBanning(true);
    try {
      const result = await banUser(targetUser.id, banReason);
      if (result.success) {
        toast.success('User banned successfully');
        setShowBanModal(false);
        onClose();
      } else {
        toast.error(result.error || 'Failed to ban user');
      }
    } catch (error) {
      toast.error('Failed to ban user');
    } finally {
      setIsBanning(false);
    }
  };

  const handleUnbanUser = async () => {
    if (!canBanUser) {
      toast.error('You do not have permission to unban this user');
      return;
    }

    setIsUnbanning(true);
    try {
      const result = await unbanUser(targetUser.id);
      if (result.success) {
        toast.success('User unbanned successfully');
        onClose();
      } else {
        toast.error(result.error || 'Failed to unban user');
      }
    } catch (error) {
      toast.error('Failed to unban user');
    } finally {
      setIsUnbanning(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!canDeleteUser) {
      toast.error('You do not have permission to delete this user');
      return;
    }

    if (!confirm(`Are you sure you want to permanently delete ${targetUser.username}? This action cannot be undone.`)) {
      return;
    }

    setIsDeleting(true);
    try {
      const result = await deleteUser(targetUser.id);
      if (result.success) {
        toast.success('User deleted successfully');
        onClose();
      } else {
        toast.error(result.error || 'Failed to delete user');
      }
    } catch (error) {
      toast.error('Failed to delete user');
    } finally {
      setIsDeleting(false);
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin': return <Crown className="h-4 w-4 text-yellow-600" />;
      case 'moderator': return <Shield className="h-4 w-4 text-blue-600" />;
      case 'user': return <User className="h-4 w-4 text-gray-600" />;
      default: return <User className="h-4 w-4 text-gray-600" />;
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

  if (!isOpen || !targetUser) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg w-full max-w-2xl mx-4 max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <User className="h-6 w-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">User Management</h2>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[70vh]">
            {/* User Information */}
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">User Information</h3>
              
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="h-12 w-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-lg font-medium">
                      {targetUser.username.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900">{targetUser.username}</h4>
                    <p className="text-gray-600">{targetUser.email}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Current Role:</span>
                    <div className="flex items-center space-x-2 mt-1">
                      {getRoleIcon(targetUser.role)}
                      <span className="text-gray-900">{getRoleLabel(targetUser.role)}</span>
                    </div>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Status:</span>
                    <div className="flex items-center space-x-2 mt-1">
                      {targetUser.is_banned ? (
                        <>
                          <Ban className="h-4 w-4 text-red-600" />
                          <span className="text-red-600">Banned</span>
                        </>
                      ) : (
                        <>
                          <UserCheck className="h-4 w-4 text-green-600" />
                          <span className="text-green-600">Active</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Role Management */}
            {canChangeRole && (
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Role Management</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Change User Role
                    </label>
                    <select
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="user">User</option>
                      <option value="moderator">Moderator</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  
                  <button
                    onClick={handleRoleChange}
                    disabled={isUpdatingRole || selectedRole === targetUser.role}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                  >
                    {isUpdatingRole ? 'Updating...' : 'Update Role'}
                  </button>
                </div>
              </div>
            )}

            {/* User Actions */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">User Actions</h3>
              
              {/* Ban/Unban User */}
              {canBanUser && (
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">
                    {targetUser.is_banned ? 'Unban User' : 'Ban User'}
                  </h4>
                  <p className="text-gray-600 text-sm mb-3">
                    {targetUser.is_banned 
                      ? 'Remove the ban and restore user access to the platform.'
                      : 'Temporarily restrict user access to the platform.'
                    }
                  </p>
                  
                  {targetUser.is_banned ? (
                    <button
                      onClick={handleUnbanUser}
                      disabled={isUnbanning}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                    >
                      <UserCheck className="h-4 w-4 mr-2" />
                      {isUnbanning ? 'Unbanning...' : 'Unban User'}
                    </button>
                  ) : (
                    <button
                      onClick={() => setShowBanModal(true)}
                      className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors flex items-center"
                    >
                      <Ban className="h-4 w-4 mr-2" />
                      Ban User
                    </button>
                  )}
                </div>
              )}

              {/* Delete User */}
              {canDeleteUser && (
                <div className="border border-red-200 rounded-lg p-4">
                  <h4 className="font-medium text-red-900 mb-2">Delete User</h4>
                  <p className="text-red-700 text-sm mb-3">
                    This will permanently delete the user account and all associated data. This action cannot be undone.
                  </p>
                  <button
                    onClick={handleDeleteUser}
                    disabled={isDeleting}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    {isDeleting ? 'Deleting...' : 'Delete User'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Ban User Modal */}
      {showBanModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center">
                <AlertTriangle className="h-5 w-5 text-yellow-500 mr-2" />
                Ban User
              </h3>
              <button
                onClick={() => setShowBanModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="mb-4">
              <p className="text-gray-600 mb-3">
                Please provide a reason for banning <span className="font-medium">{targetUser.username}</span>:
              </p>
              
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for banning
              </label>
              <select
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select a reason...</option>
                <option value="inappropriate_behavior">Inappropriate behavior</option>
                <option value="spam">Spam</option>
                <option value="harassment">Harassment</option>
                <option value="violation_of_terms">Violation of terms of service</option>
                <option value="other">Other</option>
              </select>
              
              {banReason === 'other' && (
                <div className="mt-3">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Please specify the reason
                  </label>
                  <textarea
                    value={banReason}
                    onChange={(e) => setBanReason(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows="2"
                    placeholder="Please provide details..."
                  />
                </div>
              )}
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowBanModal(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleBanUser}
                disabled={!banReason.trim()}
                className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                <Ban className="h-4 w-4 mr-2" />
                Ban User
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default UserManagement;
