# Product Requirements Document (PRD)

## Digital Credit Card Application & Management System

**Version:** 5.0\
**Status:** Implementation baseline\
**Backend:** Java 17+ · Spring Boot · Spring Security · Spring Data JPA\
**Frontend:** React · Vite · TypeScript · Tailwind CSS\
**Database:** PostgreSQL\
**API base path:** `/api/v1`\
**Architecture:** Layered Spring Boot modular monolith

------------------------------------------------------------------------

## 1. Product overview

Build a full-stack digital credit card application system for a sample
bank. A customer can register, authenticate, maintain a customer
profile, submit a credit card application, receive an automated credit
score and decision, view an approved card, and complete first-time PIN
setup.

The application also provides application history, a customer dashboard,
audit history, and an administrator interface for monitoring customers,
applications, cards, and audit events.

This is a demonstration system. Generated card numbers and PINs are
simulated credentials, not real payment-network credentials.

### 1.1 Goals

1.  Secure customer registration, login, token refresh, and logout.
2.  Customer profile creation and maintenance.
3.  End-to-end application submission and status tracking.
4.  Mock identity-document verification behind a replaceable
    abstraction.
5.  Credit-score retrieval or calculation using the specified business
    rules.
6.  Automatic approval or `MORE_DOCS_REQUIRED` decision.
7.  Simulated card-number and default-PIN generation for approved
    applications.
8.  Secure first-time PIN setup.
9.  Customer application, card, and audit history.
10. Admin monitoring APIs and screens.
11. Complete, responsive frontend flows with explicit loading, empty,
    success, and error states.
12. Backend-enforced authentication, authorization, and resource
    ownership.

### 1.2 Out of scope for MVP

-   Real bank, payment network, or credit-bureau integration.
-   Live government PAN/Aadhaar verification.
-   Physical card production or delivery.
-   Sending a physical PIN/card by post.
-   Processing applications after `MORE_DOCS_REQUIRED`.
-   Real payment transactions.
-   Card blocking/unblocking or credit-limit modification.
-   Microservices, API gateway, service discovery, and Kafka.

------------------------------------------------------------------------

## 2. Users and permissions

### 2.1 CUSTOMER

A customer can: - Register, log in, refresh a session, and log out. -
View their own account and customer profile. - Create or update their
own profile. - Submit an application. - View their own application
history, latest application, status, and details. - View their own
credit-score information. - View their own issued cards and masked card
details. - Complete first-time PIN setup for their own eligible card. -
View their own audit history.

A customer must never access another customer's profile, application,
card, or audit history by changing an ID or request parameter.

### 2.2 ADMIN

An administrator can: - View and search customers. - View customer
details and their application history. - View, search, filter, and
paginate all applications. - View application details and decisions. -
View issued cards using masked card numbers. - View system-wide audit
events. - View dashboard statistics.

The MVP admin role is monitoring-only. Manual approval, document review,
and re-evaluation are not included.

Admin accounts must be provisioned through a controlled seed/bootstrap
process or trusted administrator operation. Public registration must
always assign `CUSTOMER`; clients cannot choose their role.

------------------------------------------------------------------------

## 3. Technology and architecture

### 3.1 Backend

-   Java 17 or later
-   Spring Boot
-   Spring Web
-   Spring Security
-   Spring Data JPA / Hibernate
-   Bean Validation
-   PostgreSQL
-   JWT access-token authentication
-   BCrypt password and PIN hashing
-   Maven
-   Springdoc OpenAPI / Swagger
-   JUnit 5, Mockito, and Spring Boot Test

### 3.2 Frontend

-   React with Vite
-   TypeScript recommended
-   React Router
-   Axios
-   Tailwind CSS
-   React Hook Form
-   Zod
-   Framer Motion (optional)
-   Lucide React
-   React Context or a small state library for authentication state

Use a single configured Axios client and typed API modules. Avoid making
HTTP calls directly from presentational components.

### 3.3 Backend layered package structure

``` text
com.creditcard
├── CreditCardApplication.java
├── controller/
│   ├── AuthController.java
│   ├── CustomerController.java
│   ├── ApplicationController.java
│   ├── CreditScoreController.java
│   ├── CardController.java
│   ├── PinController.java
│   ├── AuditLogController.java
│   └── AdminController.java
├── service/
│   ├── AuthService.java
│   ├── CustomerService.java
│   ├── ApplicationService.java
│   ├── CreditRatingService.java
│   ├── CardActivationService.java
│   ├── PinManagementService.java
│   ├── AuditLogService.java
│   ├── RefreshTokenService.java
│   └── DocumentVerificationService.java
├── repository/
│   ├── UserRepository.java
│   ├── CustomerRepository.java
│   ├── ApplicationRepository.java
│   ├── CreditScoreRepository.java
│   ├── CreditCardRepository.java
│   ├── AuditLogRepository.java
│   └── RefreshTokenRepository.java
├── entity/
│   ├── User.java
│   ├── Customer.java
│   ├── CreditCardApplication.java
│   ├── CreditScore.java
│   ├── CreditCard.java
│   ├── AuditLog.java
│   └── RefreshToken.java
├── dto/
│   ├── request/
│   └── response/
├── security/
│   ├── JwtService.java
│   ├── JwtAuthenticationFilter.java
│   ├── CustomUserDetails.java
│   ├── CustomUserDetailsService.java
│   ├── JwtAuthenticationEntryPoint.java
│   └── CustomAccessDeniedHandler.java
├── config/
│   ├── SecurityConfig.java
│   ├── CorsConfig.java
│   └── OpenApiConfig.java
├── exception/
│   ├── GlobalExceptionHandler.java
│   ├── ResourceNotFoundException.java
│   ├── DuplicateResourceException.java
│   ├── BusinessException.java
│   └── ErrorResponse.java
├── enums/
│   ├── Role.java
│   ├── ApplicationStatus.java
│   ├── CardType.java
│   ├── EmploymentType.java
│   ├── DocumentType.java
│   └── AuditAction.java
└── util/
    ├── CardNumberGenerator.java
    └── PinGenerator.java
```

Use interfaces where a real abstraction or multiple implementations are
expected, such as `DocumentVerificationClient` and
`MockDocumentVerificationClient`. Do not create an interface for every
service without a reason.

### 3.4 Frontend structure

