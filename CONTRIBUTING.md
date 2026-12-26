# Contributing to Traceon

Welcome to **Traceon**! We're thrilled you want to contribute.
This guide covers everything you need to set up your local environment, follow our engineering standards, and open your first pull request.

Please note that this project follows a [Code of Conduct](./CODE_OF_CONDUCT.md). By participating, you agree to uphold it. For security vulnerabilities, please follow our [Security Policy](./SECURITY.md) rather than opening a public issue.

---

## Table of Contents

- [About the Project](#about-the-project)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)
- [Local Setup Guide](#local-setup-guide)
- [Working on the CLI (`packages/traceon`)](#working-on-the-cli-packagestraceon)
- [Verification & Scripts](#verification--scripts)
- [Branching Strategy](#branching-strategy)
- [Submitting a PR](#submitting-a-pr)

---

## About the Project

Traceon is a unified codebase intelligence platform that maps repositories into interactive dependency graphs and evaluates GitHub developer engineering profiles using deterministic static analysis.

It ships in two forms sharing the same analysis core:
- **Traceon Web** — Next.js App Router platform for repo analysis, interactive graphs, architectural diffs, Traceon AI chat, and Profile DNA dashboards.
- **Traceon CLI (`traceon-analyzer`)** — Zero-install, offline-first CLI (`npx traceon-analyzer`) that runs locally and launches a `127.0.0.1` interactive graph viewer.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router) & React 19 |
| Language | TypeScript 5.9 |
| Styling | Tailwind CSS v4 |
| Database | MongoDB Atlas + Mongoose 8 |
| Auth | NextAuth.js v4 (Credentials, GitHub, Google) |
| Graph Rendering | React Flow (`@xyflow/react`), Dagre |
| 3D & Motion | Three.js / React Three Fiber, Framer Motion, GSAP, Lenis, Anime.js |
| AST Parsing | TypeScript Compiler API + worker threads + multi-language scanning |
| Profile DNA | Deterministic hybrid engine (AST metrics, manifest classifier, CURISM/ACID scoring) |
| AI Chat (optional) | Vercel AI SDK (`ai`) with Groq, Cerebras, and Google Gemini providers |
| Rate Limiting & Storage | Upstash Redis / Ratelimit, Vercel Blob |
| Deployment | Vercel |

---

## Project Structure

```text
Traceon/
├── .github/
│   ├── ISSUE_TEMPLATE/             # Bug report & feature request forms
│   └── PULL_REQUEST_TEMPLATE.md    # PR checklist
├── packages/
│   └── traceon/                    # Standalone CLI (`npx traceon-analyzer`)
│       ├── src/analyzer/           # Local AST scanner, parser, graph, impact core
│       ├── src/cli/                # CLI entrypoint & terminal reporter
│       ├── src/server/             # Local-only viewer server (127.0.0.1)
│       ├── src/viewer/             # Bundled React Flow viewer UI
│       └── build.mjs               # esbuild single-file bundler
├── public/                         # Brand assets & README screenshots
├── scripts/                        # Verification & test suites (*.mts)
├── src/
│   ├── app/                        # Next.js App Router pages & API routes
│   │   ├── about/                  # About page
│   │   ├── analyze/                # Repository analysis progress UI
│   │   ├── dashboard/              # Protected user dashboard
│   │   ├── docs/                   # Platform documentation page
│   │   ├── graph/[repoId]/         # Interactive graph viewer
│   │   ├── home/                   # Main landing experience
│   │   ├── login/ & signup/        # Authentication flows
│   │   ├── privacy/ & terms/       # Legal policy pages
│   │   ├── profile/                # Account settings & /profile/[username] DNA view
│   │   ├── profile-analytics/      # Profile DNA entry page
│   │   ├── repo/                   # Repository analyzer entry page
│   │   └── api/                    # REST API route handlers
│   ├── components/                 # UI components (graph, home, profile, dashboard, layout)
│   └── lib/
│       ├── analyzer/               # Clone, scan, parse, workspace, graph, impact, importance
│       ├── profile/                # GitHub fetcher, deepScan, manifestClassifier, CURISM, DNA synthesizer
│       ├── db/                     # MongoDB connection & Mongoose models
│       ├── auth.ts                 # NextAuth config
│       └── rate-limit.ts           # Upstash Redis rate limiting
├── workers/                        # Worker thread script for parallel AST parsing
├── CODE_OF_CONDUCT.md
├── LICENSE                         # MIT License
├── SECURITY.md
├── SUPPORT.md
└── README.md
```

---

## Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
| --- | :---: | --- |
| `MONGODB_URI` | Yes | MongoDB Atlas connection string |
| `NEXTAUTH_SECRET` | Yes | Random secret (minimum 32 chars, e.g. `openssl rand -base64 32`) |
| `NEXTAUTH_URL` | Yes | Local app URL (`http://localhost:3000`) |
| `GITHUB_ID` / `GITHUB_SECRET` | Optional | GitHub OAuth App credentials |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth Client credentials |
| `GITHUB_TOKEN` | Recommended | GitHub Personal Access Token (raises API rate limits for Profile DNA & deep scans) |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Optional | Upstash Redis credentials for distributed rate limiting |
| `BLOB_READ_WRITE_TOKEN` | Optional | Vercel Blob token for avatar/asset storage |
| `GROQ_API_KEY` | Optional | Enables Llama 3.3 70B in Traceon AI codebase chat (`/api/ai/chat`) |
| `CEREBRAS_API_KEY` | Optional | Enables Llama 3.1 8B in Traceon AI codebase chat |
| `GEMINI_API_KEY` | Optional | Enables Google Gemini models in Traceon AI codebase chat |

---

## Local Setup Guide

### Prerequisites

- **Node.js** ≥ 18 (CI runs Node 20)
- **npm** ≥ 9
- **Git**
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (required for persistent web features)

### Steps

```bash
git clone https://github.com/rishabhx29/Traceon.git
cd Traceon
npm install
cp .env.example .env.local
# Fill in your credentials in .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> **Tip:** To configure GitHub OAuth locally, set the callback URL to `http://localhost:3000/api/auth/callback/github`. For Google OAuth, use `http://localhost:3000/api/auth/callback/google`.

---

## Working on the CLI (`packages/traceon`)

The CLI is bundled with esbuild into a single executable file (`packages/traceon/dist/cli.js`):

```bash
npm run build:cli
node packages/traceon/dist/cli.js . --no-open
```

When changing analyzer or viewer code that affects both web and CLI, please keep the shared behavior consistent and verify the bundle rebuilds cleanly.

---

## Verification & Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run lint` | Run ESLint across the repo |
| `npm run build` | Run the production Next.js build |
| `npm run check:analysis` | Run analyzer & profile scoring verification script (`scripts/verify-analysis.mts`) |
| `npm run build:cli` | Bundle the standalone `traceon-analyzer` CLI |

---

## Branching Strategy

Please avoid pushing feature work directly to `main`. Use descriptive branch prefixes:

| Prefix | Use For |
| --- | --- |
| `feat/` | New features |
| `fix/` | Bug fixes |
| `refactor/` | Code restructuring without behavior changes |
| `docs/` | Documentation and policy updates |
| `chore/` | Dependencies, tooling, CI/CD |

Example:

```bash
git checkout -b feat/your-feature
git fetch origin
git rebase origin/main
```

---

## Submitting a PR

1. Push your branch to your fork (or repo branch if you have write access):
   ```bash
   git push origin your-branch-name
   ```
2. Open a Pull Request against `main` using the [PR template](./.github/PULL_REQUEST_TEMPLATE.md).
3. Link the related issue (e.g., `Closes #123`).
4. Ensure `npm run lint` and `npm run build` pass locally (and `npm run check:analysis` / `npm run build:cli` where applicable).
5. CodeRabbit and the maintainer will review your PR — respond to feedback cleanly.

## Need Help?

See [SUPPORT.md](./SUPPORT.md) or comment on the issue you're working on.
