export type Role = 'CUSTOMER' | 'ADMIN';

export type EmploymentType = 'SALARIED' | 'SELF_EMPLOYED' | 'UNEMPLOYED';

export type DocumentType = 'PAN';

export type ApplicationStatus = 'APPROVED' | 'MORE_DOCS_REQUIRED';

export type CardType = 'PLATINUM' | 'GOLD' | 'VISA';

export type PinSetupStatus = 'PIN_SETUP_REQUIRED' | 'PIN_CONFIGURED' | 'TEMPORARILY_LOCKED';

export type AuditAction =
  | 'USER_REGISTERED'
  | 'USER_LOGIN'
  | 'APPLICATION_SUBMITTED'
  | 'DOCUMENT_VERIFIED'
  | 'SCORE_CALCULATED'
  | 'CARD_GENERATED'
  | 'PIN_CHANGED'
  | 'PIN_CHANGE_FAILED'
  | 'USER_LOGOUT';
