// Centralised API client for FairForce365
// All fetch calls go through here so the base URL is in one place.

const BASE = 'http://localhost:5000/api';

function getToken() {
  return localStorage.getItem('ff365_token');
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  auth = true
): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (netErr: any) {
    throw new Error('Could not connect to backend at http://localhost:5000. Please verify the backend is running.');
  }

  let data: any = {};
  try {
    data = await res.json();
  } catch {
    // Non-JSON response
  }

  if (!res.ok) {
    throw new Error(data.message || (data.errors && data.errors.join(', ')) || `Request failed with status ${res.status}`);
  }

  return data as T;
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<{ token: string; user: any }>('POST', '/auth/login', { email, password }, false),
  me: () => request<any>('GET', '/auth/me'),

  // Employees
  getEmployees: () => request<any[]>('GET', '/employees'),
  getEmployee: (id: string) => request<any>('GET', `/employees/${id}`),
  createEmployee: (data: any) => request<any>('POST', '/employees', data),
  updateEmployee: (id: string, data: any) => request<any>('PUT', `/employees/${id}`, data),
  deleteEmployee: (id: string) => request<any>('DELETE', `/employees/${id}`),
  setEmployeeStatus: (id: string, employmentStatus: string) =>
    request<any>('PATCH', `/employees/${id}/status`, { employmentStatus }),
  resetPassword: (id: string, password: string) =>
    request<any>('PUT', `/employees/${id}/password`, { password }),

  // Shifts
  getMyShifts: (start?: string, end?: string) => {
    const q = start && end ? `?start=${start}&end=${end}` : '';
    return request<any[]>('GET', `/shifts/my${q}`);
  },
  getAllShifts: (params?: { employeeId?: string; start?: string; end?: string }) => {
    const q = params
      ? '?' + Object.entries(params).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`).join('&')
      : '';
    return request<any[]>('GET', `/shifts${q}`);
  },
  createShift: (data: any) => request<any>('POST', '/shifts', data),
  updateShift: (id: string, data: any) => request<any>('PUT', `/shifts/${id}`, data),
  deleteShift: (id: string) => request<any>('DELETE', `/shifts/${id}`),

  // Swaps
  getIncomingSwaps: () => request<any[]>('GET', '/swaps/incoming'),
  getSentSwaps: () => request<any[]>('GET', '/swaps/sent'),
  getAllSwaps: () => request<any[]>('GET', '/swaps'),
  createSwap: (data: any) => request<any>('POST', '/swaps', data),
  respondToSwap: (id: string, action: 'accept' | 'reject') =>
    request<any>('PATCH', `/swaps/${id}/respond`, { action }),
  decideSwap: (id: string, decision: 'approve' | 'cancel', adminNote?: string) =>
    request<any>('PATCH', `/swaps/${id}/decide`, { decision, adminNote }),

  // Leaves
  getMyLeaves: () => request<any[]>('GET', '/leaves/my'),
  getAllLeaves: () => request<any[]>('GET', '/leaves'),
  createLeave: (data: any) => request<any>('POST', '/leaves', data),
  decideLeave: (id: string, decision: 'approve' | 'reject', reviewNote?: string) =>
    request<any>('PATCH', `/leaves/${id}/decide`, { decision, reviewNote }),

  // Notifications
  getNotifications: () => request<any[]>('GET', '/notifications'),
  markRead: (id: string) => request<any>('PATCH', `/notifications/${id}/read`),
  markAllRead: () => request<any>('PATCH', '/notifications/read-all'),

  // Complaints
  getMyComplaints: () => request<any[]>('GET', '/complaints/my'),
  getAllComplaints: () => request<any[]>('GET', '/complaints'),
  createComplaint: (data: any) => request<any>('POST', '/complaints', data),
  updateComplaint: (id: string, data: any) => request<any>('PATCH', `/complaints/${id}`, data),

  // AI & Analytics & Dashboard
  aiAllocate: (data: any) => request<any>('POST', '/ai/allocate', data),
  aiRecommend: (data: any) => request<any>('POST', '/ai/recommend', data),
  getAnalytics: () => request<any>('GET', '/ai/analytics'),
  getDashboardStats: () => request<any>('GET', '/ai/dashboard'),

  // Preferences
  getMyPreferences: () => request<any>('GET', '/employees/preferences/me'),
  updateMyPreferences: (data: any) => request<any>('PUT', '/employees/preferences/me', data),
};
