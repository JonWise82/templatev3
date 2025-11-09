import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { Timestamp } from 'firebase/firestore';
import { z } from 'zod';

extendZodWithOpenApi(z);

/**
 * Zod schema for Favourite model
 * Stored at families/{familyId}/favourites/{recipeId}
 */
export const FavouriteSchema = z
  .object({
    recipeId: z.string().min(1).openapi({
      description: 'Recipe ID (matches document ID)',
      example: 'rec_12345',
    }),
    addedBy: z.string().min(1).openapi({
      description: 'User ID who added the favourite',
      example: 'user_12345',
    }),
    addedAt: z.instanceof(Timestamp).openapi({
      description: 'When the favourite was added',
    }),
    notes: z.string().max(500).optional().openapi({
      description: 'Optional notes about this favourite',
      example: 'Kids love this recipe!',
    }),
  })
  .openapi('Favourite');

/**
 * TypeScript type inferred from FavouriteSchema
 */
export type Favourite = z.infer<typeof FavouriteSchema>;

/**
 * Schema for creating a new favourite (without timestamp)
 */
export const CreateFavouriteSchema = FavouriteSchema.omit({
  addedAt: true,
}).openapi('CreateFavourite');

export type CreateFavourite = z.infer<typeof CreateFavouriteSchema>;
