import client from 'api/client';
import { mapUser } from 'api/mappers';

export const authService = {
  async login(email, password) {
    const data = await client.post('/auth/login', { email, password });
    return { token: data.access_token ?? data.token, user: mapUser(data.user) };
  },
  async register(payload) {
    const data = await client.post('/auth/register', payload);
    return { token: data.access_token ?? data.token, user: mapUser(data.user) };
  },
  async me() {
    return mapUser(await client.get('/auth/me'));
  },
  forgotPassword: (email) => client.post('/auth/forgot-password', { email }),
  changePassword: (current_password, new_password) => client.post('/auth/change-password', { current_password, new_password })
};
