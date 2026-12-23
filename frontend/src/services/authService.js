import api, { mockEnabled } from './api';
import { mockApi } from './mockApi';

export const login = (body) => mockEnabled ? mockApi.login(body) : api.post('/auth/login', body).then((r) => r.data);
export const getMe = () => mockEnabled ? mockApi.me() : api.get('/auth/me').then((r) => r.data);
