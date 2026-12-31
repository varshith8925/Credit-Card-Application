import axios from 'axios';
import type { BackendErrorResponse, NormalizedApiError } from '@/types/error';

export function normalizeApiError(error: unknown): NormalizedApiError {
  if (axios.isAxiosError<BackendErrorResponse>(error)) {
    if (!error.response) {
      return {
        status: 0,
        code: 'NETWORK_ERROR',
        message: 'Unable to reach the server. Please check your connection and try again.',
        isNetworkError: true,
      };
    }

    const data = error.response.data;
    return {
      status: error.response.status,
      code: data?.code || 'INTERNAL_SERVER_ERROR',
      message: data?.message || 'An unexpected error occurred.',
      fieldErrors: data?.fieldErrors,
      isNetworkError: false,
    };
  }

  return {
    status: 500,
    code: 'INTERNAL_SERVER_ERROR',
    message: error instanceof Error ? error.message : 'An unexpected error occurred.',
    isNetworkError: false,
  };
}
