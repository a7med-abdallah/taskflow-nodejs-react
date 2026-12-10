import { http } from '../../shared/api/http';
import type { ApiResponse } from '../../shared/api/types';
import type { AuthSession, User } from '../../stores/authStore';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

// All auth HTTP calls. They return only the `data` part of { status, data }.
export const authApi = {
  async login(payload: LoginPayload) {
    const res = await http.post<ApiResponse<AuthSession>>('/auth/login', payload);
    return res.data.data;
  },

  async register(payload: RegisterPayload) {
    const res = await http.post<ApiResponse<AuthSession>>('/auth/register', payload);
    return res.data.data;
  },

  async logout() {
    const res = await http.post<ApiResponse<{ message: string }>>('/auth/logout');
    return res.data.data;
  },

  async logoutAll() {
    const res = await http.post<ApiResponse<{ message: string }>>('/auth/logout-all');
    return res.data.data;
  },

  async getMe() {
    const res = await http.get<ApiResponse<{ user: User }>>('/auth/me');
    return res.data.data.user;
  },
};
