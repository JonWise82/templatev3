/**
 * Application error codes and messages
 *
 * Centralized error definitions for consistent error handling.
 * Use these constants instead of hardcoded strings.
 *
 * @example
 * import { ERROR_CODES, ERROR_MESSAGES } from '@/constants';
 *
 * throw new Error(ERROR_MESSAGES[ERROR_CODES.UNAUTHORIZED]);
 */

export const ERROR_CODES = {
  // Authentication errors
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  SESSION_EXPIRED: 'SESSION_EXPIRED',

  // Data errors
  NOT_FOUND: 'NOT_FOUND',
  ALREADY_EXISTS: 'ALREADY_EXISTS',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INPUT: 'INVALID_INPUT',

  // Database errors
  CREATE_ERROR: 'CREATE_ERROR',
  READ_ERROR: 'READ_ERROR',
  UPDATE_ERROR: 'UPDATE_ERROR',
  DELETE_ERROR: 'DELETE_ERROR',
  QUERY_ERROR: 'QUERY_ERROR',

  // Service errors
  EXTERNAL_SERVICE_ERROR: 'EXTERNAL_SERVICE_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',

  // Generic errors
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  // Authentication errors
  UNAUTHORIZED: 'You must be logged in to perform this action',
  FORBIDDEN: 'You do not have permission to perform this action',
  INVALID_CREDENTIALS: 'Invalid email or password',
  SESSION_EXPIRED: 'Your session has expired. Please log in again',

  // Data errors
  NOT_FOUND: 'The requested resource was not found',
  ALREADY_EXISTS: 'A resource with this identifier already exists',
  VALIDATION_ERROR: 'The provided data failed validation',
  INVALID_INPUT: 'Invalid input provided',

  // Database errors
  CREATE_ERROR: 'Failed to create the resource',
  READ_ERROR: 'Failed to read the resource',
  UPDATE_ERROR: 'Failed to update the resource',
  DELETE_ERROR: 'Failed to delete the resource',
  QUERY_ERROR: 'Failed to query the database',

  // Service errors
  EXTERNAL_SERVICE_ERROR: 'An external service encountered an error',
  NETWORK_ERROR: 'Network connection error',
  TIMEOUT_ERROR: 'The operation timed out',

  // Generic errors
  INTERNAL_ERROR: 'An internal error occurred',
  UNKNOWN_ERROR: 'An unknown error occurred',
};
