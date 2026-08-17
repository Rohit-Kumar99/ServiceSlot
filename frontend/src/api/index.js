import api from './client';

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

export const servicesApi = {
  getAll: (params) => api.get('/services', { params }),
  getById: (id) => api.get(`/services/${id}`),
  create: (data) => api.post('/services', data),
  update: (id, data) => api.put(`/services/${id}`, data),
  delete: (id) => api.delete(`/services/${id}`),
};

export const devicesApi = {
  getAll: (params) => api.get('/devices', { params }),
  getById: (id) => api.get(`/devices/${id}`),
  create: (data) => api.post('/devices', data),
  update: (id, data) => api.put(`/devices/${id}`, data),
  delete: (id) => api.delete(`/devices/${id}`),
};

export const appointmentsApi = {
  getAll: (params) => api.get('/appointments', { params }),
  getById: (id) => api.get(`/appointments/${id}`),
  create: (data) => api.post('/appointments', data),
  updateStatus: (id, status) => api.patch(`/appointments/${id}/status`, { status }),
  reschedule: (id, data) => api.patch(`/appointments/${id}/reschedule`, data),
  addNotes: (id, notes) => api.patch(`/appointments/${id}/notes`, { notes }),
  getDashboard: () => api.get('/appointments/dashboard'),
};

export const availabilityApi = {
  get: (params) => api.get('/availability', { params }),
};

export const queueApi = {
  get: () => api.get('/queue'),
  checkIn: (appointmentId) => api.post(`/queue/check-in/${appointmentId}`),
  callNext: () => api.post('/queue/call-next'),
  start: (id) => api.patch(`/queue/${id}/start`),
  complete: (id) => api.patch(`/queue/${id}/complete`),
  skip: (id) => api.patch(`/queue/${id}/skip`),
  recall: (id) => api.patch(`/queue/${id}/recall`),
  getMyPosition: () => api.get('/queue/my-position'),
};

export const customersApi = {
  getAll: (params) => api.get('/customers', { params }),
  getById: (id) => api.get(`/customers/${id}`),
  create: (data) => api.post('/customers', data),
};

export const techniciansApi = {
  getAll: (params) => api.get('/technicians', { params }),
  getById: (id) => api.get(`/technicians/${id}`),
  create: (data) => api.post('/technicians', data),
  update: (id, data) => api.put(`/technicians/${id}`, data),
  getSchedule: (id) => api.get(`/technicians/${id}/schedule`),
  updateSchedule: (id, schedule) => api.put(`/technicians/${id}/schedule`, { schedule }),
  getToday: (id) => api.get(`/technicians/${id}/today`),
  getMyProfile: () => api.get('/technicians/me'),
  getMySchedule: () => api.get('/technicians/me/schedule'),
};

export const usersApi = {
  getAll: (params) => api.get('/users', { params }),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
};
