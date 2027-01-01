import client from 'api/client';
import { mapList, mapMenuItem, mapRestaurant } from 'api/mappers';

const mapRestaurants = mapList(mapRestaurant);
const mapMenuItems = mapList(mapMenuItem);

export const categoryService = {
  list: () => client.get('/categories')
};

export const restaurantService = {
  async list(params) {
    return mapRestaurants(await client.get('/restaurants', { params }));
  },
  async get(id) {
    return mapRestaurant(await client.get(`/restaurants/${id}`));
  },
  async mine() {
    return mapRestaurant(await client.get('/restaurants/mine'));
  },
  async update(id, body) {
    return mapRestaurant(await client.patch(`/restaurants/${id}`, body));
  },
  async setStatus(id, status) {
    return mapRestaurant(await client.patch(`/restaurants/${id}/status`, { status }));
  },
  remove: (id) => client.delete(`/restaurants/${id}`)
};

export const menuService = {
  async list(restaurantId) {
    return mapMenuItems(await client.get('/menu-items', { params: { restaurant_id: restaurantId } }));
  },
  async create(body) {
    return mapMenuItem(await client.post('/menu-items', body));
  },
  async update(id, body) {
    return mapMenuItem(await client.patch(`/menu-items/${id}`, body));
  },
  remove: (id) => client.delete(`/menu-items/${id}`)
};

export const reviewService = {
  list: (restaurantId) => client.get('/reviews', { params: { restaurant_id: restaurantId } }),
  create: (body) => client.post('/reviews', body),
  reply: (id, reply) => client.patch(`/reviews/${id}`, { reply })
};

export const favoriteService = {
  async list() {
    return mapRestaurants(await client.get('/favorites'));
  },
  add: (restaurantId) => client.post(`/favorites/${restaurantId}`),
  remove: (restaurantId) => client.delete(`/favorites/${restaurantId}`)
};
