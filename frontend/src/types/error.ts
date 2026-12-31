export type ApiErrorCode =
  | 'EMAIL_ALREADY_EXISTS'
  | 'INVALID_CREDENTIALS'
  | 'TOKEN_EXPIRED'
  | 'TOKEN_INVALID'
  | 'UNAUTHORIZED'
  | 'ACCESS_DENIED'
  | 'USER_NOT_FOUND'
  | 'CUSTOMER_PROFILE_NOT_FOUND'
  | 'CUSTOMER_PROFILE_ALREADY_EXISTS'
  | 'IDENTITY_DOCUMENT_LOCKED'
  | 'DOCUMENT_ALREADY_EXISTS'
  | 'INVALID_DOCUMENT_FORMAT'
  | 'DOCUMENT_VERIFICATION_FAILED'
  | 'DUPLICATE_APPLICATION'
  | 'APPLICATION_NOT_FOUND'
  | 'CREDIT_SCORE_NOT_FOUND'
  | 'CARD_NOT_FOUND'
  | 'CARD_NOT_OWNED_BY_USER'
  | 'CARD_NUMBER_GENERATION_FAILED'
  | 'PIN_ALREADY_CHANGED'
  | 'INVALID_PIN_DETAILS'
  | 'PIN_TEMPORARILY_LOCKED'
  | 'VALIDATION_FAILED'
  | 'RESOURCE_CONFLICT'
  | 'INTERNAL_SERVER_ERROR';

export interface BackendErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  code?: ApiErrorCode | string;
  message: string;
  path: string;
  fieldErrors?: Record<string, string>;
}

export interface NormalizedApiError {
  status: number;
  code: string;
  message: string;
  fieldErrors?: Record<string, string>;
  isNetworkError: boolean;
}
