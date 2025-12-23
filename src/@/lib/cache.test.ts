import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  setCacheTimestamp,
  getCacheTimestamp,
  isCacheValid,
  invalidateCache,
} from './cache';

// Mock the storage utilities
vi.mock('./utils', () => ({
  getStorageItem: vi.fn((key: string) => {
    return Promise.resolve((global as any).__mockStorage?.[key] || null);
  }),
  setStorageItem: vi.fn((key: string, value: string) => {
    if (!(global as any).__mockStorage) {
      (global as any).__mockStorage = {};
    }
    (global as any).__mockStorage[key] = value;
    return Promise.resolve();
  }),
  getBrowser: vi.fn(() => ({
    storage: {
      local: {
        get: vi.fn(),
        set: vi.fn(),
      },
    },
  })),
}));

describe('Cache Invalidation', () => {
  beforeEach(() => {
    // Clear mock storage before each test
    (global as any).__mockStorage = {};
  });

  it('should invalidate cache by setting timestamp to 0', async () => {
    // Set a valid cache timestamp
    await setCacheTimestamp(Date.now());

    // Verify cache is initially valid
    const isValidBefore = await isCacheValid(60000);
    expect(isValidBefore).toBe(true);

    // Invalidate the cache
    await invalidateCache();

    // Verify timestamp is now 0
    const timestamp = await getCacheTimestamp();
    expect(timestamp).toBe(0);
  });

  it('should make cache invalid after invalidation', async () => {
    // Set a recent timestamp (cache should be valid)
    const recentTimestamp = Date.now();
    await setCacheTimestamp(recentTimestamp);

    // Verify cache is valid
    const isValidBefore = await isCacheValid(60000);
    expect(isValidBefore).toBe(true);

    // Invalidate the cache
    await invalidateCache();

    // Verify cache is now invalid
    const isValidAfter = await isCacheValid(60000);
    expect(isValidAfter).toBe(false);
  });

  it('should force refetch after invalidation', async () => {
    // Simulate a cache that's only 10 seconds old (should be valid)
    const tenSecondsAgo = Date.now() - 10000;
    await setCacheTimestamp(tenSecondsAgo);

    // Cache should be valid (within 60 second window)
    expect(await isCacheValid(60000)).toBe(true);

    // Invalidate cache
    await invalidateCache();

    // Cache should now be invalid, forcing a refetch
    expect(await isCacheValid(60000)).toBe(false);
  });
});
