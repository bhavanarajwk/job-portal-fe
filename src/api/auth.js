import axios from '../lib/axios';

export const authApi = {
  login: (email, password) =>
    axios.post('/auth/login', { email, password }),

  register: (name, email, password, role) =>
    axios.post('/auth/register', { name, email, password, role }),

  forgotPassword: (email) =>
    axios.post('/auth/forgot-password', { email }),

  verifyOtp: (email, otp) =>
    axios.post('/auth/verify-otp', { email, otp }),

  resetPassword: (email, otp, newPassword) =>
    axios.post('/auth/reset-password', { email, otp, new_password: newPassword }),
};
