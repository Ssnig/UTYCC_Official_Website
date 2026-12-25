// API client — talks to the Express backend (proxied at /api in dev)

const BASE = '/api';

export class ApiError extends Error {
  status: number;
  data: any;
  constructor(message: string, status: number, data?: any) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const prefix = `${name}=`;
  for (const part of document.cookie.split(';')) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return null;
}

async function ensureCsrfToken(): Promise<string | null> {
  const existing = readCookie('utycc_csrf');
  if (existing) return existing;
  try {
    const res = await fetch(`${BASE}/csrf-token`, { credentials: 'include' });
    const data = await res.json();
    return data?.csrfToken ?? readCookie('utycc_csrf');
  } catch {
    return null;
  }
}

async function request<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const isForm = options.body instanceof FormData;
  const method = (options.method || 'GET').toUpperCase();
  const csrfHeaders: Record<string, string> = {};
  if (MUTATING_METHODS.has(method)) {
    const token = await ensureCsrfToken();
    if (token) csrfHeaders['X-CSRF-Token'] = token;
  }

  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    ...options,
    headers: {
      ...(isForm ? {} : { 'Content-Type': 'application/json' }),
      ...csrfHeaders,
      ...(options.headers || {}),
    },
  });

  let data: any = null;
  try { data = await res.json(); } catch { /* non-JSON */ }

  if (!res.ok) {
    throw new ApiError(data?.error || `Request failed (${res.status})`, res.status, data);
  }
  return data as T;
}

export const api = {
  get: <T = any>(path: string) => request<T>(path),
  post: <T = any>(path: string, body?: any) =>
    request<T>(path, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body ?? {}),
    }),
  put: <T = any>(path: string, body?: any) =>
    request<T>(path, {
      method: 'PUT',
      body: body instanceof FormData ? body : JSON.stringify(body ?? {}),
    }),
  delete: <T = any>(path: string, body?: any) =>
    request<T>(path, { method: 'DELETE', body: body ? JSON.stringify(body) : undefined }),
};

// Public endpoints
export const siteApi = {
  settings: () => api.get('/settings'),
  stats: () => api.get('/stats'),
  meta: () => api.get('/meta'),
  activities: () => api.get('/activities'),
  examResults: (params: Record<string, string>) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/exam-results${qs ? `?${qs}` : ''}`);
  },
  examResultFilters: () => api.get('/exam-results/filters'),
  submitFeedback: (data: { name: string; email: string; comments: string; website?: string }) =>
    api.post('/feedback', data),
};

// Registration endpoints
export const registerApi = {
  verifyNew: (data: any) => api.post('/register/verify-new', data),
  verifyReturning: (data: any) => api.post('/register/verify-returning', data),
  confirmReturningOtp: (data: { challengeId: string; otp: string }) =>
    api.post('/register/verify-returning/confirm', data),
  getDraft: (id: string) => api.get(`/register/draft/${id}`),
  savePersonal: (id: string, formData: FormData) => api.post(`/register/draft/${id}/personal`, formData),
  savePreferences: (id: string, prefs: Record<string, string>) => api.post(`/register/draft/${id}/preferences`, prefs),
  saveAccommodation: (id: string, dormitory: string) => api.post(`/register/draft/${id}/accommodation`, { dormitory }),
  saveHostelPhoto: (id: string, formData: FormData) => api.post(`/register/draft/${id}/hostel-photo`, formData),
  saveDocuments: (id: string, formData: FormData) => api.post(`/register/draft/${id}/documents`, formData),
  uploadReceipt: (id: string, formData: FormData) => api.post(`/register/draft/${id}/payment/receipt`, formData),
  setPaymentChoice: (id: string, choice: string) => api.post(`/register/draft/${id}/payment-choice`, { choice }),
  submit: (id: string) => api.post(`/register/draft/${id}/submit`),
};

// Admin endpoints
export const adminApi = {
  login: (username: string, password: string) => api.post('/admin/auth/login', { username, password }),
  logout: () => api.post('/admin/auth/logout'),
  me: () => api.get('/admin/auth/me'),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post('/admin/auth/change-password', data),
  students: (params: Record<string, string>) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/admin/students${qs ? `?${qs}` : ''}`);
  },
  student: (id: number | string) => api.get(`/admin/students/${id}`),
  createStudent: (formData: FormData) => api.post('/admin/students', formData),
  updateStudent: (id: number | string, formData: FormData) => api.put(`/admin/students/${id}`, formData),
  approveStudents: (ids: number[]) => api.post('/admin/students/approve', { ids }),
  deleteStudents: (ids: number[]) => api.post('/admin/students/delete', { ids }),
  results: (params?: Record<string, string>) => {
    const qs = params ? `?${new URLSearchParams(params)}` : '';
    return api.get(`/admin/results${qs}`);
  },
  uploadResults: (formData: FormData) => api.post('/admin/results', formData),
  updateResult: (id: number | string, data: any) => api.put(`/admin/results/${id}`, data),
  deleteResult: (id: number | string) => api.delete(`/admin/results/${id}`),
  stats: () => api.get('/admin/stats'),
  saveStats: (data: any) => api.put('/admin/stats', data),
  preApproved: (params?: Record<string, string>) => {
    const qs = params ? `?${new URLSearchParams(params)}` : '';
    return api.get(`/admin/pre-approved${qs}`);
  },
  createPreApproved: (data: any) => api.post('/admin/pre-approved', data),
  updatePreApproved: (id: number | string, data: any) => api.put(`/admin/pre-approved/${id}`, data),
  deletePreApproved: (id: number | string) => api.delete(`/admin/pre-approved/${id}`),
  feedback: (q?: string) => api.get(`/admin/feedback${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  replyFeedback: (id: number | string, data: any) => api.post(`/admin/feedback/${id}/reply`, data),
  deleteFeedback: (id: number | string) => api.delete(`/admin/feedback/${id}`),
  activities: () => api.get('/admin/activities'),
  createActivity: (formData: FormData) => api.post('/admin/activities', formData),
  deleteActivity: (id: number | string) => api.delete(`/admin/activities/${id}`),
  settings: () => api.get('/admin/settings'),
  saveSettings: (data: any) => api.put('/admin/settings', data),
  admins: () => api.get('/admin/settings/admins'),
  createAdmin: (data: any) => api.post('/admin/settings/admins', data),
  deleteAdmin: (id: number | string) => api.delete(`/admin/settings/admins/${id}`),
  changes: (since?: string) => api.get(`/admin/changes${since ? `?since=${encodeURIComponent(since)}` : ''}`),
};
