import {
  User,
  UserCredential,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';

import { getAuth } from './client';
import { DALError, DALResult } from './operations';

/**
 * Authentication Data Access Layer
 *
 * Abstracts Firebase Auth operations into reusable functions.
 * Provides consistent error handling and type safety.
 *
 * @module dal/auth
 */

/**
 * Sign in with email and password
 *
 * @param email - User's email address
 * @param password - User's password
 * @returns DALResult with UserCredential on success
 *
 * @example
 * const result = await signInWithEmail('user@example.com', 'password123');
 * if (result.success) {
 *   console.log('Signed in:', result.data.user);
 * }
 */
export async function signInWithEmail(
  email: string,
  password: string
): Promise<DALResult<UserCredential>> {
  try {
    const userCredential = await signInWithEmailAndPassword(
      getAuth(),
      email,
      password
    );
    return { success: true, data: userCredential };
  } catch (error) {
    return {
      success: false,
      error: new DALError(
        'Failed to sign in with email and password',
        'SIGN_IN_ERROR',
        error
      ),
    };
  }
}

/**
 * Sign up with email and password
 *
 * @param email - User's email address
 * @param password - User's password
 * @param displayName - Optional display name for the user
 * @returns DALResult with UserCredential on success
 *
 * @example
 * const result = await signUpWithEmail('user@example.com', 'password123', 'John Doe');
 * if (result.success) {
 *   console.log('Signed up:', result.data.user);
 * }
 */
export async function signUpWithEmail(
  email: string,
  password: string,
  displayName?: string
): Promise<DALResult<UserCredential>> {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      getAuth(),
      email,
      password
    );

    // Update profile with display name if provided
    if (displayName && userCredential.user) {
      await updateProfile(userCredential.user, { displayName });
    }

    return { success: true, data: userCredential };
  } catch (error) {
    // Include original error message when available to aid debugging and UX
    const originalMessage =
      error && typeof error === 'object' && 'message' in (error as any)
        ? `: ${(error as any).message}`
        : '';

    return {
      success: false,
      error: new DALError(
        `Failed to sign up with email and password${originalMessage}`,
        'SIGN_UP_ERROR',
        error
      ),
    };
  }
}

/**
 * Sign in with Google popup
 *
 * @returns DALResult with UserCredential on success
 *
 * @example
 * const result = await signInWithGoogle();
 * if (result.success) {
 *   console.log('Signed in with Google:', result.data.user);
 * }
 */
export async function signInWithGoogle(): Promise<DALResult<UserCredential>> {
  try {
    const provider = new GoogleAuthProvider();
    const userCredential = await signInWithPopup(getAuth(), provider);
    return { success: true, data: userCredential };
  } catch (error) {
    return {
      success: false,
      error: new DALError(
        'Failed to sign in with Google',
        'GOOGLE_SIGN_IN_ERROR',
        error
      ),
    };
  }
}

/**
 * Sign out the current user
 *
 * @returns DALResult with void on success
 *
 * @example
 * const result = await signOut();
 * if (result.success) {
 *   console.log('Signed out successfully');
 * }
 */
export async function signOut(): Promise<DALResult<void>> {
  try {
    await firebaseSignOut(getAuth());
    return { success: true, data: undefined };
  } catch (error) {
    return {
      success: false,
      error: new DALError('Failed to sign out', 'SIGN_OUT_ERROR', error),
    };
  }
}

/**
 * Send password reset email
 *
 * @param email - User's email address
 * @returns DALResult with void on success
 *
 * @example
 * const result = await resetPassword('user@example.com');
 * if (result.success) {
 *   console.log('Password reset email sent');
 * }
 */
export async function resetPassword(email: string): Promise<DALResult<void>> {
  try {
    await sendPasswordResetEmail(getAuth(), email);
    return { success: true, data: undefined };
  } catch (error) {
    return {
      success: false,
      error: new DALError(
        'Failed to send password reset email',
        'PASSWORD_RESET_ERROR',
        error
      ),
    };
  }
}

/**
 * Update user profile
 *
 * @param user - Current user object
 * @param data - Profile data to update (displayName and/or photoURL)
 * @returns DALResult with void on success
 *
 * @example
 * const result = await updateUserProfile(user, { displayName: 'Jane Doe' });
 * if (result.success) {
 *   console.log('Profile updated');
 * }
 */
export async function updateUserProfile(
  user: User,
  data: {
    displayName?: string;
    photoURL?: string;
  }
): Promise<DALResult<void>> {
  try {
    await updateProfile(user, data);
    return { success: true, data: undefined };
  } catch (error) {
    return {
      success: false,
      error: new DALError(
        'Failed to update user profile',
        'PROFILE_UPDATE_ERROR',
        error
      ),
    };
  }
}
