# BlockCertify Project Structure

BlockCertify is organized into three npm workspaces (`client`, `server`, `contracts`) plus shared deployment and documentation files at the repository root.

```text
Block Certify/
├── client/                     # Next.js 15 App Router frontend (Cloudflare Pages/Workers)
│   ├── app/                    # File-system routes, layouts, global CSS, NextAuth route
│   ├── components/             # Feature-organized UI components
│   │   ├── dashboard/          # Dashboard cards, analytics charts, diploma canvas, designer
│   │   ├── forms/              # Auth, issuance, bulk CSV, and contact forms
│   │   ├── layout/             # Navbar, footer, shells, search dialog, theme switcher
│   │   ├── marketing/          # Hero, feature/metric cards, FAQs, 3D/particle visuals
│   │   ├── providers/          # Session, theme, preferences, Lenis, Web3 providers
│   │   ├── ui/                 # Reusable primitive controls (button, input, badge, card)
│   │   └── verification/       # Public verification portal widget & QR scanner
│   ├── contexts/               # React Contexts (font, language, preferences, theme)
│   ├── data/                   # Fallback certificate JSON data
│   ├── hooks/                  # Reusable React hooks (e.g., use-mounted)
│   ├── public/                 # Static assets, icons, PWA manifest, service worker
│   ├── services/               # API client, NextAuth options, subscription & IndexedDB helpers
│   ├── styles/                 # CSS design tokens
│   ├── types/                  # Shared TypeScript & NextAuth module augmentations
│   └── utils/                  # Shared formatting, cn(), and theme definitions
│
├── server/                     # Node.js + Express + MongoDB REST API (Render)
│   └── src/
│       ├── blockchain/         # Ethers.js + Sepolia smart contract integration
│       ├── config/             # Environment validation and configuration
│       ├── controllers/        # HTTP request handlers
│       ├── database/           # Mongoose connection & seed script
│       ├── middleware/         # Auth/RBAC, error handling, rate limiters, multer uploads
│       ├── models/             # Mongoose schemas (User, Institution, Certificate, etc.)
│       ├── routes/             # Express route definitions
│       ├── services/           # Business logic, IPFS, PDF, email, export, analytics
│       ├── tests/              # Jest + Supertest unit and security tests
│       ├── types/              # Express type extensions
│       ├── utils/              # Error classes, async wrapper, tenant auth, hashing, JWT
│       ├── validators/         # Zod request validation schemas
│       ├── app.ts              # Express app setup and security middleware stack
│       └── server.ts           # HTTP server bootstrap and blockchain diagnostics
│
├── contracts/                  # Solidity smart contract workspace
│   ├── contracts/              # BlockCertifyRegistry.sol
│   ├── scripts/                # Hardhat contract deployment script
│   └── test/                   # Hardhat/Chai smart contract tests
│
├── database/                   # Reference sample-users.json artifact
├── docs/                       # Supplemental design notes
├── pages-deploy/               # Cloudflare Pages bridge worker (`_worker.js`)
├── scripts/                    # Developer helper scripts
├── API_DOCUMENTATION.md        # REST API endpoint reference
├── BACKEND_STRUCTURE.md        # Detailed backend architecture guide
├── FRONTEND_STRUCTURE.md       # Detailed frontend architecture guide
├── PROJECT_STRUCTURE.md        # This high-level architecture map
└── README.md                   # Project overview & quick start
```

## Workspace Connections

1. **`client` -> `server`**: Browser and NextAuth server-side `CredentialsProvider` communicate with Express over HTTPS (`NEXT_PUBLIC_API_URL`) using `Authorization: Bearer <jwt>`.
2. **`server` -> `database`**: Express connects to MongoDB via `server/src/database/connection.ts` and persists all domain models.
3. **`server` -> `contracts`**: `server/src/blockchain/blockchainService.ts` uses `ethers` v6 to issue, update, revoke, and read certificate state on `BlockCertifyRegistry.sol` (Sepolia).
