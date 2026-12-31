import type { ScoreResponse } from '@/types/api';
import { apiClient } from './axiosInstance';

export const creditScoreApi = {
  getOwnScore: async (): Promise<ScoreResponse> => {
    const { data } = await apiClient.get<ScoreResponse>('/credit-scores/me');
    return data;
  },
};