``` text
src/
├── app/
│   ├── App.tsx
│   ├── router.tsx
│   └── providers.tsx
├── api/
│   ├── axiosInstance.ts
│   ├── authApi.ts
│   ├── customerApi.ts
│   ├── applicationApi.ts
│   ├── creditScoreApi.ts
│   ├── cardApi.ts
│   ├── pinApi.ts
│   ├── auditApi.ts
│   └── adminApi.ts
├── components/
│   ├── common/
│   ├── layout/
│   ├── forms/
│   ├── cards/
│   ├── applications/
│   └── dashboard/
├── features/
│   ├── auth/
│   ├── customer/
│   ├── applications/
│   ├── credit-score/
│   ├── cards/
│   ├── pin/
│   ├── audit/
│   └── admin/
├── context/
│   └── AuthContext.tsx
├── hooks/
├── types/
├── utils/
├── styles/
└── main.tsx
```

------------------------------------------------------------------------

## 4. End-to-end customer workflow

1.  Visitor opens the landing page.
2.  Visitor registers with name, email, and password.
3.  Customer logs in and receives access and refresh tokens.
4.  Customer opens the dashboard.
5.  If no customer profile exists, customer completes profile setup.
6.  Customer starts a credit card application.
7.  Frontend pre-fills profile information where available.
8.  Customer reviews and submits the application.
9.  Backend validates fields and verifies the identity document through
    the mock provider.
10. Backend creates the application, retrieves/calculates score, and
    makes a decision.
11. If approved, backend generates a simulated card number and random
    default PIN, stores only the PIN hash, and returns the default PIN
    once in the application response.
12. Frontend shows the decision and one-time PIN with a clear warning to
    record it securely.
13. Customer opens card details and completes first-time PIN setup.
14. Backend verifies card ownership, identity document, default PIN, and
    new PIN rules.
15. Backend updates the PIN hash, marks the card PIN as changed, and
    creates an audit record.
16. Customer dashboard now shows the card as PIN configured.
17. Customer can view application history, card summaries, and own audit
    history.
18. Admin can monitor the system through protected admin screens.

------------------------------------------------------------------------

## 5. Business rules

### 5.1 Profile and application validation

-   Full name is required.
-   Email must be valid and unique in `users`.
-   Phone must satisfy the configured phone format.
-   Employer name is required for the MVP application.
-   Employment type must be a supported enum.
-   Annual salary must be greater than zero.
-   Existing credit-card count cannot be negative.
-   Document type must be supported.
-   PAN must match `^[A-Z]{5}[0-9]{4}[A-Z]$`.
-   Identity document number must be unique according to the MVP
    identity policy.
-   A customer may not submit another application while an existing
    application is in a processing state. Since the MVP processing is
    synchronous, define the duplicate rule as preventing duplicate
    active submissions for the same customer; historical applications
    remain visible.
-   Backend validation is authoritative. Frontend validation is for
    usability only.

### 5.2 Document verification

Create a `DocumentVerificationClient` abstraction and a mock
implementation.

The mock implementation: - Validates supported document type and
format. - Simulates verification. - Rejects configured test document
numbers. - Returns a structured verification result.

Do not represent mock verification as real KYC.

### 5.3 Credit score

Check for an existing score associated with the customer's verified
identity first. If a score exists, reuse it for the MVP. Otherwise
calculate it using strict precedence:

  Priority   Condition                                        Score
  ---------- ---------------------------------------------- -------
  1          Existing credit cards \>= 2                        300
  2          Annual salary \> 200,000 USD                       500
  3          Annual salary \>= 50,000 and \<= 200,000 USD       150
  4          Annual salary \< 50,000 USD                         50

The existing-card-count condition overrides salary. Example: salary
250,000 and two existing cards results in score 300.

**Currency assumption:** The source problem statement specifies USD
thresholds and limits. Keep the currency explicit in the UI and API. Do
not silently interpret an INR amount as USD. For the demo, the
application form must label salary as annual USD unless the business
owner formally changes the scoring policy.

Persist the current score and the score used for each application
decision.

### 5.4 Card decision

    Score Status                 Card type      Credit limit
  ------- ---------------------- ------------ --------------
      500 `APPROVED`             `PLATINUM`       USD 40,000
      300 `APPROVED`             `GOLD`           USD 20,000
      150 `APPROVED`             `VISA`           USD 10,000
       50 `MORE_DOCS_REQUIRED`   None                   None

`MORE_DOCS_REQUIRED` is terminal for the MVP. No card is generated for
this status.

### 5.5 Card and PIN security

-   Generate a unique 16-digit simulated card number.
-   Enforce database uniqueness and handle collisions safely.
-   Generate a random four-digit PIN using `SecureRandom`.
-   Store only a BCrypt hash of the PIN.
-   Return the plain default PIN only once in the successful application
    submission response.
-   Never include a PIN or PIN hash in later GET responses, logs, or
    audit details.
-   Mask card numbers in all ordinary card, dashboard, admin, and audit
    responses.
-   Treat `isPinChanged=false` as PIN setup pending.
-   Treat `isPinChanged=true` as PIN setup completed.
-   PIN setup must verify the authenticated customer's ownership of the
    card.
-   Apply configurable failed-attempt limits and temporary lockout.
-   Do not reveal which individual credential check failed.

### 5.6 Transaction and concurrency rules

Application processing should be transactional. Do not persist a card if
the application decision is not approved. Use unique constraints and
appropriate transaction handling to prevent duplicate cards. Audit
records for a successful operation should be persisted consistently with
that operation.

### 5.7 Audit rules

Record actions such as: - `USER_REGISTERED` - `USER_LOGIN` -
`APPLICATION_SUBMITTED` - `DOCUMENT_VERIFIED` - `SCORE_CALCULATED` -
`CARD_GENERATED` - `PIN_CHANGED` - `PIN_CHANGE_FAILED` - `USER_LOGOUT`

Never log passwords, PINs, PIN hashes, JWTs, refresh tokens, full card
numbers, or full identity document numbers.

------------------------------------------------------------------------

## 6. Database model

### 6.1 `users`

-   `id` BIGINT primary key
-   `full_name` VARCHAR
-   `email` VARCHAR unique, not null
-   `password_hash` VARCHAR not null
-   `role` ENUM (`CUSTOMER`, `ADMIN`)
-   `enabled` BOOLEAN
-   `created_at` TIMESTAMP
-   `updated_at` TIMESTAMP

### 6.2 `customers`

