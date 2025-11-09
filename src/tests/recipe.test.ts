import { describe, it, expect } from 'vitest';
import { Timestamp } from 'firebase/firestore';

import {
  RecipeSchema,
  CreateRecipeSchema,
  UpdateRecipeSchema,
  RECIPE_DIETS,
} from '@/models/recipe';

describe('Recipe Model', () => {
  describe('RecipeSchema', () => {
    it('validates a complete recipe', () => {
      const validRecipe = {
        id: 'rec_123',
        title: 'Test Recipe',
        slug: 'test-recipe',
        summary: 'A test recipe',
        tags: ['test', 'quick'],
        diet: 'vegetarian' as const,
        totalMinutes: 30,
        servings: 4,
        storageImagePath: 'recipes/test.jpg',
        sourceUrl: 'https://example.com/recipe',
        ingredients: ['1 cup flour', '2 eggs'],
        steps: ['Mix ingredients', 'Bake'],
        createdBy: 'user_123',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        isPublished: true,
        isPublic: true,
      };

      const result = RecipeSchema.safeParse(validRecipe);
      expect(result.success).toBe(true);
    });

    it('requires title', () => {
      const invalidRecipe = {
        id: 'rec_123',
        title: '', // empty title
        slug: 'test-recipe',
        summary: 'A test recipe',
        tags: [],
        diet: 'vegetarian',
        totalMinutes: 30,
        servings: 4,
        storageImagePath: 'recipes/test.jpg',
        ingredients: ['1 cup flour'],
        steps: ['Mix ingredients'],
        createdBy: 'user_123',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        isPublished: true,
        isPublic: true,
      };

      const result = RecipeSchema.safeParse(invalidRecipe);
      expect(result.success).toBe(false);
    });

    it('validates diet types', () => {
      const invalidRecipe = {
        id: 'rec_123',
        title: 'Test Recipe',
        slug: 'test-recipe',
        summary: 'A test recipe',
        tags: [],
        diet: 'invalid-diet', // invalid diet
        totalMinutes: 30,
        servings: 4,
        storageImagePath: 'recipes/test.jpg',
        ingredients: ['1 cup flour'],
        steps: ['Mix ingredients'],
        createdBy: 'user_123',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        isPublished: true,
        isPublic: true,
      };

      const result = RecipeSchema.safeParse(invalidRecipe);
      expect(result.success).toBe(false);
    });

    it('requires at least one ingredient', () => {
      const invalidRecipe = {
        id: 'rec_123',
        title: 'Test Recipe',
        slug: 'test-recipe',
        summary: 'A test recipe',
        tags: [],
        diet: 'vegetarian',
        totalMinutes: 30,
        servings: 4,
        storageImagePath: 'recipes/test.jpg',
        ingredients: [], // empty ingredients
        steps: ['Mix ingredients'],
        createdBy: 'user_123',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        isPublished: true,
        isPublic: true,
      };

      const result = RecipeSchema.safeParse(invalidRecipe);
      expect(result.success).toBe(false);
    });

    it('requires at least one step', () => {
      const invalidRecipe = {
        id: 'rec_123',
        title: 'Test Recipe',
        slug: 'test-recipe',
        summary: 'A test recipe',
        tags: [],
        diet: 'vegetarian',
        totalMinutes: 30,
        servings: 4,
        storageImagePath: 'recipes/test.jpg',
        ingredients: ['1 cup flour'],
        steps: [], // empty steps
        createdBy: 'user_123',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        isPublished: true,
        isPublic: true,
      };

      const result = RecipeSchema.safeParse(invalidRecipe);
      expect(result.success).toBe(false);
    });

    it('validates totalMinutes range', () => {
      const invalidRecipe = {
        id: 'rec_123',
        title: 'Test Recipe',
        slug: 'test-recipe',
        summary: 'A test recipe',
        tags: [],
        diet: 'vegetarian',
        totalMinutes: 2000, // exceeds max 1440
        servings: 4,
        storageImagePath: 'recipes/test.jpg',
        ingredients: ['1 cup flour'],
        steps: ['Mix ingredients'],
        createdBy: 'user_123',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        isPublished: true,
        isPublic: true,
      };

      const result = RecipeSchema.safeParse(invalidRecipe);
      expect(result.success).toBe(false);
    });

    it('validates servings range', () => {
      const invalidRecipe = {
        id: 'rec_123',
        title: 'Test Recipe',
        slug: 'test-recipe',
        summary: 'A test recipe',
        tags: [],
        diet: 'vegetarian',
        totalMinutes: 30,
        servings: 0, // must be at least 1
        storageImagePath: 'recipes/test.jpg',
        ingredients: ['1 cup flour'],
        steps: ['Mix ingredients'],
        createdBy: 'user_123',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        isPublished: true,
        isPublic: true,
      };

      const result = RecipeSchema.safeParse(invalidRecipe);
      expect(result.success).toBe(false);
    });

    it('accepts valid sourceUrl', () => {
      const validRecipe = {
        id: 'rec_123',
        title: 'Test Recipe',
        slug: 'test-recipe',
        summary: 'A test recipe',
        tags: [],
        diet: 'vegetarian' as const,
        totalMinutes: 30,
        servings: 4,
        storageImagePath: 'recipes/test.jpg',
        sourceUrl: 'https://example.com',
        ingredients: ['1 cup flour'],
        steps: ['Mix ingredients'],
        createdBy: 'user_123',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        isPublished: true,
        isPublic: true,
      };

      const result = RecipeSchema.safeParse(validRecipe);
      expect(result.success).toBe(true);
    });

    it('rejects invalid sourceUrl', () => {
      const invalidRecipe = {
        id: 'rec_123',
        title: 'Test Recipe',
        slug: 'test-recipe',
        summary: 'A test recipe',
        tags: [],
        diet: 'vegetarian',
        totalMinutes: 30,
        servings: 4,
        storageImagePath: 'recipes/test.jpg',
        sourceUrl: 'not-a-url',
        ingredients: ['1 cup flour'],
        steps: ['Mix ingredients'],
        createdBy: 'user_123',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        isPublished: true,
        isPublic: true,
      };

      const result = RecipeSchema.safeParse(invalidRecipe);
      expect(result.success).toBe(false);
    });
  });

  describe('CreateRecipeSchema', () => {
    it('omits auto-generated fields', () => {
      const createData = {
        title: 'Test Recipe',
        slug: 'test-recipe',
        summary: 'A test recipe',
        tags: [],
        diet: 'vegetarian' as const,
        totalMinutes: 30,
        servings: 4,
        storageImagePath: 'recipes/test.jpg',
        ingredients: ['1 cup flour'],
        steps: ['Mix ingredients'],
        createdBy: 'user_123',
        isPublished: true,
        isPublic: true,
      };

      const result = CreateRecipeSchema.safeParse(createData);
      expect(result.success).toBe(true);
    });
  });

  describe('UpdateRecipeSchema', () => {
    it('requires id but makes other fields optional', () => {
      const updateData = {
        id: 'rec_123',
        title: 'Updated Title',
      };

      const result = UpdateRecipeSchema.safeParse(updateData);
      expect(result.success).toBe(true);
    });

    it('rejects updates without id', () => {
      const updateData = {
        title: 'Updated Title',
      };

      const result = UpdateRecipeSchema.safeParse(updateData);
      expect(result.success).toBe(false);
    });
  });

  describe('RECIPE_DIETS constant', () => {
    it('exports all diet types', () => {
      expect(RECIPE_DIETS).toEqual([
        'omnivore',
        'vegetarian',
        'vegan',
        'pescatarian',
        'gluten-free',
        'other',
      ]);
    });
  });
});
