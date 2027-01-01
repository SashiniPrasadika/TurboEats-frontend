import client from 'api/client';
import { mapList, mapUser } from 'api/mappers';

export const userService = {
  async list(params) {
    return mapList(mapUser)(await client.get('/user', { params }));
  },
  async update(id, body) {
    return mapUser(await client.patch(`/user/${id}`, body));
  },
  async setStatus(id, status) {
    return mapUser(await client.patch(`/user/${id}/status`, { status }));
  },
  remove: (id) => client.delete(`/user/${id}`)
};

export const addressService = {
  list: () => client.get('/user-address'),
  create: (body) => client.post('/user-address', body),
  update: (id, body) => client.patch(`/user-address/${id}`, body),
  remove: (id) => client.delete(`/user-address/${id}`)
};

export const adminService = {
  promotions: {
    list: () => client.get('/promotions'),
    create: (body) => client.post('/promotions', body),
    update: (id, body) => client.patch(`/promotions/${id}`, body),
    remove: (id) => client.delete(`/promotions/${id}`)
  },
  categories: {
    create: (body) => client.post('/categories', body),
    update: (id, body) => client.patch(`/categories/${id}`, body),
    remove: (id) => client.delete(`/categories/${id}`)
  }
};
