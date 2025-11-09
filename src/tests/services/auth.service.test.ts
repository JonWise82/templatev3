import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/dal/auth', () => ({
  signUpWithEmail: vi.fn(),
  signInWithEmail: vi.fn(),
  signOut: vi.fn(),
}));

import * as authDAL from '@/dal/auth';
import { loginUser, logoutUser, registerUser } from '@/services/auth.service';

const signUpWithEmailMock = vi.mocked(authDAL.signUpWithEmail);
const signInWithEmailMock = vi.mocked(authDAL.signInWithEmail);
const signOutMock = vi.mocked(authDAL.signOut);

beforeEach(() => {
  vi.clearAllMocks();
});

describe('services/auth', () => {
  describe('registerUser', () => {
    it('returns failure when password is weak', async () => {
      const result = await registerUser({
        email: 'user@example.com',
        password: 'short',
        displayName: 'User',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('WEAK_PASSWORD');
      }
      expect(signUpWithEmailMock).not.toHaveBeenCalled();
    });

    it('delegates to DAL when password strong', async () => {
      const credential = { user: { uid: 'user-1' } } as any;
      signUpWithEmailMock.mockResolvedValue({
        success: true,
        data: credential,
      });

      const result = await registerUser({
        email: 'user@example.com',
        password: 'StrongPass1',
        displayName: 'User',
      });

      expect(result).toEqual({ success: true, data: credential });
      expect(signUpWithEmailMock).toHaveBeenCalledWith(
        'user@example.com',
        'StrongPass1',
        'User'
      );
    });

    it('returns DAL failure directly', async () => {
      const error = new Error('fail');
      signUpWithEmailMock.mockResolvedValue({ success: false, error } as any);

      const result = await registerUser({
        email: 'user@example.com',
        password: 'StrongPass1',
        displayName: 'User',
      });

      expect(result).toEqual({ success: false, error });
    });
  });

  describe('loginUser', () => {
    it('delegates to signInWithEmail', async () => {
      const credential = { user: { uid: 'user-1' } } as any;
      signInWithEmailMock.mockResolvedValue({
        success: true,
        data: credential,
      });

      const result = await loginUser({
        email: 'user@example.com',
        password: 'password',
      });

      expect(result).toEqual({ success: true, data: credential });
      expect(signInWithEmailMock).toHaveBeenCalledWith(
        'user@example.com',
        'password'
      );
    });
  });

  describe('logoutUser', () => {
    it('delegates to signOut', async () => {
      signOutMock.mockResolvedValue({ success: true, data: undefined });

      const result = await logoutUser();

      expect(result).toEqual({ success: true, data: undefined });
      expect(signOutMock).toHaveBeenCalled();
    });
  });
});
