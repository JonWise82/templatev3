import { Timestamp } from 'firebase-admin/firestore';

import { getAdminDb } from '@/dal/server';
import { COLLECTIONS } from '@/constants/collections';
import {
  FavouriteServiceError,
  FAVOURITE_ERROR_CODES,
} from './favourites.errors';

interface UserDoc {
  familyId?: string;
}

async function getUserFamilyId(userId: string): Promise<string | null> {
  try {
    const userDoc = await getAdminDb()
      .collection(COLLECTIONS.USERS)
      .doc(userId)
      .get();

    if (!userDoc.exists) {
      return null;
    }

    const data = userDoc.data() as UserDoc | undefined;
    return data?.familyId ?? null;
  } catch (error) {
    throw new FavouriteServiceError(
      'Failed to fetch user family information',
      FAVOURITE_ERROR_CODES.FETCH_FAILED,
      error
    );
  }
}

function getFavouritesCollection(familyId: string) {
  return getAdminDb()
    .collection(COLLECTIONS.FAMILIES)
    .doc(familyId)
    .collection('favourites');
}

function getFavouriteDoc(familyId: string, recipeId: string) {
  return getFavouritesCollection(familyId).doc(recipeId);
}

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

  const favouriteDoc = getFavouriteDoc(familyId, recipeId);

  try {
    const snapshot = await favouriteDoc.get();

    if (snapshot.exists) {
      await favouriteDoc.delete();
      return false;
    }

    const favouriteData: Record<string, unknown> = {
      recipeId,
      addedBy: userId,
      addedAt: Timestamp.now(),
    };

    if (notes !== undefined) {
      favouriteData.notes = notes;
    }

    await favouriteDoc.set(favouriteData);

    return true;
  } catch (error) {
    throw new FavouriteServiceError(
      'Failed to toggle favourite',
      FAVOURITE_ERROR_CODES.TOGGLE_FAILED,
      error
    );
  }
}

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

  try {
    const snapshot = await getFavouritesCollection(familyId).get();
    return snapshot.docs.map((doc) => doc.id);
  } catch (error) {
    throw new FavouriteServiceError(
      'Failed to fetch family favourites',
      FAVOURITE_ERROR_CODES.FETCH_FAILED,
      error
    );
  }
}
