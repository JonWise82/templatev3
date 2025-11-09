# Authentication Guide

This document explains how authentication works in the Meals app, covering both client-side and server-side authentication flows.

## Overview

The app uses **Firebase Authentication** for user management with a dual-SDK approach:

- **Client-side**: Firebase Client SDK (`firebase/auth`) for browser-based authentication
- **Server-side**: Firebase Admin SDK for session validation, protected API routes, and server-side operations

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client (Browser)                         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  AuthProvider (React Context)                            │   │
│  │  - Manages auth state                                    │   │
│  │  - Listens to Firebase Auth changes                      │   │
│  │  - Stores user session                                   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                            ↕                                     │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Firebase Client SDK (firebase/auth)                     │   │
│  │  - signInWithEmailAndPassword()                          │   │
│  │  - createUserWithEmailAndPassword()                      │   │
│  │  - signOut()                                             │   │
│  │  - onAuthStateChanged()                                  │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────────┐
│                    Firebase Auth Service                         │
│  - Manages user accounts                                        │
│  - Issues ID tokens (JWT)                                       │
│  - Handles password policies                                    │
└─────────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────────┐
│                      Server (Next.js API)                        │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Firebase Admin SDK                                      │   │
│  │  - Verifies ID tokens                                    │   │
│  │  - Manages sessions                                      │   │
│  │  - Server-side user operations                           │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Protected API Routes                                    │   │
│  │  - Extract auth token from request                       │   │
│  │  - Verify with Admin SDK                                 │   │
│  │  - Enforce authorization rules                           │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

## Client-Side Authentication

### 1. AuthProvider Component

Location: `src/components/auth/AuthProvider.tsx`

The `AuthProvider` wraps the entire app and manages authentication state using React Context.

**Key responsibilities:**

- Listen to Firebase auth state changes via `onAuthStateChanged()`
- Store current user in React state
- Provide auth context to all child components
- Handle loading states during auth initialization

**Usage:**

```tsx
// In app/layout.tsx
<AuthProvider>
  <YourApp />
</AuthProvider>;

// In any component
const { user, loading } = useAuth();
```

### 2. useAuth Hook

Location: `src/hooks/useAuth.ts`

Custom React hook that provides access to authentication state and user information.

**Returns:**

- `user`: Current authenticated user (or `null` if not logged in)
- `loading`: Boolean indicating if auth state is being determined

**Example:**

```tsx
function ProfilePage() {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;

  return <div>Welcome {user.email}</div>;
}
```

### 3. Authentication Service

Location: `src/services/auth.service.ts`

Provides methods for authentication operations using the Firebase Client SDK.

**Key methods:**

- `signIn(email, password)`: Sign in existing user
- `signUp(email, password)`: Create new user account
- `signOut()`: Sign out current user
- `getCurrentUser()`: Get current authenticated user
- `getIdToken()`: Get current user's ID token (for API calls)

**Example:**

```tsx
import { signIn, signOut } from '@/services/auth.service';

// Sign in
const handleLogin = async () => {
  try {
    await signIn('user@example.com', 'password123');
    // AuthProvider will automatically update auth state
  } catch (error) {
    console.error('Login failed:', error);
  }
};

// Sign out
const handleLogout = async () => {
  await signOut();
};
```

### 4. Password Validation

The app enforces Firebase's password policy:

- Minimum 6 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one numeric character

Validation happens on both client and server to ensure consistent UX.

Location: `src/utils/validation.ts`

```tsx
import { validatePassword } from '@/utils/validation';

const errors = validatePassword('weak');
// Returns array of validation errors, or empty array if valid
```

## Server-Side Authentication

### 1. Firebase Admin SDK Setup

Location: `src/dal/server.ts`

The Admin SDK is initialized with service account credentials from environment variables.

**Configuration:**

```bash
# Option 1: Service account JSON (recommended)
FIREBASE_SERVICE_ACCOUNT='{"type":"service_account",...}'

# Option 2: Individual credentials
FIREBASE_ADMIN_PROJECT_ID=your-project-id
FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

### 2. Protected API Routes

API routes that require authentication should verify the user's ID token.

**Pattern:**

```typescript
// app/api/protected-route/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuth } from '@/dal/server';

export async function GET(request: NextRequest) {
  try {
    // Extract token from Authorization header
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);

    // Verify token with Admin SDK
    const decodedToken = await getAuth().verifyIdToken(token);
    const userId = decodedToken.uid;

    // Proceed with authenticated request
    // ...your business logic here

    return NextResponse.json({ data: 'success' });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 403 });
  }
}
```

### 3. Making Authenticated API Calls

From the client, include the ID token in the Authorization header:

```typescript
import { getIdToken } from '@/services/auth.service';

