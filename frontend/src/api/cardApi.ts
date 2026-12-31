import type { CardResponse, PageResponse, PinStatusResponse } from '@/types/api';
import { apiClient } from './axiosInstance';

export const cardApi = {
  getCards: async (page = 0, size = 10): Promise<PageResponse<CardResponse>> => {
    const { data } = await apiClient.get<PageResponse<CardResponse>>('/cards/me', {
      params: { page, size, sort: 'createdAt,desc' },
    });
    return data;
  },

  getCard: async (cardId: number | string): Promise<CardResponse> => {
    const { data } = await apiClient.get<CardResponse>(`/cards/${cardId}`);
    return data;
  },

  getPinStatus: async (cardId: number | string): Promise<PinStatusResponse> => {
    const { data } = await apiClient.get<PinStatusResponse>(`/cards/${cardId}/pin-status`);
    return data;
  },
};
