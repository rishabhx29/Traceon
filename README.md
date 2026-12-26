<div align="center">

<img src="public/logo.png" alt="Traceon logo" width="96" />

# Traceon

**Codebase Intelligence & Deterministic Engineering DNA Platform**

[![npm version](https://img.shields.io/npm/v/traceon-analyzer?style=flat-square&logo=npm&logoColor=white&color=CB3837)](https://www.npmjs.com/package/traceon-analyzer)
[![npm downloads](https://img.shields.io/npm/dt/traceon-analyzer?style=flat-square&logo=npm&logoColor=white&color=CB3837)](https://www.npmjs.com/package/traceon-analyzer)
[![CodeRabbit Reviews](https://img.shields.io/coderabbit/prs/github/rishabhx29/Traceon?utm_source=oss&utm_medium=github&utm_campaign=rishabhx29%2FTraceon&labelColor=171717&color=FF570A&link=https%3A%2F%2Fcoderabbit.ai&label=CodeRabbit)](https://coderabbit.ai)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](./LICENSE)

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript_5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![React Flow](https://img.shields.io/badge/React_Flow-FF0072?style=flat-square&logo=react&logoColor=white)

[Overview](#overview) · [Screenshots](#screenshots) · [CLI](#traceon-cli) · [What's New](#recent-highlights) · [Getting Started](#getting-started) · [Architecture](#architecture) · [API](#api-reference) · [Policies](#open-source-governance--policies)

[Live App](https://traceon.vercel.app) · [Documentation](https://traceon.vercel.app/docs) · [npm Package](https://www.npmjs.com/package/traceon-analyzer) · [Report Bug](https://github.com/rishabhx29/Traceon/issues/new/choose) · [Security Policy](./SECURITY.md)

</div>

<div align="center">
  <img src="public/screenshots/home-hero.png" alt="Traceon Act 1 hero — Every codebase is a timeline" width="100%" />
  <br />
  <sub>Traceon web experience — interactive timeline hero with instant <code>npx traceon-analyzer</code> CLI access</sub>
</div>

---

## Overview

Understanding an unfamiliar codebase or evaluating engineering quality shouldn't take days of manual spelunking. **Traceon** combines AST-powered architecture analysis, evidence-based blast radius scoring, and deterministic developer profiling in one open-source platform.

Traceon ships in two forms sharing the same analysis core:

| | Traceon Web | Traceon CLI (`traceon-analyzer`) |
| :--- | :--- | :--- |
| **Run / Install** | Hosted at [traceon.vercel.app](https://traceon.vercel.app) or self-host | `npx traceon-analyzer` (zero install) |
| **Input** | GitHub URL or ZIP archive | Any local directory |
| **Requirements** | MongoDB Atlas (optional keys for OAuth / AI chat) | Node.js >= 18 only |
| **Best for** | Persistent dashboards, commit diffs, AI chat, Profile DNA | Offline local inspection, monorepos, CI JSON reports |
| **Data Handling** | Ephemeral parsing; raw source code is not retained | 100% local; viewer binds strictly to `127.0.0.1` |

---

## Screenshots

### Repository Analyzer & Impact Analysis

| Entry & Analysis Terminal | Interactive Dependency Graph & Blast Radius |
| :---: | :---: |
| <img src="public/screenshots/repo-analyzer.png" alt="Traceon Repository Analyzer entry page" width="100%" /> | <img src="public/graph-demo.png" alt="Traceon interactive dependency graph with impact analysis panel" width="100%" /> |

### Deterministic Profile DNA & Standalone CLI Viewer

| Profile DNA / CURISM Scoring Dashboard | Local CLI Viewer (`npx traceon-analyzer`) |
| :---: | :---: |
| <img src="public/screenshots/profile-sample.png" alt="Traceon Profile DNA CURISM dashboard" width="100%" /> | <img src="public/screenshots/cli-viewer.png" alt="Traceon standalone CLI interactive graph viewer" width="100%" /> |

---

## Recent Highlights

- **Deterministic Hybrid Profile DNA Engine** — Replaced external LLM calls for developer scoring with an in-process static analysis engine featuring AST metrics (McCabe cyclomatic complexity, Halstead maintainability index 0–100, error-handling ratio, security smell detection), multi-ecosystem manifest classification (`package.json`, `requirements.txt`, `go.mod`, `Cargo.toml`) across 8 technical domains, and evidence-calibrated CURISM/ACID scoring.
- **Evidence-Based Critical Module Ranking** — New `importance.ts` scorer ranks critical modules from observed entry-point and dependency evidence with cycle-safe BFS traversal and dampening for test/generated files.
- **Standalone CLI (`traceon-analyzer` / `traceon`)** — Zero-config local AST analyzer and bundled React Flow viewer published on npm, with `--json` output for CI pipelines and monorepo workspace boundary detection.
- **Redesigned Timeline Experience & Platform Pages** — New Act 1 WebGL particle canvas and hero, dedicated auth layouts (`/login`, `/signup`), and public `/about`, `/docs`, `/privacy`, `/terms`, and `sitemap.xml` pages.
- **Multi-Provider Traceon AI Chat** — Authenticated, rate-limited `/api/ai/chat` endpoint supporting Groq (`llama-3.3-70b-versatile`), Cerebras (`llama3.1-8b`), and Google Gemini (`gemini-2.5-flash` / `gemini-2.5-pro` / `gemini-1.5-*`) models with live graph context.
- **Expanded Multi-Language Scanning** — Broader file extension coverage including TypeScript, JavaScript, Vue, Svelte, Astro, Python, Go, Java, Kotlin, Rust, Ruby, PHP, C#, and Swift (with AST import resolution for JS/TS/TSX/JSX and Python/Go parsing).

---

## Traceon CLI

Run Traceon inside any repository with zero install and zero config:

```bash
npx traceon-analyzer
```

You can also invoke it via the short `traceon` binary alias when installed globally or as a dev dependency (`npm i -D traceon-analyzer`).

### Common Commands

```bash
npx traceon-analyzer                        # Analyze current directory & launch local viewer
npx traceon-analyzer ./packages/api         # Analyze a specific subdirectory
npx traceon-analyzer --json > report.json   # Emit machine-readable JSON for CI / scripts
npx traceon-analyzer --no-open --port 5000  # Start viewer without opening the browser
npx traceon-analyzer --help                 # Show all CLI flags
```

### Sample Terminal Report

```text
  traceon - analyzed src in 0.4s
  --------------------------------------------------------------

  Files            19
  Dependencies     28
  Density          1.47 edges / file

  File types
    ts     ######################## 13
    tsx    ########### 6

  Critical modules (most depended-upon files)
    analyzer/types.ts                              11 importers
    viewer/App.tsx                                 1 importers
    server/server.ts                               1 importers

  --------------------------------------------------------------

  Starting local viewer...

  o Viewer ready -> http://localhost:4399
  Press Ctrl+C to stop.
```

> [!TIP]
> The CLI lives in [`packages/traceon`](./packages/traceon) and is bundled into a single executable file with esbuild. Build it locally with `npm run build:cli`. See [`packages/traceon/README.md`](./packages/traceon/README.md) for full CLI documentation.

---

## Core Capabilities

### Repository Analyzer
- **AST-Powered Dependency Parsing** — Uses the TypeScript Compiler API in parallel worker threads rather than regex matching, plus Python and Go parsing support.
- **Interactive Graph & Inspection** — Force-directed React Flow graph with Dagre layout, search, filtering, role color-coding, and per-file LOC/import/export inspection.
- **Impact Analysis & Blast Radius** — Reverse BFS calculates direct and transitive dependents, weighted risk score (0–100), and criticality tier (Low / Moderate / Critical).
- **Circular Dependency Detection** — Automatically identifies and surfaces `A -> B -> C -> A` dependency cycles.
- **Monorepo & Workspace Support** — Detects npm, pnpm, yarn, and Lerna workspaces and visualizes cross-package boundaries.
- **Time-Travel Commit Diffs** — Compare architectural snapshots across commit history.
- **Exports** — Export graphs as PNG, SVG, PDF, or a standalone interactive HTML viewer (`/api/export/static-html`).
- **Traceon AI Chat** — Optional multi-provider architectural Q&A grounded in your analyzed dependency graph.

### Profile DNA & CURISM Analytics
- **Deterministic Quality Scoring** — Evaluates observable signals from GitHub repositories with zero external LLM dependency for profile scoring (`schemaVersion` cached for 24h in MongoDB).
- **6-Axis CURISM Breakdown** — Reliability, Security, Maintainability, Influence, Contribution, and Uniqueness, backed by AST complexity, test-to-code ratio, CI/lint hygiene, lockfile presence, and security smell scans.
- **Manifest Intelligence** — Parses `package.json`, `requirements.txt`, `go.mod`, and `Cargo.toml` across 8 domains: *AI & Machine Learning*, *Backend & APIs*, *Databases & Storage*, *DevOps & Cloud*, *Frontend & UI*, *Security & Auth*, *Systems & Tooling*, and *Testing & Quality*.
- **Developer Archetype & Engineering DNA** — Classifies primary/secondary engineering archetypes and generates strengths, weaknesses, and architecture maturity narratives.
- **Squad Matcher** — Paste a target tech stack to evaluate compatibility against verified repository evidence.

### Platform & Security
- **Authentication** — Email/password credentials, GitHub OAuth, Google OAuth, and JWT sessions via NextAuth.js.
- **Rate Limiting & Guardrails** — Upstash Redis rate limiting and strict payload size validation on AI and analysis endpoints.
- **Zero Source Retention** — Uploaded archives and cloned repositories are parsed in ephemeral storage and purged after graph construction.

---

## Architecture

```text
┌──────────────────────────────────────────────────────────────────────┐
│                           Client (React 19)                          │
│  Timeline Hero  ·  Repo Analyzer  ·  Graph Viewer  ·  Profile DNA    │
├──────────────────────────────────────────────────────────────────────┤
│                       Next.js 16 (App Router)                        │
│       Server Components  ·  REST API Routes  ·  Auth Middleware      │
├──────────────────────────────────┬───────────────────────────────────┤
│       Repository Pipeline        │   Deterministic Profile Pipeline  │
│  Clone/ZIP -> Scan -> Worker AST │  GitHub Git Trees -> Deep Scan    │
│  -> Graph/Importance -> Impact   │  -> Manifests -> CURISM & DNA     │
├──────────────────────────────────┴───────────────────────────────────┤
│                       Persistence & Edge Services                    │
│       MongoDB Atlas (Mongoose)  ·  Upstash Redis  ·  Vercel Blob     │
└──────────────────────────────────────────────────────────────────────┘
```

### Impact Scoring Tiers

| Risk Level | Score | Meaning |
| :--- | :---: | :--- |
| **Critical** | `60–100` | High blast radius — changes affect many direct or transitive dependents |
| **Moderate** | `30–59` | Shared module — review downstream consumers before refactoring |
| **Low** | `0–29` | Isolated leaf or utility module — lower risk to modify |

---

## Getting Started

### Prerequisites

- **Node.js** >= 18 (CI runs Node.js 20)
- **npm** >= 9
- **Git**
- **MongoDB Atlas** cluster (free tier works)

### Installation

```bash
git clone https://github.com/rishabhx29/Traceon.git
cd Traceon
npm install
cp .env.example .env.local
```

Configure `.env.local`:

```env
# Required — Database & Auth
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/traceon
NEXTAUTH_SECRET=your_random_secret_minimum_32_chars
NEXTAUTH_URL=http://localhost:3000

# Optional — OAuth Providers
GITHUB_ID=your_github_oauth_app_id
GITHUB_SECRET=your_github_oauth_app_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Recommended — Raises GitHub API rate limits for Profile DNA & deep scans
GITHUB_TOKEN=your_github_personal_access_token

# Optional — Rate limiting & Blob storage
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
BLOB_READ_WRITE_TOKEN=

# Optional — Traceon AI codebase chat providers (/api/ai/chat)
GROQ_API_KEY=
CEREBRAS_API_KEY=
GEMINI_API_KEY=
```

> [!NOTE]
> `GROQ_API_KEY`, `CEREBRAS_API_KEY`, and `GEMINI_API_KEY` are only required if you want to enable the optional **Traceon AI** codebase chat endpoint. **Profile DNA & CURISM scoring run deterministically without any LLM API key.**

> [!TIP]
> Generate `NEXTAUTH_SECRET` with `openssl rand -base64 32`.

### Development & Verification Scripts

```bash
npm run dev              # Start Next.js dev server at http://localhost:3000
npm run lint             # Run ESLint
npm run build            # Run production build
npm run check:analysis   # Verify deterministic analyzer & profile scoring
npm run build:cli        # Bundle standalone traceon-analyzer CLI
```

---

## Project Structure

```text
Traceon/
├── .github/                  # PR template and issue forms
├── packages/traceon/         # Standalone CLI package (traceon-analyzer)
├── public/                   # Brand assets and README screenshots
├── scripts/                  # Verification & unit test suites (*.mts)
├── src/
│   ├── app/                  # Next.js App Router pages & REST API routes
│   ├── components/           # UI modules (graph, home, profile, dashboard, layout)
│   └── lib/
│       ├── analyzer/         # Clone, scan, AST parse, workspace, graph, impact, importance
│       ├── profile/          # GitHub fetcher, deepScan, manifestClassifier, CURISM, DNA
│       ├── db/               # MongoDB connection & Mongoose models
│       ├── auth.ts           # NextAuth configuration
│       └── rate-limit.ts     # Upstash Redis rate limiting
├── workers/                  # Worker thread entry for parallel AST parsing
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE
├── SECURITY.md
└── SUPPORT.md
```

---

## API Reference

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/analyze` | Optional | Start analysis from a GitHub repository URL |
| `POST` | `/api/analyze/upload` | Optional | Upload a ZIP archive for ephemeral analysis |
| `GET` | `/api/graph/:repoId` | Session | Fetch dependency graph nodes, edges, and metrics |
| `GET` | `/api/impact/:repoId` | Session | Fetch impact analysis and critical module ranking |
| `GET` | `/api/architecture/:repoId` | Session | Fetch architectural summary & workspace insights |
| `GET` | `/api/refactor/:repoId` | Session | Fetch evidence-based refactoring suggestions |
| `POST` | `/api/export/static-html` | Session | Export standalone interactive HTML graph viewer |
| `POST` | `/api/ai/chat` | Required | Rate-limited streaming AI chat grounded in repo graph |
| `GET` | `/api/dashboard` | Required | Fetch authenticated user's analyzed repositories |
| `GET` | `/api/repository/:id` | Session | Fetch repository analysis status |
| `GET` | `/api/profile/:username` | Public | Run or retrieve cached deterministic Profile DNA |
| `GET` | `/api/stats` | Public | Platform usage statistics |
| `POST` | `/api/auth/signup` | Public | Register a credentials account |
| `GET` / `PUT` | `/api/user/profile` | Required | Read or update user profile |
| `GET` | `/api/ping` | Public | Health check |

---

## Deployment

### Vercel (Recommended)

1. Push your fork or repository to GitHub.
2. Import the project in the [Vercel Dashboard](https://vercel.com/new).
3. Add your environment variables from `.env.example` (plus any optional AI chat keys).
4. Deploy — Vercel automatically builds Next.js 16.

> [!IMPORTANT]
> Allowlist `0.0.0.0/0` (or Vercel's egress IP ranges) in MongoDB Atlas Network Access so serverless functions can connect.

---

## Open Source Governance & Policies

Traceon is open-source software maintained in public. All community participation and usage are governed by the following documents:

| Document | Description |
| :--- | :--- |
| [LICENSE](./LICENSE) | MIT License — copyright, permissions, and warranty disclaimer |
| [CONTRIBUTING.md](./CONTRIBUTING.md) | Local setup, branching conventions, verification checks, and PR workflow |
| [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) | Contributor Covenant v2.1 community standards and enforcement guidelines |
| [SECURITY.md](./SECURITY.md) | Supported versions, zero-retention architecture, and private vulnerability reporting |
| [SUPPORT.md](./SUPPORT.md) | Documentation links, CLI diagnostics, and how to get help |
| [Privacy Policy](https://traceon.vercel.app/privacy) | Zero source-code retention, OAuth token handling, and data deletion rights |
| [Terms of Service](https://traceon.vercel.app/terms) | Acceptable use, fair rate limits, IP ownership, and analytical disclaimer |

---

## Roadmap

- [x] GitHub URL & ZIP archive ingestion
- [x] TypeScript Compiler API AST parsing with worker threads
- [x] Interactive dependency graph & blast radius impact engine
- [x] Evidence-based critical module ranking (`importance.ts`)
- [x] Circular dependency detection & monorepo/workspace support
- [x] Time-travel architectural diffs
- [x] PNG, SVG, PDF, and standalone interactive HTML exports
- [x] Multi-provider Traceon AI codebase chat
- [x] Deterministic Hybrid Profile DNA & CURISM scoring engine
- [x] Squad Matcher stack compatibility checker
- [x] Standalone `traceon-analyzer` CLI with offline viewer & `--json` CI mode
- [x] Public `/about`, `/docs`, `/privacy`, `/terms`, and open-source governance policies
- [ ] VS Code extension
- [ ] Deeper AST import resolution for Python, Go, and Rust
- [ ] Team collaboration & shared architecture workspaces

---

<div align="center">

Built by [Rishabh](https://github.com/rishabhx29) · Open-source under the [MIT License](./LICENSE)

*Because understanding code—and the people who build it—shouldn't require reading all of it.*

</div>
