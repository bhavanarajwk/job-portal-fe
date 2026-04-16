import axios from '../lib/axios';

export const applicationsApi = {
  apply: (jobId, formData) =>
    axios.post(`/jobs/${jobId}/apply`, formData),

  getMine: (page = 1, pageSize = 10) =>
    axios.get(`/applications?page=${page}&page_size=${pageSize}`),

  getByJob: (jobId, page = 1, pageSize = 10) =>
    axios.get(`/applications/job/${jobId}?page=${page}&page_size=${pageSize}`),

  updateStatus: (applicationId, status) =>
    axios.patch(`/applications/${applicationId}/status`, { status }),
};
