/**
 * Common shared types
 *
 * Types used across multiple modules in the application.
 *
 * @module types/common
 */

/**
 * Generic API response wrapper
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

/**
 * Pagination parameters
 */
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Paginated response
 */
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Timestamp fields for documents
 */
export interface Timestamps {
  createdAt: Date | string;
  updatedAt: Date | string;
}

/**
 * Soft delete support
 */
export interface SoftDelete {
  deletedAt?: Date | string | null;
  isDeleted: boolean;
}

/**
 * User metadata for tracking
 */
export interface UserMetadata {
  createdBy: string;
  updatedBy?: string;
}

/**
 * Complete audit trail
 */
export interface AuditTrail extends Timestamps, UserMetadata {
  deletedBy?: string;
  deletedAt?: Date | string | null;
}
