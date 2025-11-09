import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/dal/server', () => ({
  getAdminStorage: vi.fn(),
}));

import {
  clearUrlCache,
  getBatchStorageDownloadUrls,
  getStorageDownloadUrl,
} from '@/dal/storage';
import { getAdminStorage } from '@/dal/server';

type AdminStorage = ReturnType<typeof getAdminStorage>;
type StorageBucket = ReturnType<AdminStorage['bucket']>;
type StorageFile = ReturnType<StorageBucket['file']>;

const getAdminStorageMock = vi.mocked(getAdminStorage);

const mockFile = (options: {
  exists: boolean;
  url?: string;
  signedUrlCalls?: { count: number };
}): StorageFile => {
  const calls = options.signedUrlCalls ?? { count: 0 };
  return {
    exists: vi.fn(async () => [options.exists]),
    getSignedUrl: vi.fn(async () => {
      calls.count += 1;
      return [options.url ?? 'https://example.com/file.jpg'];
    }),
    __calls: calls,
  } as unknown as StorageFile;
};

beforeEach(() => {
  clearUrlCache();
  vi.clearAllMocks();
});

describe('dal/storage', () => {
  it('returns signed download URL when file exists', async () => {
    const file = mockFile({
      exists: true,
      url: 'https://example.com/test.jpg',
    });
    const bucket = { file: vi.fn(() => file) } as unknown as StorageBucket;
    getAdminStorageMock.mockReturnValue({
      bucket: () => bucket,
    } as unknown as AdminStorage);

    const url = await getStorageDownloadUrl('recipes/test.jpg');

    expect(url).toBe('https://example.com/test.jpg');
    expect(bucket.file).toHaveBeenCalledWith('recipes/test.jpg');
    expect(file.getSignedUrl).toHaveBeenCalled();
  });

  it('caches download URLs between calls', async () => {
    const calls = { count: 0 };
    const file = mockFile({
      exists: true,
      url: 'https://example.com/cache.jpg',
      signedUrlCalls: calls,
    });
    const bucket = { file: vi.fn(() => file) } as unknown as StorageBucket;
    getAdminStorageMock.mockReturnValue({
      bucket: () => bucket,
    } as unknown as AdminStorage);

    const first = await getStorageDownloadUrl('recipes/cache.jpg');
    const second = await getStorageDownloadUrl('recipes/cache.jpg');

    expect(first).toBe('https://example.com/cache.jpg');
    expect(second).toBe('https://example.com/cache.jpg');
    expect(calls.count).toBe(1);
  });

  it('returns placeholder URL when file is missing', async () => {
    const file = mockFile({ exists: false });
    const bucket = { file: vi.fn(() => file) } as unknown as StorageBucket;
    getAdminStorageMock.mockReturnValue({
      bucket: () => bucket,
    } as unknown as AdminStorage);
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const url = await getStorageDownloadUrl('recipes/missing.jpg');

    expect(url).toBe('/images/placeholder-recipe.jpg');
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('retrieves multiple URLs in batch', async () => {
    getAdminStorageMock.mockReturnValue({
      bucket: () =>
        ({
          file: (path: string) =>
            mockFile({ exists: true, url: `https://example.com/${path}.jpg` }),
        }) as unknown as StorageBucket,
    } as unknown as AdminStorage);

    const urls = await getBatchStorageDownloadUrls([
      'recipes/one',
      'recipes/two',
    ]);

    expect(urls).toEqual([
      'https://example.com/recipes/one.jpg',
      'https://example.com/recipes/two.jpg',
    ]);
  });
});
