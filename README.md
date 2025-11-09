# Meal Planner

Plan meals, manage recipes, and track ingredients effortlessly

## Features

- ⚡ **Next.js 16** - App Router with `/src` directory structure
- 🔥 **Firebase 11** - Client SDK for Firestore, Auth, and Storage
- 📘 **TypeScript** - Strict mode enabled
- 🎨 **Tailwind CSS** - Utility-first CSS framework
- 📋 **Zod** - Runtime validation
- 🧪 **Vitest + Playwright** - Unit and E2E testing
- 🚀 **Firebase App Hosting** - Deployment ready with `apphosting.yaml`
- 🔧 **pnpm** - Fast, efficient package manager
- 🛠️ **ESLint + Prettier** - Code quality and formatting
- 🔐 **Firebase Emulators** - Local development environment

## Prerequisites

- Node.js 22 (specified in `.nvmrc`)
- pnpm
- A Firebase project ([Firebase Console](https://console.firebase.google.com/))

## Getting Started

### Quick Start

For a fast setup (5 minutes), see [QUICKSTART.md](QUICKSTART.md).

### Detailed Setup

For comprehensive setup and customization instructions, see [QUICKSTART.md](QUICKSTART.md).

### Installation

1. Clone the repository:

```bash
git clone https://github.com/JonWise82/meals.git
cd meals
```

2. Install pnpm (if not already installed):

```bash
npm install -g pnpm
```

3. Install dependencies:

```bash
pnpm install
pnpm exec playwright install chromium  # Install browser for E2E tests
```

4. Set up environment variables:
   - Copy `.env.example` to `.env.local`
   - Fill in your Firebase project credentials from the Firebase Console

```bash
cp .env.example .env.local
```

5. Run the development server:

```bash
pnpm dev:emu
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Commands

### Development

```bash
pnpm dev:emu                  # Start Firebase emulators + Next.js (recommended)
pnpm dev:real                 # Start Next.js with real Firebase project
pnpm stop-dev                 # Stop emulators and clean up orphaned processes (Windows)
pnpm build                    # Build for production
pnpm start                    # Start production server
```

### Code Quality

```bash
pnpm lint                     # Run ESLint
pnpm lint:fix                 # Run ESLint with auto-fix
pnpm format                   # Format code with Prettier
pnpm format:check             # Check code formatting
pnpm type-check               # Run TypeScript type checking
```

### Testing

```bash
pnpm test                     # Run Vitest unit tests
pnpm test:watch               # Run unit tests in watch mode
pnpm test:coverage            # Run tests with coverage report
pnpm test:e2e                 # Run Playwright E2E tests
pnpm verify                   # Run all checks (format, lint, type-check, test, coverage, e2e, build)
```

### API & Documentation

```bash
# OpenAPI generation not currently implemented
```

### Firebase Emulators

```bash
pnpm dev:emu                           # Start emulators + Next.js (recommended)
pnpm stop-dev                          # Stop emulators and cleanup (Windows)
pnpm dlx firebase-tools@latest emulators:start  # Start emulators only
```

Access the Emulator UI at http://localhost:4000

#### Troubleshooting

**Windows: Port conflicts after stopping dev server**

If you encounter "port already in use" errors, run:

```bash
pnpm stop-dev
```

This will clean up any orphaned Firebase emulator processes that weren't terminated properly.

### Deployment

```bash
pnpm build
pnpm dlx firebase-tools@latest deploy
```

## Project Structure

```
meal-planner/
├── .github/
│   ├── copilot-instructions.md
│   └── prompts/
│       └── review-docs.prompt.md
├── e2e/                     # Playwright E2E tests
│   └── home.spec.ts
├── scripts/
│   └── generate-openapi.ts # OpenAPI spec generator
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   └── session/
│   │   │   │       ├── route.ts
│   │   │   │       └── verify/
│   │   │   │           └── route.ts
│   │   │   ├── favourites/
│   │   │   │   └── toggle/
│   │   │   │       └── route.ts
│   │   │   ├── recipes/
│   │   │   │   └── route.ts
│   │   │   └── echo/
│   │   │       └── route.ts
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── recipes/
│   │   │   ├── [slug]/
│   │   │   │   ├── error.tsx
│   │   │   │   ├── FavouriteToggleWrapper.tsx
│   │   │   │   ├── loading.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── error.tsx
│   │   │   ├── loading.tsx
│   │   │   ├── page.tsx
│   │   │   └── RecipeGridClient.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── auth/
│   │   │   ├── AuthProvider.tsx
│   │   │   └── FamilyProvider.tsx
│   │   ├── recipes/
│   │   │   ├── FavouriteToggle.tsx
│   │   │   ├── RecipeCard.tsx
│   │   │   ├── RecipeDetailHeader.tsx
│   │   │   ├── RecipeIngredientList.tsx
│   │   │   └── RecipeStepList.tsx
│   │   └── ui/
│   │       ├── badge.tsx
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── ErrorBoundary.tsx
│   │       ├── Loading.tsx
│   │       └── sonner.tsx
│   ├── constants/
│   │   ├── collections.ts
│   │   ├── errors.ts
│   │   ├── index.ts
│   │   ├── recipes.ts
│   │   └── routes.ts
│   ├── dal/
│   │   ├── auth.ts
│   │   ├── client.ts
│   │   ├── favourites.ts
│   │   ├── index.ts
│   │   ├── operations.ts
│   │   ├── recipes.ts
│   │   ├── server.ts
│   │   └── storage.ts
│   ├── hooks/
│   │   ├── index.ts
│   │   ├── useAuth.ts
│   │   ├── useFavouriteToggle.ts
│   │   ├── useRecipeDetail.ts
│   │   └── useRecipes.ts
│   ├── lib/
│   │   └── utils.ts
│   ├── models/
│   │   ├── echo.ts
│   │   ├── favourite.ts
│   │   └── recipe.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── favourites.errors.ts
│   │   ├── favourites.server.ts
│   │   ├── favourites.service.ts
│   │   └── index.ts
│   ├── tests/
│   │   ├── Button.test.tsx
│   │   ├── echo.test.ts
│   │   ├── favourite.test.ts
│   │   ├── recipe.test.ts
│   │   ├── recipes-constants.test.ts
│   │   └── setup.ts
│   ├── types/
│   │   ├── api.ts
│   │   ├── common.ts
│   │   └── index.ts
│   └── utils/
│       ├── format.ts
│       ├── helpers.ts
│       ├── index.ts
│       └── validation.ts
├── public/                  # Static assets
├── .env.example            # Environment variables template
├── .nvmrc                  # Node.js version (22)
├── apphosting.yaml         # Firebase App Hosting config
├── firebase.json           # Firebase emulators config
├── firestore.rules         # Firestore security rules (local dev)
├── storage.rules           # Storage security rules (local dev)
├── next.config.ts          # Next.js configuration
├── playwright.config.ts    # Playwright E2E config
├── vitest.config.mts       # Vitest unit test config
└── package.json
```

## API Endpoints

### POST /api/echo

Echoes back the provided message with Zod validation.

**Request:**

```json
{
  "message": "Hello, World!"
}
```

**Response (200):**

```json
{
  "message": "Hello, World!"
}
```

**Error Response (400):**

```json
{
  "error": "Validation failed",
  "issues": [...]
}
```

## Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Register your web app in Project Settings
4. Copy the Firebase configuration values to your `.env.local` file
5. Enable the Firebase services you need:
   - Authentication (Email/Password)
   - Firestore Database
   - Cloud Storage

## Firebase App Hosting

The app is configured for deployment to Firebase App Hosting with:

- **Region**: `europe-west2` (specified in `apphosting.yaml`)
- **Runtime**: Node.js with Next.js
- **Emulators**: Firestore, Auth, Storage (for local development)

## Testing

### Unit Tests (Vitest)

Run `pnpm test` to execute unit tests. Example tests are provided in `src/lib/schemas/echo.test.ts`.

### E2E Tests (Playwright)

**First-time setup:**

```bash
pnpm exec playwright install chromium
```

Run `pnpm test:e2e` to execute end-to-end tests. Tests automatically start the dev server on port 3000.

## CI/CD

GitHub Actions workflows are configured in `.github/workflows/`:

- **ci.yml**: Runs on push/PR - lints, builds, tests
- **firebase-deploy.yml**: Deploys to Firebase App Hosting on push to `main`

Required GitHub secrets for deployment:

- `FIREBASE_SERVICE_ACCOUNT`
- `FIREBASE_PROJECT_ID`

## Security Notes

⚠️ **Important**: The included `firestore.rules` and `storage.rules` are permissive for local development only. Replace them with production-ready security rules before deploying.

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase App Hosting](https://firebase.google.com/docs/app-hosting)
- [Zod Documentation](https://zod.dev)
- [Vitest Documentation](https://vitest.dev)
- [Playwright Documentation](https://playwright.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## License

This project is licensed under the terms specified in the LICENSE file.
