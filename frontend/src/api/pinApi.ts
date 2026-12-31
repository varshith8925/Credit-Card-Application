import type { ChangePinRequest, PinChangeResponse } from '@/types/api';
import { apiClient } from './axiosInstance';

export const pinApi = {
  changePin: async (payload: ChangePinRequest): Promise<PinChangeResponse> => {
    const { data } = await apiClient.post<PinChangeResponse>('/cards/change-pin', payload);
    return data;
  },
};
