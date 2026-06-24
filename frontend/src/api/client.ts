const API_BASE = 'http://localhost:4000/api';

let authToken: string | null = null;

export function setToken(token: string | null) {
  authToken = token;
  if (token) {
    localStorage.setItem('awcc_token', token);
  } else {
    localStorage.removeItem('awcc_token');
  }
}

export function getToken(): string | null {
  if (!authToken) {
    authToken = localStorage.getItem('awcc_token');
  }
  return authToken;
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    setToken(null);
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data as T;
}

// Auth
export const api = {
  auth: {
    register: (data: { name: string; email: string; password: string }) =>
      request<{ user: any; token: string }>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (data: { email: string; password: string }) =>
      request<{ user: any; token: string }>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    me: () => request<any>('/auth/me'),
  },

  tasks: {
    getAll: (filters?: Record<string, string>) => {
      const params = new URLSearchParams(filters);
      return request<any[]>(`/tasks?${params}`);
    },
    getToday: () => request<any[]>('/tasks/today'),
    getOverdue: () => request<any[]>('/tasks/overdue'),
    getById: (id: string) => request<any>(`/tasks/${id}`),
    create: (data: { title: string; description?: string; due_date?: string; priority_label?: string }) =>
      request<any>('/tasks', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Record<string, any>) =>
      request<any>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    confirm: (id: string) => request<any>(`/tasks/${id}/confirm`, { method: 'POST' }),
    dismiss: (id: string) => request<any>(`/tasks/${id}/dismiss`, { method: 'POST' }),
    getDuplicates: () => request<{ duplicates: any[]; count: number; threshold: number }>('/tasks/duplicates'),
    merge: (keepId: string, duplicateId: string) => request<any>('/tasks/merge', { method: 'POST', body: JSON.stringify({ keep_id: keepId, duplicate_id: duplicateId }) }),
    extractSandbox: (text: string) => request<any>('/tasks/extract', { method: 'POST', body: JSON.stringify({ text }) }),
  },

  integrations: {
    getStatus: () => request<any[]>('/integrations/status'),
    connect: (provider: string) => request<any>(`/integrations/connect/${provider}`, { method: 'POST' }),
    disconnect: (provider: string) => request<any>(`/integrations/disconnect/${provider}`, { method: 'DELETE' }),
  },

  sync: {
    run: () => request<any[]>('/sync/run', { method: 'POST' }),
    runProvider: (provider: string) => request<any>(`/sync/run/${provider}`, { method: 'POST' }),
  },

  analytics: {
    overview: () => request<any>('/analytics/overview'),
    productivity: () => request<any[]>('/analytics/productivity'),
    workload: () => request<any[]>('/analytics/workload'),
    team: () => request<any>('/analytics/team'),
  },

  brief: {
    daily: () => request<any>('/brief/daily'),
    alerts: () => request<any[]>('/brief/alerts'),
    dismissAlert: (id: string) => request<any>(`/brief/alerts/${id}/dismiss`, { method: 'POST' }),
  },
};