-   `id` BIGINT primary key
-   `user_id` BIGINT foreign key, unique, not null
-   `phone` VARCHAR
-   `employer_name` VARCHAR
-   `employment_type` VARCHAR
-   `annual_salary` DECIMAL
-   `salary_currency` VARCHAR, default `USD`
-   `existing_card_count` INTEGER
-   `doc_type` VARCHAR
-   `doc_number` VARCHAR, unique; protect at rest as appropriate
-   `created_at` TIMESTAMP
-   `updated_at` TIMESTAMP

### 6.3 `credit_scores`

-   `id` BIGINT primary key
-   `customer_id` BIGINT foreign key
-   `score` INTEGER
-   `calculated_at` TIMESTAMP
-   `source` VARCHAR (for example `MOCK_RULE_ENGINE` or
    `EXISTING_RECORD`)

The MVP may enforce one current score per customer. If score history is
required, remove the unique constraint on `customer_id` and define a
current-score selection policy.

### 6.4 `applications`

-   `id` BIGINT primary key
-   `customer_id` BIGINT foreign key
-   `status` ENUM (`APPROVED`, `MORE_DOCS_REQUIRED`)
-   `score_at_decision` INTEGER
-   `decision_message` TEXT
-   `created_at` TIMESTAMP
-   `updated_at` TIMESTAMP

### 6.5 `credit_cards`

-   `id` BIGINT primary key
-   `customer_id` BIGINT foreign key
-   `application_id` BIGINT foreign key, unique
-   `card_number` VARCHAR unique
-   `card_type` ENUM (`PLATINUM`, `GOLD`, `VISA`)
-   `credit_limit` DECIMAL
-   `currency` VARCHAR, default `USD`
-   `pin_hash` VARCHAR
-   `is_pin_changed` BOOLEAN
-   `pin_changed_at` TIMESTAMP nullable
-   `failed_pin_attempts` INTEGER
-   `locked_until` TIMESTAMP nullable
-   `created_at` TIMESTAMP

### 6.6 `refresh_tokens`

-   `id` BIGINT primary key
-   `user_id` BIGINT foreign key
-   `token_hash` VARCHAR
-   `expires_at` TIMESTAMP
-   `revoked` BOOLEAN
-   `created_at` TIMESTAMP

### 6.7 `audit_logs`

-   `id` BIGINT primary key
-   `actor_user_id` BIGINT nullable
-   `entity_type` VARCHAR
-   `entity_id` VARCHAR
-   `action` VARCHAR
-   `details` TEXT
-   `timestamp` TIMESTAMP

### 6.8 Relationships

-   One `User` has zero or one `Customer` profile.
-   One `Customer` has many `Application` records.
-   One `Customer` has one current `CreditScore` under the MVP policy.
-   One `Application` generates zero or one `CreditCard`.
-   One `Customer` has zero or many `CreditCard` records.
-   One `User` has many `RefreshToken` records.
-   Audit records refer to actors and business entities through IDs.

------------------------------------------------------------------------

# 7. REST API contract --- complete MVP inventory

All endpoints use the `/api/v1` prefix and JSON unless otherwise
specified.

## 7.1 API conventions

### Authentication header

Protected requests use:

``` http
Authorization: Bearer <accessToken>
Content-Type: application/json
```

### Pagination

List endpoints accept: - `page` (zero-based, default 0) - `size`
(default 10, maximum 100) - `sort` (for example `createdAt,desc`)

Paginated responses use:

``` json
{
  "content": [],
  "page": 0,
  "size": 10,
  "totalElements": 0,
  "totalPages": 0,
  "first": true,
  "last": true
}
```

### Standard error response

``` json
{
  "timestamp": "2026-12-31T10:30:00Z",
  "status": 400,
  "error": "Validation Failed",
  "message": "One or more fields are invalid.",
  "path": "/api/v1/applications",
  "fieldErrors": {
    "annualSalary": "Annual salary must be greater than zero."
  }
}
```

Use the same response shape for validation, authentication,
authorization, not-found, conflict, rate-limit, and unexpected errors.
`fieldErrors` may be omitted when not applicable.

### Common HTTP status codes

-   `200 OK`: successful read or update.
-   `201 Created`: successful registration, profile creation, or
    application submission.
-   `204 No Content`: successful logout where no body is required.
-   `400 Bad Request`: malformed request or validation failure.
-   `401 Unauthorized`: missing, invalid, or expired authentication.
-   `403 Forbidden`: authenticated user lacks permission.
-   `404 Not Found`: resource does not exist or is not visible to
    caller.
-   `409 Conflict`: duplicate email, document, application, or other
    state conflict.
-   `422 Unprocessable Entity`: valid request format but business rule
    prevents operation.
-   `429 Too Many Requests`: rate or PIN-attempt limit reached.
-   `500 Internal Server Error`: unexpected server failure.

------------------------------------------------------------------------

## 7.2 Authentication APIs

### A. Register

`POST /auth/register` --- Public

Request:

``` json
{
  "fullName": "Aarav Sharma",
  "email": "aarav@example.com",
  "password": "Password@123",
  "confirmPassword": "Password@123"
}
```

Response `201`:

``` json
{
  "id": 1,
  "fullName": "Aarav Sharma",
  "email": "aarav@example.com",
  "role": "CUSTOMER",
  "createdAt": "2026-12-31T10:00:00Z"
}
```

Rules: unique email; password policy; matching confirmation; role
assigned by backend. Registration does not accept a role field.

### B. Login

`POST /auth/login` --- Public

Request:

``` json
{
  "email": "aarav@example.com",
  "password": "Password@123"
}
```

Response `200`:

``` json
{
  "accessToken": "<jwt>",
  "refreshToken": "<opaque-refresh-token>",
  "tokenType": "Bearer",
  "expiresIn": 900,
  "user": {
    "id": 1,
    "fullName": "Aarav Sharma",
    "email": "aarav@example.com",
    "role": "CUSTOMER"
  }
}
```

Invalid credentials return a generic `401` message. Do not reveal
whether the email exists.

### C. Refresh access token

`POST /auth/refresh` --- Public endpoint requiring a valid refresh token

Request:

``` json
{
  "refreshToken": "<opaque-refresh-token>"
}
```

Response `200`:

``` json
{
  "accessToken": "<new-jwt>",
  "refreshToken": "<rotated-refresh-token>",
  "tokenType": "Bearer",
  "expiresIn": 900
}
```

Rotate refresh tokens. Revoke the old token. Reject expired, revoked, or
reused tokens.

### D. Logout

