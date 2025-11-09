/**
 * Application route paths
 *
 * Centralized route definitions for type-safe navigation.
 * Update this file when adding new routes.
 *
 * @example
 * import { ROUTES } from '@/constants';
 * import { useRouter } from 'next/navigation';
 *
 * const router = useRouter();
 * router.push(ROUTES.DASHBOARD);
 */

export const ROUTES = {
  // Public routes
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  FORGOT_PASSWORD: '/forgot-password',

  // Protected routes
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  SETTINGS: '/settings',

  // Feature routes
  PROJECTS: '/projects',
  PROJECT_DETAIL: (id: string) => `/projects/${id}`,

  HAZARDS: '/hazards',
  HAZARD_DETAIL: (id: string) => `/hazards/${id}`,

  RISK_ASSESSMENTS: '/risk-assessments',
  RISK_ASSESSMENT_DETAIL: (id: string) => `/risk-assessments/${id}`,

  ENVIRONMENTAL: '/environmental',
  ENVIRONMENTAL_DETAIL: (id: string) => `/environmental/${id}`,

  PERMITS: '/permits',
  PERMIT_DETAIL: (id: string) => `/permits/${id}`,

  // API routes
  API: {
    ECHO: '/api/echo',
    AUTH: {
      LOGIN: '/api/auth/login',
      LOGOUT: '/api/auth/logout',
      SIGNUP: '/api/auth/signup',
    },
  },
} as const;

/**
 * Type for static routes (non-function routes)
 */
export type StaticRoute = Extract<(typeof ROUTES)[keyof typeof ROUTES], string>;
