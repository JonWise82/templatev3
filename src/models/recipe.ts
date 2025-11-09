import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { Timestamp } from 'firebase/firestore';
import { z } from 'zod';

extendZodWithOpenApi(z);

/**
 * Recipe diet types
 */
export const RECIPE_DIETS = [
  'omnivore',
  'vegetarian',
  'vegan',
  'pescatarian',
  'gluten-free',
  'other',
] as const;

export type RecipeDiet = (typeof RECIPE_DIETS)[number];

/**
 * Zod schema for Recipe model
 * Validates all recipe fields with strict typing (no optional unless explicitly allowed)
 */
export const RecipeSchema = z
  .object({
    id: z.string().min(1).openapi({
      description: 'Unique recipe identifier',
      example: 'rec_12345',
    }),
    title: z.string().min(1).max(200).openapi({
      description: 'Recipe title',
      example: 'Classic Margherita Pizza',
    }),
    slug: z.string().min(1).max(250).openapi({
      description: 'URL-friendly slug (unique)',
      example: 'classic-margherita-pizza',
    }),
    summary: z.string().min(1).max(500).openapi({
      description: 'Brief recipe description',
      example: 'A delicious and authentic Italian pizza with fresh mozzarella',
    }),
    tags: z.array(z.string()).openapi({
      description: 'Recipe tags for categorization',
      example: ['italian', 'comfort-food', 'family-friendly'],
    }),
    diet: z.enum(RECIPE_DIETS).openapi({
      description: 'Dietary classification',
      example: 'vegetarian',
    }),
    totalMinutes: z.number().int().min(1).max(1440).openapi({
      description: 'Total preparation and cooking time in minutes',
      example: 45,
    }),
    servings: z.number().int().min(1).max(100).openapi({
      description: 'Number of servings',
      example: 4,
    }),
    storageImagePath: z.string().min(1).openapi({
      description: 'Firebase Storage path to recipe image',
      example: 'recipes/classic-margherita-pizza.jpg',
    }),
    sourceUrl: z.string().url().optional().openapi({
      description: 'Original recipe URL (optional)',
      example: 'https://example.com/recipes/pizza',
    }),
    ingredients: z
      .array(z.string().min(1))
      .min(1)
      .openapi({
        description: 'List of ingredients with quantities',
        example: ['2 cups flour', '1 cup water', '1 tsp salt'],
      }),
    steps: z
      .array(z.string().min(1))
      .min(1)
      .openapi({
        description: 'Step-by-step cooking instructions',
        example: [
          'Mix flour and water',
          'Knead for 10 minutes',
          'Let rise for 1 hour',
        ],
      }),
    createdBy: z.string().min(1).openapi({
      description: 'User ID of recipe creator',
      example: 'user_12345',
    }),
    createdAt: z.instanceof(Timestamp).openapi({
      description: 'Creation timestamp',
    }),
    updatedAt: z.instanceof(Timestamp).openapi({
      description: 'Last update timestamp',
    }),
    isPublished: z.boolean().openapi({
      description: 'Whether recipe is published',
      example: true,
    }),
    isPublic: z.boolean().openapi({
      description: 'Whether recipe is publicly accessible',
      example: true,
    }),
  })
  .openapi('Recipe');

/**
 * TypeScript type inferred from RecipeSchema
 */
export type Recipe = z.infer<typeof RecipeSchema>;

/**
 * Schema for creating a new recipe (without auto-generated fields)
 */
export const CreateRecipeSchema = RecipeSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).openapi('CreateRecipe');

export type CreateRecipe = z.infer<typeof CreateRecipeSchema>;

/**
 * Schema for updating a recipe (all fields optional except id)
 */
export const UpdateRecipeSchema = RecipeSchema.partial()
  .required({ id: true })
  .openapi('UpdateRecipe');

export type UpdateRecipe = z.infer<typeof UpdateRecipeSchema>;

/**
 * Recipe with image URL (for client rendering)
 */
export interface RecipeWithImage extends Recipe {
  imageUrl: string;
}
