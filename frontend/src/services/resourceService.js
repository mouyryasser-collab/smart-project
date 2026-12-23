import api, { mockEnabled } from './api';
import { mockApi } from './mockApi';

const get = (path, mockKey) => mockEnabled ? mockApi[mockKey]() : api.get(path).then((r) => r.data);
const post = (path, body) => mockEnabled ? Promise.resolve(body) : api.post(path, body).then((r) => r.data);
const put = (path, body) => mockEnabled ? Promise.resolve(body) : api.put(path, body).then((r) => r.data);
const remove = (path) => mockEnabled ? Promise.resolve() : api.delete(path).then((r) => r.data);

export const deviceService = {
  list: () => get('/devices', 'devices'),
  create: (body) => post('/devices', body),
  update: (id, body) => put(`/devices/${id}`, body),
  remove: (id) => remove(`/devices/${id}`),
  command: (id, body) => mockEnabled ? Promise.resolve(body) : api.post(`/devices/${id}/command`, body).then((r) => r.data),
};

export const batchService = {
  list: () => get('/batches', 'batches'),
  create: (body) => post('/batches', body),
  update: (id, body) => put(`/batches/${id}`, body),
  remove: (id) => remove(`/batches/${id}`),
};

export const measurementService = {
  list: (params) => mockEnabled ? mockApi.measurements() : api.get('/measurements', { params }).then((r) => r.data),
  stats: (batchId) => mockEnabled
    ? Promise.resolve({ avgTemp: 5.2, minTemp: 2.1, maxTemp: 8.4, avgHum: 58.3, count: 48 })
    : api.get('/measurements/stats', { params: { batchId } }).then((r) => r.data),
};

export const alertService = {
  list: () => get('/alerts', 'alerts'),
  ack: (id) => mockEnabled ? Promise.resolve({ _id: id, acknowledged: true }) : api.patch(`/alerts/${id}/ack`).then((r) => r.data),
};

export const userService = {
  list: () => get('/users', 'users'),
  create: (body) => post('/users', body),
  update: (id, body) => put(`/users/${id}`, body),
  remove: (id) => remove(`/users/${id}`),
};

export const auditService = {
  list: () => get('/audit-logs', 'auditLogs'),
};
