/**
 * Firestore collection names
 *
 * Centralized collection names to ensure consistency across the application.
 * Update this file when adding new collections.
 *
 * @example
 * import { COLLECTIONS } from '@/constants';
 *
 * const usersRef = collection(db, COLLECTIONS.USERS);
 */

export const COLLECTIONS = {
  USERS: 'users',
  PROJECTS: 'projects',
  HAZARDS: 'hazards',
  RISK_ASSESSMENTS: 'riskAssessments',
  ENVIRONMENTAL_ASSESSMENTS: 'environmentalAssessments',
  PERMITS: 'permits',
  AUDIT_LOGS: 'auditLogs',
  RECIPES: 'recipes',
  FAMILIES: 'families',
} as const;

/**
 * Type-safe collection names
 */
export type CollectionName = (typeof COLLECTIONS)[keyof typeof COLLECTIONS];
