import { NextRequest, NextResponse } from 'next/server';

import { toggleRecipeFavourite } from '@/services/favourites.server';
import {
  FavouriteServiceError,
  FAVOURITE_ERROR_CODES,
} from '@/services/favourites.errors';
import { getAdminAuth } from '@/dal/server';

/**
 * POST /api/favourites/toggle
 *
 * Toggle favourite status for a recipe
 * Requires authentication via Firebase ID token
 */
export async function POST(request: NextRequest) {
  try {
    // Extract Firebase ID token from Authorization header
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const idToken = authHeader.split('Bearer ')[1];

    // Verify the ID token using Firebase Admin SDK
    let decodedToken;
    try {
      decodedToken = await getAdminAuth().verifyIdToken(idToken);
    } catch (error) {
      console.error('Token verification failed:', error);
      return NextResponse.json(
        { error: 'Invalid authentication token' },
        { status: 401 }
      );
    }

    const userId = decodedToken.uid;

    const body = await request.json();
    const { recipeId } = body;

    if (!recipeId) {
      return NextResponse.json(
        { error: 'Recipe ID is required' },
        { status: 400 }
      );
    }

    const isFavourite = await toggleRecipeFavourite(userId, recipeId);

    return NextResponse.json({
      isFavourite,
      message: isFavourite ? 'Added to favourites' : 'Removed from favourites',
    });
  } catch (error) {
    console.error('Failed to toggle favourite:', error);

    // Handle specific error codes
    if (error instanceof FavouriteServiceError) {
      if (error.code === FAVOURITE_ERROR_CODES.NO_FAMILY) {
        return NextResponse.json(
          {
            error: 'No family found',
            message:
              'You must belong to a family to use favourites. Please create or join a family first.',
          },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      {
        error: 'Failed to toggle favourite',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
