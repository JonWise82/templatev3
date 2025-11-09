import { where } from 'firebase/firestore';

import { COLLECTIONS } from '@/constants/collections';
import { Recipe, RecipeSchema } from '@/models/recipe';

import {
  DALError,
  DALResult,
  queryDocuments,
  readDocument,
} from './operations';

/**
 * Recipe Data Access Layer
 *
 * Provides type-safe access to recipe data in Firestore.
 * All functions return DALResult for consistent error handling.
 *
 * @module dal/recipes
 */

/**
 * List all published and public recipes
 *
 * @returns DALResult with array of published public recipes
 *
 * @example
 * const result = await listPublishedRecipes();
 * if (result.success) {
 *   console.log('Recipes:', result.data);
 * }
 */
export async function listPublishedRecipes(): Promise<DALResult<Recipe[]>> {
  try {
    const result = await queryDocuments<Recipe>(COLLECTIONS.RECIPES, [
      where('isPublished', '==', true),
      where('isPublic', '==', true),
    ]);

    if (!result.success) {
      return result;
    }

    // Validate each recipe against schema
    const validatedRecipes: Recipe[] = [];
    for (const recipe of result.data) {
      const validation = RecipeSchema.safeParse(recipe);
      if (validation.success) {
        validatedRecipes.push(validation.data);
      } else {
        console.warn(`Invalid recipe data for ${recipe.id}:`, validation.error);
      }
    }

    return { success: true, data: validatedRecipes };
  } catch (error) {
    return {
      success: false,
      error: new DALError(
        'Failed to list published recipes',
        'LIST_RECIPES_ERROR',
        error
      ),
    };
  }
}

/**
 * Get a recipe by its slug
 *
 * @param slug - Recipe slug
 * @returns DALResult with recipe or null if not found
 *
 * @example
 * const result = await getRecipeBySlug('classic-margherita-pizza');
 * if (result.success && result.data) {
 *   console.log('Recipe:', result.data);
 * }
 */
export async function getRecipeBySlug(
  slug: string
): Promise<DALResult<Recipe | null>> {
  try {
    // Query recipes by slug
    const result = await queryDocuments<Recipe>(COLLECTIONS.RECIPES, [
      where('slug', '==', slug),
      where('isPublished', '==', true),
      where('isPublic', '==', true),
    ]);

    if (!result.success) {
      return result;
    }

    if (result.data.length === 0) {
      return { success: true, data: null };
    }

    if (result.data.length > 1) {
      console.warn(`Multiple recipes found with slug: ${slug}`);
    }

    // Return first matching recipe
    const recipe = result.data[0];
    const validation = RecipeSchema.safeParse(recipe);

    if (!validation.success) {
      return {
        success: false,
        error: new DALError(
          `Invalid recipe data for slug: ${slug}`,
          'INVALID_RECIPE_DATA',
          validation.error
        ),
      };
    }

    return { success: true, data: validation.data };
  } catch (error) {
    return {
      success: false,
      error: new DALError(
        `Failed to get recipe by slug: ${slug}`,
        'GET_RECIPE_ERROR',
        error
      ),
    };
  }
}

/**
 * Get a recipe by its ID
 *
 * @param recipeId - Recipe ID
 * @returns DALResult with recipe or null if not found
 *
 * @example
 * const result = await getRecipeById('rec_12345');
 * if (result.success && result.data) {
 *   console.log('Recipe:', result.data);
 * }
 */
export async function getRecipeById(
  recipeId: string
): Promise<DALResult<Recipe | null>> {
  try {
    const result = await readDocument<Recipe>(COLLECTIONS.RECIPES, recipeId);

    if (!result.success) {
      return result;
    }

    if (!result.data) {
      return { success: true, data: null };
    }

    // Validate recipe
    const validation = RecipeSchema.safeParse(result.data);

    if (!validation.success) {
      return {
        success: false,
        error: new DALError(
          `Invalid recipe data for ID: ${recipeId}`,
          'INVALID_RECIPE_DATA',
          validation.error
        ),
      };
    }

    // Check if recipe is published and public
    const recipe = validation.data;
    if (!recipe.isPublished || !recipe.isPublic) {
      return { success: true, data: null };
    }

    return { success: true, data: recipe };
  } catch (error) {
    return {
      success: false,
      error: new DALError(
        `Failed to get recipe by ID: ${recipeId}`,
        'GET_RECIPE_ERROR',
        error
      ),
    };
  }
}
