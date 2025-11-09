import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  Timestamp,
} from 'firebase/firestore';

import { COLLECTIONS } from '@/constants/collections';
import {
  CreateFavourite,
  Favourite,
  FavouriteSchema,
} from '@/models/favourite';

import { getDb } from './client';
import { DALError, DALResult } from './operations';

/**
 * Favourites Data Access Layer
 *
 * Manages family-level recipe favourites.
 * Favourites are stored at families/{familyId}/favourites/{recipeId}
 *
 * @module dal/favourites
 */

/**
 * Get all favourite recipe IDs for a family
 *
 * @param familyId - Family ID
 * @returns DALResult with array of recipe IDs
 *
 * @example
 * const result = await getFamilyFavouriteIds('family_12345');
 * if (result.success) {
 *   console.log('Favourite recipe IDs:', result.data);
 * }
 */
export async function getFamilyFavouriteIds(
  familyId: string
): Promise<DALResult<string[]>> {
  try {
    const db = getDb();
    const favouritesRef = collection(
      db,
      COLLECTIONS.FAMILIES,
      familyId,
      'favourites'
    );
    const snapshot = await getDocs(favouritesRef);

    const recipeIds = snapshot.docs.map((doc) => doc.id);

    return { success: true, data: recipeIds };
  } catch (error) {
    return {
      success: false,
      error: new DALError(
        `Failed to get favourites for family: ${familyId}`,
        'GET_FAVOURITES_ERROR',
        error
      ),
    };
  }
}

/**
 * Get all favourite details for a family
 *
 * @param familyId - Family ID
 * @returns DALResult with array of favourites
 *
 * @example
 * const result = await getFamilyFavourites('family_12345');
 * if (result.success) {
 *   console.log('Favourites:', result.data);
 * }
 */
export async function getFamilyFavourites(
  familyId: string
): Promise<DALResult<Favourite[]>> {
  try {
    const db = getDb();
    const favouritesRef = collection(
      db,
      COLLECTIONS.FAMILIES,
      familyId,
      'favourites'
    );
    const snapshot = await getDocs(favouritesRef);

    const favourites: Favourite[] = [];
    for (const docSnap of snapshot.docs) {
      const data = { recipeId: docSnap.id, ...docSnap.data() };
      const validation = FavouriteSchema.safeParse(data);

      if (validation.success) {
        favourites.push(validation.data);
      } else {
        console.warn(
          `Invalid favourite data for ${docSnap.id}:`,
          validation.error
        );
      }
    }

    return { success: true, data: favourites };
  } catch (error) {
    return {
      success: false,
      error: new DALError(
        `Failed to get favourites for family: ${familyId}`,
        'GET_FAVOURITES_ERROR',
        error
      ),
    };
  }
}

/**
 * Check if a recipe is favourited by a family
 *
 * @param familyId - Family ID
 * @param recipeId - Recipe ID
 * @returns DALResult with boolean indicating if recipe is favourited
 *
 * @example
 * const result = await isFavourite('family_12345', 'rec_12345');
 * if (result.success) {
 *   console.log('Is favourite:', result.data);
 * }
 */
export async function isFavourite(
  familyId: string,
  recipeId: string
): Promise<DALResult<boolean>> {
  try {
    const result = await getFamilyFavouriteIds(familyId);
    if (!result.success) {
      return result as DALResult<boolean>;
    }

    return { success: true, data: result.data.includes(recipeId) };
  } catch (error) {
    return {
      success: false,
      error: new DALError(
        `Failed to check favourite status`,
        'CHECK_FAVOURITE_ERROR',
        error
      ),
    };
  }
}

/**
 * Add a recipe to family favourites
 *
 * @param familyId - Family ID
 * @param recipeId - Recipe ID
 * @param userId - User ID who is adding the favourite
 * @param notes - Optional notes about the favourite
 * @returns DALResult with success status
 *
 * @example
 * const result = await addFavourite('family_12345', 'rec_12345', 'user_12345');
 * if (result.success) {
 *   console.log('Added to favourites');
 * }
 */
export async function addFavourite(
  familyId: string,
  recipeId: string,
  userId: string,
  notes?: string
): Promise<DALResult<void>> {
  try {
    const favouriteData: CreateFavourite = {
      recipeId,
      addedBy: userId,
      notes,
    };

    const db = getDb();
    const favouriteRef = doc(
      db,
      COLLECTIONS.FAMILIES,
      familyId,
      'favourites',
      recipeId
    );

    await setDoc(favouriteRef, {
      ...favouriteData,
      addedAt: Timestamp.now(),
    });

    return { success: true, data: undefined };
  } catch (error) {
    return {
      success: false,
      error: new DALError(
        `Failed to add favourite`,
        'ADD_FAVOURITE_ERROR',
        error
      ),
    };
  }
}

/**
 * Remove a recipe from family favourites
 *
 * @param familyId - Family ID
 * @param recipeId - Recipe ID
 * @returns DALResult with success status
 *
 * @example
 * const result = await removeFavourite('family_12345', 'rec_12345');
 * if (result.success) {
 *   console.log('Removed from favourites');
 * }
 */
export async function removeFavourite(
  familyId: string,
  recipeId: string
): Promise<DALResult<void>> {
  try {
    const db = getDb();
    const favouriteRef = doc(
      db,
      COLLECTIONS.FAMILIES,
      familyId,
      'favourites',
      recipeId
    );

    await deleteDoc(favouriteRef);

    return { success: true, data: undefined };
  } catch (error) {
    return {
      success: false,
      error: new DALError(
        `Failed to remove favourite`,
        'REMOVE_FAVOURITE_ERROR',
        error
      ),
    };
  }
}

/**
 * Toggle a recipe favourite status for a family
 *
 * @param familyId - Family ID
 * @param recipeId - Recipe ID
 * @param userId - User ID performing the toggle
 * @param notes - Optional notes (only used when adding)
 * @returns DALResult with new favourite status (true if added, false if removed)
 *
 * @example
 * const result = await toggleFavourite({ familyId: 'family_12345', recipeId: 'rec_12345', userId: 'user_12345' });
 * if (result.success) {
 *   console.log('Is now favourite:', result.data);
 * }
 */
export async function toggleFavourite({
  familyId,
  recipeId,
  userId,
  notes,
}: {
  familyId: string;
  recipeId: string;
  userId: string;
  notes?: string;
}): Promise<DALResult<boolean>> {
  try {
    const checkResult = await isFavourite(familyId, recipeId);
    if (!checkResult.success) {
      return checkResult as DALResult<boolean>;
    }

    const currentlyFavourited = checkResult.data;

    if (currentlyFavourited) {
      const removeResult = await removeFavourite(familyId, recipeId);
      if (!removeResult.success) {
        return {
          success: false,
          error: removeResult.error,
        };
      }
      return { success: true, data: false };
    } else {
      const addResult = await addFavourite(familyId, recipeId, userId, notes);
      if (!addResult.success) {
        return {
          success: false,
          error: addResult.error,
        };
      }
      return { success: true, data: true };
    }
  } catch (error) {
    return {
      success: false,
      error: new DALError(
        `Failed to toggle favourite`,
        'TOGGLE_FAVOURITE_ERROR',
        error
      ),
    };
  }
}