async function callProtectedAPI() {
  const token = await getIdToken();

  const response = await fetch('/api/protected-route', {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  return response.json();
}
```

## Authentication Flows

### Sign Up Flow

1. **User submits signup form** with email and password
2. **Client validates password** against policy rules
3. **Client calls** `createUserWithEmailAndPassword()` from Firebase SDK
4. **Firebase creates account** and returns user credentials
5. **AuthProvider detects** auth state change via `onAuthStateChanged()`
6. **User is automatically signed in** and redirected to dashboard

### Sign In Flow

1. **User submits login form** with email and password
2. **Client calls** `signInWithEmailAndPassword()` from Firebase SDK
3. **Firebase validates credentials** and returns user + ID token
4. **AuthProvider updates** React state with authenticated user
5. **User is redirected** to dashboard or intended destination

### Sign Out Flow

1. **User clicks logout**
2. **Client calls** `signOut()` from Firebase SDK
3. **Firebase invalidates** the session
4. **AuthProvider clears** user state
5. **User is redirected** to login page

### Protected Route Access

1. **User navigates** to protected page
2. **Component checks** `useAuth()` hook for current user
3. **If not authenticated**, redirect to `/login`
4. **If authenticated**, render protected content

### API Authentication Flow

1. **Client makes API request** with Authorization header containing ID token
2. **Server extracts token** from header
3. **Server calls** `verifyIdToken()` with Firebase Admin SDK
4. **Firebase validates** token signature and expiration
5. **Server extracts** user ID (`uid`) from decoded token
6. **Server processes** request with authenticated context
7. **Server returns** response

## Security Considerations

### Client-Side Security

- **Never trust client auth state alone** for sensitive operations
- **Always verify tokens server-side** for API calls that modify data
- **Use ID tokens** (not user objects) when making server requests
- **ID tokens expire** after 1 hour by default; Firebase SDK handles refresh automatically

### Server-Side Security

- **Always verify tokens** using Firebase Admin SDK, not the client SDK
- **Check token expiration** (handled automatically by `verifyIdToken()`)
- **Validate user permissions** beyond authentication (authorization)
- **Use environment variables** for Admin SDK credentials
- **Never commit** service account JSON to version control

### Firestore Security Rules

Authentication is enforced at the database level via Firestore Security Rules:

```javascript
// firestore.rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Example: Users can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // Example: All authenticated users can read recipes
    match /recipes/{recipeId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null; // Add more granular rules as needed
    }
  }
}
```

**Deploy rules:**

```bash
firebase deploy --only firestore:rules
```

## Development with Emulators

When using Firebase Emulators locally:

1. **Start emulators:**

   ```bash
   pnpm run dev:emu
   # or manually:
   pnpm dlx firebase-tools@latest emulators:start --only firestore,auth,storage
   ```

2. **Client SDK auto-connects** when `NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true`
   - Configured in `src/dal/client.ts`
   - Auth emulator runs on `localhost:9099`

3. **Create test users** via:
   - Firebase Emulator UI: `http://localhost:4000`
   - Programmatically via your signup flow (users only exist in emulator)

4. **Emulator users are ephemeral** — they reset when emulators restart

## Troubleshooting

### "User not authenticated" errors

- **Check:** `useAuth()` returns a valid user
- **Check:** ID token is being sent in API requests
- **Check:** Token hasn't expired (automatic refresh should handle this)
- **Check:** Firebase Admin SDK credentials are configured correctly

### "Invalid token" on server

- **Check:** Server environment variables for Admin SDK are set
- **Check:** Token is being extracted correctly from Authorization header
- **Check:** Clock sync between client and server (token timestamps)

### Password validation errors

- **Check:** Password meets policy: 6+ chars, uppercase, lowercase, number
- **Update policy** in Firebase Console → Authentication → Password policy

### Emulator connection issues

- **Check:** Emulators are running (`pnpm run dev:emu`)
- **Check:** `NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true` is set
- **Check:** Ports 9099 (Auth), 8080 (Firestore), 9199 (Storage) are available
- **Check:** `src/dal/client.ts` connects to emulator hosts correctly

### Users not persisting between sessions

- **Production:** Firebase handles persistence automatically
- **Emulators:** Users are ephemeral; recreate on each emulator restart

## Best Practices

1. **Always check auth state** before rendering protected UI
2. **Handle loading states** to avoid flashing unauthenticated UI
3. **Validate tokens server-side** for sensitive operations
4. **Use Firestore Security Rules** as the primary authorization layer
5. **Keep Admin SDK credentials secure** via environment variables
6. **Test with emulators** before deploying to production
7. **Implement proper error handling** for auth failures
8. **Use HTTPS in production** to protect tokens in transit

## References

- [Firebase Authentication Docs](https://firebase.google.com/docs/auth)
- [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Next.js Authentication Patterns](https://nextjs.org/docs/authentication)
- Project code:
  - Client auth: `src/services/auth.service.ts`
  - Server auth: `src/dal/server.ts`
  - Auth provider: `src/components/auth/AuthProvider.tsx`
  - Auth hook: `src/hooks/useAuth.ts`
