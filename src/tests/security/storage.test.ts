/**
 * Firebase Storage Security Rules Tests
 *
 * These tests validate that our Storage security rules enforce:
 * - Authenticated users can read recipe assets via the Firebase SDK
 * - Unauthenticated clients cannot read any storage objects
 * - All client-side write attempts are rejected
 *
 * @requires Firebase Storage emulator running on port 9199
 *
 * NOTE: These tests are skipped by default. To run them:
 * 1. Start Storage emulator: firebase emulators:start --only storage
 * 2. Run: BYPASS_MSW=true STORAGE_EMULATOR_ENABLED=true pnpm test src/tests/security/storage.test.ts
 */

import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { getBytes, ref, uploadBytes } from 'firebase/storage';
import {
  getApps,
  initializeApp as initializeAdminApp,
  deleteApp,
} from 'firebase-admin/app';
import { getStorage as getAdminStorage } from 'firebase-admin/storage';

const PROJECT_ID = 'meals-test';
const RULES_PATH = resolve(__dirname, '../../../storage.rules');
const STORAGE_PORT = 9199;
const BUCKET_URL = `gs://${PROJECT_ID}.appspot.com`;
const ADMIN_APP_NAME = 'storage-security-tests';

const shouldRunTests = process.env.STORAGE_EMULATOR_ENABLED === 'true';
const describeOrSkip = shouldRunTests ? describe : describe.skip;

let testEnv: RulesTestEnvironment | undefined;

const requireTestEnv = (): RulesTestEnvironment => {
  if (!testEnv) {
    throw new Error('Storage test environment not initialized');
  }

  return testEnv;
};

if (shouldRunTests) {
  process.env.FIREBASE_STORAGE_EMULATOR_HOST = `localhost:${STORAGE_PORT}`;
}

beforeAll(async () => {
  if (!shouldRunTests) return;

  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    storage: {
      rules: readFileSync(RULES_PATH, 'utf8'),
      host: 'localhost',
      port: STORAGE_PORT,
    },
  });
});

afterAll(async () => {
  if (!shouldRunTests || !testEnv) return;
  await testEnv.cleanup();
  testEnv = undefined;

  const adminApp = getApps().find((app) => app.name === ADMIN_APP_NAME);
  if (adminApp) {
    await deleteApp(adminApp);
  }
});

beforeEach(async () => {
  if (!shouldRunTests || !testEnv) return;
  await testEnv.clearStorage();
});

describeOrSkip('Storage security rules', () => {
  const storagePath = 'recipes/test.jpg';

  const seedTestFile = async () => {
    const apps = getApps();
    const existing = apps.find((app) => app.name === ADMIN_APP_NAME);
    const adminApp =
      existing ?? initializeAdminApp({ projectId: PROJECT_ID }, ADMIN_APP_NAME);
    const bucket = getAdminStorage(adminApp).bucket(
      `${PROJECT_ID}.appspot.com`
    );

    await bucket
      .file(storagePath)
      .save('test-image', { resumable: false, contentType: 'text/plain' });
  };

  it('allows authenticated users to read files', async () => {
    await seedTestFile();

    const env = requireTestEnv();
    const alice = env.authenticatedContext('alice');
    const fileRef = ref(alice.storage(), `${BUCKET_URL}/${storagePath}`);

    await assertSucceeds(getBytes(fileRef));
  });

  it('denies unauthenticated users from reading files', async () => {
    await seedTestFile();

    const env = requireTestEnv();
    const unauth = env.unauthenticatedContext();
    const fileRef = ref(unauth.storage(), `${BUCKET_URL}/${storagePath}`);

    await assertFails(getBytes(fileRef));
  });

  it('denies all client write attempts', async () => {
    const env = requireTestEnv();
    const alice = env.authenticatedContext('alice');
    const fileRef = ref(alice.storage(), `${BUCKET_URL}/recipes/new.jpg`);

    const data = new TextEncoder().encode('new-image-data');
    await expect(uploadBytes(fileRef, data)).rejects.toMatchObject({
      code: 'storage/unknown',
    });
  });
});
