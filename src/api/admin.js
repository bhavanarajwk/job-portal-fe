import axios from '../lib/axios';


export const adminApi = {
  getUsers: (page = 1, pageSize = 10) =>
    axios.get(`/admin/users?page=${page}&page_size=${pageSize}`),

  deleteUser: (id) =>
    axios.delete(`/admin/users/${id}`),

  getJobs: (page = 1, pageSize = 10, filters = {}) => {
    const params = new URLSearchParams({ page, page_size: pageSize });
    if (filters.location) params.append('location', filters.location);
    if (filters.company) params.append('company', filters.company);
    return axios.get(`/admin/jobs?${params}`);
  },

  getApplications: (page = 1, pageSize = 10) =>
    axios.get(`/admin/applications?page=${page}&page_size=${pageSize}`),
};
