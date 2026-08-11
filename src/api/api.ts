import type { User, ChangeRequest, Comment, AuditLog, PermissionMatrix, SLAConfig } from '../context/AppContext';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${url}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.warn(`API call failed for ${url}:`, err);
    return null;
  }
}

export const api = {
  // Health & Auth
  checkHealth: () => fetchJson<{ status: string }>('/health'),
  login: async (identifier: string, password: string) => {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password })
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error || 'Login failed' };
      return data;
    } catch (err: any) {
      return { success: false, error: 'Network error connecting to backend' };
    }
  },

  // Users
  getUsers: () => fetchJson<User[]>('/users'),
  createUser: (user: Omit<User, 'id'>) => 
    fetchJson<User>('/users', {
      method: 'POST',
      body: JSON.stringify(user)
    }),
  updateUserStatus: (id: string, status: 'Active' | 'Inactive') =>
    fetchJson<{ success: boolean }>(`/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    }),
  deleteUser: (id: string) =>
    fetchJson<{ success: boolean }>(`/users/${id}`, {
      method: 'DELETE'
    }),

  // Requests
  getRequests: () => fetchJson<ChangeRequest[]>('/requests'),
  createRequest: (requestData: any) =>
    fetchJson<ChangeRequest>('/requests', {
      method: 'POST',
      body: JSON.stringify(requestData)
    }),

  submitITEvaluation: (requestId: string, evaluation: any) =>
    fetchJson<ChangeRequest>(`/requests/${requestId}/it-evaluation`, {
      method: 'POST',
      body: JSON.stringify(evaluation)
    }),

  submitManagementApproval: (requestId: string, approval: any) =>
    fetchJson<ChangeRequest>(`/requests/${requestId}/management-approval`, {
      method: 'POST',
      body: JSON.stringify(approval)
    }),

  // Comments
  getComments: (requestId?: string) => fetchJson<Comment[]>(requestId ? `/comments/${requestId}` : '/comments/all'),
  addComment: (commentData: { requestId: string; user: string; role: string; content: string; parentId?: string }) =>
    fetchJson<Comment>('/comments', {
      method: 'POST',
      body: JSON.stringify(commentData)
    }),

  // Audit Logs
  getAuditLogs: () => fetchJson<AuditLog[]>('/audit'),

  // Permissions & SLA
  getPermissions: () => fetchJson<PermissionMatrix>('/permissions'),
  updatePermissions: (matrix: PermissionMatrix) =>
    fetchJson<{ success: boolean }>('/permissions', {
      method: 'PUT',
      body: JSON.stringify(matrix)
    }),

  getSLA: () => fetchJson<SLAConfig>('/sla'),
  updateSLA: (sla: SLAConfig) =>
    fetchJson<{ success: boolean }>('/sla', {
      method: 'PUT',
      body: JSON.stringify(sla)
    })
};
