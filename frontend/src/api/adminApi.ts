import type {
  AdminApplicationResponse,
  AdminCardResponse,
  AdminDashboardResponse,
  AuditLogResponse,
  PageResponse,
  ProfileResponse,
  ScoreResponse,
} from '@/types/api';
import type { ApplicationStatus, AuditAction, CardType } from '@/types/enums';
import { apiClient } from './axiosInstance';

export interface AdminApplicationFilters {
  page?: number;
  size?: number;
  status?: ApplicationStatus | '';
  customerId?: number | string;
  from?: string;
  to?: string;
  search?: string;
}

export interface AdminAuditFilters {
  page?: number;
  size?: number;
  action?: AuditAction | '';
  entityType?: string;
  actorId?: number | string;
  from?: string;
  to?: string;
}

export const adminApi = {
  getDashboard: async (): Promise<AdminDashboardResponse> => {
    const { data } = await apiClient.get<AdminDashboardResponse>('/admin/dashboard');
    return data;
  },

  getCustomers: async (
    page = 0,
    size = 10,
    search?: string,
  ): Promise<PageResponse<ProfileResponse>> => {
    const { data } = await apiClient.get<PageResponse<ProfileResponse>>('/admin/customers', {
      params: { page, size, sort: 'createdAt,desc', search: search?.trim() || undefined },
    });
    return data;
  },

  getCustomer: async (customerId: number | string): Promise<ProfileResponse> => {
    const { data } = await apiClient.get<ProfileResponse>(`/admin/customers/${customerId}`);
    return data;
  },

  getCustomerApplications: async (
    customerId: number | string,
    page = 0,
    size = 10,
  ): Promise<PageResponse<AdminApplicationResponse>> => {
    const { data } = await apiClient.get<PageResponse<AdminApplicationResponse>>(
      `/admin/customers/${customerId}/applications`,
      { params: { page, size, sort: 'createdAt,desc' } },
    );
    return data;
  },

  getApplications: async (
    filters: AdminApplicationFilters = {},
  ): Promise<PageResponse<AdminApplicationResponse>> => {
    const { page = 0, size = 10, status, customerId, from, to, search } = filters;
    const { data } = await apiClient.get<PageResponse<AdminApplicationResponse>>(
      '/admin/applications',
      {
        params: {
          page,
          size,
          sort: 'createdAt,desc',
          status: status || undefined,
          customerId: customerId || undefined,
          from: from || undefined,
          to: to || undefined,
          search: search?.trim() || undefined,
        },
      },
    );
    return data;
  },

  getApplication: async (applicationId: number | string): Promise<AdminApplicationResponse> => {
    const { data } = await apiClient.get<AdminApplicationResponse>(
      `/admin/applications/${applicationId}`,
    );
    return data;
  },

  getCreditScores: async (page = 0, size = 10): Promise<PageResponse<ScoreResponse>> => {
    const { data } = await apiClient.get<PageResponse<ScoreResponse>>('/admin/credit-scores', {
      params: { page, size, sort: 'calculatedAt,desc' },
    });
    return data;
  },

  getCards: async (
    page = 0,
    size = 10,
    cardType?: CardType | '',
  ): Promise<PageResponse<AdminCardResponse>> => {
    const { data } = await apiClient.get<PageResponse<AdminCardResponse>>('/admin/cards', {
      params: { page, size, sort: 'createdAt,desc', cardType: cardType || undefined },
    });
    return data;
  },

  getCard: async (cardId: number | string): Promise<AdminCardResponse> => {
    const { data } = await apiClient.get<AdminCardResponse>(`/admin/cards/${cardId}`);
    return data;
  },

  getAuditLogs: async (filters: AdminAuditFilters = {}): Promise<PageResponse<AuditLogResponse>> => {
    const { page = 0, size = 10, action, entityType, actorId, from, to } = filters;
    const { data } = await apiClient.get<PageResponse<AuditLogResponse>>('/admin/audit-logs', {
      params: {
        page,
        size,
        sort: 'timestamp,desc',
        action: action || undefined,
        entityType: entityType?.trim() || undefined,
        actorId: actorId || undefined,
        from: from || undefined,
        to: to || undefined,
      },
    });
    return data;
  },

  getAuditLog: async (auditId: number | string): Promise<AuditLogResponse> => {
    const { data } = await apiClient.get<AuditLogResponse>(`/admin/audit-logs/${auditId}`);
    return data;
  },
};
