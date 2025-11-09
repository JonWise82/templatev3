## 1. Purpose

> **⚠️ SINGLE SOURCE OF TRUTH:** This file extends **[AGENTS.md](../AGENTS.md)** with GitHub Copilot-specific guidance.  
> **For all core rules, conventions, examples, and workflows, refer to [AGENTS.md](../AGENTS.md) first.**

This file provides GitHub Copilot with project-specific context to generate better code suggestions and completions.

---

## 2. Quick Reference

**Tech Stack:** Next.js 16 + TypeScript + Firebase + shadcn/ui  
**Domain:** Meal planning application with recipe management

**📖 For detailed guidance, see [AGENTS.md](../AGENTS.md):**

- Repository structure (§3)
- Coding conventions (§4)
- Testing requirements (§5)
- **Examples of good/bad code** (§13)
- **Decision tree for features** (§14)
- **Common pitfalls to avoid** (§15)

**Key architectural rules:**

- ✅ Use DAL for all Firestore access (`src/dal/`)
- ✅ Business logic in services (`src/services/`)
- ✅ Zod schemas in models (`src/models/`)
- ✅ shadcn/ui components for UI (`pnpm dlx shadcn@latest add <name>`)
- ✅ Named exports only
- ❌ No direct Firestore SDK calls outside DAL
- ❌ No `any` types
- ❌ No default exports

---

## 3. GitHub Copilot-Specific Guidance

### Code Completion Preferences

When suggesting code completions:

1. **Always use named exports** - Never suggest `export default`
2. **Prefer existing patterns** - Look at similar files in the same directory
3. **Use shadcn/ui components** - Don't create custom UI primitives
4. **Include JSDoc comments** - For all exported functions
5. **Add proper error handling** - Wrap async operations in try/catch

### Inline Suggestions

**For DAL functions:**

```typescript
/**
 * Fetch a recipe by ID from Firestore
 * @param id - Recipe document ID
 * @returns Validated recipe data
 */
export async function getRecipeById(id: string): Promise<Recipe> {
  const docRef = doc(db, COLLECTIONS.RECIPES, id);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) {
    throw new RecipeNotFoundError(id);
  }
  return RecipeSchema.parse({ id: docSnap.id, ...docSnap.data() });
}
```

**For React components:**

```typescript
import { Card, CardHeader, CardTitle } from '@/components/ui/card';

/**
 * Display recipe card with title and preview
 */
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

### Chat & Workspace Commands

When using GitHub Copilot Chat:

- **`@workspace /explain`** - Explain code following AGENTS.md conventions
- **`@workspace /fix`** - Fix issues while maintaining architecture rules
- **`@workspace /new`** - Create new files in correct locations per §3
- **`@workspace /tests`** - Generate tests following §5 requirements

### Common Patterns to Suggest

1. **Data Flow:** DAL → Service → Component
2. **Validation:** Always parse with Zod schemas
3. **Error Handling:** Custom error classes from `src/constants/errors.ts`
4. **State Management:** React hooks in `src/hooks/`
5. **Type Safety:** Strict TypeScript, no `any`

---

## 4. Quick Command Reference

See [AGENTS.md §6](../AGENTS.md#6-development--build-commands) for complete documentation.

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

---

## 5. Anti-Patterns to Avoid

GitHub Copilot should **never** suggest:

❌ **Direct Firestore calls in components**

```typescript
// WRONG
const recipes = await getDocs(collection(db, 'recipes'));
```

❌ **Using `any` type**

```typescript
// WRONG
function processData(data: any) {}
```

❌ **Default exports**

```typescript
// WRONG
export default function MyComponent() {}
```

❌ **Missing validation**

```typescript
// WRONG
await addDoc(collection(db, 'recipes'), data); // No schema validation!
```

✅ **See [AGENTS.md §13-15](../AGENTS.md#13-examples) for correct patterns and full examples.**

---

## 6. When to Update This File

Update `copilot-instructions.md` when:

- ✅ Adding Copilot-specific completion patterns
- ✅ Documenting Chat command preferences
- ✅ Adding inline suggestion examples

**Do NOT duplicate:** Core rules, full examples, or architectural details belong in [AGENTS.md](../AGENTS.md).

---

_Last Updated: 2025-11-08 (v1.1.0)_
