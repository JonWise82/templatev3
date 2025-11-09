# Firestore Security Rules Tests

This directory contains tests for Firebase Firestore and Storage security rules using the Firebase Emulator.

## Prerequisites

To run these tests, you need:

1. **Firebase Emulator Suite** installed locally
2. **Java Runtime Environment** (required by the Firestore emulator)

## Setup

### Install Firebase CLI

```bash
npm install -g firebase-tools
```

### Install Java (if not already installed)

The Firestore emulator requires Java. Check if you have it:

```bash
java -version
```

If not installed, install it:

- **macOS**: `brew install openjdk`
- **Ubuntu/Debian**: `sudo apt-get install default-jre`
- **Windows**: Download from [adoptium.net](https://adoptium.net/)

## Running Security Tests

### Option 1: Run with Emulator Auto-Start

The tests will attempt to connect to the Firestore emulator on `localhost:8080` and the Storage emulator on `localhost:9199`. If the emulators are not running, the tests will fail.

Start the emulators in a separate terminal:

```bash
firebase emulators:start --only firestore,storage
```

Then run the security tests:

```bash
BYPASS_MSW=true FIRESTORE_EMULATOR_ENABLED=true STORAGE_EMULATOR_ENABLED=true pnpm test src/tests/security
```

### Option 2: Manual Emulator Management

1. Start the Firestore emulator:

   ```bash
   firebase emulators:start --only firestore --project meals-test
   ```

2. Start the Storage emulator in another terminal:

   ```bash
   firebase emulators:start --only storage --project meals-test
   ```

3. In a new terminal, run the tests:
   ```bash
   BYPASS_MSW=true FIRESTORE_EMULATOR_ENABLED=true STORAGE_EMULATOR_ENABLED=true pnpm test src/tests/security
   ```

## What's Tested

The security rules tests validate:

### Recipes Collection

- ✓ Published and public recipes are readable
- ✓ Unpublished recipes are not readable
- ✓ Private recipes are not readable
- ✓ Unauthenticated users can read public recipes
- ✓ Client-side writes are denied

### Family Favourites Subcollection

- ✓ Family members can read their family's favourites
- ✓ Family members can write to their family's favourites
- ✓ Non-family members cannot access other families' favourites
- ✓ Unauthenticated users cannot access favourites

### Users Collection

- ✓ Users can read their own document
- ✓ Users cannot read other users' documents
- ✓ Users cannot forge `familyId` during creation
- ✓ Users can create documents without `familyId`
- ✓ Users cannot change their `familyId`
- ✓ Users can update other fields while preserving `familyId`

### Storage Bucket Access Control

- ✓ Authenticated users can read recipe images via Firebase SDK
- ✓ Unauthenticated users are denied all reads
- ✓ Client-side writes are rejected (server/admin SDK only)

## Troubleshooting

### Port Already in Use

If port 8080 or 9199 is already in use, you can change the emulator port in the test files or stop the process using that port.

### Emulator Connection Issues

If tests fail to connect:

1. Ensure the emulator is running: `firebase emulators:start --only firestore`
2. Check that port 8080 is accessible: `curl http://localhost:8080`
3. Verify Java is installed: `java -version`

### Version Compatibility

This test suite uses `@firebase/rules-unit-testing` v5.0.0 which requires Firebase v12+. There may be peer dependency warnings with Firebase v11 that can be safely ignored for testing purposes.

## CI/CD Integration

To run these tests in CI, ensure:

1. Java is available in the CI environment
2. Firebase CLI is installed
3. The emulator is started before running tests
4. Tests are skipped or conditional if emulators cannot be run in the CI environment

Example CI workflow:

```yaml
- name: Install Java
  uses: actions/setup-java@v3
  with:
    distribution: 'temurin'
    java-version: '17'

- name: Install Firebase CLI
  run: npm install -g firebase-tools

- name: Start Firestore & Storage Emulators
  run: firebase emulators:start --only firestore,storage &

- name: Wait for Emulator
  run: sleep 10

- name: Run Security Tests
  run: BYPASS_MSW=true FIRESTORE_EMULATOR_ENABLED=true STORAGE_EMULATOR_ENABLED=true pnpm test src/tests/security
```
