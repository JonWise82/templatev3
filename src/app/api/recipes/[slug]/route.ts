import { NextRequest, NextResponse } from 'next/server';

import { getRecipeBySlugWithImage } from '@/services/recipes.service';

/**
 * GET /api/recipes/[slug]
 *
 * Returns a single recipe by slug with image URL
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    if (!slug) {
      return NextResponse.json(
        { error: 'Recipe slug is required' },
        { status: 400 }
      );
    }

    const recipe = await getRecipeBySlugWithImage(slug);

    if (!recipe) {
      return NextResponse.json({ error: 'Recipe not found' }, { status: 404 });
    }

    return NextResponse.json({ recipe });
  } catch (error) {
    console.error('Failed to fetch recipe:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch recipe',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
