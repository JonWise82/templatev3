import { describe, it, expect } from 'vitest';
import { Timestamp } from 'firebase/firestore';

import { FavouriteSchema, CreateFavouriteSchema } from '@/models/favourite';

describe('Favourite Model', () => {
  describe('FavouriteSchema', () => {
    it('validates a complete favourite', () => {
      const validFavourite = {
        recipeId: 'rec_123',
        addedBy: 'user_123',
        addedAt: Timestamp.now(),
        notes: 'Kids love this!',
      };

      const result = FavouriteSchema.safeParse(validFavourite);
      expect(result.success).toBe(true);
    });

    it('validates favourite without notes', () => {
      const validFavourite = {
        recipeId: 'rec_123',
        addedBy: 'user_123',
        addedAt: Timestamp.now(),
      };

      const result = FavouriteSchema.safeParse(validFavourite);
      expect(result.success).toBe(true);
    });

    it('requires recipeId', () => {
      const invalidFavourite = {
        recipeId: '', // empty
        addedBy: 'user_123',
        addedAt: Timestamp.now(),
      };

      const result = FavouriteSchema.safeParse(invalidFavourite);
      expect(result.success).toBe(false);
    });

    it('requires addedBy', () => {
      const invalidFavourite = {
        recipeId: 'rec_123',
        addedBy: '', // empty
        addedAt: Timestamp.now(),
      };

      const result = FavouriteSchema.safeParse(invalidFavourite);
      expect(result.success).toBe(false);
    });

    it('validates notes length', () => {
      const invalidFavourite = {
        recipeId: 'rec_123',
        addedBy: 'user_123',
        addedAt: Timestamp.now(),
        notes: 'a'.repeat(501), // exceeds max 500
      };

      const result = FavouriteSchema.safeParse(invalidFavourite);
      expect(result.success).toBe(false);
    });
  });

  describe('CreateFavouriteSchema', () => {
    it('omits addedAt timestamp', () => {
      const createData = {
        recipeId: 'rec_123',
        addedBy: 'user_123',
        notes: 'Great recipe!',
      };

      const result = CreateFavouriteSchema.safeParse(createData);
      expect(result.success).toBe(true);
    });

    it('validates without notes', () => {
      const createData = {
        recipeId: 'rec_123',
        addedBy: 'user_123',
      };

      const result = CreateFavouriteSchema.safeParse(createData);
      expect(result.success).toBe(true);
    });
  });
});
