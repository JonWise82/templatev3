import { beforeEach, describe, expect, it, vi } from 'vitest';

const {
  mockAuth,
  getAuthMock,
  signInWithEmailAndPasswordMock,
  createUserWithEmailAndPasswordMock,
  signOutMock,
  signInWithPopupMock,
  sendPasswordResetEmailMock,
  updateProfileMock,
  googleProviderConstructor,
} = vi.hoisted(() => {
  const mockAuth = { name: 'auth' } as const;
  return {
    mockAuth,
    getAuthMock: vi.fn(() => mockAuth),
    signInWithEmailAndPasswordMock: vi.fn(),
    createUserWithEmailAndPasswordMock: vi.fn(),
    signOutMock: vi.fn(),
    signInWithPopupMock: vi.fn(),
    sendPasswordResetEmailMock: vi.fn(),
    updateProfileMock: vi.fn(),
    googleProviderConstructor: vi.fn(),
  };
});

import {
  resetPassword,
  signInWithEmail,
  signInWithGoogle,
  signOut,
  signUpWithEmail,
  updateUserProfile,
} from '@/dal/auth';
import { DALError } from '@/dal/operations';

vi.mock('@/dal/client', () => ({
  getAuth: getAuthMock,
}));

vi.mock('firebase/auth', () => ({
  signInWithEmailAndPassword: signInWithEmailAndPasswordMock,
  createUserWithEmailAndPassword: createUserWithEmailAndPasswordMock,
  signOut: signOutMock,
  GoogleAuthProvider: class {
    constructor() {
      googleProviderConstructor();
    }
  },
  signInWithPopup: signInWithPopupMock,
  sendPasswordResetEmail: sendPasswordResetEmailMock,
  updateProfile: updateProfileMock,
}));

beforeEach(() => {
  vi.clearAllMocks();
});

describe('dal/auth', () => {
  describe('signInWithEmail', () => {
    it('returns user credential on success', async () => {
      const credential = { user: { uid: 'user-1' } };
      signInWithEmailAndPasswordMock.mockResolvedValue(credential);

      const result = await signInWithEmail('user@example.com', 'password');

      expect(result).toEqual({ success: true, data: credential });
      expect(signInWithEmailAndPasswordMock).toHaveBeenCalledWith(
        mockAuth,
        'user@example.com',
        'password'
      );
    });

    it('wraps errors in DALError', async () => {
      signInWithEmailAndPasswordMock.mockRejectedValue(new Error('invalid'));

      const result = await signInWithEmail('user@example.com', 'password');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBeInstanceOf(DALError);
        expect(result.error.code).toBe('SIGN_IN_ERROR');
      }
    });
  });

  describe('signUpWithEmail', () => {
    it('creates user and updates profile when display name provided', async () => {
      const credential = { user: { uid: 'user-1' } };
      createUserWithEmailAndPasswordMock.mockResolvedValue(credential);
      updateProfileMock.mockResolvedValue(undefined);

      const result = await signUpWithEmail(
        'user@example.com',
        'password',
        'Test User'
      );

      expect(result).toEqual({ success: true, data: credential });
      expect(createUserWithEmailAndPasswordMock).toHaveBeenCalledWith(
        mockAuth,
        'user@example.com',
        'password'
      );
      expect(updateProfileMock).toHaveBeenCalledWith(credential.user, {
        displayName: 'Test User',
      });
    });

    it('skips profile update when display name not provided', async () => {
      const credential = { user: { uid: 'user-1' } };
      createUserWithEmailAndPasswordMock.mockResolvedValue(credential);

      const result = await signUpWithEmail('user@example.com', 'password');

      expect(result).toEqual({ success: true, data: credential });
      expect(updateProfileMock).not.toHaveBeenCalled();
    });

    it('wraps errors in DALError', async () => {
      createUserWithEmailAndPasswordMock.mockRejectedValue(new Error('exists'));

      const result = await signUpWithEmail('user@example.com', 'password');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('SIGN_UP_ERROR');
      }
    });
  });

  describe('signInWithGoogle', () => {
    it('signs in using popup', async () => {
      const credential = { user: { uid: 'user-1' } };
      signInWithPopupMock.mockResolvedValue(credential);

      const result = await signInWithGoogle();

      expect(result).toEqual({ success: true, data: credential });
      expect(googleProviderConstructor).toHaveBeenCalled();
      expect(signInWithPopupMock).toHaveBeenCalled();
    });

    it('wraps errors in DALError', async () => {
      signInWithPopupMock.mockRejectedValue(new Error('popup-closed'));

      const result = await signInWithGoogle();

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('GOOGLE_SIGN_IN_ERROR');
      }
    });
  });

  describe('signOut', () => {
    it('signs out successfully', async () => {
      signOutMock.mockResolvedValue(undefined);

      const result = await signOut();

      expect(result).toEqual({ success: true, data: undefined });
      expect(signOutMock).toHaveBeenCalledWith(mockAuth);
    });

    it('wraps errors in DALError', async () => {
      signOutMock.mockRejectedValue(new Error('fail'));

      const result = await signOut();

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('SIGN_OUT_ERROR');
      }
    });
  });

  describe('resetPassword', () => {
    it('sends password reset email', async () => {
      sendPasswordResetEmailMock.mockResolvedValue(undefined);

      const result = await resetPassword('user@example.com');

      expect(result).toEqual({ success: true, data: undefined });
      expect(sendPasswordResetEmailMock).toHaveBeenCalledWith(
        mockAuth,
        'user@example.com'
      );
    });

    it('wraps errors in DALError', async () => {
      sendPasswordResetEmailMock.mockRejectedValue(new Error('fail'));

      const result = await resetPassword('user@example.com');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('PASSWORD_RESET_ERROR');
      }
    });
  });

  describe('updateUserProfile', () => {
    it('updates the profile successfully', async () => {
      updateProfileMock.mockResolvedValue(undefined);
      const user = { uid: 'user-1' } as unknown as { uid: string };

      const result = await updateUserProfile(user as any, {
        displayName: 'Updated User',
      });

      expect(result).toEqual({ success: true, data: undefined });
      expect(updateProfileMock).toHaveBeenCalledWith(user, {
        displayName: 'Updated User',
      });
    });

    it('wraps errors in DALError', async () => {
      updateProfileMock.mockRejectedValue(new Error('fail'));
      const user = { uid: 'user-1' } as unknown as { uid: string };

      const result = await updateUserProfile(user as any, {
        displayName: 'Updated User',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('PROFILE_UPDATE_ERROR');
      }
    });
  });
});
