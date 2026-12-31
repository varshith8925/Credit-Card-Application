# Credit Card Application API tests

This directory contains a Postman Collection v2.1 file and a local environment for the Spring Boot API.

## Import and run

Import `Credit-Card-Application.postman_collection.json` and `Local.postman_environment.json` into Postman, select the **Local** environment, then run the collection in order. The collection creates uniquely named customer accounts and a valid-format document number. It saves the resulting IDs, JWTs, issued simulated card number, and one-time PIN into the environment while running.

Base URL: `http://localhost:8080`.

The admin login and admin-only monitoring requests are conditional. To run them, provision an admin account using the backend's `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` configuration, restart the backend, then set the matching `adminEmail` and `adminPassword` values in the Local environment. Without these values, those admin requests are skipped; the customer-to-admin authorization denial test still runs.

## Newman

Newman was not found on the current machine, so the collection was not executed here. From the repository root, install Newman if needed and run:

```powershell
npm install --global newman
newman run .\backend\postman\Credit-Card-Application.postman_collection.json `
  --environment .\backend\postman\Local.postman_environment.json
```

The environment JSON has blank admin credential values by default. For admin coverage, fill those values locally before running; avoid committing real credentials. The collection requires the backend to be running with a reachable database and uses `POSTM####X` as a valid-format test document number. It can fail on an existing data set if that exact generated document number has already been used, so rerun after a few seconds or reset disposable local test data if needed.

## Coverage

The collection has 32 distinct backend routes represented by 54 requests. It covers registration/login/current-user, refresh rotation and token reuse, logout, customer profile CRUD, application approval and additional-document decisions, application history/status/details, score endpoints, customer card/PIN reads and setup, customer dashboard, admin monitoring, audit APIs, validation errors, invalid credentials/JWTs, duplicate registration/profile creation, role denial, and customer ownership boundaries.

The approved application response is the only inspected response containing a full simulated card number and initial PIN. The tests validate that returned card number with the Luhn algorithm, then verify subsequent application/card responses expose masked numbers without the card number or PIN.

The API does not expose a customer-facing endpoint to approve/reject applications or upload additional documents. Decision status is produced by the backend's current automated/mock verification and credit-scoring flow; `MORE_DOCS_REQUIRED` is reproduced with the lower-salary fixture. Document verification is mocked. Admin credentials require bootstrap setup as described above.

## Routes represented

| Area | Route count |
| --- | ---: |
| Authentication | 5 |
| Customer profile | 3 |
| Applications | 5 |
| Credit scores | 2 |
| Credit cards and PIN | 4 |
| Dashboards | 2 |
| Admin monitoring | 8 |
| Audit logs | 3 |
| **Total distinct routes** | **32** |

The route counts are distinct HTTP method/path combinations. Additional requests cover negative cases and multiple workflow states.
