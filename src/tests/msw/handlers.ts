import { http, HttpResponse } from 'msw';

/**
 * Default MSW handlers.
 * Extend this array in tests to mock additional network requests.
 */
export const handlers = [
  http.get('/api/health', () => HttpResponse.json({ status: 'ok' })),
];
