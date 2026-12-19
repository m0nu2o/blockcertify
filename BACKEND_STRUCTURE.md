# Backend Architecture (`server/src/`)

The backend follows a clean layered Node.js + Express + TypeScript architecture separating routing, validation, controllers, business services, database models, and blockchain interactions.

## Request Lifecycle

```text
HTTP Request
  -> Express Security Stack (helmet, cors, rateLimiter, mongoSanitize, hpp, xssClean)
  -> Route (routes/*)
  -> Auth & RBAC / Upload Middleware (middleware/*)
  -> Request Validation (validators/* via Zod)
  -> Controller (controllers/*)
  -> Service Layer (services/*) + Blockchain Layer (blockchain/*)
  -> Mongoose Models (models/*) -> MongoDB
```

## Directory Guide

- **`config/env.ts`**: Loads and validates environment variables (`PORT`, `MONGODB_URI`, `JWT_SECRET`, `ETH_*`, `PINATA_JWT`, SMTP settings).
- **`database/`**:
  - `connection.ts`: Mongoose connection setup.
  - `seed.ts`: Populates initial admin, institution, student, sample certificate, and platform settings (`npm run seed`).
- **`blockchain/blockchainService.ts`**: Ethers.js v6 integration with `BlockCertifyRegistry.sol` on Sepolia (`issueCertificateOnChain`, `revokeCertificateOnChain`, `updateCertificateOnChain`, `getCertificateOnChain`, `getBlockchainHealth`).
- **`middleware/`**:
  - `auth.ts`: JWT verification (`authenticate`) and role checks (`authorize('admin', 'institution', 'student')`).
  - `errorHandler.ts`: Centralized error serialization for `ZodError`, `SyntaxError`, `CastError`, and `ApiError`.
  - `rateLimiter.ts`: Global, auth (`/api/auth`), verification (`/api/verification`), and sensitive-operations limiters (`trust proxy` enabled for Render).
  - `upload.ts`: Multer memory storage filters for certificate PDFs and CSV bulk files.
- **`validators/`**: Zod schemas (`authValidator.ts`, `certificateValidator.ts`, `adminValidator.ts`) decoupled from controllers.
- **`controllers/`**: Thin HTTP adapters (`authController.ts`, `certificateController.ts`, `verificationController.ts`, `adminController.ts`, `analyticsController.ts`, `studentController.ts`, `subscriptionController.ts`, `notificationController.ts`, `explorerController.ts`, `settingsController.ts`).
- **`services/`**:
  - `certificateService.ts`: Issuance, dual-approval draft completion, bulk CSV processing, revocation, updates, off-chain + on-chain verification, and pending-transaction reconciliation.
  - `subscriptionService.ts`: Free/Starter/Growth/Enterprise tier lifecycle and quota checks.
  - `analyticsService.ts`: Overview, admin, institution, and student statistics.
  - `exportService.ts`: CSV, Excel, and PDF registry exports.
  - `ipfsService.ts`: Pinata IPFS pinning with local `/files` fallback.
  - `auditService.ts`, `notificationService.ts`, `emailService.ts`: Audit trails, in-app notifications, and email delivery.
- **`models/`**: Mongoose schemas (`User`, `Institution`, `Student`, `Certificate`, `BlockchainTransaction`, `Subscription`, `Setting`, `Notification`, `AuditLog`, `VerificationLog`, `IdempotencyRecord`).
- **`utils/`**: `ApiError.ts`, `asyncHandler.ts`, `authorization.ts` (multi-tenant ownership checks), `hash.ts` (`sha256`), `response.ts`, `token.ts`.
- **`tests/`**: 11 Jest + Supertest suites covering auth, security regressions, authorization, bulk issuance, PDF/QR generation, verification, and subscriptions.
