import {
  initializeApp,
  getApps,
  App,
  cert,
  ServiceAccount,
} from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { getStorage, Storage } from 'firebase-admin/storage';

import { clientEnv, serverEnv } from '@/lib/env';

/**
 * Firebase Admin SDK initialization for server-side operations
 *
 * SECURITY NOTE:
 * - This module should ONLY be imported in server-side code (API routes, server components, server actions)
 * - Never import this in client components
 * - Credentials must be properly secured in environment variables
 *
 * @module dal/server
 */

let _cachedAdminApp: App | null = null;

function buildCredential() {
  if (!serverEnv) {
    throw new Error('Server environment not initialized');
  }

  // Option 1: Full service account JSON
  if (serverEnv.FIREBASE_SERVICE_ACCOUNT) {
    try {
      const serviceAccount = JSON.parse(
        serverEnv.FIREBASE_SERVICE_ACCOUNT
      ) as ServiceAccount;
      return cert(serviceAccount);
    } catch (error) {
      throw new Error(
        'Failed to parse FIREBASE_SERVICE_ACCOUNT JSON: ' +
          (error instanceof Error ? error.message : 'Unknown error')
      );
    }
  }

  // Option 2: Individual credential fields
  if (
    serverEnv.FIREBASE_ADMIN_PROJECT_ID &&
    serverEnv.FIREBASE_ADMIN_CLIENT_EMAIL &&
    serverEnv.FIREBASE_ADMIN_PRIVATE_KEY
  ) {
    return cert({
      projectId: serverEnv.FIREBASE_ADMIN_PROJECT_ID,
      clientEmail: serverEnv.FIREBASE_ADMIN_CLIENT_EMAIL,
      privateKey: serverEnv.FIREBASE_ADMIN_PRIVATE_KEY.replace(/\\n/g, '\n'),
    });
  }

  // Option 3: Use Application Default Credentials (ADC)
  // This works in Firebase App Hosting, Cloud Functions, Cloud Run, etc.
  // When no explicit credentials are provided, Firebase Admin SDK will use ADC
  return null;
}

function initAdminApp(): App {
  if (_cachedAdminApp) return _cachedAdminApp;

  if (getApps().length > 0) {
    _cachedAdminApp = getApps()[0];
    return _cachedAdminApp;
  }

  const credential = buildCredential();

  // Initialize Firebase Admin with explicit credentials or ADC
  const initOptions: {
    credential?: ReturnType<typeof cert>;
    projectId: string;
    storageBucket: string;
  } = {
    projectId:
      serverEnv?.FIREBASE_ADMIN_PROJECT_ID ||
      clientEnv.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket:
      serverEnv?.FIREBASE_ADMIN_STORAGE_BUCKET ||
      clientEnv.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  };

  // Only set credential if explicitly provided
  // If not provided, Firebase Admin SDK will use Application Default Credentials (ADC)
  if (credential) {
    initOptions.credential = credential;
  } else if (serverEnv?.NODE_ENV === 'production') {
    // In production without explicit credentials, rely on ADC
    console.log(
      '[Firebase Admin] Using Application Default Credentials (ADC) in production'
    );
  } else {
    // In development without credentials, this may fail unless emulators are used
    throw new Error(
      'Firebase Admin credentials not found. In development, set either FIREBASE_SERVICE_ACCOUNT or individual FIREBASE_ADMIN_* variables, or use Firebase emulators.'
    );
  }

  _cachedAdminApp = initializeApp(initOptions);

  return _cachedAdminApp;
}

export function getAdminApp(): App {
  return initAdminApp();
}

export function getAdminAuth(): Auth {
  const app = initAdminApp();
  return getAuth(app);
}

export function getAdminDb(): Firestore {
  const app = initAdminApp();
  return getFirestore(app);
}

export function getAdminStorage(): Storage {
  const app = initAdminApp();
  return getStorage(app);
}

export type { App as AdminApp } from 'firebase-admin/app';
export type { Auth as AdminAuth } from 'firebase-admin/auth';
export type { Firestore as AdminFirestore } from 'firebase-admin/firestore';
export type { Storage as AdminStorage } from 'firebase-admin/storage';
