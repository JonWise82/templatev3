import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { expect, afterAll, afterEach, beforeAll, vi } from 'vitest';

import { server } from './msw/server';

const shouldEnableMsw = process.env.BYPASS_MSW !== 'true';

// Extends Vitest's expect with jest-dom matchers
expect.extend({});

if (shouldEnableMsw) {
  beforeAll(() => {
    server.listen({ onUnhandledRequest: 'error' });
  });
}

// Cleanup after each test
afterEach(() => {
  cleanup();
  if (shouldEnableMsw) {
    server.resetHandlers();
  }
});

if (shouldEnableMsw) {
  afterAll(() => {
    server.close();
  });
}

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});
