const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getHealth: () => request('/health'),
  getDashboard: () => request('/dashboard'),
  getMeta: () => request('/tenders/meta'),
  getTenders: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        if (value.length > 0) query.set(key, value.join(','));
      } else if (value !== undefined && value !== null && value !== '' && value !== 'All') {
        query.set(key, String(value));
      }
    });
    const qs = query.toString();
    return request(`/tenders${qs ? `?${qs}` : ''}`);
  },
  getTender: (idOrCode) => request(`/tenders/${idOrCode}`),
  createTender: (payload) =>
    request('/tenders', { method: 'POST', body: JSON.stringify(payload) }),
  updateTender: (id, payload) =>
    request(`/tenders/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  patchTenderStatus: (id, payload) =>
    request(`/tenders/${id}/status`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteTender: (id) => request(`/tenders/${id}`, { method: 'DELETE' }),
  getEmployees: () => request('/employees'),
  createEmployee: (payload) =>
    request('/employees', { method: 'POST', body: JSON.stringify(payload) }),
  deleteEmployee: (id) => request(`/employees/${id}`, { method: 'DELETE' }),
  getNotifications: () => request('/notifications'),
  notifyRamSir: (payload) =>
    request('/notifications/ram-sir', { method: 'POST', body: JSON.stringify(payload) }),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () => request('/notifications/read-all', { method: 'PATCH' }),
};
