# AGENTS.md

## 1. Purpose

This file defines how autonomous or semi-autonomous coding agents (e.g. OpenAI Codex, GitHub Copilot Workspace, or similar tools) should interpret, modify, and extend this repository.

It ensures all agent-generated work aligns with the necessary software engineering standards, clean-code principles, and domain-specific safety requirements.

---

## 2. Project Overview

- **Stack:** Next.js 16 (App Router) · TypeScript (strict mode) · Tailwind CSS · Firebase (Firestore, Auth, Firebase App Hosting)
- **UI Library:** shadcn/ui — use shadcn components for all frontend UI development
- **Pattern:** Component-level rendering + Data Access Layer (DAL) for Firestore interactions
- **Validation:** Zod schemas for data validation where needed
- **Purpose:** Build a meal planning application with recipe management and user favorites

Agents must preserve correctness, clarity, and user experience in any generated code.

All planning artifacts (e.g. task breakdowns, design notes, or implementation strategies) and resulting code changes must
explicitly consider the end-user experience—call out user-facing impacts, accessibility implications, and usability risks,
then implement solutions that uphold or improve those qualities.

---

## 3. Repository Structure

```
/src/
  /app/            ← Next.js App Router routes and server components
  /components/     ← Reusable UI components
  /constants/      ← App constants (collections, routes, errors)
  /dal/            ← Firestore Data Access Layer (fetch/update/validate)
  /hooks/          ← Custom React hooks
  /lib/            ← Utilities, helpers, configuration
  /models/         ← Zod schemas and typed models
  /services/       ← Domain/business logic
  /tests/          ← Unit & integration tests
  /types/          ← Shared TypeScript types
  /utils/          ← Helper functions
/public/           ← Static assets (images, icons, PDFs)
```

**Agents must:**

- Place new code in the correct folder by responsibility.
- Use the DAL for all Firestore interactions (no direct SDK calls elsewhere).
- Avoid modifying `/public/`, `/node_modules/`, `.firebase/`, or build artefacts.

---

## 4. Coding Conventions

- **Language:** TypeScript only.
- **Imports:** Use ES modules; no `require`.
- **Exports:** Named exports only.
- **UI Components:** Use shadcn/ui components for all frontend development. Install new components via `pnpm dlx shadcn@latest add <component-name>` rather than building custom UI primitives.
- **Naming:**
  - Components → `PascalCase.tsx`
  - Hooks → `useXxx.ts`
  - Utilities / services → `camelCase.ts`
- **Formatting:**
  - 2-space indentation
  - Single quotes
  - Trailing commas
  - No unused variables or `any` types
- **Validation:**
  - Use Zod schemas for data validation where needed
  - Follow TypeScript best practices for type safety
- **Comments:**
  - JSDoc for exported functions/classes.
- **Functional style:** Prefer pure functions, immutability, and composition over inheritance.

---

## 5. Testing & Quality Checks

All changes must be testable and type-safe.

- **Framework:** Vitest / Testing Library for unit and integration tests, Playwright for end-to-end (E2E) tests
- **Required checks before merge:**
  ```bash
  pnpm run lint \
    && pnpm run type-check \
    && pnpm run test \
    && pnpm run test:e2e \
    && pnpm run build
  ```
- **Coverage target:** ≥ 80 %
- **Test authoring expectations:**
  - Every feature or bug fix must include or update unit tests (`pnpm run test`) that validate the smallest pieces of logic.
  - Integration tests must exercise cross-module behavior (e.g. DAL ↔ services ↔ UI) whenever data flow or side effects change.
  - Add or adjust Playwright E2E tests (`pnpm run test:e2e`) for user journeys affected by the change. If an E2E scenario does not exist, create one or document why it is not required in the PR description.
  - Capture and attach up-to-date UI snapshots (screenshots or recordings) for any user-facing change whenever the environment allows it, noting any limitations in the PR if a snapshot cannot be produced.
- **Rules:**
  - External calls must be mocked (e.g. `msw`, `vi.fn`).
  - DAL and services tests must validate correct units and data bounds.
  - All tests must pass locally and in CI prior to merge.
  - PR descriptions must explicitly list the unit, integration, and E2E commands executed (including skipped steps with justification).

---

## 6. Development & Build Commands

```bash
pnpm dev:emu        # Local development with Firebase emulators (recommended)
pnpm dev:real       # Local development with real Firebase project
pnpm lint           # ESLint checks
pnpm lint:fix       # ESLint with auto-fix
pnpm type-check     # TypeScript validation
pnpm test           # Run unit tests
pnpm test:watch     # Run unit tests in watch mode
pnpm test:e2e       # Run Playwright E2E tests
pnpm build          # Production build
pnpm verify         # Run all checks (format, lint, type-check, test, coverage, e2e, build)
firebase deploy     # Deploy to Firebase App Hosting
```

