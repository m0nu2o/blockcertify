# BlockCertify

BlockCertify is a blockchain-backed digital certificate issuance and verification platform built as a TypeScript monorepo with a **Next.js 15** frontend, an **Express + MongoDB** backend API, and a **Hardhat/Solidity** smart contract deployed on **Ethereum Sepolia**.

---

## Documentation Index

- **[PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)** — Complete monorepo architecture and workspace overview
- **[FRONTEND_STRUCTURE.md](./FRONTEND_STRUCTURE.md)** — Next.js App Router pages, feature-grouped components, services, contexts, and hooks
- **[BACKEND_STRUCTURE.md](./BACKEND_STRUCTURE.md)** — Express layered architecture (`routes -> validators -> controllers -> services -> models/blockchain/database`)
- **[API_DOCUMENTATION.md](./API_DOCUMENTATION.md)** — Full REST API endpoints, auth requirements, and response contracts

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend (`client/`)** | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, NextAuth.js, Framer Motion, GSAP, Recharts, `html2canvas` + `jsPDF`, `html5-qrcode`, OpenNext Cloudflare |
| **Backend (`server/`)** | Node.js, Express 4, TypeScript, MongoDB + Mongoose, JWT, `bcryptjs`, Zod, Helmet, Rate Limiting, PDFKit, Nodemailer, IPFS/Pinata, Jest + Supertest |
| **Blockchain (`contracts/`)** | Solidity (`BlockCertifyRegistry.sol`), Hardhat, Ethers.js v6 (Ethereum Sepolia Testnet) |

---

## Quick Start (Local Development)

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy the example templates and populate your local values (never commit `.env` files):
- `server/.env.example` -> `server/.env`
- `client/.env.example` -> `client/.env.local`
- `contracts/.env.example` -> `contracts/.env`

### 3. Run frontend and backend together
```bash
npm run dev
```
- **Frontend:** `http://localhost:3000`
- **Backend API:** `http://localhost:5000`

### 4. Useful Workspace Scripts
| Command | Purpose |
| --- | --- |
| `npm run dev` | Run client and server concurrently |
| `npm run lint` | Lint client (`eslint --max-warnings=0`) and server (`tsc --noEmit`) |
| `npm run test` | Run backend Jest suite (`11` suites) and Hardhat contract tests |
| `npm run seed` | Seed sample admin, institution, student, and certificate records |
| `npm run build` | Build client, server, and compile Solidity contracts |
| `npm run build:cloudflare` | Build Next.js + OpenNext Cloudflare Worker bundle |
| `npm run deploy:prod` | Build and deploy to Cloudflare Workers and Cloudflare Pages |
