export const API_BASE_URL = 'http://localhost:8081/api/v1';

export const ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  
  // Jobs
  JOBS: '/jobs',
  JOB_BY_ID: (id) => `/jobs/${id}`,
  APPLY_JOB: (id) => `/jobs/${id}/apply`,
  
  // Applications
  MY_APPLICATIONS: '/applications',
  JOB_APPLICANTS: (id) => `/applications/job/${id}`,
  UPDATE_APPLICATION_STATUS: (id) => `/applications/${id}/status`,
  
  // Admin
  ADMIN_USERS: '/admin/users',
  ADMIN_DELETE_USER: (id) => `/admin/users/${id}`,
  ADMIN_JOBS: '/admin/jobs',
  ADMIN_APPLICATIONS: '/admin/applications',
};

export const ROLES = {
  ADMIN: 'ADMIN',
  RECRUITER: 'RECRUITER',
  CANDIDATE: 'CANDIDATE',
};

export const APPLICATION_STATUS = {
  APPLIED: 'APPLIED',
  REVIEWED: 'REVIEWED',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
};
