import { expect, afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock browser API before any imports
const mockStorage = new Map<string, any>();

const mockBrowser = {
  storage: {
    local: {
      get: vi.fn((keys: string | string[]) => {
        const result: Record<string, any> = {};
        const keyArray = Array.isArray(keys) ? keys : [keys];
        keyArray.forEach((key) => {
          if (mockStorage.has(key)) {
            result[key] = mockStorage.get(key);
          }
        });
        return Promise.resolve(result);
      }),
      set: vi.fn((items: Record<string, any>) => {
        Object.entries(items).forEach(([key, value]) => {
          mockStorage.set(key, value);
        });
        return Promise.resolve();
      }),
    },
  },
  runtime: {
    openOptionsPage: vi.fn(),
  },
  tabs: {
    query: vi.fn(),
    executeScript: vi.fn(),
  },
  bookmarks: {
    create: vi.fn(),
    getTree: vi.fn(),
    remove: vi.fn(),
  },
};

global.chrome = mockBrowser as any;
global.browser = mockBrowser as any;

// Mock webextension-polyfill to prevent loading errors
vi.mock('webextension-polyfill', () => ({
  default: mockBrowser,
}));
