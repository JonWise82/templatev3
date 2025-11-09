// Client SDK exports (lazy getters)
export { getAuth, getDb, getStorage, getApp } from './client';

// Client SDK types
export type { FirebaseApp } from 'firebase/app';
export type { Auth } from 'firebase/auth';
export type { Firestore } from 'firebase/firestore';
export type { FirebaseStorage } from 'firebase/storage';

// Auth DAL operations
export * from './auth';

// Database operations
export * from './operations';

// Note: Server SDK (firebase-admin) should be imported directly from '@/dal/server'
// in server-side code only (API routes, server components, server actions)
