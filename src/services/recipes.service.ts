import {
  getRecipeById,
  getRecipeBySlug,
  listPublishedRecipes,
} from '@/dal/recipes';
import { getStorageDownloadUrl } from '@/dal/storage';
import { Recipe, RecipeWithImage } from '@/models/recipe';

/**
 * Recipe Service
 *
 * Business logic layer for recipe operations.
 * Handles filtering, URL resolution, and data enrichment.
 *
 * @module services/recipes.service
 */

/**
 * Service-level error type
 */
export class RecipeServiceError extends Error {
  constructor(
    message: string,
    public code: string,
    public originalError?: unknown
  ) {
    super(message);
    this.name = 'RecipeServiceError';
  }
}

/**
 * Get all published public recipes with image URLs
 * Server-only function that resolves Storage paths to download URLs
 *
 * @returns Array of recipes with image URLs
 * @throws RecipeServiceError if operation fails
 *
 * @example
 * const recipes = await getPublishedRecipes();
 */
export async function getPublishedRecipes(): Promise<RecipeWithImage[]> {
  const result = await listPublishedRecipes();

  if (!result.success) {
    throw new RecipeServiceError(
      'Failed to fetch published recipes',
      'FETCH_RECIPES_ERROR',
      result.error
    );
  }

  // Filter to ensure only published and public recipes
  const publishedPublicRecipes = result.data.filter(
    (recipe) => recipe.isPublished && recipe.isPublic
  );

  // Enrich with image URLs
  const recipesWithImages = await Promise.all(
    publishedPublicRecipes.map(async (recipe) => {
      const imageUrl = await getStorageDownloadUrl(recipe.storageImagePath);
      return {
        ...recipe,
        imageUrl,
      };
    })
  );

  return recipesWithImages;
}

/**
 * Get a single recipe by slug with image URL
 * Server-only function that resolves Storage path to download URL
 *
 * @param slug - Recipe slug
 * @returns Recipe with image URL, or null if not found
 * @throws RecipeServiceError if operation fails
 *
 * @example
 * const recipe = await getRecipeBySlugWithImage('classic-margherita-pizza');
 */
export async function getRecipeBySlugWithImage(
  slug: string
): Promise<RecipeWithImage | null> {
  const result = await getRecipeBySlug(slug);

  if (!result.success) {
    throw new RecipeServiceError(
      `Failed to fetch recipe with slug: ${slug}`,
      'FETCH_RECIPE_ERROR',
      result.error
    );
  }

  if (!result.data) {
    return null;
  }

  const recipe = result.data;

  // Double-check published and public status
  if (!recipe.isPublished || !recipe.isPublic) {
    return null;
  }

  const imageUrl = await getStorageDownloadUrl(recipe.storageImagePath);

  return {
    ...recipe,
    imageUrl,
  };
}

/**
 * Get a single recipe by ID with image URL
 * Server-only function that resolves Storage path to download URL
 *
 * @param recipeId - Recipe ID
 * @returns Recipe with image URL, or null if not found
 * @throws RecipeServiceError if operation fails
 *
 * @example
 * const recipe = await getRecipeByIdWithImage('rec_12345');
 */
export async function getRecipeByIdWithImage(
  recipeId: string
): Promise<RecipeWithImage | null> {
  const result = await getRecipeById(recipeId);

  if (!result.success) {
    throw new RecipeServiceError(
      `Failed to fetch recipe with ID: ${recipeId}`,
      'FETCH_RECIPE_ERROR',
      result.error
    );
  }

  if (!result.data) {
    return null;
  }

  const recipe = result.data;

  // Double-check published and public status
  if (!recipe.isPublished || !recipe.isPublic) {
    return null;
  }

  const imageUrl = await getStorageDownloadUrl(recipe.storageImagePath);

  return {
    ...recipe,
    imageUrl,
  };
}

/**
 * Enrich a recipe with its image URL
 * Helper function for server-side components
 *
 * @param recipe - Recipe to enrich
 * @returns Recipe with image URL
 *
 * @example
 * const recipeWithImage = await enrichRecipeWithImage(recipe);
 */
export async function enrichRecipeWithImage(
  recipe: Recipe
): Promise<RecipeWithImage> {
  const imageUrl = await getStorageDownloadUrl(recipe.storageImagePath);
  return {
    ...recipe,
    imageUrl,
  };
}
