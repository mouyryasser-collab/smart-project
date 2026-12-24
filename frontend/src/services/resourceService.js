import api from './api';

const get = (path) => api.get(path).then((r) => r.data);
const post = (path, body) => api.post(path, body).then((r) => r.data);
const put = (path, body) => api.put(path, body).then((r) => r.data);
const remove = (path) => api.delete(path).then((r) => r.data);

export const deviceService = {
  list: () => get('/devices'),
  create: (body) => post('/devices', body),
  update: (id, body) => put(`/devices/${id}`, body),
  remove: (id) => remove(`/devices/${id}`),
  command: (id, body) => post(`/devices/${id}/command`, body),
};

export const batchService = {
  list: () => get('/batches'),
  create: (body) => post('/batches', body),
  update: (id, body) => put(`/batches/${id}`, body),
  remove: (id) => remove(`/batches/${id}`),
};

export const measurementService = {
  list: (params) => api.get('/measurements', { params }).then((r) => r.data),
  stats: (batchId) => api.get('/measurements/stats', { params: { batchId } }).then((r) => r.data),
};

export const alertService = {
  list: () => get('/alerts'),
  ack: (id) => api.patch(`/alerts/${id}/ack`).then((r) => r.data),
};

export const userService = {
  list: () => get('/users'),
  create: (body) => post('/users', body),
  update: (id, body) => put(`/users/${id}`, body),
  remove: (id) => remove(`/users/${id}`),
};

export const auditService = {
  list: () => get('/audit-logs'),
};
