# Backend implementation status

## Summary

The backend is a Java 17-compatible Spring Boot 3 layered application under `backend/`. It uses PostgreSQL, Spring Data JPA, Spring Security, JWT access tokens, opaque rotating refresh tokens, BCrypt, Bean Validation, and Springdoc OpenAPI. DTOs are regular Java classes; no DTO records are used.

## Implemented API surface

All routes use `/api/v1`.

- **Authentication:** register, login, refresh-token rotation, logout, and current user.
- **Customer profile:** create, read, and update the authenticated customer's profile.
- **Applications:** submit, list own applications, get latest/detail/status, and get the score used for a decision.
- **Credit decisions:** mock PAN verification and persisted score calculation/reuse, including the PRD score precedence and USD card limits.
- **Cards and PIN:** 16-digit simulated numbers from the `999999` test prefix with a Luhn check digit, Luhn validation before PIN card lookup, masked card reads, PIN setup status, one-time default PIN in the successful submission response, BCrypt PIN storage, ownership checks, failed-attempt lockout, and PIN audit events.
- **Audit:** own audit history and admin audit search/detail.
- **Customer dashboard:** profile completion, latest application, masked cards, recent activity.
- **Admin monitoring:** customer search/detail/application history, application filters/detail, masked card list/detail, credit-score list, and persisted dashboard counts.
- **Bootstrap:** optional environment-configured admin account; public registration always assigns `CUSTOMER`.
- **Shared API behavior:** paginated response shape, stable error codes, validation field errors, role checks, configured CORS origins, and OpenAPI enabled only in the `dev` profile by default.

PAN document identifiers are stored as keyed HMAC-SHA-256 hashes, not plaintext. PINs and refresh tokens are stored as hashes. Full card number and default PIN are included only in the immediate application-submission response; subsequent card/application reads contain masked numbers and no PIN. The simulated `999999` prefix is for this demonstration system only; generated values are not bank-issued payment cards.

## Project layout

- `src/main/java/com/creditcard/controller`: REST endpoints.
- `src/main/java/com/creditcard/service`: business logic and mock document verification abstraction.
- `src/main/java/com/creditcard/repository`: Spring Data persistence.
- `src/main/java/com/creditcard/entity`: JPA entities and constraints.
- `src/main/java/com/creditcard/dto`: request and response classes.
- `src/main/java/com/creditcard/security`: JWT authentication and JSON security errors.
- `src/main/java/com/creditcard/config`: security, CORS, security properties, admin bootstrap.
- `src/test`: credit-score boundary tests and a full customer-to-PIN integration test using H2.

## Local setup

1. Start PostgreSQL (Docker Compose is provided):

   ```powershell
   $env:POSTGRES_PASSWORD = "choose-a-local-password"
   docker compose -f backend\docker-compose.yml up -d postgres
   ```

2. Configure the backend process environment. The datasource password must match the Compose password. Generate a fresh signing secret rather than using a committed value:

   ```powershell
   $env:SPRING_DATASOURCE_URL = "jdbc:postgresql://localhost:5432/credit_card_app"
   $env:SPRING_DATASOURCE_USERNAME = "credit_card_app"
   $env:SPRING_DATASOURCE_PASSWORD = $env:POSTGRES_PASSWORD
   $secretBytes = New-Object byte[] 32
   $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
   $rng.GetBytes($secretBytes)
   $env:JWT_SECRET_BASE64 = [Convert]::ToBase64String($secretBytes)
   $identityBytes = New-Object byte[] 32
   $rng.GetBytes($identityBytes)
   $env:IDENTITY_HASH_SECRET_BASE64 = [Convert]::ToBase64String($identityBytes)
   $env:FRONTEND_ORIGINS = "http://localhost:5173"
   ```

3. Optionally provision an admin account by setting `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD`. The password must be 12-72 characters and include upper-case, lower-case, numeric, and special characters. The bootstrap is idempotent and refuses to promote an existing customer account.

4. Run from the repository root:

   ```powershell
   .\backend\mvnw.cmd -f backend\pom.xml spring-boot:run '-Dspring-boot.run.profiles=dev'
   ```

   The API listens on `http://localhost:8080`; development Swagger UI is at `/swagger-ui.html`. Swagger is disabled in the default profile.

## Configuration and production notes

- See `backend/.env.example` for the supported environment variable names. Spring Boot does not automatically load `.env`; export the variables into the process environment. Keep `IDENTITY_HASH_SECRET_BASE64` stable across deployments because it protects stored identity hashes; it must be separate from the JWT signing secret.
- `JPA_DDL_AUTO` defaults to `update` for local development. Use versioned database migrations and set schema validation for production.
- `CreditCard.cardNumber` already has a database unique constraint. No schema change is needed for Luhn support. Existing card numbers created before this change may not pass Luhn validation, so plan a controlled reissue/data migration before requiring PIN setup for those legacy cards.
- The `prod` Spring profile sets Hibernate schema handling to `validate` and keeps OpenAPI disabled.
- Refresh tokens are returned in JSON for the MVP API contract. A browser integration should avoid persistent insecure storage; production should prefer secure HttpOnly cookies with the corresponding CSRF protections.
- Login rate limiting is not yet implemented. Add a shared rate limiter before production use.
- Use HTTPS in production, set explicit frontend origins, keep bootstrap credentials and signing secrets outside source control, and leave OpenAPI disabled outside development.
- Document verification is explicitly mocked; no real KYC, bureau, card-network, payment, delivery, or follow-up document workflow is implemented.

## Verification

From the repository root:

```powershell
.\backend\mvnw.cmd -f backend\pom.xml clean test
```

The test suite verifies the score thresholds and precedence, registration/login, profile creation, application approval/card issuance, one-time PIN secrecy on later reads, PIN setup, refresh-token rotation/reuse rejection, customer/admin authorization, and admin monitoring reads.
