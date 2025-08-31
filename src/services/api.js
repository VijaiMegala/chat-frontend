const API_BASE_URL = 'http://localhost:3000/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Helper method to get auth headers
  getAuthHeaders(token) {
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }

  // Generic request method
  async request(endpoint, options = {}) {
    try {
      const url = `${this.baseURL}${endpoint}`;
      const response = await fetch(url, options);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      throw error;
    }
  }

  // Authentication APIs
  async login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
  }

  async register(username, email, password) {
    return this.request('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password }),
    });
  }

  async refreshToken(token) {
    return this.request('/auth/refresh', {
      method: 'POST',
      headers: this.getAuthHeaders(token),
    });
  }

  // User APIs
  async getUserProfile(token) {
    return this.request('/users/profile', {
      headers: this.getAuthHeaders(token),
    });
  }

  async updateUserProfile(token, updates) {
    return this.request('/users/profile', {
      method: 'PUT',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(updates),
    });
  }

  async changePassword(token, currentPassword, newPassword) {
    return this.request('/users/password', {
      method: 'PUT',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }

  async getAllUsers(token, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/users${queryString ? `?${queryString}` : ''}`;
    return this.request(endpoint, {
      headers: this.getAuthHeaders(token),
    });
  }

  async getUserById(token, userId) {
    return this.request(`/users/${userId}`, {
      headers: this.getAuthHeaders(token),
    });
  }

  async banUser(token, userId, banData) {
    return this.request(`/users/${userId}/ban`, {
      method: 'PUT',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(banData),
    });
  }

  async unbanUser(token, userId) {
    return this.request(`/users/${userId}/unban`, {
      method: 'PUT',
      headers: this.getAuthHeaders(token),
    });
  }

  async changeUserRole(token, userId, role) {
    return this.request(`/users/${userId}/role`, {
      method: 'PUT',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ role }),
    });
  }

  async deleteUser(token, userId) {
    return this.request(`/users/${userId}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(token),
    });
  }

  // Channel APIs
  async createChannel(token, channelData) {
    return this.request('/channels', {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(channelData),
    });
  }

  async getUserChannels(token, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/channels${queryString ? `?${queryString}` : ''}`;
    return this.request(endpoint, {
      headers: this.getAuthHeaders(token),
    });
  }

  async getPublicChannels(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/channels/public${queryString ? `?${queryString}` : ''}`;
    return this.request(endpoint);
  }

  async getChannelById(token, channelId) {
    return this.request(`/channels/${channelId}`, {
      headers: this.getAuthHeaders(token),
    });
  }

  async joinChannel(token, channelId) {
    return this.request(`/channels/${channelId}/join`, {
      method: 'POST',
      headers: this.getAuthHeaders(token),
    });
  }

  async leaveChannel(token, channelId) {
    return this.request(`/channels/${channelId}/leave`, {
      method: 'POST',
      headers: this.getAuthHeaders(token),
    });
  }

  async getChannelMembers(token, channelId, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/channels/${channelId}/members${queryString ? `?${queryString}` : ''}`;
    return this.request(endpoint, {
      headers: this.getAuthHeaders(token),
    });
  }

  async updateChannel(token, channelId, updates) {
    return this.request(`/channels/${channelId}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(updates),
    });
  }

  async deleteChannel(token, channelId) {
    return this.request(`/channels/${channelId}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(token),
    });
  }

  async addMemberToChannel(token, channelId, userData) {
    // userData can be either { user_id, role } or { email, role }
    const body = userData.email 
      ? { email: userData.email, role: userData.role || 'member' }
      : { user_id: userData.userId, role: userData.role || 'member' };
    
    return this.request(`/channels/${channelId}/members`, {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(body),
    });
  }

  async removeMemberFromChannel(token, channelId, userId) {
    return this.request(`/channels/${channelId}/members/${userId}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(token),
    });
  }

  async changeMemberRole(token, channelId, userId, role) {
    return this.request(`/channels/${channelId}/members/${userId}/role`, {
      method: 'PUT',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ role }),
    });
  }

  // Message APIs
  async getChannelMessages(token, channelId, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/messages/channel/${channelId}${queryString ? `?${queryString}` : ''}`;
    return this.request(endpoint, {
      headers: this.getAuthHeaders(token),
    });
  }

  async sendMessage(token, channelId, messageData) {
    return this.request(`/messages/channel/${channelId}`, {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(messageData),
    });
  }

  async getMessageById(token, messageId) {
    return this.request(`/messages/${messageId}`, {
      headers: this.getAuthHeaders(token),
    });
  }

  async updateMessage(token, messageId, updates) {
    return this.request(`/messages/${messageId}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(updates),
    });
  }

  async deleteMessage(token, messageId) {
    return this.request(`/messages/${messageId}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(token),
    });
  }

  async flagMessage(token, messageId, reason) {
    return this.request(`/messages/${messageId}/flag`, {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ reason }),
    });
  }

  async getFlaggedMessages(token, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/messages/flagged${queryString ? `?${queryString}` : ''}`;
    return this.request(endpoint, {
      headers: this.getAuthHeaders(token),
    });
  }
}

export default new ApiService();
