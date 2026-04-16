import axios from '../lib/axios';

export const usersApi = {
  getMe: () =>
    axios.get('/users/me'),

  updateMe: (data) =>
    axios.patch('/users/me', data),
};
