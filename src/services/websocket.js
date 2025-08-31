import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

class WebSocketService {
  constructor() {
    this.socket = null;
    this.eventListeners = new Map();
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
  }

  connect(token) {
    if (this.socket?.connected) {
      console.log('WebSocket already connected');
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      try {
        this.socket = io(import.meta.env.VITE_API_URL || 'http://localhost:3000', {
          auth: {
            token: token
          },
          transports: ['websocket', 'polling'],
          timeout: 10000
        });

        this.socket.on('connect', () => {
          console.log('WebSocket connected');
          this.isConnected = true;
          this.reconnectAttempts = 0;
          
          // Emit connected event for components to listen to
          this.emit('connected');
          
          resolve();
        });

        this.socket.on('disconnect', () => {
          console.log('WebSocket disconnected');
          this.isConnected = false;
          
          // Emit disconnected event for components to listen to
          this.emit('disconnected');
          
          this.attemptReconnect();
        });

        this.socket.on('connect_error', (error) => {
          console.error('WebSocket connection error:', error);
          this.isConnected = false;
          reject(error);
        });

        this.socket.on('error', (error) => {
          console.error('WebSocket error:', error);
          toast.error('WebSocket connection error');
        });

        // Set connection timeout
        setTimeout(() => {
          if (!this.isConnected) {
            reject(new Error('WebSocket connection timeout'));
          }
        }, 10000);

      } catch (error) {
        console.error('Failed to create WebSocket connection:', error);
        reject(error);
      }
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.eventListeners.clear();
    }
  }

  attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
      
      setTimeout(() => {
        if (this.socket && !this.socket.connected) {
          this.socket.connect();
        }
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.error('Max reconnection attempts reached');
      toast.error('WebSocket connection failed. Please refresh the page.');
    }
  }

  joinChannel(channelId) {
    if (this.socket?.connected) {
      this.socket.emit('join_channel', { channelId });
      console.log(`Joined channel: ${channelId}`);
    } else {
      console.warn('WebSocket not connected, cannot join channel');
    }
  }

  leaveChannel(channelId) {
    if (this.socket?.connected) {
      this.socket.emit('leave_channel', { channelId });
      console.log(`Left channel: ${channelId}`);
    } else {
      console.warn('WebSocket not connected, cannot leave channel');
    }
  }

  sendMessage(channelId, content, replyTo = null) {
    if (this.socket?.connected) {
      const messageData = {
        channelId,
        content,
        replyTo
      };
      
      this.socket.emit('send_message', messageData);
      console.log('Message sent via WebSocket:', messageData);
      
      // Return a promise that resolves when message is delivered
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Message delivery timeout'));
        }, 3000);

        this.socket.once('message_delivered', (data) => {
          clearTimeout(timeout);
          resolve(data);
        });

        this.socket.once('message_error', (error) => {
          clearTimeout(timeout);
          reject(error);
        });
      });
    } else {
      return Promise.reject(new Error('WebSocket not connected'));
    }
  }

  getMessageHistory(channelId, limit = 50) {
    if (this.socket?.connected) {
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Message history timeout'));
        }, 5000);

        this.socket.emit('get_message_history', { channelId, limit });
        
        this.socket.once('message_history', (data) => {
          clearTimeout(timeout);
          resolve(data);
        });

        this.socket.once('message_history_error', (error) => {
          clearTimeout(timeout);
          reject(error);
        });
      });
    } else {
      return Promise.reject(new Error('WebSocket not connected'));
    }
  }

  updateMessage(messageId, content) {
    if (this.socket?.connected) {
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Message update timeout'));
        }, 3000);

        this.socket.emit('update_message', { messageId, content });
        
        this.socket.once('message_updated', (data) => {
          clearTimeout(timeout);
          resolve(data);
        });

        this.socket.once('message_update_error', (error) => {
          clearTimeout(timeout);
          reject(error);
        });
      });
    } else {
      return Promise.reject(new Error('WebSocket not connected'));
    }
  }

  deleteMessage(messageId) {
    if (this.socket?.connected) {
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Message deletion timeout'));
        }, 3000);

        this.socket.emit('delete_message', { messageId });
        
        this.socket.once('message_deleted', (data) => {
          clearTimeout(timeout);
          resolve(data);
        });

        this.socket.once('message_deletion_error', (error) => {
          clearTimeout(timeout);
          reject(error);
        });
      });
    } else {
      return Promise.reject(new Error('WebSocket not connected'));
    }
  }

  flagMessage(messageId, reason) {
    if (this.socket?.connected) {
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Message flag timeout'));
        }, 3000);

        this.socket.emit('flag_message', { messageId, reason });
        
        this.socket.once('message_flagged', (data) => {
          clearTimeout(timeout);
          resolve(data);
        });

        this.socket.once('message_flag_error', (error) => {
          clearTimeout(timeout);
          reject(error);
        });
      });
    } else {
      return Promise.reject(new Error('WebSocket not connected'));
    }
  }

  searchMessages(channelId, query) {
    if (this.socket?.connected) {
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Message search timeout'));
        }, 5000);

        this.socket.emit('search_messages', { channelId, query });
        
        this.socket.once('search_results', (data) => {
          clearTimeout(timeout);
          resolve(data);
        });

        this.socket.once('search_error', (error) => {
          clearTimeout(timeout);
          reject(error);
        });
      });
    } else {
      return Promise.reject(new Error('WebSocket not connected'));
    }
  }

  startTyping(channelId) {
    if (this.socket?.connected) {
      this.socket.emit('start_typing', { channelId });
      console.log(`Started typing in channel: ${channelId}`);
    } else {
      console.warn('WebSocket not connected, cannot start typing');
    }
  }

  stopTyping(channelId) {
    if (this.socket?.connected) {
      this.socket.emit('stop_typing', { channelId });
      console.log(`Stopped typing in channel: ${channelId}`);
    } else {
      console.warn('WebSocket not connected, cannot stop typing');
    }
  }

  unflagMessage(messageId) {
    if (this.socket?.connected) {
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Message unflag timeout'));
        }, 3000);

        this.socket.emit('unflag_message', { messageId });
        
        this.socket.once('message_unflagged', (data) => {
          clearTimeout(timeout);
          resolve(data);
        });

        this.socket.once('message_unflag_error', (error) => {
          clearTimeout(timeout);
          reject(error);
        });
      });
    } else {
      return Promise.reject(new Error('WebSocket not connected'));
    }
  }

  on(event, callback) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    
    // Prevent duplicate event listeners
    const listeners = this.eventListeners.get(event);
    if (!listeners.includes(callback)) {
      listeners.push(callback);
    }

    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event, callback) {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }

    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  emit(event, data) {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn('WebSocket not connected, cannot emit event:', event);
    }
  }

  get connected() {
    return this.socket?.connected || false;
  }
}

export default new WebSocketService();
