import { NextResponse } from 'next/server';

import { getPublishedRecipes } from '@/services/recipes.service';

/**
 * GET /api/recipes
 *
 * Returns list of all published public recipes with image URLs
 */
export async function GET() {
  try {
    const recipes = await getPublishedRecipes();

    return NextResponse.json({
      recipes,
      count: recipes.length,
    });
  } catch (error) {
    console.error('Failed to fetch recipes:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch recipes',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
