import React, { useState } from "react";
import { Edit, Trash2, Flag } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useChat } from "../../contexts/ChatContext";
import toast from "react-hot-toast";

const MessageActions = ({ message, onClose, onEdit, onFlag }) => {
  const { user } = useAuth();
  const { updateMessage, deleteMessage, flagMessage } = useChat();
  const [isDeleting, setIsDeleting] = useState(false);

  // Handle both possible ID field names for user and message
  const currentUserId = user?.id || user?._id;
  const messageUserId = message.user_id?.id || message.user_id?._id;

  // Check if user has role field, default to 'user' if not present
  const userRole = user?.role || "user";

  const canEdit =
    currentUserId === messageUserId ||
    userRole === "moderator" ||
    userRole === "admin";
  const canDelete =
    currentUserId === messageUserId ||
    userRole === "moderator" ||
    userRole === "admin";
  const canFlag = currentUserId !== messageUserId; // Can't flag your own messages

  // Check if message is within 5 minutes for editing
  const messageAge = Date.now() - new Date(message.created_at).getTime();
  const canEditTime = messageAge < 5 * 60 * 1000; // 5 minutes

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this message?")) {
      return;
    }

    setIsDeleting(true);
    try {
      const result = await deleteMessage(message.id);
      if (result.success) {
        toast.success("Message deleted successfully");
        onClose();
      } else {
        toast.error(result.error || "Failed to delete message");
      }
    } catch (error) {
      toast.error("Failed to delete message");
    } finally {
      setIsDeleting(false);
    }
  };

  // Handle edit message
  const handleEditMessage = async (newContent) => {
    try {
      const result = await updateMessage(message.id, newContent);
      if (result.success) {
        toast.success("Message updated successfully");
        return result;
      } else {
        toast.error(result.error || "Failed to update message");
        throw new Error(result.error);
      }
    } catch (error) {
      toast.error("Failed to update message");
      throw error;
    }
  };

  // Handle flag message
  const handleFlagMessage = async (reason) => {
    try {
      const result = await flagMessage(message.id, reason);
      if (result.success) {
        toast.success("Message flagged successfully");
        return result;
      } else {
        toast.error(result.error || "Failed to flag message");
        throw new Error(result.error);
      }
    } catch (error) {
      toast.error("Failed to flag message");
      throw error;
    }
  };

  return (
    <div className="absolute top-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-20 min-w-[160px]">
      <div className="p-2">
        {canEdit && (
          <button
            onClick={() => onEdit && onEdit()}
            className="w-full flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors cursor-pointer"
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </button>
        )}

        {canDelete && (
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="w-full flex items-center px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </button>
        )}

        {canFlag && (
          <button
            onClick={() => onFlag && onFlag()}
            className="w-full flex items-center px-3 py-2 text-sm text-yellow-600 hover:bg-yellow-50 rounded-md transition-colors cursor-pointer"
          >
            <Flag className="h-4 w-4 mr-2" />
            Flag
          </button>
        )}

        {!canEdit && !canDelete && !canFlag && (
          <div className="px-3 py-2 text-sm text-gray-500">
            No actions available
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageActions;
