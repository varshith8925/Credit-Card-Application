import type { ProfileRequest, ProfileResponse } from '@/types/api';
import { apiClient } from './axiosInstance';

export const customerApi = {
  createProfile: async (payload: ProfileRequest): Promise<ProfileResponse> => {
    const { data } = await apiClient.post<ProfileResponse>('/customers/profile', payload);
    return data;
  },

  getProfile: async (): Promise<ProfileResponse> => {
    const { data } = await apiClient.get<ProfileResponse>('/customers/me');
    return data;
  },

  updateProfile: async (payload: ProfileRequest): Promise<ProfileResponse> => {
    const { data } = await apiClient.put<ProfileResponse>('/customers/me', payload);
    return data;
  },
};
