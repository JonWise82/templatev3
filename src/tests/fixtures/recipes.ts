import { Timestamp } from 'firebase/firestore';

import { RecipeWithImage } from '@/models/recipe';

/**
 * Create a recipe fixture with sensible defaults for testing.
 *
 * @param overrides - Partial recipe fields to override defaults.
 * @returns Complete recipe with image URL.
 */
export function createRecipeFixture(
  overrides: Partial<RecipeWithImage> = {}
): RecipeWithImage {
  const baseRecipe: RecipeWithImage = {
    id: 'rec_test',
    title: 'Classic Margherita Pizza',
    slug: 'classic-margherita-pizza',
    summary: 'An authentic Italian pizza with fresh mozzarella and basil.',
    tags: ['italian', 'family'],
    diet: 'vegetarian',
    totalMinutes: 35,
    servings: 4,
    storageImagePath: 'recipes/classic-margherita-pizza.jpg',
    sourceUrl: 'https://example.com/recipes/pizza',
    ingredients: ['2 cups flour', '1 cup water', '1 tsp salt'],
    steps: ['Mix ingredients', 'Knead dough', 'Bake in oven'],
    createdBy: 'user_test',
    createdAt: Timestamp.fromDate(new Date('2024-01-01T00:00:00.000Z')),
    updatedAt: Timestamp.fromDate(new Date('2024-01-01T00:00:00.000Z')),
    isPublished: true,
    isPublic: true,
    imageUrl: 'https://example.com/images/pizza.jpg',
  };

  return {
    ...baseRecipe,
    ...overrides,
  };
}
