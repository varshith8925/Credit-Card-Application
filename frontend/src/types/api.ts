import type {
  ApplicationStatus,
  AuditAction,
  CardType,
  DocumentType,
  EmploymentType,
  PinSetupStatus,
  Role,
} from './enums';

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

// Auth DTOs
export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RefreshRequest {
  refreshToken: string;
}

export interface UserResponse {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: UserResponse;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}

// Customer Profile DTOs
export interface ProfileRequest {
  phone: string;
  employerName: string;
  employmentType: EmploymentType;
  annualSalary: number;
  salaryCurrency: 'USD';
  existingCardCount: number;
  docType: DocumentType;
  docNumber: string;
}

export interface ProfileResponse {
  customerId: number;
  userId: number;
  fullName: string;
  email: string;
  phone: string;
  employerName: string;
  employmentType: EmploymentType;
  annualSalary: number;
  salaryCurrency: string;
  existingCardCount: number;
  docType: DocumentType;
  docNumberMasked: string;
  profileCompleted: boolean;
  createdAt: string;
}

// Application DTOs
export interface ApplicationRequest {
  employerName: string;
  employmentType: EmploymentType;
  annualSalary: number;
  salaryCurrency: 'USD';
  existingCardCount: number;
  docType: DocumentType;
  docNumber: string;
}

export interface CardResponse {
  cardId: number;
  cardNumberMasked: string;
  cardType: CardType;
  creditLimit: number;
  currency: string;
  isPinChanged: boolean;
  issuedAt: string;
}

export interface CardIssueResponse extends CardResponse {
  cardNumber: string;
  defaultPin: string;
}

export interface ApplicationResponse {
  applicationId: number;
  customerId: number;
  status: ApplicationStatus;
  creditScore: number;
  decisionMessage: string;
  card: CardIssueResponse | CardResponse | null;
  createdAt: string;
}

export interface ApplicationStatusResponse {
  applicationId: number;
  status: ApplicationStatus;
  decisionMessage: string;
  updatedAt: string;
}

// Credit Score DTOs
export interface ScoreResponse {
  customerId?: number;
  applicationId?: number;
  score: number;
  calculatedAt?: string;
  source?: string;
  docNumberMasked?: string;
}

// PIN Management DTOs
export interface PinStatusResponse {
  cardId: number;
  isPinChanged: boolean;
  status: PinSetupStatus;
}

export interface ChangePinRequest {
  cardNumber: string;
  firstTimePin: string;
  docNumber: string;
  newPin: string;
  confirmPin: string;
}

export interface PinChangeResponse {
  status: string;
  message: string;
  cardId: number;
  cardNumberMasked: string;
  isPinChanged: boolean;
  updatedAt: string;
}

// Audit DTOs
export interface AuditLogResponse {
  id: number;
  actorUserId?: number;
  entityType: string;
  entityId: string;
  action: AuditAction;
  details: string;
  timestamp: string;
}

// Dashboard DTOs
export interface CustomerDashboardResponse {
  customer: {
    fullName: string;
    email: string;
    profileCompleted: boolean;
  };
  latestApplication: {
    applicationId: number;
    status: ApplicationStatus;
    creditScore: number | null;
    createdAt: string;
  } | null;
  cards: CardResponse[];
  recentActivity: Array<{
    action: string;
    timestamp: string;
  }>;
}

export interface AdminDashboardResponse {
  totalCustomers: number;
  totalApplications: number;
  approvedApplications: number;
  moreDocumentsRequired: number;
  totalCardsIssued: number;
  cardsAwaitingPinSetup: number;
  cardsWithPinConfigured: number;
}

export interface AdminApplicationResponse {
  applicationId: number;
  customerId: number;
  customerName: string;
  customerEmail: string;
  status: ApplicationStatus;
  creditScore: number;
  decisionMessage: string;
  employerName: string;
  employmentType: EmploymentType;
  annualSalary: number;
  salaryCurrency: string;
  existingCardCount: number;
  docType: DocumentType;
  docNumberMasked: string;
  card: CardResponse | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCardResponse extends CardResponse {
  customerId: number;
  applicationId: number;
}
