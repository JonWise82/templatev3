import { Timestamp } from 'firebase/firestore';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MockInstance } from 'vitest';

const {
  mockDb,
  getDbMock,
  collectionMock,
  docMock,
  getDocsMock,
  setDocMock,
  deleteDocMock,
} = vi.hoisted(() => {
  const mockDb = { projectId: 'test-project' };
  return {
    mockDb,
    getDbMock: vi.fn(() => mockDb),
    collectionMock: vi.fn(),
    docMock: vi.fn(),
    getDocsMock: vi.fn(),
    setDocMock: vi.fn(),
    deleteDocMock: vi.fn(),
  };
});

import {
  addFavourite,
  getFamilyFavouriteIds,
  getFamilyFavourites,
  removeFavourite,
} from '@/dal/favourites';
import * as favouritesDal from '@/dal/favourites';
import { DALError } from '@/dal/operations';

vi.mock('@/dal/client', () => ({
  getDb: getDbMock,
}));

vi.mock('firebase/firestore', async () => {
  const actual =
    await vi.importActual<typeof import('firebase/firestore')>(
      'firebase/firestore'
    );
  return {
    ...actual,
    collection: collectionMock,
    doc: docMock,
    getDocs: getDocsMock,
    setDoc: setDocMock,
    deleteDoc: deleteDocMock,
  };
});

let warnSpy: MockInstance<typeof console.warn>;

beforeEach(() => {
  vi.clearAllMocks();
  collectionMock.mockReset();
  docMock.mockReset();
  getDocsMock.mockReset();
  setDocMock.mockReset();
  deleteDocMock.mockReset();
  warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  warnSpy.mockRestore();
  vi.restoreAllMocks();
});

