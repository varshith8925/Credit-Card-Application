import type {
  AuthResponse,
  LoginRequest,
  RefreshRequest,
  RegisterRequest,
  TokenResponse,
  UserResponse,
} from '@/types/api';
import { apiClient } from './axiosInstance';

export const authApi = {
  register: async (payload: RegisterRequest): Promise<UserResponse> => {
    const { data } = await apiClient.post<UserResponse>('/auth/register', payload);
    return data;
  },

  login: async (payload: LoginRequest): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
    return data;
  },

  refresh: async (payload: RefreshRequest): Promise<TokenResponse> => {
    const { data } = await apiClient.post<TokenResponse>('/auth/refresh', payload);
    return data;
  },

  logout: async (payload: RefreshRequest): Promise<void> => {
    await apiClient.post('/auth/logout', payload);
  },

  me: async (): Promise<UserResponse> => {
    const { data } = await apiClient.get<UserResponse>('/auth/me');
    return data;
  },
};
