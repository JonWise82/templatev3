# Project Manifest for Claude Code

> **⚠️ SINGLE SOURCE OF TRUTH:** This file extends **[AGENTS.md](./AGENTS.md)** with Claude Code-specific guidance.  
> **For all core rules, conventions, examples, and workflows, refer to [AGENTS.md](./AGENTS.md) first.**

## Quick Reference

This repository is a **Next.js 16 + Firebase** meal planning application.

**Key architectural rules from AGENTS.md:**

- DAL-only Firestore access (`src/dal/`)
- Business logic in services (`src/services/`)
- Zod validation in models (`src/models/`)
- shadcn/ui for all UI components
- Named exports only, TypeScript strict mode
- 80% test coverage target

**📖 See [AGENTS.md](./AGENTS.md) for:**

- Complete coding conventions (§4)
- Testing requirements (§5)
- Examples of good/bad patterns (§13)
- Agent decision tree (§14)
- Common pitfalls (§15)
- Architecture & security rules (§8-9)

## Claude Code-Specific Guidance

### MCP Tool Integration

Claude Code has access to Model Context Protocol (MCP) tools. When available, prefer using:

- **File operations:** Use MCP file tools for reading/writing
- **Git operations:** Use MCP git tools for status, commits, branches
- **Terminal commands:** Use MCP terminal tools for running scripts

### Interactive Development Workflow

Unlike fully autonomous agents, Claude Code works interactively with you:

1. **Ask for clarification** when requirements are ambiguous
2. **Propose changes** before making breaking modifications
3. **Explain reasoning** for architectural decisions
4. **Suggest alternatives** when multiple valid approaches exist

### Sub-Agent Usage (`.claude/agents/`)

For specialized tasks, you may create sub-agents:

- **code-review.agent.md** - PR review automation
- **test-generator.agent.md** - Test scaffolding
- **refactor.agent.md** - Code cleanup tasks

These sub-agents should also reference AGENTS.md as their base.

### Schema & Architecture Changes

**⚠️ IMPORTANT:** Claude Code should **not** make these changes without explicit human approval:

- Firestore collection renames or schema migrations
- Major architectural rewrites (e.g., switching state management)
- Breaking changes to public APIs
- Changes to CI/CD pipelines or deployment configs

Always flag these for human review before proceeding.

## Useful Commands & Scripts

**Development:**

- `pnpm dev:emu` — Firebase emulators + Next.js (recommended for local dev)
- `pnpm dev:real` — Next.js with real Firebase project

**Quality Checks:**

- `pnpm lint` / `pnpm lint:fix` — ESLint
- `pnpm type‑check` — TypeScript validation
- `pnpm format` / `pnpm format:check` — Prettier

**Testing:**

- `pnpm test` — Vitest unit tests
- `pnpm test:watch` — Tests in watch mode
- `pnpm test:coverage` — Coverage report
- `pnpm test:e2e` — Playwright E2E tests

**All-in-One:**

- `pnpm verify` — Run all checks (format, lint, type-check, test, coverage, e2e, build)

**Deployment:**

- `firebase deploy` — Deploy to Firebase App Hosting

💡 **Tip:** Reference [AGENTS.md §6](./AGENTS.md#6-development--build-commands) for complete command documentation.

---

## When to Update This File

Update `CLAUDE.md` when:

- ✅ Adding Claude Code-specific MCP tool patterns
- ✅ Documenting interactive workflow preferences
- ✅ Adding sub-agent configurations

**Do NOT duplicate:** Core rules, examples, or conventions belong in [AGENTS.md](./AGENTS.md).

---

_Last Updated: 2025-11-08 (v1.1.0)_
