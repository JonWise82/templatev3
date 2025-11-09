# Contributing to Impact

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to this starter pack.

## 🎯 Project Philosophy

This is a **production-ready starter pack** for Next.js applications with Firebase. The goal is to provide:

- Clear, maintainable code following AGENTS.md guidelines
- Comprehensive examples of common patterns
- Strong typing and validation
- Excellent developer experience
- Production-ready infrastructure for meal planning applications

## 🛠️ Development Setup

### Prerequisites

- Node.js 22+ (check `.nvmrc`)
- pnpm (recommended) or npm
- Git
- Firebase project (for full feature testing)

### Initial Setup

1. Fork and clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/meals.git
cd meals
```

2. Install dependencies

```bash
pnpm install
```

Or with npm:

```bash
npm install
```

3. Copy environment file

```bash
cp .env.example .env.local
```

4. Add your Firebase credentials to `.env.local`

5. Run development server

```bash
pnpm dev:emu
```

Or with npm:

```bash
npm run dev:emu
```

## 📋 Before You Start

1. Check existing issues and PRs to avoid duplicates
2. For major changes, open an issue first to discuss
3. Read `AGENTS.md` for architecture and coding standards
4. Ensure your editor is configured (see `.vscode/settings.json`)

## 🔀 Workflow

### Branch Naming

- `feature/<short-description>` - New features
- `fix/<short-description>` - Bug fixes
- `docs/<short-description>` - Documentation updates
- `chore/<short-description>` - Maintenance tasks
- `refactor/<short-description>` - Code refactoring

### Commit Messages

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code formatting (not CSS)
- `refactor`: Code restructuring
- `perf`: Performance improvements
- `test`: Adding/updating tests
- `chore`: Build process, dependencies
- `ci`: CI/CD changes

**Examples:**

```bash
feat(auth): add Google sign-in support
fix(dal): handle null values in queryDocuments
docs(readme): update installation instructions
test(components): add Button component tests
```

### Making Changes

1. Create a new branch

```bash
git checkout -b feature/my-new-feature
```

2. Make your changes following these guidelines:
   - Follow TypeScript strict mode
   - Use single quotes (configured in Prettier)
   - Add JSDoc comments for exported functions
   - Include tests for new functionality
   - Update documentation as needed

3. Run quality checks

```bash
pnpm lint          # ESLint
pnpm type-check    # TypeScript
pnpm format        # Prettier
pnpm test          # Unit tests
pnpm test:e2e      # E2E tests (if applicable)
```

Or with npm:

```bash
npm run lint
npm run type-check
npm run format
npm run test
npm run test:e2e
```

4. Commit your changes

```bash
git add .
git commit -m "feat(scope): description"
```

Note: Git hooks (Husky) will automatically:

- Run `pnpm run pre-commit-checks` (ESLint, TypeScript, and Vitest unit tests)
- Run lint-staged on your files
- Validate commit message format

These local checks intentionally stop short of CI-only steps such as coverage enforcement, the production build, and Playwright E2E tests. To mirror CI locally, you can either run `pnpm run verify` or opt into the extended Husky hook in `.husky/pre-commit-extended` (which includes commented commands for coverage, build, and E2E runs).

5. Push to your fork

```bash
git push origin feature/my-new-feature
```

6. Open a Pull Request

## ✅ Pull Request Guidelines

### PR Title

Use the same format as commit messages:

```
feat(auth): add password reset functionality
```

### PR Description

Include:

```markdown
## Summary

Brief explanation of what this PR does and why

## Changes

- List of key changes
- New files added
- Modified functionality

## Testing

- [ ] Unit tests added/updated
- [ ] E2E tests added/updated (if applicable)
- [ ] Manual testing performed
- [ ] All tests pass locally

## Breaking Changes

List any breaking changes (if applicable)

## Related Issues

Closes #123
```

### Review Process

- At least one approval required
- All CI checks must pass
- No unresolved conversations
- Branch must be up to date with `main`

## 🧪 Testing Requirements

### Unit Tests

- Required for all business logic
- Required for DAL operations
- Required for utility functions
- Use Vitest + Testing Library

Example:

```typescript
import { describe, it, expect } from 'vitest';
import { myFunction } from './myModule';

describe('myFunction', () => {
  it('should return expected result', () => {
    expect(myFunction(input)).toBe(expected);
  });
});
```

### Component Tests

- Required for all UI components
- Test user interactions
- Test edge cases

Example:

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('handles click events', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledOnce();
  });
});
```

### E2E Tests

- Required for critical user flows
- Use Playwright

## 📁 File Organization

Follow the structure in `AGENTS.md`:

```
src/
├── app/          # Next.js App Router
├── components/   # React components
│   ├── auth/    # Authentication components
│   └── ui/      # Reusable UI components
├── dal/          # Data Access Layer
├── services/     # Business logic
├── models/       # Zod schemas and types
├── lib/          # Utilities and helpers
└── tests/        # Unit tests
```

## 🎨 Code Style

### TypeScript

- Always use strict mode
- Avoid `any` - use `unknown` with type guards
- Prefer interfaces for object shapes
- Use named exports

### React

- Use functional components
- Use hooks for state and effects
- Prefer composition over prop drilling
- Add JSDoc comments for props

### Naming Conventions

- Components: `PascalCase.tsx`
- Hooks: `useMyHook.ts`
- Utilities: `camelCase.ts`
- Constants: `camelCase` (not UPPER_SNAKE unless truly constant)
- Types/Interfaces: `PascalCase`

## 🔒 Safety-Critical Code

If your changes affect:

- Authentication/authorization
- Data validation
- Security rules

Request a review label on your PR.

## 📖 Documentation

- Update README.md for user-facing changes
- Update AGENTS.md for architecture changes
- Add JSDoc comments for all exported functions
- Include code examples in comments

## ❓ Questions?

- Check existing issues
- Read AGENTS.md
- Open a discussion

## 📜 License

By contributing, you agree that your contributions will be licensed under the same license as the project.
