# Security Policy

Thank you for helping keep **Traceon** and its users safe. We take security seriously and appreciate responsible disclosure of vulnerabilities.

## Supported Versions

| Component | Version | Supported |
| :--- | :--- | :---: |
| Traceon Web App (`main`) | Latest `main` branch | :white_check_mark: |
| `traceon-analyzer` CLI | `0.1.x` (latest on npm) | :white_check_mark: |
| Older snapshots / forks | Unmaintained commits | :x: |

## Reporting a Vulnerability

> **Please do NOT report security vulnerabilities through public GitHub issues, pull requests, or discussions.**

Instead, please report them privately using GitHub's private vulnerability reporting:

1. Open the [**GitHub Security Advisory form**](https://github.com/rishabhx29/Traceon/security/advisories/new).
2. Provide a clear description of the issue and its potential impact.
3. Include minimal reproduction steps, affected files/endpoints, or a proof of concept (PoC).
4. Mention whether the issue affects **Traceon Web**, **`traceon-analyzer` CLI**, or both.

## What to Expect

- **Acknowledgment:** Within **72 hours** of your report.
- **Triage & Assessment:** Within **7 days**, we will confirm whether the issue is reproducible and assess its severity.
- **Resolution & Disclosure:** Once a fix is verified, we will publish a patch release (and advisory credit if you wish) on a coordinated disclosure timeline.

## Security Architecture Highlights

- **Zero source code retention (Web):** Uploaded ZIPs and cloned repositories are parsed in ephemeral temporary storage / memory and deleted once graph metadata is built.
- **Local-only CLI execution:** `traceon-analyzer` performs all AST parsing locally and binds its interactive viewer exclusively to `127.0.0.1`.
- **Rate limiting & auth guards:** API endpoints such as Traceon AI chat (`/api/ai/chat`) require authentication, enforce input size caps, and apply Upstash Redis rate limiting.
- **Deterministic Profile DNA:** Developer DNA & CURISM scoring run deterministically in-process without transmitting source code to external LLM providers.

## Scope

In scope:
- Authentication / session bypass or OAuth token handling issues
- Arbitrary file read, path traversal, or Zip Slip vulnerabilities in repository ingestion
- Remote code execution (RCE) or command injection in git cloning, AST parsing, or CLI execution
- Cross-site scripting (XSS) in graph viewers or exported standalone HTML reports
- SSRF or rate-limit bypass on public analysis APIs

Out of scope:
- Denial-of-service attempts against hosted production infrastructure
- Issues requiring physical access or already-compromised local environments
- Automated scanner noise without a demonstrated security impact