Agents may reference but not modify CI/CD configuration files unless instructed.

---

## 7. Git & Pull Request Workflow

- **Branch names:**
  - `feature/<short-description>`
  - `fix/<short-description>`
  - `chore/<short-description>`
- **Commit format:** Conventional Commits
  Example: `feat(dal): add fetchRecipe function`
- **Pull Requests:**
  - Include summary, reasoning, and testing evidence.
  - Provide visual validation for UI updates via attached screenshots or videos when feasible.
  - Must pass all checks before merge.
- **Merging:** No direct commits to `main` / `master`.

---

## 8. Architecture & Domain Patterns

- **Separation of concerns:**
  - UI → `/app` and `/components`
  - Business logic → `/services`
  - Data access → `/dal`
  - Validation → `/models`
- **Firestore access:** through DAL only (CRUD helpers with validation).
- **Async operations:** use `try / catch` + typed error objects.
- **No hidden side effects:** functions should not write to Firestore or console unless expected.

---

## 9. Security & Compliance

- **Server-side secrets**: Never commit server-side secrets (service account keys, private API keys, database passwords). Use `.env.local` for dev and environment-configured secrets in CI.
- **Client-side Firebase config**: Firebase client SDK configuration (variables prefixed with `NEXT_PUBLIC_FIREBASE_*`) is safe to expose in code, `apphosting.yaml`, or environment files—these are public by design and protected by Firebase Security Rules.
- Validate all external inputs server-side.
- Apply the principle of least privilege for Firebase Rules / Functions.

---

## 10. Agent Permissions & Limitations

Agents **may:**

- Refactor for clarity, type safety, and consistency.
- Add or update tests, documentation, and non-breaking features.
- Extend DAL or services if following established patterns.

Agents **must not:**

- Introduce new external dependencies (> 1 MB or unvetted).
- Commit directly to protected branches.
- Remove or alter safety-review comments.

---

## 11. Human Review Requirements

Any change that impacts:

- Data model / Firestore schema
- Authentication, authorization, or security
- Third-party dependencies or configurations
  must be reviewed by a human maintainer prior to merge.

---

## 12. Nested AGENTS.md Files

Subdirectories may include their own `AGENTS.md` files to refine these rules locally.
For example:

Nested files override or complement these root rules for that folder tree.

---

## 13. Examples

### ✅ Good: Adding a New Recipe Feature

**Correct implementation flow:**

1. **Define the data model** (`/models/recipe.ts`):

```typescript
import { z } from 'zod';

export const RecipeSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  ingredients: z.array(z.string()),
  steps: z.array(z.string()),
  prepTime: z.number().positive(),
});

export type Recipe = z.infer<typeof RecipeSchema>;
```

2. **Add DAL function** (`/dal/recipes.ts`):

```typescript
import { RecipeSchema } from '@/models/recipe';

export async function getRecipeById(id: string): Promise<Recipe> {
  const doc = await getDoc(doc(db, 'recipes', id));
  const data = RecipeSchema.parse({ id: doc.id, ...doc.data() });
  return data;
}
```

3. **Create service layer** (`/services/recipes.service.ts`):

```typescript
import { getRecipeById } from '@/dal/recipes';

export async function fetchRecipeWithValidation(id: string) {
  try {
    return await getRecipeById(id);
  } catch (error) {
    throw new RecipeNotFoundError(id);
  }
}
```

4. **Build UI component** (`/components/recipes/RecipeCard.tsx`):

```typescript
import { Card, CardHeader, CardTitle } from '@/components/ui/card';

export function RecipeCard({ recipe }: { recipe: Recipe }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{recipe.title}</CardTitle>
      </CardHeader>
    </Card>
  );
}
```

5. **Add tests** (`/tests/services/recipes.service.test.ts`):

```typescript
import { describe, it, expect, vi } from 'vitest';

describe('fetchRecipeWithValidation', () => {
  it('should fetch recipe successfully', async () => {
    // Test implementation
  });
});
```

### ❌ Bad: Common Anti-Patterns

**Wrong: Direct Firestore query in component**

```typescript
// ❌ NEVER DO THIS
export function RecipeList() {
  const [recipes, setRecipes] = useState([]);

  useEffect(() => {
    // Direct Firebase SDK usage in component
    getDocs(collection(db, 'recipes')).then(/* ... */);
  }, []);
}
```

