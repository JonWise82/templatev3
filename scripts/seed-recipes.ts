#!/usr/bin/env node

/**
 * Seed Recipes Script
 *
 * Seeds the Firestore database with sample recipe data for FM-001.
 * Also uploads recipe images to Firebase Storage if they don't exist.
 *
 * Usage:
 *   pnpm tsx scripts/seed-recipes.ts --project <firebase-project-id>
 *
 * Prerequisites:
 *   - Firebase Admin credentials configured via environment variables
 *   - Recipe fixture data in docs/fixtures/fm-001-recipes.json
 *   - Recipe images in docs/fixtures/storage/recipes/ (optional)
 */

import * as fs from 'fs';
import * as path from 'path';
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';

// Parse command line arguments
const args = process.argv.slice(2);
const projectIdIndex = args.indexOf('--project');
const projectId =
  projectIdIndex !== -1 && args[projectIdIndex + 1]
    ? args[projectIdIndex + 1]
    : process.env.FIREBASE_ADMIN_PROJECT_ID ||
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

if (!projectId) {
  console.error('❌ Error: Firebase project ID is required.');
  console.log(
    'Usage: pnpm tsx scripts/seed-recipes.ts --project <firebase-project-id>'
  );
  process.exit(1);
}

// Initialize Firebase Admin SDK
function initializeFirebase() {
  if (getApps().length > 0) {
    return getApps()[0];
  }

  let credential;

  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    try {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
      credential = cert(serviceAccount);
    } catch (error) {
      console.error('❌ Failed to parse FIREBASE_SERVICE_ACCOUNT:', error);
      process.exit(1);
    }
  } else if (
    process.env.FIREBASE_ADMIN_PROJECT_ID &&
    process.env.FIREBASE_ADMIN_CLIENT_EMAIL &&
    process.env.FIREBASE_ADMIN_PRIVATE_KEY
  ) {
    credential = cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY.replace(/\\n/g, '\n'),
    });
  } else {
    console.warn('⚠️  Warning: No Firebase Admin credentials found.');
    console.log(
      'Proceeding without credentials (using emulator or default credentials).'
    );
  }

  return initializeApp({
    credential,
    projectId,
    storageBucket:
      process.env.FIREBASE_ADMIN_STORAGE_BUCKET || `${projectId}.appspot.com`,
  });
}

async function main() {
  console.log('🔥 Firebase Recipe Seeder for FM-001\n');

  // Initialize Firebase
  const app = initializeFirebase();
  const db = getFirestore(app);
  const storage = getStorage(app).bucket();

  console.log(`📊 Project ID: ${projectId}`);
  console.log(`🗄️  Storage Bucket: ${storage.name}\n`);

  // Load recipe fixtures
  const fixturesPath = path.join(
    process.cwd(),
    'docs/fixtures/fm-001-recipes.json'
  );

  if (!fs.existsSync(fixturesPath)) {
    console.error(`❌ Recipe fixtures not found at: ${fixturesPath}`);
    process.exit(1);
  }

  const recipesData = JSON.parse(fs.readFileSync(fixturesPath, 'utf-8'));
  console.log(`📖 Loaded ${recipesData.length} recipes from fixtures\n`);

  // Seed recipes
  let successCount = 0;
  let errorCount = 0;

  for (const recipeData of recipesData) {
    try {
      const recipeId = recipeData.id;
      const recipeRef = db.collection('recipes').doc(recipeId);

      // Check if recipe already exists
      const existing = await recipeRef.get();
      if (existing.exists) {
        console.log(`⏭️  Skipping ${recipeData.title} (already exists)`);
        continue;
      }

      // Create recipe document with timestamps
      const recipeDoc = {
        ...recipeData,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      await recipeRef.set(recipeDoc);
      console.log(`✅ Created recipe: ${recipeData.title}`);
      successCount++;

      // Optional: Upload image to Storage if it exists locally
      const imagePath = path.join(
        process.cwd(),
        'docs/fixtures/storage',
        recipeData.storageImagePath
      );

      if (fs.existsSync(imagePath)) {
        const destination = recipeData.storageImagePath;
        const file = storage.file(destination);

        const [exists] = await file.exists();
        if (!exists) {
          await storage.upload(imagePath, { destination });
          console.log(`   📸 Uploaded image: ${destination}`);
        }
      } else {
        console.log(
          `   ⚠️  Image not found (will use placeholder): ${imagePath}`
        );
      }
    } catch (error) {
      console.error(`❌ Failed to create recipe ${recipeData.title}:`, error);
      errorCount++;
    }
  }

  console.log('\n📊 Summary:');
  console.log(`   ✅ Successfully created: ${successCount} recipes`);
  if (errorCount > 0) {
    console.log(`   ❌ Failed: ${errorCount} recipes`);
  }
  console.log('\n✨ Seeding complete!');
}

// Run the script
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