`POST /auth/logout` --- Authenticated

Request:

``` json
{
  "refreshToken": "<opaque-refresh-token>"
}
```

Response `204 No Content`.

Revoke the supplied refresh token. The short-lived stateless access
token may remain valid until expiry.

### E. Current authenticated user

`GET /auth/me` --- CUSTOMER or ADMIN

Response `200`:

``` json
{
  "id": 1,
  "fullName": "Aarav Sharma",
  "email": "aarav@example.com",
  "role": "CUSTOMER"
}
```

------------------------------------------------------------------------

## 7.3 Customer profile APIs

### A. Create customer profile

`POST /customers/profile` --- CUSTOMER

Request:

``` json
{
  "phone": "9876543210",
  "employerName": "TechCorp",
  "employmentType": "SALARIED",
  "annualSalary": 240000,
  "salaryCurrency": "USD",
  "existingCardCount": 1,
  "docType": "PAN",
  "docNumber": "ABCDE1234F"
}
```

Response `201`:

``` json
{
  "customerId": 12,
  "userId": 1,
  "fullName": "Aarav Sharma",
  "email": "aarav@example.com",
  "phone": "9876543210",
  "employerName": "TechCorp",
  "employmentType": "SALARIED",
  "annualSalary": 240000,
  "salaryCurrency": "USD",
  "existingCardCount": 1,
  "docType": "PAN",
  "docNumberMasked": "ABCDE****F",
  "profileCompleted": true,
  "createdAt": "2026-12-31T10:05:00Z"
}
```

### B. Get own profile

`GET /customers/me` --- CUSTOMER

Response `200`: same profile response shape as above. If no profile
exists, return `404` with a clear `CUSTOMER_PROFILE_NOT_FOUND` message
so the frontend can route to profile setup.

### C. Update own profile

`PUT /customers/me` --- CUSTOMER

Request: same editable fields as profile creation. Do not accept
`userId`, `role`, or customer ownership fields.

Response `200`: updated profile response.

Identity document changes must be revalidated and uniqueness checked.
Define whether document changes are permitted after an application
exists; safest MVP rule is to reject document changes after an
application has been submitted.

### D. Admin list customers

`GET /admin/customers?page=0&size=10&sort=createdAt,desc&search=aarav`
--- ADMIN

Response `200`: paginated customer summaries with masked document
numbers. Search may match name/email/phone according to allowed indexed
fields.

### E. Admin get customer

`GET /admin/customers/{customerId}` --- ADMIN

Response `200`: customer profile summary with masked identity
information.

### F. Admin get customer's applications

`GET /admin/customers/{customerId}/applications?page=0&size=10` ---
ADMIN

Response `200`: paginated application summaries.

------------------------------------------------------------------------

## 7.4 Application APIs

### A. Submit application

`POST /applications` --- CUSTOMER

Request:

``` json
{
  "employerName": "TechCorp",
  "employmentType": "SALARIED",
  "annualSalary": 240000,
  "salaryCurrency": "USD",
  "existingCardCount": 1,
  "docType": "PAN",
  "docNumber": "ABCDE1234F"
}
```

The authenticated user determines customer ownership. Do not accept
`userId` or `customerId` from the client.

Response `201` --- approved:

``` json
{
  "applicationId": 101,
  "customerId": 12,
  "status": "APPROVED",
  "creditScore": 500,
  "decisionMessage": "Your Platinum card has been approved.",
  "card": {
    "cardId": 501,
    "cardNumber": "4532987654328819",
    "cardType": "PLATINUM",
    "creditLimit": 40000,
    "currency": "USD",
    "defaultPin": "4829",
    "isPinChanged": false
  },
  "createdAt": "2026-12-31T10:15:00Z"
}
```

The plain `defaultPin` appears only in this response. Never save it in
the database, application record, logs, or audit data. The frontend
should show it once and explain that it cannot be retrieved later.

Response `201` --- more documents required:

``` json
{
  "applicationId": 102,
  "customerId": 13,
  "status": "MORE_DOCS_REQUIRED",
  "creditScore": 50,
  "decisionMessage": "Additional documents are required to process your application.",
  "card": null,
  "createdAt": "2026-12-31T10:15:00Z"
}
```

### B. Get own application history

`GET /applications/me?page=0&size=10&sort=createdAt,desc` --- CUSTOMER

Response `200`: paginated list:

``` json
{
  "content": [
    {
      "applicationId": 101,
      "status": "APPROVED",
      "creditScore": 500,
      "decisionMessage": "Your Platinum card has been approved.",
      "card": {
        "cardId": 501,
        "cardNumberMasked": "4532 **** **** 8819",
        "cardType": "PLATINUM",
        "creditLimit": 40000,
        "currency": "USD",
        "isPinChanged": false
      },
      "createdAt": "2026-12-31T10:15:00Z"
    }
  ],
  "page": 0,
  "size": 10,
  "totalElements": 1,
  "totalPages": 1,
  "first": true,
  "last": true
}
```

### C. Get latest own application

`GET /applications/me/latest` --- CUSTOMER

Response `200`: application detail response without any default PIN.

If no application exists, return `404` with `APPLICATION_NOT_FOUND`.

### D. Get own application by ID

`GET /applications/{applicationId}` --- CUSTOMER

Response `200`: application detail. Verify ownership before returning.
Never return the default PIN.

### E. Get own application status

`GET /applications/{applicationId}/status` --- CUSTOMER

Response `200`:

``` json
{
  "applicationId": 101,
  "status": "APPROVED",
  "decisionMessage": "Your Platinum card has been approved.",
  "updatedAt": "2026-12-31T10:15:00Z"
}
```

### F. Admin list applications

`GET /admin/applications?page=0&size=10&status=APPROVED&search=101&sort=createdAt,desc`
--- ADMIN

Supported optional filters: `status`, `customerId`, `from`, `to`, and
`search`.

Response `200`: paginated application summaries.

### G. Admin get application

`GET /admin/applications/{applicationId}` --- ADMIN

Response `200`: application details, customer summary, score, decision,
and masked card summary if issued. Do not return PINs, PIN hashes, or
full card number.

------------------------------------------------------------------------

## 7.5 Credit score APIs

### A. Get own credit score

`GET /credit-scores/me` --- CUSTOMER

Response `200`:

``` json
{
  "customerId": 12,
  "score": 500,
  "calculatedAt": "2026-12-31T10:15:00Z",
  "source": "MOCK_RULE_ENGINE"
}
```

