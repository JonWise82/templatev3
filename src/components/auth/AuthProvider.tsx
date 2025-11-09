'use client';

import { User, onAuthStateChanged } from 'firebase/auth';
import React, { createContext, useEffect, useState } from 'react';

import * as authDAL from '@/dal/auth';
import { getAuth } from '@/dal/client';
import { registerUser } from '@/services/auth.service';

/**
 * Authentication context value
 */
interface AuthContextValue {
  user: User | null;
  loading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    email: string,
    password: string,
    displayName?: string
  ) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateUserProfile: (data: {
    displayName?: string;
    photoURL?: string;
  }) => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined
);

/**
 * Authentication provider props
 */
interface AuthProviderProps {
  children: React.ReactNode;
}

/**
 * Authentication provider component
 * Manages user authentication state and provides auth methods
 *
 * @example
 * <AuthProvider>
 *   <App />
 * </AuthProvider>
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(
      auth,
      async (user) => {
        setUser(user);
        setLoading(false);

        // Establish session cookie when user signs in
        if (user) {
          try {
            const idToken = await user.getIdToken();
            await fetch('/api/auth/session', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ idToken }),
            });
          } catch (error) {
            console.error('Failed to establish session:', error);
          }
        } else {
          // Clear session cookie when user signs out
          try {
            await fetch('/api/auth/session', {
              method: 'DELETE',
            });
          } catch (error) {
            console.error('Failed to clear session:', error);
          }
        }
      },
      (error) => {
        console.error('Auth state change error:', error);
        setError(error.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      setError(null);
      setLoading(true);
      const result = await authDAL.signInWithEmail(email, password);
      if (!result.success) {
        throw result.error;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign in failed';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (
    email: string,
    password: string,
    displayName?: string
  ) => {
    try {
      setError(null);
      setLoading(true);
      // Use the service layer to enforce business rules (password complexity, etc.)
      const result = await registerUser({
        email,
        password,
        displayName: displayName ?? '',
      });

      if (!result.success) {
        throw result.error;
      }
    } catch (err) {
      // Support Error instances, DALError instances, and plain error-like objects
      let message = 'Sign up failed';

      if (err instanceof Error) {
        message = err.message;
      } else if (err && typeof err === 'object') {
        // Prefer .message if present, then .code + .message, then JSON stringify
        const maybeMessage = (err as any).message;
        const maybeCode = (err as any).code;

        if (typeof maybeMessage === 'string' && maybeMessage.length > 0) {
          message = maybeMessage;
        } else if (typeof maybeCode === 'string' && maybeMessage) {
          message = `${maybeCode}: ${maybeMessage}`;
        } else {
          try {
            message = JSON.stringify(err);
          } catch {
            /* ignore stringify errors */
          }
        }
      }
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    try {
      setError(null);
      setLoading(true);
      const result = await authDAL.signInWithGoogle();
      if (!result.success) {
        throw result.error;
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Google sign in failed';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setError(null);
      const result = await authDAL.signOut();
      if (!result.success) {
        throw result.error;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign out failed';
      setError(message);
      throw err;
    }
  };

  const resetPassword = async (email: string) => {
    try {
      setError(null);
      const result = await authDAL.resetPassword(email);
      if (!result.success) {
        throw result.error;
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Password reset failed';
      setError(message);
      throw err;
    }
  };

  const updateUserProfile = async (data: {
    displayName?: string;
    photoURL?: string;
  }) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');
      const result = await authDAL.updateUserProfile(user, data);
      if (!result.success) {
        throw result.error;
      }
      // Trigger a re-render by updating the user state
      setUser({ ...user });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Profile update failed';
      setError(message);
      throw err;
    }
  };

  const value: AuthContextValue = {
    user,
    loading,
    error,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    resetPassword,
    updateUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
