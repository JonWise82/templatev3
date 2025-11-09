import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/dal/operations', () => ({
  readDocument: vi.fn(),
}));

vi.mock('@/dal/favourites', () => ({
  getFamilyFavouriteIds: vi.fn(),
  toggleFavourite: vi.fn(),
}));

import { readDocument } from '@/dal/operations';
import { getFamilyFavouriteIds, toggleFavourite } from '@/dal/favourites';
import {
  getFavouriteIdsForUser,
  isRecipeFavourite,
  toggleRecipeFavourite,
} from '@/services/favourites.service';
import {
  FavouriteServiceError,
  FAVOURITE_ERROR_CODES,
} from '@/services/favourites.errors';

const readDocumentMock = vi.mocked(readDocument);
const getFamilyFavouriteIdsMock = vi.mocked(getFamilyFavouriteIds);
const toggleFavouriteMock = vi.mocked(toggleFavourite);

const userDoc = {
  id: 'user-1',
  familyId: 'family-1',
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('services/favourites', () => {
  describe('getFavouriteIdsForUser', () => {
    it('returns favourite IDs for the user family', async () => {
      readDocumentMock.mockResolvedValue({
        success: true,
        data: userDoc,
      } as any);
      getFamilyFavouriteIdsMock.mockResolvedValue({
        success: true,
        data: ['recipe-1'],
      });

      const favourites = await getFavouriteIdsForUser('user-1');

      expect(favourites).toEqual(['recipe-1']);
      expect(getFamilyFavouriteIdsMock).toHaveBeenCalledWith('family-1');
    });

    it('throws when user has no family', async () => {
      readDocumentMock.mockResolvedValue({
        success: true,
        data: { id: 'user-1' },
      } as any);

      await expect(getFavouriteIdsForUser('user-1')).rejects.toMatchObject({
        code: FAVOURITE_ERROR_CODES.NO_FAMILY,
      });
    });

    it('throws when readDocument fails', async () => {
      readDocumentMock.mockResolvedValue({
        success: false,
        error: new Error('fail') as any,
      });

      await expect(getFavouriteIdsForUser('user-1')).rejects.toBeInstanceOf(
        FavouriteServiceError
      );
    });

    it('throws when fetching favourites fails', async () => {
      readDocumentMock.mockResolvedValue({
        success: true,
        data: userDoc,
      } as any);
      getFamilyFavouriteIdsMock.mockResolvedValue({
        success: false,
        error: new Error('fail') as any,
      });

      await expect(getFavouriteIdsForUser('user-1')).rejects.toMatchObject({
        code: FAVOURITE_ERROR_CODES.FETCH_FAILED,
      });
    });
  });

  describe('toggleRecipeFavourite', () => {
    it('toggles favourite for user family', async () => {
      readDocumentMock.mockResolvedValue({
        success: true,
        data: userDoc,
      } as any);
      toggleFavouriteMock.mockResolvedValue({ success: true, data: true });

      const result = await toggleRecipeFavourite('user-1', 'recipe-1');

      expect(result).toBe(true);
      expect(toggleFavouriteMock).toHaveBeenCalledWith({
        familyId: 'family-1',
        recipeId: 'recipe-1',
        userId: 'user-1',
        notes: undefined,
      });
    });

    it('throws when user has no family', async () => {
      readDocumentMock.mockResolvedValue({
        success: true,
        data: { id: 'user-1' },
      } as any);

      await expect(
        toggleRecipeFavourite('user-1', 'recipe-1')
      ).rejects.toMatchObject({
        code: FAVOURITE_ERROR_CODES.NO_FAMILY,
      });
    });

    it('throws when DAL toggle fails', async () => {
      readDocumentMock.mockResolvedValue({
        success: true,
        data: userDoc,
      } as any);
      toggleFavouriteMock.mockResolvedValue({
        success: false,
        error: new Error('fail') as any,
      });

      await expect(
        toggleRecipeFavourite('user-1', 'recipe-1')
      ).rejects.toMatchObject({
        code: FAVOURITE_ERROR_CODES.TOGGLE_FAILED,
      });
    });
  });

  describe('isRecipeFavourite', () => {
    it('returns false when user has no family', async () => {
      readDocumentMock.mockResolvedValue({ success: true, data: null } as any);

      const result = await isRecipeFavourite('user-1', 'recipe-1');

      expect(result).toBe(false);
    });

    it('returns favourite status when data available', async () => {
      readDocumentMock.mockResolvedValue({
        success: true,
        data: userDoc,
      } as any);
      getFamilyFavouriteIdsMock.mockResolvedValue({
        success: true,
        data: ['recipe-1'],
      });

      const result = await isRecipeFavourite('user-1', 'recipe-1');

      expect(result).toBe(true);
    });

    it('throws when fetching favourites fails', async () => {
      readDocumentMock.mockResolvedValue({
        success: true,
        data: userDoc,
      } as any);
      getFamilyFavouriteIdsMock.mockResolvedValue({
        success: false,
        error: new Error('fail') as any,
      });

      await expect(
        isRecipeFavourite('user-1', 'recipe-1')
      ).rejects.toMatchObject({
        code: FAVOURITE_ERROR_CODES.FETCH_FAILED,
      });
    });
  });
});
