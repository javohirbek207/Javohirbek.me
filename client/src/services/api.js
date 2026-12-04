const API_BASE = '/api';

class ApiClient {
  getToken() {
    return localStorage.getItem('focusai_token');
  }

  setToken(token) {
    if (token) {
      localStorage.setItem('focusai_token', token);
    } else {
      localStorage.removeItem('focusai_token');
    }
  }

  async request(endpoint, options = {}) {
    const token = this.getToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    };

    const config = {
      ...options,
      headers
    };

    const res = await fetch(`${API_BASE}${endpoint}`, config);
    let data;
    try {
      data = await res.json();
    } catch (e) {
      data = {};
    }

    if (!res.ok) {
      const errorMsg = data.error || data.message || `Xatolik: ${res.status}`;
      throw new Error(errorMsg);
    }

    return data;
  }

  // Auth Endpoints
  async register(email, password, name) {
    const data = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name })
    });
    if (data.token) this.setToken(data.token);
    return data;
  }

  async login(email, password) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    if (data.token) this.setToken(data.token);
    return data;
  }

  async getMe() {
    return this.request('/auth/me');
  }

  async updateProfile(updates) {
    return this.request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  }

  async changePassword(current_password, new_password) {
    return this.request('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify({ current_password, new_password })
    });
  }

  async exportData() {
    return this.request('/auth/export-data');
  }

  async deleteAccount() {
    return this.request('/auth/account', { method: 'DELETE' });
  }

  // Focus Endpoints
  async saveFocusSession(payload) {
    return this.request('/focus/sessions', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async getFocusSessions(limit = 20) {
    return this.request(`/focus/sessions?limit=${limit}`);
  }

  async getFocusStats() {
    return this.request('/focus/stats');
  }

  // Habits Endpoints
  async getHabits() {
    return this.request('/habits');
  }

  async createHabit(habit) {
    return this.request('/habits', {
      method: 'POST',
      body: JSON.stringify(habit)
    });
  }

  async updateHabit(id, updates) {
    return this.request(`/habits/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  }

  async deleteHabit(id) {
    return this.request(`/habits/${id}`, { method: 'DELETE' });
  }

  async toggleHabit(id, date) {
    return this.request(`/habits/${id}/toggle`, {
      method: 'POST',
      body: JSON.stringify({ date })
    });
  }

  // Growth & Goals Endpoints
  async getGoals() {
    return this.request('/growth/goals');
  }

  async createGoal(goal) {
    return this.request('/growth/goals', {
      method: 'POST',
      body: JSON.stringify(goal)
    });
  }

  async deleteGoal(id) {
    return this.request(`/growth/goals/${id}`, { method: 'DELETE' });
  }

  async addMilestone(goalId, title) {
    return this.request(`/growth/goals/${goalId}/milestones`, {
      method: 'POST',
      body: JSON.stringify({ title })
    });
  }

  async toggleMilestone(milestoneId) {
    return this.request(`/growth/milestones/${milestoneId}/toggle`, { method: 'PUT' });
  }

  async getJournal() {
    return this.request('/growth/journal');
  }

  async saveJournalEntry(entry) {
    return this.request('/growth/journal', {
      method: 'POST',
      body: JSON.stringify(entry)
    });
  }

  async getStudyStats() {
    return this.request('/growth/study-stats');
  }

  // Dashboard Stats
  async getDashboardStats() {
    return this.request('/stats/dashboard');
  }

  // AI Endpoints
  async getConversations() {
    return this.request('/ai/conversations');
  }

  async createConversation(title) {
    return this.request('/ai/conversations', {
      method: 'POST',
      body: JSON.stringify({ title })
    });
  }

  async deleteConversation(id) {
    return this.request(`/ai/conversations/${id}`, { method: 'DELETE' });
  }

  async getMessages(conversationId) {
    return this.request(`/ai/conversations/${conversationId}/messages`);
  }

  async getDailyTip() {
    return this.request('/ai/daily-tip');
  }

  async recommendHabit(category) {
    return this.request('/ai/recommend-habit', {
      method: 'POST',
      body: JSON.stringify({ category })
    });
  }

  async analyzeGoal(title) {
    return this.request('/ai/analyze-goal', {
      method: 'POST',
      body: JSON.stringify({ title })
    });
  }

  async recommendRelaxation(state) {
    return this.request('/ai/recommend-relaxation', {
      method: 'POST',
      body: JSON.stringify({ state })
    });
  }

  // SSE Streaming AI Chat
  streamChat({ conversationId, message, onChunk, onDone, onError }) {
    const token = this.getToken();
    const controller = new AbortController();

    fetch(`${API_BASE}/ai/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify({ conversation_id: conversationId, message }),
      signal: controller.signal
    })
      .then(async (response) => {
        if (!response.ok) {
          const err = await response.json().catch(() => ({}));
          throw new Error(err.error || `Xatolik: ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop();

          for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith('data: ')) {
              try {
                const data = JSON.parse(trimmed.slice(6));
                if (data.type === 'start') {
                  // started
                } else if (data.type === 'chunk') {
                  onChunk(data.text);
                } else if (data.type === 'done') {
                  onDone(data.conversationId);
                  return;
                } else if (data.type === 'error') {
                  onError(new Error(data.error));
                  return;
                }
              } catch (e) {}
            }
          }
        }
        onDone(conversationId);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          onError(err);
        }
      });

    return () => controller.abort();
  }
}

export const api = new ApiClient();
