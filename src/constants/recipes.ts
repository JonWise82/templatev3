/**
 * Recipe-related constants
 *
 * Centralized constants for recipe validation and UI display.
 *
 * @example
 * import { RECIPE_DIETS, MAX_TAGS } from '@/constants/recipes';
 */

import { RECIPE_DIETS as DIET_TYPES } from '@/models/recipe';

/**
 * Available diet types for recipes
 */
export const RECIPE_DIETS = DIET_TYPES;

/**
 * Maximum number of tags allowed per recipe
 */
export const MAX_TAGS = 10;

/**
 * Maximum recipe title length
 */
export const MAX_TITLE_LENGTH = 200;

/**
 * Maximum recipe summary length
 */
export const MAX_SUMMARY_LENGTH = 500;

/**
 * Maximum notes length for favourites
 */
export const MAX_FAVOURITE_NOTES_LENGTH = 500;

/**
 * Maximum number of servings
 */
export const MAX_SERVINGS = 100;

/**
 * Maximum cooking time in minutes (24 hours)
 */
export const MAX_TOTAL_MINUTES = 1440;

/**
 * Recipe image storage paths
 */
export const RECIPE_STORAGE_PATH = 'recipes';

/**
 * Diet display labels
 */
export const DIET_LABELS: Record<(typeof RECIPE_DIETS)[number], string> = {
  omnivore: 'Omnivore',
  vegetarian: 'Vegetarian',
  vegan: 'Vegan',
  pescatarian: 'Pescatarian',
  'gluten-free': 'Gluten Free',
  other: 'Other',
};

/**
 * Diet badge colors (for UI)
 */
export const DIET_COLORS: Record<(typeof RECIPE_DIETS)[number], string> = {
  omnivore: 'bg-slate-100 text-slate-800',
  vegetarian: 'bg-green-100 text-green-800',
  vegan: 'bg-emerald-100 text-emerald-800',
  pescatarian: 'bg-blue-100 text-blue-800',
  'gluten-free': 'bg-amber-100 text-amber-800',
  other: 'bg-gray-100 text-gray-800',
};