describe('dal/favourites', () => {
  describe('getFamilyFavouriteIds', () => {
    it('returns favourite IDs from Firestore', async () => {
      collectionMock.mockReturnValue('collection-ref');
      getDocsMock.mockResolvedValue({
        docs: [{ id: 'recipe-1' }, { id: 'recipe-2' }],
      });

      const result = await getFamilyFavouriteIds('family-1');

      expect(result).toEqual({ success: true, data: ['recipe-1', 'recipe-2'] });
      expect(collectionMock).toHaveBeenCalledWith(
        mockDb,
        'families',
        'family-1',
        'favourites'
      );
    });

    it('wraps errors in DALError', async () => {
      getDocsMock.mockRejectedValue(new Error('permission-denied'));

      const result = await getFamilyFavouriteIds('family-1');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('GET_FAVOURITES_ERROR');
      }
    });
  });

  describe('getFamilyFavourites', () => {
    it('returns validated favourites and filters invalid entries', async () => {
      const validFavourite = {
        addedBy: 'user-1',
        addedAt: Timestamp.fromMillis(1_700_000_000_000),
        notes: 'Family favourite',
      };
      const invalidFavourite = {
        addedAt: Timestamp.fromMillis(1_700_000_000_000),
      };
      getDocsMock.mockResolvedValue({
        docs: [
          { id: 'recipe-1', data: () => validFavourite },
          { id: 'recipe-2', data: () => invalidFavourite },
        ],
      });

      const result = await getFamilyFavourites('family-1');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(1);
        expect(result.data[0]).toMatchObject({ recipeId: 'recipe-1' });
      }
      expect(warnSpy).toHaveBeenCalled();
    });

    it('wraps errors in DALError', async () => {
      getDocsMock.mockRejectedValue(new Error('permission-denied'));

      const result = await getFamilyFavourites('family-1');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('GET_FAVOURITES_ERROR');
      }
    });
  });

  describe('isFavourite', () => {
    it('returns true when recipe ID is found', async () => {
      collectionMock.mockReturnValue('collection-ref');
      getDocsMock.mockResolvedValue({
        docs: [{ id: 'recipe-1' }],
      });

      const result = await favouritesDal.isFavourite('family-1', 'recipe-1');

      expect(result).toEqual({ success: true, data: true });
    });

    it('propagates DAL failure', async () => {
      collectionMock.mockReturnValue('collection-ref');
      getDocsMock.mockRejectedValue(new Error('permission-denied'));

      const result = await favouritesDal.isFavourite('family-1', 'recipe-1');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('GET_FAVOURITES_ERROR');
      }
    });
  });

  describe('addFavourite', () => {
    it('writes favourite data with timestamp', async () => {
      docMock.mockReturnValue('doc-ref');
      setDocMock.mockResolvedValue(undefined);

      const result = await addFavourite(
        'family-1',
        'recipe-1',
        'user-1',
        'notes'
      );

      expect(result).toEqual({ success: true, data: undefined });
      const [[, payload]] = setDocMock.mock.calls;
      expect(payload).toMatchObject({
        recipeId: 'recipe-1',
        addedBy: 'user-1',
        notes: 'notes',
      });
      expect(payload.addedAt).toBeInstanceOf(Timestamp);
    });

    it('wraps errors in DALError', async () => {
      docMock.mockReturnValue('doc-ref');
      setDocMock.mockRejectedValue(new Error('permission-denied'));

      const result = await addFavourite('family-1', 'recipe-1', 'user-1');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('ADD_FAVOURITE_ERROR');
      }
    });
  });

  describe('removeFavourite', () => {
    it('removes favourite document', async () => {
      docMock.mockReturnValue('doc-ref');
      deleteDocMock.mockResolvedValue(undefined);

      const result = await removeFavourite('family-1', 'recipe-1');

      expect(result).toEqual({ success: true, data: undefined });
      expect(deleteDocMock).toHaveBeenCalled();
    });

    it('wraps errors in DALError', async () => {
      deleteDocMock.mockRejectedValue(new Error('permission-denied'));

      const result = await removeFavourite('family-1', 'recipe-1');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('REMOVE_FAVOURITE_ERROR');
      }
    });
  });

  describe('toggleFavourite', () => {
    it('removes existing favourite and returns false', async () => {
      collectionMock.mockReturnValue('collection-ref');
      docMock.mockReturnValue('doc-ref');
      getDocsMock.mockResolvedValue({ docs: [{ id: 'recipe-1' }] });
      deleteDocMock.mockResolvedValue(undefined);

      const result = await favouritesDal.toggleFavourite({
        familyId: 'family-1',
        recipeId: 'recipe-1',
        userId: 'user-1',
      });

      expect(result).toEqual({ success: true, data: false });
      expect(deleteDocMock).toHaveBeenCalledWith('doc-ref');
    });

    it('adds missing favourite and returns true', async () => {
      collectionMock.mockReturnValue('collection-ref');
      docMock.mockReturnValue('doc-ref');
      getDocsMock.mockResolvedValue({ docs: [] });
      setDocMock.mockResolvedValue(undefined);

      const result = await favouritesDal.toggleFavourite({
        familyId: 'family-1',
        recipeId: 'recipe-1',
        userId: 'user-1',
        notes: 'Great recipe',
      });

      expect(result).toEqual({ success: true, data: true });
      expect(setDocMock).toHaveBeenCalledWith(
        'doc-ref',
        expect.objectContaining({
          recipeId: 'recipe-1',
          addedBy: 'user-1',
          notes: 'Great recipe',
        })
      );
    });

    it('propagates failure from favourite check', async () => {
      collectionMock.mockReturnValue('collection-ref');
      getDocsMock.mockRejectedValue(new Error('permission-denied'));

      const result = await favouritesDal.toggleFavourite({
        familyId: 'family-1',
        recipeId: 'recipe-1',
        userId: 'user-1',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('GET_FAVOURITES_ERROR');
      }
    });

    it('returns failure when removing favourite fails', async () => {
      collectionMock.mockReturnValue('collection-ref');
      docMock.mockReturnValue('doc-ref');
      getDocsMock.mockResolvedValue({ docs: [{ id: 'recipe-1' }] });
      deleteDocMock.mockRejectedValue(new Error('permission-denied'));

      const result = await favouritesDal.toggleFavourite({
        familyId: 'family-1',
        recipeId: 'recipe-1',
        userId: 'user-1',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('REMOVE_FAVOURITE_ERROR');
      }
    });

    it('returns failure when adding favourite fails', async () => {
      collectionMock.mockReturnValue('collection-ref');
      docMock.mockReturnValue('doc-ref');
      getDocsMock.mockResolvedValue({ docs: [] });
      setDocMock.mockRejectedValue(new Error('permission-denied'));

      const result = await favouritesDal.toggleFavourite({
        familyId: 'family-1',
        recipeId: 'recipe-1',
        userId: 'user-1',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('ADD_FAVOURITE_ERROR');
      }
    });
  });
});
