import type {
  ApplicationRequest,
  ApplicationResponse,
  ApplicationStatusResponse,
  PageResponse,
  ScoreResponse,
} from '@/types/api';
import { apiClient } from './axiosInstance';

export const applicationApi = {
  submit: async (payload: ApplicationRequest): Promise<ApplicationResponse> => {
    const { data } = await apiClient.post<ApplicationResponse>('/applications', payload);
    return data;
  },

  getHistory: async (page = 0, size = 10): Promise<PageResponse<ApplicationResponse>> => {
    const { data } = await apiClient.get<PageResponse<ApplicationResponse>>('/applications/me', {
      params: { page, size, sort: 'createdAt,desc' },
    });
    return data;
  },

  getLatest: async (): Promise<ApplicationResponse> => {
    const { data } = await apiClient.get<ApplicationResponse>('/applications/me/latest');
    return data;
  },

  getById: async (applicationId: number | string): Promise<ApplicationResponse> => {
    const { data } = await apiClient.get<ApplicationResponse>(`/applications/${applicationId}`);
    return data;
  },

  getStatus: async (applicationId: number | string): Promise<ApplicationStatusResponse> => {
    const { data } = await apiClient.get<ApplicationStatusResponse>(
      `/applications/${applicationId}/status`,
    );
    return data;
  },

  getCreditScore: async (applicationId: number | string): Promise<ScoreResponse> => {
    const { data } = await apiClient.get<ScoreResponse>(
      `/applications/${applicationId}/credit-score`,
    );
    return data;
  },
};
