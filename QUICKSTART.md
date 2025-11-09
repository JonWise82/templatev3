# Quick Start Guide

Get your Next.js + Firebase app running in 5 minutes.

## Prerequisites

- Node.js 22 ([download](https://nodejs.org/))
- pnpm (`npm install -g pnpm`)
- Firebase project ([create](https://console.firebase.google.com/))

## ⚡ Setup (3 minutes)

### 1. Clone & Install

```bash
git clone <your-repo-url> my-app
cd my-app
pnpm install
pnpm exec playwright install chromium  # Install browser for E2E tests
```

### 2. Configure Firebase

1. **Create Firebase project** at [Firebase Console](https://console.firebase.google.com/)
2. **Enable services:**
   - Authentication (Email/Password)
     **Password policy**: The default Firebase password policy for this project requires passwords to be at least **6 characters** long and include at least one **uppercase**, one **lowercase**, and one **numeric** character. The app validates the same rules on both client and server to ensure consistent UX. To change these requirements, update **Authentication → Password policy** in the Firebase Console.
   - Firestore Database (test mode)
   - Storage (test mode)
3. **Create a web app within the project** follow the below command line instructions

```bash
pnpm install firebase
npm install -g firebase-tools
firebase login
firebase apps:create web "My Web App"
cp .env.example .env.local
```

3. **Get config** from Project Settings → Web app (don't create a new web app - this was done via CLI previously)
4. **Set environment variables** in `.env.local`:

### 4. Set Up Firebase Admin SDK (Required for Server-Side Features)

**Why needed:** Enables server-side authentication, session management, and secure API routes.

#### Get Admin Credentials

1. In Firebase Console, go to **Project Settings** → **Service Accounts**
2. Click **"Generate new private key"**
3. Download the JSON file (keep it secure!)

#### Set Admin Environment Variables

Add these to your `.env.local`:

**Option 1: Service Account JSON (Recommended)**

```bash
# Paste the entire JSON content as a single line
FIREBASE_SERVICE_ACCOUNT='{"type":"service_account","project_id":"your-project","private_key_id":"...","private_key":"-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n","client_email":"firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com","client_id":"...","auth_uri":"...","token_uri":"...","auth_provider_x509_cert_url":"...","client_x509_cert_url":"..."}'
```

**Option 2: Individual Credentials (Development)**

```bash
# Extract these values from the service account JSON
FIREBASE_ADMIN_PROJECT_ID=your-project-id
FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour_Private_Key_Here\n-----END PRIVATE KEY-----\n"
```

### 5. Run the App

### Run the App (recommended: emulators + dev server)

We provide a cross-platform helper that starts the Firebase emulators and then runs Next.js. It uses `pnpm dlx` to run the Firebase CLI (no global install required).

1. Install dependencies (if you haven't already):

```bash
pnpm install
```

2. Start emulators and Next.js together (recommended):

```bash
pnpm run dev:emu
# or directly: pnpm run start-dev
```

This will:

- start the Firestore, Auth and Storage emulators
- wait for emulator ports to be ready
- then launch the Next.js dev server at `http://localhost:3000`

If you prefer to run Next.js against your real Firebase project (no emulators), use:

```bash
pnpm run dev:real
```

Notes & troubleshooting

- The Firestore emulator requires a Java runtime available on your system.
- The first run of `pnpm dlx firebase-tools` may download the Firebase CLI — subsequent runs are faster.
- If emulator ports do not become ready, the starter script will fail fast and exit with a non-zero status to avoid accidentally talking to production.
- If you need to start emulators manually in a separate terminal, you can still run:

```bash
pnpm dlx firebase-tools@latest emulators:start --only firestore,auth,storage
```

Open [http://localhost:3000](http://localhost:3000)

Firebase Admin SDK still operates normally and requires the necessary credentials.

## Quick Customization

### Update App Info

**`package.json`:**

```json
{
  "name": "my-awesome-app",
  "description": "My app description"
}
```

**`src/app/layout.tsx`:**

```tsx
export const metadata = {
  title: 'My App',
  description: 'My awesome app',
};
```

## Deploy

### Firebase App Hosting

```bash
firebase init apphosting  # Create a new backend
```

1. **Set up Firebase Admin SDK secrets in Secret Manager:**

   **First, download your service account JSON:**
   - Go to [Firebase Console](https://console.firebase.google.com/) → Your Project → Project Settings → Service Accounts
   - Click "Generate new private key" → Download the JSON file
   - Save it temporarily (you'll delete it after creating the secret)

   **Then create the secret using Firebase CLI:**

   ```bash
   # Create the secret (Firebase CLI will prompt for the secret value)
   firebase apphosting:secrets:set firebase-service-account-key
   ```

   When prompted, paste the entire contents of your service account JSON file, then press Enter.

   ⚠️ **IMPORTANT:** Delete the service account JSON file immediately after creating the secret. You won't need it anymore - the secret is stored securely in Google Cloud Secret Manager.

   **Grant Firebase App Hosting access to the secret:**

   ```bash
   # Replace 'meals' with your backend name if different
   firebase apphosting:secrets:grantaccess firebase-service-account-key --backend meals
   ```

2. **Update the apphosting.yaml with environment variables and secrets:**

   Your `apphosting.yaml` should include:

   ```yaml
   env:
     # Firebase Client SDK (public values - safe to expose)
     - variable: NEXT_PUBLIC_FIREBASE_API_KEY
       value: your_api_key
       availability:
         - BUILD
         - RUNTIME
     # ... other NEXT_PUBLIC_FIREBASE_* variables

     # Firebase Admin SDK (secure secret)
     # NOTE: Cannot use FIREBASE_ prefix (reserved by Firebase)
     - variable: SERVICE_ACCOUNT_KEY
       secret: firebase-service-account-key
       availability:
         - RUNTIME
   ```

   **Important:** Environment variable names cannot start with `FIREBASE_`, `X_GOOGLE_`, or `EXT_` as these are reserved prefixes in Firebase App Hosting.

3. **Deploy:**
   In Firebase App Hosting backend, link to the GitHub main branch and configure it to publish on all commits to that branch

## Set up coding agents

1. Add the environment variables to codex and github

## Learn More

- [Full Guide](USER_GUIDE.md) - Complete setup & customization
- [Firebase Docs](https://firebase.google.com/docs)
- [Next.js Docs](https://nextjs.org/docs)

---

**Happy coding!** ���
