# Team_911 Bank - Digital Credit Card Application Platform

Team_911 Bank is a full-stack demonstration platform for credit card applications, automated eligibility decisions, card issuance, PIN setup, and customer/account monitoring.

The system is designed as a monorepo with a React frontend and a Spring Boot backend. It is a local demonstration application, not a real banking or payment-processing system.

## System Overview

```mermaid
flowchart LR
    Browser[React 19 SPA] -->|JSON / JWT| API[Spring Boot REST API]
    API --> Security[Spring Security and JWT]
    API --> Services[Application and Domain Services]
    Services --> JPA[Spring Data JPA]
    JPA --> DB[(PostgreSQL)]
    Services --> Rules[Mock Credit and Document Rules]
    API --> Swagger[OpenAPI / Swagger]
```

## Architecture

### Frontend

The frontend is a React 19 single-page application built with:

- React Router 7 for protected customer and administrator routes
- Axios for API communication and refresh-token handling
- React Hook Form and Zod for form validation
- Tailwind CSS and Framer Motion for layout and animation
- Vitest and Testing Library for component and flow tests

Frontend responsibilities include:

- Public landing, registration, and login screens
- Customer profile and card application workflows
- Credit score and tier presentation
- Card number and masked card display
- Card and PIN setup operations
- Administrator customer, credit score, card, and dashboard views

Main frontend areas:

```text
frontend/src/
├── app/                 # Router and application providers
├── api/                 # Axios client and typed API modules
├── components/          # Shared layout, forms, tables, cards, and UI primitives
├── features/            # Route-level customer, admin, and public pages
├── hooks/               # Authentication, card visibility, motion, and toast state
├── styles/              # Tailwind theme and global CSS
├── types/               # API and enum TypeScript types
└── test/                # Vitest frontend tests
```

### Backend

The backend is a Java 17 Spring Boot 3 REST application.

Its packages follow a conventional layered architecture:

```text
backend/src/main/java/com/creditcard/
├── config/              # Security, CORS, OpenAPI, and admin bootstrap
├── controller/          # HTTP routes and request/response handling
├── dto/                 # Class-based request and response DTOs
├── entity/              # JPA persistence entities
├── enums/               # Domain and status values
├── exception/           # API exception types and global error responses
├── repository/          # Spring Data JPA repositories
├── security/            # JWT filter, user details, and security handlers
├── service/             # Business rules and transaction coordination
└── util/                # Card, masking, PIN, and hash utilities
```

Request flow:

```mermaid
sequenceDiagram
    participant Client
    participant Controller
    participant Service
    participant Repository
    participant PostgreSQL

    Client->>Controller: HTTP request with bearer token
    Controller->>Service: Validated DTO and authenticated user
    Service->>Repository: Domain operation
    Repository->>PostgreSQL: JPA query or transaction
    PostgreSQL-->>Repository: Entity or result
    Repository-->>Service: Entity or page
    Service-->>Controller: Response DTO
    Controller-->>Client: JSON response
```

## Core Domain Model

```mermaid
erDiagram
    USER ||--o| CUSTOMER : owns
    CUSTOMER ||--o{ CREDIT_CARD_APPLICATION : submits
    CUSTOMER ||--o| CREDIT_SCORE : has
    CREDIT_CARD_APPLICATION ||--o| CREDIT_CARD : receives
    USER ||--o{ REFRESH_TOKEN : has
    USER ||--o{ AUDIT_LOG : creates

    USER {
        bigint id
        string full_name
        string email
        string password_hash
        string role
    }
    CUSTOMER {
        bigint id
        string phone
        string employer_name
        decimal annual_salary
        integer existing_card_count
        string document_number_hash
    }
    CREDIT_CARD_APPLICATION {
        bigint id
        integer score_at_decision
        string status
        string decision_message
    }
    CREDIT_CARD {
        bigint id
        string card_number
        string card_type
        decimal credit_limit
        string pin_hash
        boolean is_pin_changed
    }
```

Database uniqueness is enforced for:

- User email
- Customer document-number hash
- Credit card number
- One application per issued card relationship

## Application and Credit Decision Flow

1. The user registers and logs in.
2. The customer creates or updates a profile.
3. The mock identity document is checked and converted to a HMAC-SHA-256 hash.
4. The credit rule engine calculates a persisted score.
5. The application is approved or marked for more documents.
6. An approved application generates a unique 16-digit simulated card number.
7. The number is Luhn-validated and stored as a string.
8. A BCrypt-hashed one-time default PIN is issued in the immediate submission response.
9. The customer uses the card number, default PIN, and PAN to complete first-time PIN setup.

### Credit and Card Rules

