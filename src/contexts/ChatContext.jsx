import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';
import apiService from '../services/api';
import websocketService from '../services/websocket';

const ChatContext = createContext();

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

export const ChatProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [channels, setChannels] = useState([]);
  const [currentChannel, setCurrentChannel] = useState(null);
  const [messages, setMessages] = useState({});
  const [users, setUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});
  const [loading, setLoading] = useState(true);
  const [messageLoadingStates, setMessageLoadingStates] = useState({});
  const [messageCache, setMessageCache] = useState({});
  const [wsConnected, setWsConnected] = useState(false);

  // Initialize WebSocket connection
  useEffect(() => {
    if (token && user) {
      websocketService.connect(token);
      setupSocketListeners();
      fetchInitialData();
    }

    return () => {
      websocketService.disconnect();
    };
  }, [token, user]);

  const setupSocketListeners = () => {
    websocketService.on('connected', () => {
      console.log('✅ WebSocket: Connected to chat server');
      setWsConnected(true);
      
      // Auto-join current channel if connected
      if (currentChannel?.id) {
        console.log(`🔄 WebSocket: Auto-joining channel ${currentChannel.id}`);
        websocketService.joinChannel(currentChannel.id);
      }
    });

    websocketService.on('disconnected', () => {
      console.log('❌ WebSocket: Disconnected from chat server');
      setWsConnected(false);
      
      // Auto-reconnect after 3 seconds
      setTimeout(() => {
        if (token && user) {
          console.log('🔄 WebSocket: Attempting to reconnect...');
          websocketService.connect(token);
        }
      }, 3000);
    });

    websocketService.on('error', (error) => {
      console.error('❌ WebSocket error:', error);
      setWsConnected(false);
    });

    // Message events
    websocketService.on('message_received', (data) => {
      console.log('🔄 WebSocket: New message received:', data);
      
      // Check if message already exists to prevent duplicates
      const existingMessage = messages[data.channelId]?.find(m => m.id === data.message.id);
      if (!existingMessage) {
        addMessageToChannel(data.channelId, data.message);
        
        // Auto-scroll to bottom if user is in the current channel
        if (currentChannel?.id === data.channelId) {
          // Trigger scroll to bottom in ChatInterface
          setTimeout(() => {
            const event = new CustomEvent('scrollToBottom');
            window.dispatchEvent(event);
          }, 100);
        }
      } else {
        console.log('🔄 WebSocket: Message already exists, skipping duplicate:', data.message.id);
      }
    });

    websocketService.on('message_updated', (data) => {
      console.log('🔄 WebSocket: Message updated:', data.message.id);
      updateMessageInChannel(data.message.channel_id, data.message);
    });

    websocketService.on('message_deleted', (data) => {
      console.log('🔄 WebSocket: Message deleted:', data.messageId);
      removeMessageFromChannel(data.messageId);
    });

    // Channel events
    websocketService.on('channel_joined', (data) => {
      console.log('Joined channel:', data.channelId);
    });

    websocketService.on('channel_updated', (data) => {
      updateChannelInState(data.channel);
    });

    websocketService.on('channel_deleted', (data) => {
      removeChannel(data.channelId);
    });

    websocketService.on('public_channel_created', (data) => {
      addChannel(data.channel);
    });

    // User events
    websocketService.on('user_joined_channel', (data) => {
      console.log('🔄 WebSocket: User joined channel:', data.username);
      // Refresh channel members if we're in that channel
      if (currentChannel?.id === data.channelId) {
        setTimeout(() => {
          getChannelMembers(currentChannel.id);
        }, 500);
      }
    });

    websocketService.on('user_left_channel', (data) => {
      console.log('🔄 WebSocket: User left channel:', data.username);
      // Refresh channel members if we're in that channel
      if (currentChannel?.id === data.channelId) {
        setTimeout(() => {
          getChannelMembers(currentChannel.id);
        }, 500);
      }
    });

    websocketService.on('user_online', (data) => {
      updateUserStatus(data.userId, true);
    });

    websocketService.on('user_offline', (data) => {
      updateUserStatus(data.userId, false);
    });

    // Typing events
    websocketService.on('user_typing', (data) => {
      setTypingUsers(prev => ({
        ...prev,
        [data.channelId]: [...(prev[data.channelId] || []).filter(u => u !== data.username), data.username]
      }));
    });

    websocketService.on('user_stopped_typing', (data) => {
      setTypingUsers(prev => ({
        ...prev,
        [data.channelId]: (prev[data.channelId] || []).filter(u => u !== data.username)
      }));
    });
  };

  const fetchInitialData = async () => {
    try {
      await Promise.all([
        fetchChannels(),
        fetchUsers(),
      ]);
    } catch (error) {
      console.error('Error fetching initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchChannels = async () => {
    try {
      const data = await apiService.getUserChannels(token);
      setChannels(data.channels || []);
    } catch (error) {
      console.error('Error fetching channels:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const data = await apiService.getAllUsers(token);
      setUsers(data.users || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchChannelMessages = async (channelId, page = 1, limit = 50) => {
    // Check if we're already loading messages for this channel
    if (messageLoadingStates[channelId]) {
      console.log(`Already loading messages for channel ${channelId}, skipping...`);
      return [];
    }

    // Check if we have cached messages for this channel
    const cacheKey = `${channelId}_${page}_${limit}`;
    const cachedData = messageCache[cacheKey];
    
    if (cachedData && messages[channelId]?.length > 0) {
      const cacheAge = Date.now() - cachedData.timestamp;
      const cacheValidFor = 2 * 60 * 1000; // 2 minutes
      
      if (cacheAge < cacheValidFor) {
        console.log(`Using cached messages for channel ${channelId} (age: ${Math.round(cacheAge/1000)}s)`);
        return messages[channelId];
      } else {
        console.log(`Cache expired for channel ${channelId}, fetching fresh data`);
      }
    }

    // Set loading state for this channel
    setMessageLoadingStates(prev => ({ ...prev, [channelId]: true }));
    
    console.log(`🔄 WebSocket: Fetching messages for channel ${channelId} (page: ${page}, limit: ${limit})`);

    try {
      // Use WebSocket to get message history instead of REST API
      return new Promise((resolve) => {
        // Set up one-time listener for message history response
        const handleMessageHistory = (data) => {
          if (data.channelId === channelId) {
            const newMessages = data.messages || [];
            
            // Sort messages by creation time (oldest first) and update messages state
            const sortedMessages = newMessages.sort((a, b) => 
              new Date(a.created_at) - new Date(b.created_at)
            );
            
            setMessages(prev => ({
              ...prev,
              [channelId]: sortedMessages
            }));

            // Cache the result
            setMessageCache(prev => ({
              ...prev,
              [cacheKey]: {
                messages: newMessages,
                timestamp: Date.now(),
                page,
                limit
              }
            }));

            console.log(`✅ Successfully fetched ${newMessages.length} messages for channel ${channelId} via WebSocket`);
            
            // Clean up listener
            websocketService.off('message_history', handleMessageHistory);
            resolve(newMessages);
          }
        };

        // Listen for message history response
        websocketService.on('message_history', handleMessageHistory);
        
        // Request message history via WebSocket
        websocketService.getMessageHistory(channelId, page, limit);
        
        // Set a timeout in case WebSocket doesn't respond
        setTimeout(() => {
          websocketService.off('message_history', handleMessageHistory);
          console.warn(`⚠️ WebSocket timeout for channel ${channelId}, falling back to REST API`);
          
          // Fallback to REST API if WebSocket doesn't respond
          apiService.getChannelMessages(token, channelId, { page, limit })
            .then(data => {
              const newMessages = data.messages || [];
              const sortedMessages = newMessages.sort((a, b) => 
                new Date(a.created_at) - new Date(b.created_at)
              );
              
              setMessages(prev => ({
                ...prev,
                [channelId]: sortedMessages
              }));

              setMessageCache(prev => ({
                ...prev,
                [cacheKey]: {
                  messages: newMessages,
                  timestamp: Date.now(),
                  page,
                  limit
                }
              }));

              console.log(`✅ Fallback: Successfully fetched ${newMessages.length} messages for channel ${channelId} via REST API`);
              resolve(newMessages);
            })
            .catch(error => {
              console.error(`❌ Fallback: Error fetching messages for channel ${channelId}:`, error);
              resolve([]);
            })
            .finally(() => {
              setMessageLoadingStates(prev => ({ ...prev, [channelId]: false }));
            });
        }, 5000); // 5 second timeout
      });
    } catch (error) {
      console.error(`❌ Error in fetchChannelMessages for channel ${channelId}:`, error);
      setMessageLoadingStates(prev => ({ ...prev, [channelId]: false }));
      return [];
    }
  };

  const createChannel = async (channelData) => {
    try {
      const data = await apiService.createChannel(token, channelData);
      addChannel(data.channel);
      return { success: true, channel: data.channel };
    } catch (error) {
      console.error('Error creating channel:', error);
      return { success: false, error: error.message || 'Failed to create channel' };
    }
  };

  const joinChannel = async (channelId) => {
    try {
      const data = await apiService.joinChannel(token, channelId);
      addChannel(data.channel);
      return { success: true };
    } catch (error) {
      console.error('Error joining channel:', error);
      return { success: false, error: error.message || 'Failed to join channel' };
    }
  };

  const sendMessage = async (channelId, content, replyTo = null) => {
    try {
      // Use WebSocket to send message instead of REST API
      return new Promise((resolve) => {
        // Generate a temporary ID to track this message
        const tempMessageId = `temp_${Date.now()}_${Math.random()}`;
        let messageSent = false;
        
        // Set up one-time listener for message response
        const handleMessageResponse = (data) => {
          if (data.channelId === channelId && !messageSent) {
            messageSent = true;
            console.log('✅ Message sent successfully via WebSocket');
            // Clean up listener
            websocketService.off('message_received', handleMessageResponse);
            resolve({ success: true, message: data.message });
          }
        };

        // Listen for message response (the message will be added via the message_received event)
        websocketService.on('message_received', handleMessageResponse);
        
        // Send message via WebSocket
        websocketService.sendMessage(channelId, content, replyTo);
        
        // Set a timeout in case WebSocket doesn't respond
        setTimeout(() => {
          if (!messageSent) {
            websocketService.off('message_received', handleMessageResponse);
            console.warn(`⚠️ WebSocket timeout for sending message, falling back to REST API`);
            
            // Fallback to REST API if WebSocket doesn't respond
            apiService.sendMessage(token, channelId, { content, reply_to: replyTo || '' })
              .then(data => {
                // Don't add message here since it will come via WebSocket
                console.log('✅ Fallback: Message sent successfully via REST API');
                resolve({ success: true, message: data.data });
              })
              .catch(error => {
                console.error('❌ Fallback: Error sending message:', error);
                resolve({ success: false, error: error.message || 'Failed to send message' });
              });
          }
        }, 3000); // 3 second timeout
      });
    } catch (error) {
      console.error('Error in sendMessage:', error);
      return { success: false, error: error.message || 'Failed to send message' };
    }
  };

  const searchMessages = async (channelId, query, page = 1, limit = 50) => {
    try {
      // Use WebSocket to search messages instead of REST API
      return new Promise((resolve) => {
        // Set up one-time listener for search results
        const handleSearchResults = (data) => {
          if (data.channelId === channelId) {
            console.log('✅ Message search completed successfully via WebSocket');
            // Clean up listener
            websocketService.off('search_results', handleSearchResults);
            resolve({ success: true, messages: data.messages, pagination: data.pagination });
          }
        };

        // Listen for search results
        websocketService.on('search_results', handleSearchResults);
        
        // Search messages via WebSocket
        websocketService.searchMessages(channelId, query, page, limit);
        
        // Set a timeout in case WebSocket doesn't respond
        setTimeout(() => {
          websocketService.off('search_results', handleSearchResults);
          console.warn(`⚠️ WebSocket timeout for searching messages, falling back to REST API`);
          
          // Fallback to REST API if WebSocket doesn't respond
          // Note: You might need to implement search in your REST API
          resolve({ success: false, error: 'Search not available via REST API fallback' });
        }, 5000); // 5 second timeout
      });
    } catch (error) {
      console.error('Error in searchMessages:', error);
      return { success: false, error: error.message || 'Failed to search messages' };
    }
  };

  const flagMessage = async (messageId, reason) => {
    try {
      // Use WebSocket to flag message instead of REST API
      return new Promise((resolve) => {
        // Set up one-time listener for flag response
        const handleFlagResponse = (data) => {
          if (data.message.id === messageId) {
            console.log('✅ Message flagged successfully via WebSocket');
            // Clean up listener
            websocketService.off('message_flagged_success', handleFlagResponse);
            resolve({ success: true });
          }
        };

        // Listen for flag success response
        websocketService.on('message_flagged_success', handleFlagResponse);
        
        // Flag message via WebSocket
        websocketService.flagMessage(messageId, reason);
        
        // Set a timeout in case WebSocket doesn't respond
        setTimeout(() => {
          websocketService.off('message_flagged_success', handleFlagResponse);
          console.warn(`⚠️ WebSocket timeout for flagging message, falling back to REST API`);
          
          // Fallback to REST API if WebSocket doesn't respond
          apiService.flagMessage(token, messageId, reason)
            .then(() => {
              console.log('✅ Fallback: Message flagged successfully via REST API');
              resolve({ success: true });
            })
            .catch(error => {
              console.error('❌ Fallback: Error flagging message:', error);
              resolve({ success: false, error: error.message || 'Failed to flag message' });
            });
        }, 3000); // 3 second timeout
      });
    } catch (error) {
      console.error('Error in flagMessage:', error);
      return { success: false, error: error.message || 'Failed to flag message' };
    }
  };

  const updateMessage = async (messageId, content) => {
    try {
      // Use WebSocket to update message instead of REST API
      return new Promise((resolve) => {
        // Set up one-time listener for message update response
        const handleMessageUpdate = (data) => {
          if (data.message.id === messageId) {
            console.log('✅ Message updated successfully via WebSocket');
            // Clean up listener
            websocketService.off('message_updated', handleMessageUpdate);
            resolve({ success: true, message: data.message });
          }
        };

        // Listen for message update response
        websocketService.on('message_updated', handleMessageUpdate);
        
        // Update message via WebSocket
        websocketService.updateMessage(messageId, content);
        
        // Set a timeout in case WebSocket doesn't respond
        setTimeout(() => {
          websocketService.off('message_updated', handleMessageUpdate);
          console.warn(`⚠️ WebSocket timeout for updating message, falling back to REST API`);
          
          // Fallback to REST API if WebSocket doesn't respond
          apiService.updateMessage(token, messageId, { content })
            .then(data => {
              updateMessageInChannel(data.data.channel_id, data.data);
              console.log('✅ Fallback: Message updated successfully via REST API');
              resolve({ success: true, message: data.data });
            })
            .catch(error => {
              console.error('❌ Fallback: Error updating message:', error);
              resolve({ success: false, error: error.message || 'Failed to update message' });
            });
        }, 3000); // 3 second timeout
      });
    } catch (error) {
      console.error('Error in updateMessage:', error);
      return { success: false, error: error.message || 'Failed to update message' };
    }
  };

  const deleteMessage = async (messageId) => {
    try {
      // Use WebSocket to delete message instead of REST API
      return new Promise((resolve) => {
        // Set up one-time listener for message deletion response
        const handleMessageDelete = (data) => {
          if (data.messageId === messageId) {
            console.log('✅ Message deleted successfully via WebSocket');
            // Clean up listener
            websocketService.off('message_deleted', handleMessageDelete);
            resolve({ success: true });
          }
        };

        // Listen for message deletion response
        websocketService.on('message_deleted', handleMessageDelete);
        
        // Delete message via WebSocket
        websocketService.deleteMessage(messageId);
        
        // Set a timeout in case WebSocket doesn't respond
        setTimeout(() => {
          websocketService.off('message_deleted', handleMessageDelete);
          console.warn(`⚠️ WebSocket timeout for deleting message, falling back to REST API`);
          
          // Fallback to REST API if WebSocket doesn't respond
          apiService.deleteMessage(token, messageId)
            .then(() => {
              removeMessageFromChannel(messageId);
              console.log('✅ Fallback: Message deleted successfully via REST API');
              resolve({ success: true });
            })
            .catch(error => {
              console.error('❌ Fallback: Error deleting message:', error);
              resolve({ success: false, error: error.message || 'Failed to delete message' });
            });
        }, 3000); // 3 second timeout
      });
    } catch (error) {
      console.error('Error in deleteMessage:', error);
      return { success: false, error: error.message || 'Failed to delete message' };
    }
  };

  const leaveChannel = async (channelId) => {
    try {
      await apiService.leaveChannel(token, channelId);
      removeChannel(channelId);
      return { success: true };
    } catch (error) {
      console.error('Error leaving channel:', error);
      return { success: false, error: error.message || 'Failed to leave channel' };
    }
  };

  const updateChannel = async (channelId, updates) => {
    try {
      const data = await apiService.updateChannel(token, channelId, updates);
      updateChannelInState(data.channel);
      return { success: true, channel: data.channel };
    } catch (error) {
      console.error('Error updating channel:', error);
      return { success: false, error: error.message || 'Failed to update channel' };
    }
  };

  const deleteChannel = async (channelId) => {
    try {
      await apiService.deleteChannel(token, channelId);
      removeChannel(channelId);
      return { success: true };
    } catch (error) {
      console.error('Error deleting channel:', error);
      return { success: false, error: error.message || 'Failed to delete channel' };
    }
  };

  const getChannelMembers = async (channelId, params = {}) => {
    try {
      const data = await apiService.getChannelMembers(token, channelId, params);
      return { success: true, members: data.members || [] };
    } catch (error) {
      console.error('Error fetching channel members:', error);
      return { success: false, error: error.message || 'Failed to fetch channel members' };
    }
  };

  const updateUserRole = async (userId, role) => {
    try {
      const data = await apiService.changeUserRole(token, userId, role);
      return { success: true, user: data.user };
    } catch (error) {
      console.error('Error updating user role:', error);
      return { success: false, error: error.message || 'Failed to update user role' };
    }
  };

  const banUser = async (userId, banData) => {
    try {
      const data = await apiService.banUser(token, userId, banData);
      return { success: true, user: data.user };
    } catch (error) {
      console.error('Error banning user:', error);
      return { success: false, error: error.message || 'Failed to ban user' };
    }
  };

  const unbanUser = async (userId) => {
    try {
      const data = await apiService.unbanUser(token, userId);
      return { success: true, user: data.user };
    } catch (error) {
      console.error('Error unbanning user:', error);
      return { success: false, error: error.message || 'Failed to unban user' };
    }
  };

  const deleteUser = async (userId) => {
    try {
      await apiService.deleteUser(token, userId);
      return { success: true };
    } catch (error) {
      console.error('Error deleting user:', error);
      return { success: false, error: error.message || 'Failed to delete user' };
    }
  };

  const addMemberToChannel = async (channelId, userData) => {
    try {
      const data = await apiService.addMemberToChannel(token, channelId, userData);
      return { success: true, member: data.member };
    } catch (error) {
      console.error('Error adding member:', error);
      return { success: false, error: error.message || 'Failed to add member' };
    }
  };

  const removeMemberFromChannel = async (channelId, userId) => {
    try {
      await apiService.removeMemberFromChannel(token, channelId, userId);
      return { success: true };
    } catch (error) {
      console.error('Error removing member:', error);
      return { success: false, error: error.message || 'Failed to remove member' };
    }
  };

  const changeMemberRole = async (channelId, userId, role) => {
    try {
      const data = await apiService.changeMemberRole(token, channelId, userId, role);
      return { success: true, member: data.member };
    } catch (error) {
      console.error('Error changing member role:', error);
      return { success: false, error: error.message || 'Failed to change member role' };
    }
  };

  const startTyping = (channelId) => {
    websocketService.startTyping(channelId);
  };

  const stopTyping = (channelId) => {
    websocketService.stopTyping(channelId);
  };

  // Helper functions
  const addChannel = (channel) => {
    setChannels(prev => {
      const exists = prev.find(c => c.id === channel.id);
      if (exists) return prev;
      return [...prev, channel];
    });
  };

  const updateChannelInState = (channel) => {
    setChannels(prev => prev.map(c => c.id === channel.id ? channel : c));
  };

  const removeChannel = (channelId) => {
    setChannels(prev => prev.filter(c => c.id !== channelId));
    if (currentChannel?.id === channelId) {
      setCurrentChannel(null);
    }
  };

  const addMessageToChannel = (channelId, message) => {
    setMessages(prev => {
      const currentMessages = prev[channelId] || [];
      
      // Check if message already exists to prevent duplicates
      const messageExists = currentMessages.some(m => m.id === message.id);
      if (messageExists) {
        console.log(`⚠️ Message ${message.id} already exists in channel ${channelId}, skipping duplicate`);
        return prev; // Return unchanged state
      }
      
      const newMessages = [...currentMessages, message];
      
      // Sort messages by creation time (oldest first)
      const sortedMessages = newMessages.sort((a, b) => 
        new Date(a.created_at) - new Date(b.created_at)
      );
      
      console.log(`✅ Added message ${message.id} to channel ${channelId}, total messages: ${sortedMessages.length}`);
      
      return {
        ...prev,
        [channelId]: sortedMessages
      };
    });
  };

  const updateMessageInChannel = (channelId, message) => {
    setMessages(prev => {
      const updatedMessages = (prev[channelId] || []).map(m => 
        m.id === message.id ? message : m
      );
      
      // Sort messages by creation time (oldest first)
      const sortedMessages = updatedMessages.sort((a, b) => 
        new Date(a.created_at) - new Date(b.created_at)
      );
      
      return {
        ...prev,
        [channelId]: sortedMessages
      };
    });
  };

  const removeMessageFromChannel = (messageId) => {
    setMessages(prev => {
      const newMessages = { ...prev };
      Object.keys(newMessages).forEach(channelId => {
        newMessages[channelId] = newMessages[channelId].filter(m => m.id !== messageId);
      });
      return newMessages;
    });
  };

  const updateUserStatus = (userId, isOnline) => {
    setUsers(prev => prev.map(user => 
      user.id === userId ? { ...user, is_online: isOnline } : user
    ));
  };

  // Cache management functions
  const clearMessageCache = (channelId = null) => {
    if (channelId) {
      // Clear cache for specific channel
      setMessageCache(prev => {
        const newCache = { ...prev };
        Object.keys(newCache).forEach(key => {
          if (key.startsWith(`${channelId}_`)) {
            delete newCache[key];
          }
        });
        return newCache;
      });
    } else {
      // Clear all cache
      setMessageCache({});
    }
  };

  const invalidateChannelCache = (channelId) => {
    clearMessageCache(channelId);
    // Also clear messages for this channel to force refresh
    setMessages(prev => {
      const newMessages = { ...prev };
      delete newMessages[channelId];
      return newMessages;
    });
  };

  // Prefetch messages for a channel (useful when hovering over channel list)
  const switchChannel = (channel) => {
    // Leave current channel if exists
    if (currentChannel?.id && wsConnected) {
      console.log(`🔄 WebSocket: Leaving channel ${currentChannel.id}`);
      websocketService.leaveChannel(currentChannel.id);
    }
    
    // Set new channel
    setCurrentChannel(channel);
    
    // Join new channel if exists and WebSocket is connected
    if (channel?.id && wsConnected) {
      console.log(`🔄 WebSocket: Joining new channel ${channel.id}`);
      websocketService.joinChannel(channel.id);
    }
  };

  const prefetchChannelMessages = async (channelId) => {
    if (!messageLoadingStates[channelId] && !messages[channelId]?.length) {
      console.log(`Prefetching messages for channel ${channelId}`);
      fetchChannelMessages(channelId);
    }
  };

  // Clean up expired cache entries (older than 5 minutes)
  const cleanupExpiredCache = () => {
    const now = Date.now();
    const fiveMinutes = 5 * 60 * 1000;
    
    setMessageCache(prev => {
      const newCache = { ...prev };
      Object.keys(newCache).forEach(key => {
        if (now - newCache[key].timestamp > fiveMinutes) {
          delete newCache[key];
        }
      });
      return newCache;
    });
  };

  // Set up cache cleanup interval
  useEffect(() => {
    const cleanupInterval = setInterval(cleanupExpiredCache, 60000); // Clean up every minute
    return () => clearInterval(cleanupInterval);
  }, []);

  const value = {
    channels,
    currentChannel,
    messages,
    users,
    typingUsers,
    loading,
    messageLoadingStates,
    wsConnected,
    setCurrentChannel,
    switchChannel,
    fetchChannelMessages,
    createChannel,
    joinChannel,
    leaveChannel,
    updateChannel,
    deleteChannel,
    getChannelMembers,
    addMemberToChannel,
    removeMemberFromChannel,
    changeMemberRole,
    updateUserRole,
    banUser,
    unbanUser,
    deleteUser,
    sendMessage,
    searchMessages,
    updateMessage,
    deleteMessage,
    flagMessage,
    startTyping,
    stopTyping,
    clearMessageCache,
    invalidateChannelCache,
    prefetchChannelMessages,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};
