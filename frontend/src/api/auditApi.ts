import type { AuditLogResponse, CustomerDashboardResponse, PageResponse } from '@/types/api';
import { apiClient } from './axiosInstance';

export const auditApi = {
  getOwnLogs: async (page = 0, size = 10): Promise<PageResponse<AuditLogResponse>> => {
    const { data } = await apiClient.get<PageResponse<AuditLogResponse>>('/audit-logs/me', {
      params: { page, size, sort: 'timestamp,desc' },
    });
    return data;
  },
};

export const dashboardApi = {
  getCustomerDashboard: async (): Promise<CustomerDashboardResponse> => {
    const { data } = await apiClient.get<CustomerDashboardResponse>('/dashboard/me');
    return data;
  },
};