If no score exists, return `404` with `CREDIT_SCORE_NOT_FOUND`.

### B. Get own score associated with an application

`GET /applications/{applicationId}/credit-score` --- CUSTOMER

Response `200`:

``` json
{
  "applicationId": 101,
  "scoreAtDecision": 500
}
```

Verify application ownership.

### C. Admin list scores

`GET /admin/credit-scores?page=0&size=10` --- ADMIN

Response `200`: paginated score records with customer IDs and masked
identity details.

### D. Internal scoring operation

Credit calculation is normally invoked by `ApplicationService` and is
not exposed as an unrestricted public API. Do not let customers submit a
score or trigger scoring for arbitrary customer IDs. If an admin-only
recalculation endpoint is added later, it must be separately specified
and audited; it is not part of MVP.

------------------------------------------------------------------------

## 7.6 Credit card APIs

### A. List own cards

`GET /cards/me?page=0&size=10` --- CUSTOMER

Response `200`:

``` json
{
  "content": [
    {
      "cardId": 501,
      "cardNumberMasked": "4532 **** **** 8819",
      "cardType": "PLATINUM",
      "creditLimit": 40000,
      "currency": "USD",
      "isPinChanged": false,
      "issuedAt": "2026-12-31T10:15:00Z"
    }
  ],
  "page": 0,
  "size": 10,
  "totalElements": 1,
  "totalPages": 1
}
```

### B. Get own card details

`GET /cards/{cardId}` --- CUSTOMER

Response `200`:

``` json
{
  "cardId": 501,
  "cardNumberMasked": "4532 **** **** 8819",
  "cardType": "PLATINUM",
  "creditLimit": 40000,
  "currency": "USD",
  "isPinChanged": false,
  "issuedAt": "2026-12-31T10:15:00Z"
}
```

Verify ownership. Do not return full card number or PIN data.

### C. Get own card PIN setup status

`GET /cards/{cardId}/pin-status` --- CUSTOMER

Response `200`:

``` json
{
  "cardId": 501,
  "isPinChanged": false,
  "status": "PIN_SETUP_REQUIRED"
}
```

Possible status values: `PIN_SETUP_REQUIRED`, `PIN_CONFIGURED`,
`TEMPORARILY_LOCKED`.

### D. Admin list cards

`GET /admin/cards?page=0&size=10&cardType=PLATINUM` --- ADMIN

Response `200`: paginated masked card summaries. Never return PIN data.

### E. Admin get card

`GET /admin/cards/{cardId}` --- ADMIN

Response `200`: masked card detail and associated application/customer
identifiers.

------------------------------------------------------------------------

## 7.7 PIN management APIs

### A. Change first-time PIN

`POST /cards/change-pin` --- CUSTOMER

Request:

``` json
{
  "cardNumber": "4532987654328819",
  "firstTimePin": "4829",
  "docNumber": "ABCDE1234F",
  "newPin": "7391",
  "confirmPin": "7391"
}
```

Response `200`:

``` json
{
  "status": "SUCCESS",
  "message": "Your PIN has been updated successfully.",
  "cardId": 501,
  "cardNumberMasked": "4532 **** **** 8819",
  "isPinChanged": true,
  "updatedAt": "2026-12-31T10:20:00Z"
}
```

Rules: - Card must exist and belong to the authenticated customer. -
Document number must match the customer's verified identity. - Default
PIN must match the stored BCrypt hash. - PIN must not already have been
changed. - New PIN and confirmation must match. - New PIN must be
exactly four digits. - New PIN must differ from the default PIN. -
Enforce failed-attempt limits and lockout. - Do not return which
credential check failed. - Store only the new PIN hash and write an
audit event.

### B. Get PIN setup status

`GET /cards/{cardId}/pin-status` is defined in the card API section and
is the only read endpoint needed for setup state. Do not create an
endpoint to retrieve a PIN.

------------------------------------------------------------------------

## 7.8 Audit APIs

### A. Get own audit history

`GET /audit-logs/me?page=0&size=10&sort=timestamp,desc` --- CUSTOMER

Response `200`:

``` json
{
  "content": [
    {
      "id": 4,
      "entityType": "CREDIT_CARD",
      "entityId": "501",
      "action": "PIN_CHANGED",
      "details": "First-time PIN changed successfully.",
      "timestamp": "2026-12-31T10:20:00Z"
    }
  ],
  "page": 0,
  "size": 10,
  "totalElements": 1,
  "totalPages": 1
}
```

Return only events associated with the authenticated customer. Details
must not contain secrets or full sensitive identifiers.

### B. Admin list audit events

`GET /admin/audit-logs?page=0&size=10&action=PIN_CHANGED&entityType=CREDIT_CARD&from=2026-12-01&to=2026-12-31`
--- ADMIN

Response `200`: paginated audit records. Support filters for action,
entity type, actor, and date range.

### C. Admin get audit event

`GET /admin/audit-logs/{auditId}` --- ADMIN

Response `200`: one audit record with safe details.

------------------------------------------------------------------------

## 7.9 Admin dashboard API

`GET /admin/dashboard` --- ADMIN

Response `200`:

``` json
{
  "totalCustomers": 120,
  "totalApplications": 95,
  "approvedApplications": 62,
  "moreDocumentsRequired": 33,
  "totalCardsIssued": 62,
  "cardsAwaitingPinSetup": 18,
  "cardsWithPinConfigured": 44
}
```

Counts must be calculated from persisted data, not hardcoded.

------------------------------------------------------------------------

## 7.10 Customer dashboard API

`GET /dashboard/me` --- CUSTOMER

This is an aggregation endpoint to reduce frontend requests. It returns
the authenticated customer's summary.

Response `200`:

``` json
{
  "customer": {
    "fullName": "Aarav Sharma",
    "email": "aarav@example.com",
    "profileCompleted": true
  },
  "latestApplication": {
    "applicationId": 101,
    "status": "APPROVED",
    "creditScore": 500,
    "createdAt": "2026-12-31T10:15:00Z"
  },
  "cards": [
    {
      "cardId": 501,
      "cardNumberMasked": "4532 **** **** 8819",
      "cardType": "PLATINUM",
      "creditLimit": 40000,
      "currency": "USD",
      "isPinChanged": false
    }
  ],
  "recentActivity": [
    {
      "action": "CARD_GENERATED",
      "timestamp": "2026-12-31T10:15:01Z"
    }
  ]
}
```