**Wrong: Using `any` type**

```typescript
// ❌ NEVER DO THIS
export function processRecipe(data: any) {
  return data.title; // No type safety
}
```

**Wrong: Default exports**

```typescript
// ❌ NEVER DO THIS
export default function RecipeCard() {
  /* ... */
}

// ✅ DO THIS INSTEAD
export function RecipeCard() {
  /* ... */
}
```

**Wrong: Missing validation**

```typescript
// ❌ NEVER DO THIS
export async function createRecipe(data: unknown) {
  await addDoc(collection(db, 'recipes'), data); // No validation!
}

// ✅ DO THIS INSTEAD
export async function createRecipe(data: unknown) {
  const validated = RecipeSchema.parse(data);
  await addDoc(collection(db, 'recipes'), validated);
}
```

---

## 14. Agent Decision Tree

When asked to implement a new feature, follow this decision tree:

```
📋 New Feature Request
    │
    ├─→ 1. Does it need data storage?
    │       YES → Create/update Zod schema in /models/
    │       NO  → Skip to step 2
    │
    ├─→ 2. Does it need data access?
    │       YES → Add DAL functions in /dal/
    │       NO  → Skip to step 3
    │
    ├─→ 3. Does it have business logic?
    │       YES → Create service in /services/
    │       NO  → Skip to step 4
    │
    ├─→ 4. Does it need UI components?
    │       YES → Check if shadcn/ui component exists
    │             EXISTS    → Use it from /components/ui/
    │             NOT FOUND → Install via `pnpm dlx shadcn@latest add <component>`
    │       NO  → Skip to step 5
    │
    ├─→ 5. Does it need custom React logic?
    │       YES → Create custom hook in /hooks/
    │       NO  → Skip to step 6
    │
    ├─→ 6. Add tests
    │       - Unit tests for services/DAL
    │       - Component tests for UI
    │       - E2E tests for critical user flows
    │
    └─→ 7. Update documentation
            - Add JSDoc comments
            - Update README if needed
            - Note breaking changes
```

**Example decision flow for "Add favorite recipe feature":**

1. ✅ Needs storage → Create `FavoriteSchema` in `/models/favorite.ts`
2. ✅ Needs data access → Add `toggleFavorite()` in `/dal/favorites.ts`
3. ✅ Has business logic → Add validation in `/services/favorites.service.ts`
4. ✅ Needs UI → Use shadcn/ui `Button` component for toggle
5. ✅ Needs React logic → Create `useFavoriteToggle()` hook
6. ✅ Add tests for all layers
7. ✅ Document the new feature

---

## 15. Common Pitfalls

### ❌ Type Safety Violations

- **Using `any` type** → Use `unknown` with type guards instead
- **Skipping Zod validation** → Always validate external data
- **Optional fields without justification** → Avoid `.optional()` unless truly optional

### ❌ Architecture Violations

- **Direct Firestore calls outside DAL** → Always use DAL functions
- **Business logic in components** → Move to services
- **Missing error handling** → Wrap async calls in try/catch

### ❌ Code Style Issues

- **Default exports** → Use named exports only
- **Inconsistent naming** → Follow PascalCase/camelCase conventions
- **Missing JSDoc** → Document all exported functions

### ❌ Testing Gaps

- **No tests for new features** → Always add tests
- **Unmocked external calls** → Mock Firebase, HTTP calls
- **Insufficient coverage** → Aim for ≥ 80%

### ❌ Git Workflow Issues

- **Non-conventional commits** → Use `feat:`, `fix:`, `chore:` prefixes
- **Large, unfocused PRs** → Keep PRs focused and small
- **Missing PR descriptions** → Always explain changes

### ❌ Security Issues

- **Committing secrets** → Use `.env.local` and Secret Manager
- **Client-side validation only** → Always validate server-side
- **Overly permissive Firebase rules** → Follow least privilege

---

## 16. Continuous Improvement

This document should evolve with the codebase.
When new architectural standards, test frameworks, or compliance processes are introduced, update this file so agents always operate within the correct context.

### Document Version

**Version:** 1.1.0  
**Last Updated:** 2025-11-08

### Changelog

- **2025-11-08 (v1.1.0):**
  - Updated domain from safety engineering to meal planning application
  - Added `dev:emu` and `dev:real` development commands
  - Removed hazard/risk calculation references
  - Added Examples section with good/bad patterns
  - Added Agent Decision Tree for feature implementation
  - Added Common Pitfalls section
  - Added version tracking and changelog

- **Previous versions:** Initial meal planning app setup

---

_End of AGENTS.md_
