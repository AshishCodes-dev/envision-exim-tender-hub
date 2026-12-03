import { fallbackApi } from './utils/fallbackStore.js';
import { hasSupabaseClient, supabaseApi } from './utils/supabaseStore.js';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}, cloudFn, localFn) {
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
    const unreachable = err instanceof TypeError || err.message === 'API unavailable';
    if (unreachable && hasSupabaseClient && cloudFn) {
      return cloudFn();
    }
    if (unreachable && localFn) {
      return localFn();
    }
    throw err;
  }
}

export const api = {
  getDashboard: () =>
    request('/dashboard', {}, () => supabaseApi.getDashboard(), () => fallbackApi.getDashboard()),
  getMeta: () =>
    request('/tenders/meta', {}, () => supabaseApi.getMeta(), () => fallbackApi.getMeta()),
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
    return request(
      `/tenders${qs ? `?${qs}` : ''}`,
      {},
      () => supabaseApi.getTenders(params),
      () => fallbackApi.getTenders(params)
    );
  },
  getTender: (idOrCode) =>
    request(
      `/tenders/${idOrCode}`,
      {},
      () => supabaseApi.getTender(idOrCode),
      () => fallbackApi.getTender(idOrCode)
    ),
  createTender: (payload) =>
    request(
      '/tenders',
      { method: 'POST', body: JSON.stringify(payload) },
      () => supabaseApi.createTender(payload),
      () => fallbackApi.createTender(payload)
    ),
  updateTender: (id, payload) =>
    request(
      `/tenders/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      () => supabaseApi.updateTender(id, payload),
      () => fallbackApi.updateTender(id, payload)
    ),
  patchTenderStatus: (id, payload) =>
    request(
      `/tenders/${id}/status`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      () => supabaseApi.patchTenderStatus(id, payload),
      () => fallbackApi.patchTenderStatus(id, payload)
    ),
  deleteTender: (id) =>
    request(
      `/tenders/${id}`,
      { method: 'DELETE' },
      () => supabaseApi.deleteTender(id),
      () => fallbackApi.deleteTender(id)
    ),
  getEmployees: () =>
    request('/employees', {}, () => supabaseApi.getEmployees(), () => fallbackApi.getEmployees()),
  createEmployee: (payload) =>
    request(
      '/employees',
      { method: 'POST', body: JSON.stringify(payload) },
      () => supabaseApi.createEmployee(payload),
      () => fallbackApi.createEmployee(payload)
    ),
  deleteEmployee: (id) =>
    request(
      `/employees/${id}`,
      { method: 'DELETE' },
      () => supabaseApi.deleteEmployee(id),
      () => fallbackApi.deleteEmployee(id)
    ),
  getNotifications: () =>
    request(
      '/notifications',
      {},
      () => supabaseApi.getNotifications(),
      () => fallbackApi.getNotifications()
    ),
  notifyRamSir: (payload) =>
    request(
      '/notifications/ram-sir',
      { method: 'POST', body: JSON.stringify(payload) },
      () => supabaseApi.notifyRamSir(payload),
      () => fallbackApi.notifyRamSir(payload)
    ),
  markNotificationRead: (id) =>
    request(
      `/notifications/${id}/read`,
      { method: 'PATCH' },
      () => supabaseApi.markNotificationRead(id),
      () => fallbackApi.markNotificationRead(id)
    ),
  markAllNotificationsRead: () =>
    request(
      '/notifications/read-all',
      { method: 'PATCH' },
      () => supabaseApi.markAllNotificationsRead(),
      () => fallbackApi.markAllNotificationsRead()
    ),
};
