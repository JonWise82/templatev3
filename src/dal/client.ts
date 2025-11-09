// 'use client';

import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  connectAuthEmulator,
  getAuth as firebaseGetAuth,
} from 'firebase/auth';
import {
  Firestore,
  connectFirestoreEmulator,
  getFirestore as firebaseGetFirestore,
} from 'firebase/firestore';
import {
  FirebaseStorage,
  connectStorageEmulator,
  getStorage as firebaseGetStorage,
} from 'firebase/storage';

import { clientEnv } from '@/lib/env';

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;
let cachedStorage: FirebaseStorage | null = null;

// Prevent duplicate emulator connections on HMR
let EMULATORS_CONNECTED = false;

const USE_EMULATORS =
  process.env.NODE_ENV === 'development' &&
  clientEnv.NEXT_PUBLIC_USE_FIREBASE_EMULATORS;

function initFirebase(): FirebaseApp {
  if (cachedApp) return cachedApp;

  const firebaseConfig = {
    apiKey: clientEnv.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: clientEnv.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: clientEnv.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: clientEnv.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: clientEnv.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: clientEnv.NEXT_PUBLIC_FIREBASE_APP_ID,
    // measurementId can be undefined in non-web GA setups
    measurementId: clientEnv.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
  };

  cachedApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

  // Instantiate services once
  cachedAuth = firebaseGetAuth(cachedApp);
  cachedDb = firebaseGetFirestore(cachedApp);
  cachedStorage = firebaseGetStorage(cachedApp);

  // Optionally connect to emulators in dev
  if (USE_EMULATORS && !EMULATORS_CONNECTED) {
    try {
      // Auth emulator must only run in the browser (client SDK)
      if (typeof window !== 'undefined' && cachedAuth) {
        connectAuthEmulator(cachedAuth, 'http://localhost:9099', {
          disableWarnings: true,
        });
      }

      // Firestore / Storage emulator connections should be called
      // before the first operation on those services
      if (cachedDb) {
        connectFirestoreEmulator(cachedDb, 'localhost', 8080);
      }
      if (cachedStorage) {
        connectStorageEmulator(cachedStorage, 'localhost', 9199);
      }

      EMULATORS_CONNECTED = true;
      // console.info('✅ Firebase emulators connected');
    } catch (err) {
      console.warn(
        '⚠️ Failed to connect to Firebase emulators. Are they running? (`firebase emulators:start`)',
        err
      );
    }
  }

  return cachedApp;
}

export function getApp(): FirebaseApp {
  return cachedApp ?? initFirebase();
}
export function getAuth(): Auth {
  if (cachedAuth) return cachedAuth;
  initFirebase();
  if (!cachedAuth) throw new Error('Failed to initialize Firebase Auth');
  return cachedAuth;
}
export function getDb(): Firestore {
  if (cachedDb) return cachedDb;
  initFirebase();
  if (!cachedDb) throw new Error('Failed to initialize Firestore');
  return cachedDb;
}
export function getStorage(): FirebaseStorage {
  if (cachedStorage) return cachedStorage;
  initFirebase();
  if (!cachedStorage) throw new Error('Failed to initialize Firebase Storage');
  return cachedStorage;
}
