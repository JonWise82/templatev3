/**
 * API request and response types
 *
 * Types for API endpoints and data transfer objects.
 *
 * @module types/api
 */

import { ApiResponse } from './common';

/**
 * Standard error response
 */
export interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
  details?: unknown;
}

/**
 * Authentication token response
 */
export interface AuthTokenResponse {
  token: string;
  refreshToken?: string;
  expiresIn: number;
}

/**
 * User profile response
 */
export interface UserProfile {
  id: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  role: 'admin' | 'user' | 'viewer';
  createdAt: string;
}

/**
 * Generic list response
 */
export type ListResponse<T> = ApiResponse<T[]>;

/**
 * Health check response
 */
export interface HealthCheckResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  services?: {
    database?: boolean;
    auth?: boolean;
    storage?: boolean;
  };
}
