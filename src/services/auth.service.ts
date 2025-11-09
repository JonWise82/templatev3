/**
 * Authentication Service
 *
 * Business logic for authentication and user management.
 * This service layer sits between the UI and the DAL, implementing
 * domain-specific rules and workflows.
 *
 * @module services/auth.service
 */

import * as authDAL from '@/dal/auth';
import { DALResult } from '@/dal/operations';

/**
 * User registration data
 */
export interface UserRegistration {
  email: string;
  password: string;
  displayName: string;
}

/**
 * User login data
 */
export interface UserLogin {
  email: string;
  password: string;
}

/**
 * Register a new user with validation and business rules
 *
 * @param data - User registration data
 * @returns DALResult with user credential
 *
 * @example
 * const result = await registerUser({
 *   email: 'user@example.com',
 *   password: 'SecurePass123!',
 *   displayName: 'John Doe'
 * });
 */
export async function registerUser(data: UserRegistration) {
  // Add business logic validations here
  // For example: password complexity, email domain restrictions, etc.

  // Enforce Firebase password policy: minimum length 6 and complexity
  // Match Firebase project password policy:
  // - Minimum length 6
  // - At least one uppercase, one lowercase and one numeric character
  const complexityRegex = /(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}/;

  if (!complexityRegex.test(data.password)) {
    return {
      success: false,
      error: {
        code: 'WEAK_PASSWORD',
        message:
          'Password must be at least 6 characters and include uppercase, lowercase, and a number',
      },
    } as const;
  }

  // Call DAL to create the user
  const result = await authDAL.signUpWithEmail(
    data.email,
    data.password,
    data.displayName
  );

  if (!result.success) {
    return result;
  }

  // Additional post-registration logic could go here
  // For example: send welcome email, create user profile in Firestore, etc.

  return result;
}

/**
 * Authenticate a user with credentials
 *
 * @param data - User login credentials
 * @returns DALResult with user credential
 *
 * @example
 * const result = await loginUser({
 *   email: 'user@example.com',
 *   password: 'SecurePass123!'
 * });
 */
export async function loginUser(data: UserLogin) {
  // Add pre-login business logic here if needed
  // For example: check if user is active, not banned, etc.

  return authDAL.signInWithEmail(data.email, data.password);
}

/**
 * Log out the current user
 *
 * @returns DALResult with void
 */
export async function logoutUser(): Promise<DALResult<void>> {
  // Add pre-logout business logic here if needed
  // For example: clean up session data, log audit trail, etc.

  return authDAL.signOut();
}
