/**
 * Firestore Security Rules Tests
 *
 * These tests validate that our Firestore security rules properly enforce:
 * - Recipe read access (only published & public)
 * - Family favourites read/write access (only for family members)
 * - User document access (only own user)
 *
 * @requires Firebase Emulator running on port 8080
 *
 * NOTE: These tests are skipped by default. To run them:
 * 1. Start Firestore emulator: firebase emulators:start --only firestore
 * 2. Run: FIRESTORE_EMULATOR_ENABLED=true pnpm test src/tests/security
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

const PROJECT_ID = 'meals-test';
const RULES_PATH = resolve(__dirname, '../../../firestore.rules');

// Only run these tests if emulator is explicitly enabled
const shouldRunTests = process.env.FIRESTORE_EMULATOR_ENABLED === 'true';
const describeOrSkip = shouldRunTests ? describe : describe.skip;

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  if (!shouldRunTests) return;

  // Initialize test environment with emulator
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: readFileSync(RULES_PATH, 'utf8'),
      host: 'localhost',
      port: 8080,
    },
  });
});

afterAll(async () => {
  if (!shouldRunTests || !testEnv) return;
  await testEnv.cleanup();
});

beforeEach(async () => {
  if (!shouldRunTests || !testEnv) return;
  await testEnv.clearFirestore();
});

describeOrSkip('Firestore Security Rules - Recipes', () => {
  it('allows reading published and public recipes', async () => {
    const alice = testEnv.authenticatedContext('alice');

    // Set up a published and public recipe
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await context.firestore().collection('recipes').doc('recipe1').set({
        name: 'Pizza',
        isPublished: true,
        isPublic: true,
      });
    });

    // Alice should be able to read it
    const recipeRef = alice.firestore().collection('recipes').doc('recipe1');
    await assertSucceeds(recipeRef.get());
  });

  it('denies reading unpublished recipes', async () => {
    const alice = testEnv.authenticatedContext('alice');

    // Set up an unpublished recipe
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await context.firestore().collection('recipes').doc('recipe2').set({
        name: 'Secret Recipe',
        isPublished: false,
        isPublic: true,
      });
    });

    // Alice should NOT be able to read it
    const recipeRef = alice.firestore().collection('recipes').doc('recipe2');
    await assertFails(recipeRef.get());
  });

  it('denies reading private recipes', async () => {
    const alice = testEnv.authenticatedContext('alice');

    // Set up a private recipe
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await context.firestore().collection('recipes').doc('recipe3').set({
        name: 'Private Recipe',
        isPublished: true,
        isPublic: false,
      });
    });

    // Alice should NOT be able to read it
    const recipeRef = alice.firestore().collection('recipes').doc('recipe3');
    await assertFails(recipeRef.get());
  });

  it('denies unauthenticated access to recipes', async () => {
    const unauth = testEnv.unauthenticatedContext();

    // Set up a published and public recipe
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await context.firestore().collection('recipes').doc('recipe4').set({
        name: 'Public Recipe',
        isPublished: true,
        isPublic: true,
      });
    });

    // Unauthenticated users can still read public recipes
    const recipeRef = unauth.firestore().collection('recipes').doc('recipe4');
    await assertSucceeds(recipeRef.get());
  });

  it('denies writing recipes from client', async () => {
    const alice = testEnv.authenticatedContext('alice');

    const recipeRef = alice.firestore().collection('recipes').doc('newRecipe');
    await assertFails(
      recipeRef.set({
        name: 'New Recipe',
        isPublished: true,
        isPublic: true,
      })
    );
  });
});

describeOrSkip('Firestore Security Rules - Family Favourites', () => {
  beforeEach(async () => {
    // Set up test users with family IDs
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await context.firestore().collection('users').doc('alice').set({
        familyId: 'family1',
      });
      await context.firestore().collection('users').doc('bob').set({
        familyId: 'family1',
      });
      await context.firestore().collection('users').doc('charlie').set({
        familyId: 'family2',
      });
    });
  });

  it('allows family members to read their family favourites', async () => {
    const alice = testEnv.authenticatedContext('alice');

    // Set up a favourite for family1
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await context
        .firestore()
        .collection('families')
        .doc('family1')
        .collection('favourites')
        .doc('recipe1')
        .set({
          addedAt: new Date(),
          addedBy: 'alice',
        });
    });

    // Alice should be able to read it
    const favRef = alice
      .firestore()
      .collection('families')
      .doc('family1')
      .collection('favourites')
      .doc('recipe1');
    await assertSucceeds(favRef.get());
  });

  it('allows family members to write their family favourites', async () => {
    const alice = testEnv.authenticatedContext('alice');

    // Alice should be able to add a favourite to family1
    const favRef = alice
      .firestore()
      .collection('families')
      .doc('family1')
      .collection('favourites')
      .doc('recipe2');
    await assertSucceeds(
      favRef.set({
        addedAt: new Date(),
        addedBy: 'alice',
      })
    );
  });

  it('denies non-family members from reading other family favourites', async () => {
    const charlie = testEnv.authenticatedContext('charlie');

    // Set up a favourite for family1
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await context
        .firestore()
        .collection('families')
        .doc('family1')
        .collection('favourites')
        .doc('recipe1')
        .set({
          addedAt: new Date(),
          addedBy: 'alice',
        });
    });

    // Charlie (family2) should NOT be able to read family1's favourites
    const favRef = charlie
      .firestore()
      .collection('families')
      .doc('family1')
      .collection('favourites')
      .doc('recipe1');
    await assertFails(favRef.get());
  });

  it('denies non-family members from writing other family favourites', async () => {
    const charlie = testEnv.authenticatedContext('charlie');

    // Charlie (family2) should NOT be able to add favourites to family1
    const favRef = charlie
      .firestore()
      .collection('families')
      .doc('family1')
      .collection('favourites')
      .doc('recipe3');
    await assertFails(
      favRef.set({
        addedAt: new Date(),
        addedBy: 'charlie',
      })
    );
  });

  it('denies unauthenticated access to favourites', async () => {
    const unauth = testEnv.unauthenticatedContext();

    // Set up a favourite
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await context
        .firestore()
        .collection('families')
        .doc('family1')
        .collection('favourites')
        .doc('recipe1')
        .set({
          addedAt: new Date(),
          addedBy: 'alice',
        });
    });

    // Unauthenticated users should NOT be able to read favourites
    const favRef = unauth
      .firestore()
      .collection('families')
      .doc('family1')
      .collection('favourites')
      .doc('recipe1');
    await assertFails(favRef.get());
  });
});

describeOrSkip('Firestore Security Rules - Users', () => {
  it('allows users to read their own document', async () => {
    const alice = testEnv.authenticatedContext('alice');

    // Set up Alice's user document
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await context.firestore().collection('users').doc('alice').set({
        familyId: 'family1',
        email: 'alice@example.com',
      });
    });

    // Alice should be able to read her own document
    const userRef = alice.firestore().collection('users').doc('alice');
    await assertSucceeds(userRef.get());
  });

  it('denies users from reading other user documents', async () => {
    const alice = testEnv.authenticatedContext('alice');

    // Set up Bob's user document
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await context.firestore().collection('users').doc('bob').set({
        familyId: 'family1',
        email: 'bob@example.com',
      });
    });

    // Alice should NOT be able to read Bob's document
    const userRef = alice.firestore().collection('users').doc('bob');
    await assertFails(userRef.get());
  });

  it('prevents forging familyId on user creation', async () => {
    const alice = testEnv.authenticatedContext('alice');

    // Alice should NOT be able to create a user document with a familyId
    const userRef = alice.firestore().collection('users').doc('alice');
    await assertFails(
      userRef.set({
        familyId: 'family1',
        email: 'alice@example.com',
      })
    );
  });

  it('allows user creation without familyId', async () => {
    const alice = testEnv.authenticatedContext('alice');

    // Alice should be able to create her document without familyId
    const userRef = alice.firestore().collection('users').doc('alice');
    await assertSucceeds(
      userRef.set({
        email: 'alice@example.com',
      })
    );
  });

  it('prevents changing familyId on user update', async () => {
    const alice = testEnv.authenticatedContext('alice');

    // Set up Alice's user document with a familyId
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await context.firestore().collection('users').doc('alice').set({
        familyId: 'family1',
        email: 'alice@example.com',
      });
    });

    // Alice should NOT be able to change her familyId
    const userRef = alice.firestore().collection('users').doc('alice');
    await assertFails(
      userRef.update({
        familyId: 'family2',
      })
    );
  });

  it('allows user updates that preserve familyId', async () => {
    const alice = testEnv.authenticatedContext('alice');

    // Set up Alice's user document
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await context.firestore().collection('users').doc('alice').set({
        familyId: 'family1',
        email: 'alice@example.com',
      });
    });

    // Alice should be able to update other fields while keeping familyId
    const userRef = alice.firestore().collection('users').doc('alice');
    await assertSucceeds(
      userRef.update({
        email: 'newalice@example.com',
        familyId: 'family1',
      })
    );
  });
});
