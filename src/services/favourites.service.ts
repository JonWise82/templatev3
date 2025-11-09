import {
  toggleFavourite as dalToggleFavourite,
  getFamilyFavouriteIds,
} from '@/dal/favourites';
import { BaseDocument, readDocument } from '@/dal/operations';
import { COLLECTIONS } from '@/constants/collections';
import {
  FavouriteServiceError,
  FAVOURITE_ERROR_CODES,
} from './favourites.errors';

/**
 * Favourites Service
 *
 * Business logic layer for favourite operations.
 * Validates family membership before allowing favourite modifications.
 *
 * @module services/favourites.service
 */

/**
 * User document type (minimal fields needed)
 */
interface UserDoc extends BaseDocument {
  familyId?: string;
}

/**
 * Get a user's family ID from Firestore
 *
 * @param userId - User ID
 * @returns Family ID or null if not set
 * @throws FavouriteServiceError if fetch fails
 */
async function getUserFamilyId(userId: string): Promise<string | null> {
  const result = await readDocument<UserDoc>(COLLECTIONS.USERS, userId);

  if (!result.success) {
    throw new FavouriteServiceError(
      'Failed to fetch user family information',
      FAVOURITE_ERROR_CODES.FETCH_FAILED,
      result.error
    );
  }

  if (!result.data) {
    return null;
  }

  return result.data.familyId || null;
}

/**
 * Get favourite recipe IDs for a user's family
 *
 * @param userId - User ID
 * @returns Array of favourite recipe IDs
 * @throws FavouriteServiceError if user has no family or fetch fails
 *
 * @example
 * const favouriteIds = await getFavouriteIdsForUser('user_12345');
 */
export async function getFavouriteIdsForUser(
  userId: string
): Promise<string[]> {
  const familyId = await getUserFamilyId(userId);

  if (!familyId) {
    throw new FavouriteServiceError(
      'User does not belong to a family',
      FAVOURITE_ERROR_CODES.NO_FAMILY
    );
  }

  const result = await getFamilyFavouriteIds(familyId);

  if (!result.success) {
    throw new FavouriteServiceError(
      'Failed to fetch family favourites',
      FAVOURITE_ERROR_CODES.FETCH_FAILED,
      result.error
    );
  }

  return result.data;
}

/**
 * Toggle a recipe favourite for a user
 * Validates that the user belongs to a family before toggling
 *
 * @param userId - User ID performing the toggle
 * @param recipeId - Recipe ID to toggle
 * @param notes - Optional notes about the favourite
 * @returns New favourite status (true if added, false if removed)
 * @throws FavouriteServiceError if user has no family or toggle fails
 *
 * @example
 * const isNowFavourite = await toggleRecipeFavourite('user_12345', 'rec_12345');
 */
export async function toggleRecipeFavourite(
  userId: string,
  recipeId: string,
  notes?: string
): Promise<boolean> {
  const familyId = await getUserFamilyId(userId);

  if (!familyId) {
    throw new FavouriteServiceError(
      'User does not belong to a family. Please join or create a family first.',
      FAVOURITE_ERROR_CODES.NO_FAMILY
    );
  }

  const result = await dalToggleFavourite({
    familyId,
    recipeId,
    userId,
    notes,
  });

  if (!result.success) {
    throw new FavouriteServiceError(
      'Failed to toggle favourite',
      FAVOURITE_ERROR_CODES.TOGGLE_FAILED,
      result.error
    );
  }

  return result.data;
}

/**
 * Check if a recipe is favourited by a user's family
 *
 * @param userId - User ID
 * @param recipeId - Recipe ID
 * @returns True if recipe is favourited, false otherwise
 * @throws FavouriteServiceError if user has no family or check fails
 *
 * @example
 * const isFav = await isRecipeFavourite('user_12345', 'rec_12345');
 */
export async function isRecipeFavourite(
  userId: string,
  recipeId: string
): Promise<boolean> {
  const familyId = await getUserFamilyId(userId);

  if (!familyId) {
    return false; // If no family, can't have favourites
  }

  const result = await getFamilyFavouriteIds(familyId);

  if (!result.success) {
    throw new FavouriteServiceError(
      'Failed to check favourite status',
      FAVOURITE_ERROR_CODES.FETCH_FAILED,
      result.error
    );
  }

  return result.data.includes(recipeId);
}