| Condition | Score | Card Type | USD Limit |
|---|---:|---|---:|
| Existing credit card count is 2 or more | 300 | GOLD | 20,000 |
| Salary is above 200,000 | 500 | PLATINUM | 40,000 |
| Salary is from 50,000 through 200,000 | 150 | VISA | 10,000 |
| Salary is below 50,000 | 50 | None | No card |

Existing card count has precedence over annual salary.

### Simulated Card Numbers

Generated card numbers use the demonstration prefix `999999`, Java `SecureRandom`, and a calculated Luhn check digit. They are not bank-issued account numbers and must not be used for real payments.

## Authentication and Security

- User passwords are hashed with BCrypt.
- API authentication uses short-lived JWT access tokens.
- Refresh tokens are opaque, rotated, hashed before storage, and returned to the browser in session storage.
- Access tokens remain in memory rather than local storage.
- Spring Security separates `CUSTOMER` and `ADMIN` role access.
- CORS is restricted to configured frontend origins.
- PAN identifiers are stored as HMAC-SHA-256 hashes and masked in read responses.
- Card reads use masked numbers. The owner-scoped reveal endpoint is protected and marked `no-store`.
- PIN setup validates Luhn format, ownership, PAN hash, default PIN, and confirmation PIN.
- Failed PIN setup attempts are tracked and can temporarily lock the card.
- Swagger is public for local development and can be disabled by configuration.

## API Surface

All application APIs use `/api/v1`.

| Area | Main endpoints |
|---|---|
| Authentication | `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout` |
| Customer | `/customers/profile` |
| Applications | `/applications`, `/applications/{id}`, `/applications/{id}/status` |
| Credit score | `/credit-scores/me` |
| Cards | `/cards/me`, `/cards/{id}`, `/cards/{id}/reveal-number`, `/cards/{id}/pin-status` |
| PIN | `/cards/change-pin` |
| Customer dashboard | `/dashboard/me` |
| Customer activity | `/audit-logs/me` |
| Admin | `/admin/dashboard`, `/admin/customers`, `/admin/credit-scores`, `/admin/cards` |

Swagger UI:

- `http://localhost:8080/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`

## Local Setup

Prerequisites:

- Java 17 or newer
- Maven Wrapper included in `backend/mvnw.cmd`
- Node.js and npm
- PostgreSQL

### 1. Start PostgreSQL

```powershell
docker compose -f backend/docker-compose.yml up -d postgres
```

Docker is optional if PostgreSQL is already installed locally.

### 2. Configure the backend

Use [application.properties](backend/src/main/resources/application.properties) or process environment variables. At minimum:

```properties
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/credit_card_app
SPRING_DATASOURCE_USERNAME=credit_card_app
SPRING_DATASOURCE_PASSWORD=replace-with-a-local-password
JWT_SECRET_BASE64=replace-with-a-base64-secret
IDENTITY_HASH_SECRET_BASE64=replace-with-a-different-base64-secret
FRONTEND_ORIGINS=http://localhost:5173,http://127.0.0.1:5181
OPENAPI_ENABLED=true
```

Generate demo secrets in PowerShell:

```powershell
$bytes = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
[Convert]::ToBase64String($bytes)
```

Run this twice for separate JWT and identity secrets.

### 3. Start the backend

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Backend: `http://localhost:8080`

### 4. Start the frontend

```powershell
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5181
```

Frontend: `http://127.0.0.1:5181`

Copy `frontend/.env.example` to `frontend/.env` only if the API URL differs:

```text
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

## Testing

Backend:

```powershell
cd backend
.\mvnw.cmd test
```

Frontend:

```powershell
cd frontend
npm test
npm run build
npm run lint
```

Backend coverage includes application flow, Luhn generation and validation, credit score boundaries, card issuance, PIN setup, authentication, and Swagger availability.

Frontend coverage includes landing and route rendering, registration and login, card reveal behavior, PIN setup, application results, and administrative overview rendering.

## Profiles and Configuration

| Profile | Database schema behavior | Swagger |
|---|---|---|
| Default | Configurable through `JPA_DDL_AUTO`, default `update` | Enabled by default |
| `dev` | Development settings | Enabled |
| `prod` | Hibernate schema validation | Profile can be disabled with `OPENAPI_ENABLED=false` |

Use versioned migrations before production rather than relying on Hibernate schema updates.

## Known Demo Limitations

- Identity verification is mocked.
- Scores use a deterministic demonstration rule engine.
- Card numbers are simulated and not valid payment-network PANs.
- No real payment, KYC bureau, bank network, or card delivery integration exists.
- Refresh tokens are in browser session storage for this MVP.
- OpenAPI is public unless explicitly disabled.
- A shared demo secret must not be used outside a local development environment.

## Branding

The application brand is **Team_911 Bank**.