If profile or application data does not exist, return nullable sections
or empty arrays consistently. Do not return `404` merely because the
customer has not applied yet.

------------------------------------------------------------------------

## 7.11 Endpoint access matrix

  --------------------------------------------------------------------------
  Endpoint group               Public          Customer          Admin
  ----------------------- ---------------- ---------------- ----------------
  `POST /auth/register`         Yes              Yes              Yes

  `POST /auth/login`            Yes              Yes              Yes

  `POST /auth/refresh`     Refresh token    Refresh token    Refresh token

  `POST /auth/logout`            No              Yes              Yes

  `GET /auth/me`                 No              Yes              Yes

  `/customers/**`                No         Own resources    Admin customer
                                                               endpoints

  `/applications/**`             No         Own resources        Admin
                                                              application
                                                               endpoints

  `/credit-scores/**`            No           Own score       Admin score
                                                                endpoint

  `/cards/**`                    No           Own cards        Admin card
                                                               endpoints

  `/audit-logs/me`               No            Own logs            No

  `/admin/**`                    No               No              Yes

  `/dashboard/me`                No              Yes               No

  `/admin/dashboard`             No               No              Yes
  --------------------------------------------------------------------------

Swagger/OpenAPI may be public only in the development profile. Secure or
disable it in production.

------------------------------------------------------------------------

# 8. Spring Security and JWT requirements

Implement: - `SecurityConfig` - `JwtService` -
`JwtAuthenticationFilter` - `CustomUserDetailsService` -
`CustomUserDetails` - `PasswordEncoder` - `RefreshTokenService` -
`JwtAuthenticationEntryPoint` - `CustomAccessDeniedHandler`

Requirements: - Stateless access-token authentication. - Access token
lifetime approximately 15 minutes. - Refresh token lifetime
approximately 7 days. - Strong signing secret from environment
configuration, or asymmetric signing keys. - Do not hardcode secrets in
source control. - Include only necessary claims: user ID/subject, role,
issued-at, expiry. - Do not put salary, PAN, card number, PIN, or other
sensitive data in JWT claims. - Validate token signature, expiry, and
expected claims. - Rotate and revoke refresh tokens. - Public
registration, login, and refresh endpoints. - Customer and admin
authorization enforced at backend. - Resource ownership checked in
services, not trusted from client-provided IDs. - CORS restricted to
configured frontend origins. - HTTPS required in production. - Prefer
HttpOnly, Secure, SameSite cookies for browser refresh tokens. If
cookies are used, configure CSRF protection for cookie-authenticated
operations. If a JSON refresh-token response is used for local
development, document the browser storage trade-off and do not use
insecure persistent storage for long-lived tokens.

------------------------------------------------------------------------

# 9. Frontend requirements and screen-to-API mapping

## 9.1 Public pages

### Landing page `/`

-   Product overview and key steps.
-   Register and login navigation.
-   No authenticated data requests.

### Registration `/register`

Fields: - Full name - Email - Password - Confirm password

Calls `POST /auth/register`. On success, show confirmation and navigate
to login. Show field-level validation and duplicate-email errors.

### Login `/login`

Fields: - Email - Password

Calls `POST /auth/login`. On success, establish authentication state and
navigate based on role. Handle invalid credentials with a generic
message.

## 9.2 Customer pages

### Dashboard `/dashboard`

Calls `GET /dashboard/me`.

Display: - Profile completion state. - Latest application status. -
Credit score if available. - Card type and credit limit. - Masked card
number. - PIN setup status. - Recent activity. - Clear call to action to
complete profile or apply when no application exists.

### Profile setup/edit `/profile`

Calls: - `GET /customers/me` - `POST /customers/profile` when profile
does not exist. - `PUT /customers/me` when profile exists.

Fields: - Phone - Employer - Employment type - Annual salary and
currency - Existing credit card count - Document type - Document number

Display document number masked after save. Do not expose it
unnecessarily.

### Apply for card `/apply`

Use a multi-step wizard.

**Step 1 --- Personal details** - Full name and email from authenticated
account/profile, read-only where appropriate. - Phone number.

**Step 2 --- Employment details** - Employer name. - Employment type. -
Annual salary. - Salary currency. - Existing credit card count.

**Step 3 --- Identity details and review** - Document type. - Document
number. - Review all entered data. - Consent/confirmation checkbox if
required by the product.

Submit through `POST /applications`.

The wizard must support: - Client-side required-field and format
validation. - Back/next navigation without losing entered values. -
Submit loading state and prevention of duplicate clicks. - Backend
field-error display. - Clear distinction between validation errors and
business decisions.

### Application result `/applications/:applicationId/result`

Use the submission response immediately after a successful POST. If the
page is reloaded, call `GET /applications/{applicationId}`.

Approved result: - Approval status. - Score and card tier. - Credit
limit and currency. - One-time default PIN only from the immediate
application response. - Strong warning that the PIN will not be shown
again. - Link to first-time PIN setup.

More-documents result: - `MORE_DOCS_REQUIRED` status. - Decision
message. - Explain that further document submission is not supported in
this MVP.

Never attempt to retrieve the default PIN on page reload.

### Application history `/applications`

Calls `GET /applications/me`.

Display: - Application ID. - Submission date. - Status. - Credit
score. - Card type and limit when approved. - Link to application
details.

Support pagination and empty state.

### Application details `/applications/:applicationId`

Calls `GET /applications/{applicationId}`.

Display decision, submission date, score, and safe card summary. No
default PIN.

### Cards `/cards`

Calls `GET /cards/me`.

Display card summaries with: - Card type. - Masked card number. - Credit
limit. - Issue date. - PIN setup state.

### Card details `/cards/:cardId`

Calls: - `GET /cards/{cardId}` - `GET /cards/{cardId}/pin-status`

Display safe card details and a setup action when PIN setup is pending.

### First-time PIN setup `/cards/:cardId/setup-pin`

Form fields: - Card number. - Default PIN. - Identity document number. -
New PIN. - Confirm new PIN.

Calls `POST /cards/change-pin`.

Include show/hide PIN controls, numeric input behavior, client
validation, submit loading state, and generic security errors. Do not
prefill or persist PIN values in browser storage.

### Customer audit history `/activity`

Calls `GET /audit-logs/me`.

Display action, entity, safe details, and timestamp. Support pagination.

## 9.3 Admin pages

### Admin dashboard `/admin`

Calls `GET /admin/dashboard`.

