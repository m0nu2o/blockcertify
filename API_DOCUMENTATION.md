# BlockCertify REST API Documentation

- **Base URL (Local):** `http://localhost:5000/api`
- **Base URL (Production):** `https://blockcertify-api.onrender.com/api`
- **Authentication:** `Authorization: Bearer <jwt_token>` for protected endpoints.
- **Standard Response Envelope:**
  - Success: `{ "success": true, "message": "...", "data": ... }`
  - Error: `{ "success": false, "message": "..." }`

---

## 1. Health & Public Contact

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health check |
| `GET` | `/api/health/blockchain` | Public | Sepolia RPC & smart contract status |
| `GET` | `/api/health/email` | Public | SMTP mailer configuration status |
| `POST` | `/api/contact` | Public | Contact & newsletter inquiry submission |

---

## 2. Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register `student` or `institution` account |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT + user profile |
| `POST` | `/api/auth/forgot-password` | Public | Trigger password reset email (enumeration-safe) |
| `POST` | `/api/auth/reset-password` | Public | Reset password with token |
| `GET` | `/api/auth/me` | Bearer | Get authenticated user profile & institution/student details |
| `PATCH` | `/api/auth/subscription` | Bearer | Update user subscription preference |

---

## 3. Public Explorer & Verification

### Explorer (`/api/explorer`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/explorer/latest` | Public | Fetch latest confirmed on-chain certificates |

### Verification (`/api/verification`)
All public verification endpoints are **read-only** (no gas spent or transactions broadcast):
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/verification/id` | Public | Verify by `{ certificateId }` |
| `GET` | `/api/verification/id/:certificateId` | Public | Verify by path `certificateId` |
| `POST` | `/api/verification/hash` | Public | Verify by SHA-256 `{ hash }` |
| `GET` | `/api/verification/hash/:hash` | Public | Verify by path `hash` |
| `POST` | `/api/verification/transaction` | Public | Verify by `{ transactionHash }` |
| `GET` | `/api/verification/transaction/:transactionHash` | Public | Verify by path `transactionHash` |
| `POST` | `/api/verification/qr` | Public | Verify decoded QR `{ payload }` |
| `POST` | `/api/verification/bulk` | Public | Verify up to 50 `{ certificateIds: string[] }` |

---

## 4. Certificates (`/api/certificates`)

| Method | Endpoint | Auth / Roles | Description |
| --- | --- | --- | --- |
| `GET` | `/api/certificates` | Bearer (tenant-scoped) | List certificates (`page`, `limit`, `search`, `status`) |
| `GET` | `/api/certificates/:id` | Bearer (owner/admin) | Fetch single certificate details |
| `POST` | `/api/certificates` | `institution`, `admin` | Issue single certificate or save draft (`draft=true`, optional `certificatePdf`) |
| `POST` | `/api/certificates/:id/approve` | `institution`, `admin` | Approve pending draft and anchor on Ethereum |
| `PATCH` | `/api/certificates/:id/revoke` | `institution`, `admin` | Revoke certificate with `{ reason }` on DB and chain |
| `PATCH` | `/api/certificates/:id/update` | `institution`, `admin` | Update allow-listed metadata (`degree`, `course`, `department`, etc.) |
| `POST` | `/api/certificates/bulk/upload` | `institution`, `admin` | Batch issue certificates from CSV (`file`) |
| `POST` | `/api/certificates/bulk/revoke` | `institution`, `admin` | Batch revoke `{ certificateIds, reason }` |
| `GET` | `/api/certificates/exports/:type` | `institution`, `admin` | Export certificates (`csv`, `xlsx`, `pdf`) |
| `GET` | `/api/certificates/exports/audit-logs/:type` | `admin` | Export security audit logs (`csv`, `pdf`) |

---

## 5. Students, Analytics, Notifications & Subscriptions

| Method | Endpoint | Auth / Roles | Description |
| --- | --- | --- | --- |
| `GET` | `/api/students` | `institution`, `admin` | List students scoped to institution |
| `POST` | `/api/students` | `institution`, `admin` | Create student record |
| `GET` | `/api/students/:id` | `institution`, `admin` | Get student details |
| `GET` | `/api/analytics/overview` | Public | Network-wide summary counts & monthly chart data |
| `GET` | `/api/analytics/admin` | `admin` | Overview + traffic analytics |
| `GET` | `/api/analytics/institution` | `institution`, `admin` | Institution issued/revoked/student counts |
| `GET` | `/api/analytics/student` | `student`, `institution`, `admin` | Student certificate counts & list |
| `GET` | `/api/notifications` | Bearer | List user notifications |
| `PATCH` | `/api/notifications/read-all` | Bearer | Mark all notifications read |
| `PATCH` | `/api/notifications/:id/read` | Bearer | Mark single notification read |
| `DELETE` | `/api/notifications/:id` | Bearer | Delete notification |
| `GET` | `/api/subscriptions/current` | Bearer | Current subscription status & tier |
| `POST` | `/api/subscriptions/request` | Bearer | Request plan upgrade |
| `POST` | `/api/subscriptions/cancel` | Bearer | Cancel active plan |

---

## 6. Administration (`/api/admin`) — `admin` role required

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` / `POST` | `/api/admin/users` | List or create users |
| `GET` | `/api/admin/institutions` | List registered institutions |
| `PATCH` / `POST` | `/api/admin/institutions/:id/approve` | Approve institution |
| `PATCH` / `POST` | `/api/admin/institutions/:id/suspend` | Suspend institution |
| `GET` | `/api/admin/subscriptions` | List subscription requests |
| `PATCH` / `POST` | `/api/admin/subscriptions/:id/approve` | Approve subscription request |
| `PATCH` / `POST` | `/api/admin/subscriptions/:id/reject` | Reject subscription request |
| `GET` | `/api/admin/audit-logs` | Paginated audit logs |
| `GET` | `/api/admin/blockchain-transactions` | Paginated on-chain transaction logs |
| `GET` | `/api/admin/verification-logs` | Paginated verification telemetry |
| `GET` / `PATCH` | `/api/admin/settings` | Read or update validated platform settings |
| `POST` | `/api/admin/reconcile` | Reconcile pending blockchain certificate records |
