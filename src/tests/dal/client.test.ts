import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const {
  getAppsMock,
  initializeAppMock,
  firebaseGetAuthMock,
  firebaseGetFirestoreMock,
  firebaseGetStorageMock,
  connectAuthEmulatorMock,
  connectFirestoreEmulatorMock,
  connectStorageEmulatorMock,
} = vi.hoisted(() => ({
  getAppsMock: vi.fn(),
  initializeAppMock: vi.fn(),
  firebaseGetAuthMock: vi.fn(),
  firebaseGetFirestoreMock: vi.fn(),
  firebaseGetStorageMock: vi.fn(),
  connectAuthEmulatorMock: vi.fn(),
  connectFirestoreEmulatorMock: vi.fn(),
  connectStorageEmulatorMock: vi.fn(),
}));

vi.mock('firebase/app', () => ({
  getApps: getAppsMock,
  initializeApp: initializeAppMock,
}));

vi.mock('firebase/auth', () => ({
  getAuth: firebaseGetAuthMock,
  connectAuthEmulator: connectAuthEmulatorMock,
}));

vi.mock('firebase/firestore', () => ({
  getFirestore: firebaseGetFirestoreMock,
  connectFirestoreEmulator: connectFirestoreEmulatorMock,
}));

vi.mock('firebase/storage', () => ({
  getStorage: firebaseGetStorageMock,
  connectStorageEmulator: connectStorageEmulatorMock,
}));

const originalNodeEnv = process.env.NODE_ENV;

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  Reflect.set(process.env, 'NODE_ENV', 'test');
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY = 'key';
  process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = 'auth.domain';
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = 'project';
  process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET = 'bucket';
  process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID = 'sender';
  process.env.NEXT_PUBLIC_FIREBASE_APP_ID = 'app';
  process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID = 'measurement';
  process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS = 'false';
});

afterEach(() => {
  Reflect.set(process.env, 'NODE_ENV', originalNodeEnv);
});

describe('dal/client', () => {
  it('initializes firebase services when none exist', async () => {
    const mockApp = { name: 'new-app' } as const;
    const mockAuth = { config: {} } as const;
    const mockDb = { _settings: {} } as any;
    const mockStorage = { _host: 'storage.googleapis.com' } as any;
    getAppsMock.mockReturnValue([]);
    initializeAppMock.mockReturnValue(mockApp);
    firebaseGetAuthMock.mockReturnValue(mockAuth);
    firebaseGetFirestoreMock.mockReturnValue(mockDb);
    firebaseGetStorageMock.mockReturnValue(mockStorage);

    const { getApp, getAuth, getDb, getStorage } = await import('@/dal/client');

    const auth = getAuth();
    const db = getDb();
    const storage = getStorage();

    expect(auth).toBe(mockAuth);
    expect(db).toBe(mockDb);
    expect(storage).toBe(mockStorage);
    expect(initializeAppMock).toHaveBeenCalledTimes(1);
    expect(firebaseGetAuthMock).toHaveBeenCalledWith(mockApp);
    expect(getApp()).toBe(mockApp);
  });

  it('initializes db and storage when accessed first', async () => {
    const mockApp = { name: 'db-first' } as const;
    const mockAuth = { config: {} } as any;
    const mockDb = { _settings: {} } as any;
    const mockStorage = { _host: 'storage.googleapis.com' } as any;
    getAppsMock.mockReturnValue([]);
    initializeAppMock.mockReturnValue(mockApp);
    firebaseGetAuthMock.mockReturnValue(mockAuth);
    firebaseGetFirestoreMock.mockReturnValue(mockDb);
    firebaseGetStorageMock.mockReturnValue(mockStorage);

    const { getDb, getStorage } = await import('@/dal/client');

    const db = getDb();
    const storage = getStorage();

    expect(initializeAppMock).toHaveBeenCalledTimes(1);
    expect(db).toBe(mockDb);
    expect(storage).toBe(mockStorage);
  });

  it('reuses existing firebase app when already initialized', async () => {
    const existingApp = { name: 'existing-app' } as const;
    const mockAuth = { config: { emulator: true } } as const;
    const mockDb = { _settings: { host: 'localhost' } } as any;
    const mockStorage = { _host: 'localhost' } as any;
    getAppsMock.mockReturnValue([existingApp]);
    firebaseGetAuthMock.mockReturnValue(mockAuth);
    firebaseGetFirestoreMock.mockReturnValue(mockDb);
    firebaseGetStorageMock.mockReturnValue(mockStorage);

    const { getApp, getAuth, getDb, getStorage } = await import('@/dal/client');

    expect(getApp()).toBe(existingApp);
    expect(initializeAppMock).not.toHaveBeenCalled();
    expect(getAuth()).toBe(mockAuth);
    expect(getDb()).toBe(mockDb);
    expect(getStorage()).toBe(mockStorage);
  });

  it('connects to emulators in development', async () => {
    Reflect.set(process.env, 'NODE_ENV', 'development');
    process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS = 'true';
    const mockApp = { name: 'dev-app' } as const;
    const mockAuth = { config: {} } as any;
    const mockDb = {} as any;
    const mockStorage = { _host: 'storage.googleapis.com' } as any;
    getAppsMock.mockReturnValue([]);
    initializeAppMock.mockReturnValue(mockApp);
    firebaseGetAuthMock.mockReturnValue(mockAuth);
    firebaseGetFirestoreMock.mockReturnValue(mockDb);
    firebaseGetStorageMock.mockReturnValue(mockStorage);
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    const { getApp } = await import('@/dal/client');

    getApp();

    expect(connectFirestoreEmulatorMock).toHaveBeenCalledWith(
      mockDb,
      'localhost',
      8080
    );
    expect(connectAuthEmulatorMock).toHaveBeenCalledWith(
      mockAuth,
      'http://localhost:9099',
      {
        disableWarnings: true,
      }
    );
    expect(connectStorageEmulatorMock).toHaveBeenCalledWith(
      mockStorage,
      'localhost',
      9199
    );

    logSpy.mockRestore();
  });

  it('warns when emulator connections fail', async () => {
    Reflect.set(process.env, 'NODE_ENV', 'development');
    process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS = 'true';
    const mockApp = { name: 'dev-app' } as const;
    const mockAuth = { config: {} } as any;
    const mockDb = {} as any;
    const mockStorage = { _host: 'storage.googleapis.com' } as any;
    getAppsMock.mockReturnValue([]);
    initializeAppMock.mockReturnValue(mockApp);
    firebaseGetAuthMock.mockReturnValue(mockAuth);
    firebaseGetFirestoreMock.mockReturnValue(mockDb);
    firebaseGetStorageMock.mockReturnValue(mockStorage);
    connectFirestoreEmulatorMock.mockImplementation(() => {
      throw new Error('fail');
    });
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const { getApp } = await import('@/dal/client');

    getApp();

    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('Failed to connect to Firebase emulators'),
      expect.any(Error)
    );
    // Auth emulator is attempted first (in browser context), then Firestore fails
    // Storage emulator should not be attempted after Firestore fails
    expect(connectStorageEmulatorMock).not.toHaveBeenCalled();

    warnSpy.mockRestore();
  });
});
