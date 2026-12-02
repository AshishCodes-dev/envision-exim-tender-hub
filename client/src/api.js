import { fallbackApi } from './utils/fallbackStore.js';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}, fallbackFn) {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error('API unavailable');
    }
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  } catch (err) {
    // Fall back cleanly to local browser persistence only when the backend server is unreachable
    if (fallbackFn && (err instanceof TypeError || err.message === 'API unavailable')) {
      return fallbackFn();
    }
    throw err;
  }
}

export const api = {
  getDashboard: () => request('/dashboard', {}, () => fallbackApi.getDashboard()),
  getMeta: () => request('/tenders/meta', {}, () => fallbackApi.getMeta()),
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
    return request(`/tenders${qs ? `?${qs}` : ''}`, {}, () => fallbackApi.getTenders(params));
  },
  getTender: (idOrCode) =>
    request(`/tenders/${idOrCode}`, {}, () => fallbackApi.getTender(idOrCode)),
  createTender: (payload) =>
    request(
      '/tenders',
      { method: 'POST', body: JSON.stringify(payload) },
      () => fallbackApi.createTender(payload)
    ),
  updateTender: (id, payload) =>
    request(
      `/tenders/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      () => fallbackApi.updateTender(id, payload)
    ),
  patchTenderStatus: (id, payload) =>
    request(
      `/tenders/${id}/status`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      () => fallbackApi.patchTenderStatus(id, payload)
    ),
  deleteTender: (id) =>
    request(`/tenders/${id}`, { method: 'DELETE' }, () => fallbackApi.deleteTender(id)),
  getEmployees: () => request('/employees', {}, () => fallbackApi.getEmployees()),
  createEmployee: (payload) =>
    request(
      '/employees',
      { method: 'POST', body: JSON.stringify(payload) },
      () => fallbackApi.createEmployee(payload)
    ),
  deleteEmployee: (id) =>
    request(`/employees/${id}`, { method: 'DELETE' }, () => fallbackApi.deleteEmployee(id)),
  getNotifications: () => request('/notifications', {}, () => fallbackApi.getNotifications()),
  notifyRamSir: (payload) =>
    request(
      '/notifications/ram-sir',
      { method: 'POST', body: JSON.stringify(payload) },
      () => fallbackApi.notifyRamSir(payload)
    ),
  markNotificationRead: (id) =>
    request(`/notifications/${id}/read`, { method: 'PATCH' }, () => fallbackApi.markNotificationRead(id)),
  markAllNotificationsRead: () =>
    request('/notifications/read-all', { method: 'PATCH' }, () => fallbackApi.markAllNotificationsRead()),
};