Display customer/application/card totals and PIN setup counts.

### Customer management `/admin/customers`

Calls `GET /admin/customers`.

Support search and pagination. Show masked document information.

### Customer details `/admin/customers/:customerId`

Calls: - `GET /admin/customers/{customerId}` -
`GET /admin/customers/{customerId}/applications`

Display profile summary and application history.

### Application management `/admin/applications`

Calls `GET /admin/applications`.

Support status, date, customer, and search filters with pagination.

### Application details `/admin/applications/:applicationId`

Calls `GET /admin/applications/{applicationId}`.

Display customer summary, submitted application data, score, decision,
and masked card information.

### Card management `/admin/cards`

Calls `GET /admin/cards`.

Display masked card details and card status.

### Audit logs `/admin/audit-logs`

Calls: - `GET /admin/audit-logs` - `GET /admin/audit-logs/{auditId}`

Support filters and pagination.

## 9.4 Shared frontend behavior

-   Protected routes redirect unauthenticated users to login.
-   Role-based route guards hide unauthorized navigation, but backend
    authorization remains authoritative.
-   Axios request interceptor attaches access token.
-   Handle access-token expiry with one coordinated refresh attempt;
    avoid parallel refresh races.
-   On refresh failure, clear authentication state and redirect to
    login.
-   Do not store sensitive application response data or default PIN in
    persistent browser storage.
-   Show loading, error, success, and empty states for all data-driven
    screens.
-   Use responsive layouts for desktop, tablet, and mobile.
-   Use accessible labels, keyboard navigation, focus states, and clear
    form errors.
-   Format timestamps consistently and display USD explicitly wherever
    the business rules use USD.

------------------------------------------------------------------------

------------------------------------------------------------------------

# 9.5 Animated 3D credit card experience

The frontend must include a reusable, interactive 3D credit card
component. This is a core product UI requirement, not an optional
decorative enhancement.

## 9.5.1 Reusable component

Create `CreditCardPreview.tsx` and use it on: - Customer dashboard. -
Card details page. - Application approval/result page. - Any card
issuance confirmation view.

The component must support a front and back face, controlled or internal
flip state, responsive sizing, and display data supplied through safe
card DTOs.

## 9.5.2 Card front design

Display: - Bank/product branding. - Card type (PLATINUM, GOLD, or
VISA). - Simulated EMV chip graphic. - Contactless symbol. - Masked card
number by default. - Cardholder name. - Expiry date if expiry is
implemented and returned by the backend.

Do not invent or display a real card expiry date if the backend does not
supply one. The visual may use a clearly marked illustrative placeholder
only in a non-functional mock preview.

## 9.5.3 Card back design

Display: - Magnetic stripe graphic. - Signature-panel graphic. - A
masked CVV placeholder, such as `***`, or omit CVV entirely. -
Bank/product branding and any short explanatory text.

The system does not implement real payment-network CVV functionality.
Never generate, store, or expose a real CVV as part of this MVP.

## 9.5.4 Required animations and interactions

1.  **3D flip:** Clicking or tapping the card rotates it around the
    Y-axis to reveal the opposite face. A second interaction flips it
    back.
2.  **Hover tilt:** On pointer-capable devices, subtle tilt follows
    pointer position. Disable or simplify this on touch devices.
3.  **Entrance animation:** The card fades/slides into view when its
    containing screen loads.
4.  **Card issuance animation:** After an approved application, animate
    the newly issued card into view. The animation must not delay or
    alter the backend result.
5.  **PIN setup state transition:** After successful PIN setup, animate
    a visual status change from "PIN setup required" to "PIN
    configured". Do not imply that this enables real-world payment
    processing.
6.  **Reduced motion:** Respect `prefers-reduced-motion`; provide a
    non-animated or minimal-motion alternative.
7.  **Accessibility:** The flip control must be keyboard accessible,
    have an accessible label such as "Show card back" / "Show card
    front", and not rely on hover alone.

## 9.5.5 Visual and responsive requirements

-   Use CSS 3D transforms: `perspective`,
    `transform-style: preserve-3d`, `rotateY`, and
    `backface-visibility`.
-   Use Framer Motion for entrance and state-transition effects where
    appropriate; CSS transitions are sufficient for the flip and tilt.
-   Keep card proportions close to a standard payment card
    (approximately 1.586:1 width-to-height).
-   Use a premium, consistent visual treatment for Platinum, Gold, and
    Visa tiers while keeping text contrast readable.
-   Ensure the card does not overflow on mobile screens.
-   Avoid excessive motion, glare, or effects that reduce readability.
-   Use a shared component with props rather than duplicating card
    markup across pages.

## 9.5.6 Card data and security

-   Read card display data from the card/application API DTOs.
-   Display masked card numbers by default on dashboard, history, and
    card detail screens.
-   The full simulated card number may appear only in the immediate
    issuance confirmation flow if the product requires it; do not
    persist it in browser storage.
-   Never display PIN hashes, default PINs after the one-time issuance
    response, or any CVV.
-   Do not put sensitive card details into animation state, analytics
    events, URLs, or logs.
-   The 3D flip is a visual interaction only; it must not trigger a
    backend request.

## 9.5.7 Frontend acceptance criteria

-   Card renders with correct front and back faces.
-   Clicking/tapping flips the card smoothly in both directions.
-   Hover tilt works on pointer devices and does not interfere with
    clicking.
-   The card renders correctly at desktop, tablet, and mobile
    breakpoints.
-   Card tier and masked number match the API response.
-   Application approval triggers the issuance entrance animation.
-   Successful PIN setup updates the card status and its visual state.
-   Reduced-motion preference is respected.
-   Keyboard users can flip the card.
-   No PIN or CVV is displayed on either face.

# 10. Error codes and frontend handling

