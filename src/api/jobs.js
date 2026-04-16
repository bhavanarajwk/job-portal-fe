import axios from '../lib/axios';

export const jobsApi = {
  getAll: (page = 1, pageSize = 10, filters = {}) => {
    const params = new URLSearchParams({ page, page_size: pageSize });
    if (filters.location) params.append('location', filters.location);
    if (filters.company) params.append('company', filters.company);
    // Some backends support a generic search/title param — send it if provided
    if (filters.title) params.append('title', filters.title);
    return axios.get(`/jobs?${params}`);
  },

  getById: (id) =>
    axios.get(`/jobs/${id}`),

  create: (data) =>
    axios.post('/jobs', data),

  update: (id, data) =>
    axios.put(`/jobs/${id}`, data),

  delete: (id) =>
    axios.delete(`/jobs/${id}`),
};
