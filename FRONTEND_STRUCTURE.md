# Frontend Architecture (`client/`)

The frontend uses **Next.js 15 App Router** with TypeScript, Tailwind CSS, NextAuth.js, and `@opennextjs/cloudflare` for edge deployment.

## Directory Guide

### `client/app/` (Routes & Layouts)
Next.js App Router requires route segments to live inside `app/`:
- `/` (`page.tsx`) — Public landing page with Hero CTA, metrics, features, testimonials, FAQs, and newsletter signup
- `/verify` — Multi-mode verification portal (Certificate ID, QR Scan, Document SHA-256 Hash, Transaction Hash, Bulk IDs)
- `/explorer` — Real-time public ledger of recently minted certificates
- `/certificate/[id]` — Public credential inspection page with Certificate PDF download, Audit Receipt PDF, JSON Proof export, and LinkedIn share
- `/login`, `/register`, `/forgot-password`, `/reset-password` — Authentication pages
- `/pricing`, `/features`, `/services`, `/about`, `/documentation`, `/faqs`, `/contact`, `/privacy-policy`, `/terms`, `/offline` — Marketing and utility pages
- `/dashboard` — Unified operations overview (role-aware)
- `/dashboard/student` — Student credential vault and verification stats
- `/dashboard/institution` — Institution single/bulk issuance, certificate lifecycle table, search, pagination, and revocation
- `/dashboard/institution/approvals` — Dual-authorizer pending draft review & on-chain mint approval queue
- `/dashboard/institution/designer` & `/dashboard/design-preview` — Certificate template customization tools
- `/dashboard/admin` — Platform-wide analytics, institution approvals, subscription approvals, audit/blockchain/verification logs, settings
- `/dashboard/profile` — Profile preferences, local avatar upload, wallet connect, and sign-out
- `/api/auth/[...nextauth]` — NextAuth credentials route handler

### `client/components/`
- **`layout/`**: `navbar.tsx`, `footer.tsx`, `marketing-shell.tsx`, `dashboard-shell.tsx`, `logo.tsx`, `search-dialog.tsx`, `settings-dropdown.tsx`, `theme-switcher.tsx`
- **`marketing/`**: `hero.tsx`, `metric-card.tsx`, `feature-card.tsx`, `faq-list.tsx`, `section-title.tsx`, `charts.tsx`, `particle-background.tsx`
- **`verification/`**: `verification-widget.tsx` (5 verification modes + PDF/audit export), `qr-scanner.tsx` (`html5-qrcode` integration)
- **`dashboard/`**: `dashboard-primitives.tsx`, `analytics-chart.tsx`, `certificate-detail-modal.tsx`, `diploma-canvas.tsx`, `notification-dropdown.tsx`, `template-designer.tsx`
- **`forms/`**: `auth-form.tsx`, `certificate-issuance-form.tsx`, `bulk-certificate-upload-form.tsx`, `contact-form.tsx`
- **`providers/`**: `providers.tsx` (Service Worker registration + Toaster + Session/Theme), `lenis-provider.tsx`, `web3-provider.tsx`
- **`ui/`**: `badge.tsx`, `button.tsx`, `glass-card.tsx`, `input.tsx`, `textarea.tsx`

### `client/services/`
- `api.ts` — Typed `apiFetch` client with `ApiHttpError`, timeouts, and bearer token injection
- `auth.ts` — NextAuth `authOptions` (`CredentialsProvider` calling `/api/auth/login` with retry on transient `502/503/504`)
- `subscription.ts` — Plan fetch, upgrade request, and cancellation API helpers
- `avatar-storage.ts` — IndexedDB helper for persisting user avatars locally

### `client/contexts/`, `client/hooks/`, `client/utils/`, `client/data/`, `client/styles/`
- `contexts/` — `font-provider.tsx`, `language-provider.tsx`, `preferences-provider.tsx`, `theme-provider.tsx`
- `hooks/` — `use-mounted.ts`
- `utils/` — `utils.ts` (`cn`, `formatDate`, `formatNumber`) and `themes.ts` (12 built-in visual themes)
- `data/` — `fallback-certificates.json`
- `styles/` — `design-tokens.css`
- `middleware.ts` — Protects `/dashboard/:path*` routes via NextAuth JWT middleware