Recommended stable application error codes:

  -----------------------------------------------------------------------------
  Code                                                   HTTP Frontend behavior
  ----------------------------------- ----------------------- -----------------
  `EMAIL_ALREADY_EXISTS`                                  409 Show email field
                                                              error

  `INVALID_CREDENTIALS`                                   401 Show generic
                                                              login error

  `TOKEN_EXPIRED`                                         401 Attempt refresh

  `TOKEN_INVALID`                                         401 Clear session and
                                                              login

  `ACCESS_DENIED`                                         403 Show forbidden
                                                              page

  `CUSTOMER_PROFILE_NOT_FOUND`                            404 Route to profile
                                                              setup

  `CUSTOMER_PROFILE_ALREADY_EXISTS`                       409 Load existing
                                                              profile

  `INVALID_DOCUMENT_FORMAT`                               400 Show document
                                                              field error

  `DOCUMENT_VERIFICATION_FAILED`                          422 Show verification
                                                              failure

  `DUPLICATE_APPLICATION`                                 409 Link to existing
                                                              application

  `APPLICATION_NOT_FOUND`                                 404 Show not-found
                                                              state

  `CREDIT_SCORE_NOT_FOUND`                                404 Show unavailable
                                                              score state

  `CARD_NOT_FOUND`                                        404 Show not-found
                                                              state

  `CARD_NOT_OWNED_BY_USER`                         404 or 403 Do not disclose
                                                              another user's
                                                              card

  `PIN_ALREADY_CHANGED`                                   409 Show PIN already
                                                              configured

  `INVALID_PIN_DETAILS`                                   422 Show generic PIN
                                                              verification
                                                              error

  `PIN_TEMPORARILY_LOCKED`                                429 Show lockout and
                                                              retry guidance

  `VALIDATION_FAILED`                                     400 Map field errors
                                                              to form
  -----------------------------------------------------------------------------

The backend should return stable codes in addition to human-readable
messages so frontend logic does not depend on matching message strings.

------------------------------------------------------------------------

# 11. Security and privacy requirements

1.  Hash account passwords and card PINs using BCrypt.
2.  Never store plaintext passwords or PINs.
3.  Never log credentials, tokens, full card numbers, or full identity
    document numbers.
4.  Mask card numbers and identity documents in read APIs.
5.  Do not expose entities directly from controllers.
6.  Do not accept role, user ID, or customer ID as authority from
    customer request bodies.
7.  Enforce customer ownership in backend service methods.
8.  Rate-limit login and PIN verification attempts.
9.  Use secure token expiry, rotation, and revocation.
10. Store secrets in environment variables or a secrets manager.
11. Use HTTPS in production.
12. Restrict CORS to known frontend origins.
13. Validate all request DTOs and enforce business rules in services.
14. Ensure admin APIs are protected by role checks.
15. Keep mock verification clearly identified as mock functionality.

------------------------------------------------------------------------

# 12. Testing and acceptance criteria

## 12.1 Authentication tests

-   Successful registration.
-   Duplicate email rejection.
-   Password confirmation mismatch.
-   Password stored as BCrypt hash.
-   Successful login.
-   Invalid credentials.
-   JWT signature and expiry validation.
-   Refresh-token rotation and revocation.
-   Logout revokes refresh token.
-   Customer cannot access admin APIs.

## 12.2 Profile and application tests

-   Profile creation and retrieval.
-   Duplicate profile prevention.
-   Profile update.
-   Invalid salary and card count rejection.
-   Invalid PAN rejection.
-   Mock document verification success/failure.
-   Customer cannot access another customer's profile/application.
-   Application submission persists correct customer ownership.
-   Duplicate active application handling.

## 12.3 Credit and card tests

-   All four score outcomes.
-   Existing-card precedence over salary.
-   Existing score retrieval.
-   Correct score-to-card mapping.
-   No card for `MORE_DOCS_REQUIRED`.
-   Unique card-number generation.
-   Default PIN is hashed.
-   Plain default PIN appears only in immediate submission response.

## 12.4 PIN tests

-   Valid first-time PIN change.
-   Wrong default PIN.
-   Identity mismatch.
-   Card ownership mismatch.
-   Confirmation mismatch.
-   Invalid PIN format.
-   New PIN equals default PIN.
-   PIN already changed.
-   Failed-attempt lockout.
-   Audit event created on success.

## 12.5 Frontend integration acceptance

-   Registration and login work against real APIs.
-   Refresh and logout work.
-   Profile setup and edit work.
-   Application wizard validates and submits.
-   Approved and `MORE_DOCS_REQUIRED` results render correctly.
-   Default PIN is shown only from the submission response.
-   Application history and detail pages load.
-   Cards and PIN status load.
-   PIN setup works and shows success/failure.
-   Customer activity loads.
-   Admin pages are role-protected and use admin APIs.
-   All screens handle loading, empty, validation, unauthorized,
    forbidden, and server-error states.

## 12.6 Definition of done

The MVP is complete when all customer journeys from registration through
card PIN setup work end-to-end, all listed APIs are implemented and
documented in Swagger, authorization and ownership tests pass, and the
frontend is integrated with the backend without mocked production data.

------------------------------------------------------------------------

# 13. Implementation sequence

1.  Initialize Spring Boot and React projects.
2.  Configure PostgreSQL and environment-based configuration.
3.  Create entities, enums, repositories, and database constraints.
4.  Implement registration, login, JWT, refresh, logout, and `/auth/me`.
5.  Implement customer profile APIs.
6.  Implement mock document verification.
7.  Implement application submission and application read APIs.
8.  Implement credit score service and persistence.
9.  Implement card decision and generation.
10. Implement card read APIs.
11. Implement first-time PIN setup and lockout.
12. Implement audit logging and audit APIs.
13. Implement customer dashboard aggregation.
14. Implement admin APIs and dashboard statistics.
15. Add Swagger documentation and backend tests.
16. Build frontend authentication and route guards.
17. Build profile and application wizard.
18. Build result, application history, animated 3D card, and PIN
    screens.
19. Build customer activity and admin screens.
20. Complete end-to-end integration and security testing.

------------------------------------------------------------------------

# 14. Decisions to keep consistent during development

-   API base path is `/api/v1`.
-   All customer-owned resources derive ownership from the authenticated
    principal.
-   The application submission endpoint orchestrates document
    verification, scoring, decision, card generation, and audit events.
-   Score thresholds and credit limits are USD-based as specified in the
    problem statement.
-   Existing credit score is reused for the MVP.
-   `MORE_DOCS_REQUIRED` has no card and no follow-up document workflow
    in the MVP.
-   The default PIN is returned only once in the application submission
    response.
-   All subsequent card responses contain masked card numbers only.
-   The customer dashboard endpoint is an aggregation endpoint;
    individual resource endpoints remain available.
-   Backend validation and authorization are authoritative even when
    frontend validation and route guards exist.
-   The reusable animated 3D card component is required on dashboard,
    card details, and approval screens. The package structure remains
    layered: `controller`, `service`, `repository`, `entity`, `dto`,
    `security`, `config`, `exception`, `enums`, and `util`.

added luhn algo