import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/dal/recipes', () => ({
  listPublishedRecipes: vi.fn(),
  getRecipeBySlug: vi.fn(),
  getRecipeById: vi.fn(),
}));

vi.mock('@/dal/storage', () => ({
  getStorageDownloadUrl: vi.fn(),
}));

import {
  getPublishedRecipes,
  getRecipeByIdWithImage,
  getRecipeBySlugWithImage,
  enrichRecipeWithImage,
  RecipeServiceError,
} from '@/services/recipes.service';
import {
  listPublishedRecipes,
  getRecipeBySlug,
  getRecipeById,
} from '@/dal/recipes';
import { getStorageDownloadUrl } from '@/dal/storage';
import type { Recipe } from '@/models/recipe';
import { Timestamp } from 'firebase/firestore';

const listPublishedRecipesMock = vi.mocked(listPublishedRecipes);
const getRecipeBySlugMock = vi.mocked(getRecipeBySlug);
const getRecipeByIdMock = vi.mocked(getRecipeById);
const getStorageDownloadUrlMock = vi.mocked(getStorageDownloadUrl);

const createRecipe = (overrides: Partial<Recipe> = {}): Recipe => ({
  id: 'recipe-1',
  title: 'Recipe',
  slug: 'recipe',
  summary: 'Summary',
  tags: ['tag'],
  diet: 'omnivore',
  totalMinutes: 30,
  servings: 4,
  storageImagePath: 'recipes/recipe.jpg',
  sourceUrl: 'https://example.com',
  ingredients: ['ingredient'],
  steps: ['step'],
  createdBy: 'user-1',
  createdAt: Timestamp.fromMillis(1_700_000_000_000),
  updatedAt: Timestamp.fromMillis(1_700_000_000_000),
  isPublished: true,
  isPublic: true,
  ...overrides,
});

beforeEach(() => {
  vi.clearAllMocks();
  getStorageDownloadUrlMock.mockResolvedValue('https://example.com/image.jpg');
});

describe('services/recipes', () => {
  describe('getPublishedRecipes', () => {
    it('returns published public recipes with images', async () => {
      const recipes = [
        createRecipe({ id: '1' }),
        createRecipe({ id: '2', isPublished: false }),
        createRecipe({ id: '3', isPublic: false }),
      ];
      listPublishedRecipesMock.mockResolvedValue({
        success: true,
        data: recipes,
      });

      const result = await getPublishedRecipes();

      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        id: '1',
        imageUrl: 'https://example.com/image.jpg',
      });
      expect(getStorageDownloadUrlMock).toHaveBeenCalledWith(
        'recipes/recipe.jpg'
      );
    });

    it('throws when DAL fails', async () => {
      listPublishedRecipesMock.mockResolvedValue({
        success: false,
        error: new Error('fail') as any,
      });

      await expect(getPublishedRecipes()).rejects.toBeInstanceOf(
        RecipeServiceError
      );
    });
  });

  describe('getRecipeBySlugWithImage', () => {
    it('returns enriched recipe', async () => {
      const recipe = createRecipe({ id: 'slug-1', slug: 'slug-1' });
      getRecipeBySlugMock.mockResolvedValue({ success: true, data: recipe });

      const result = await getRecipeBySlugWithImage('slug-1');

      expect(result).toMatchObject({
        id: 'slug-1',
        imageUrl: 'https://example.com/image.jpg',
      });
    });

    it('returns null when recipe is missing', async () => {
      getRecipeBySlugMock.mockResolvedValue({ success: true, data: null });

      const result = await getRecipeBySlugWithImage('missing');

      expect(result).toBeNull();
    });

    it('returns null when recipe is not published or public', async () => {
      const recipe = createRecipe({ isPublished: false });
      getRecipeBySlugMock.mockResolvedValue({ success: true, data: recipe });

      const result = await getRecipeBySlugWithImage('slug-1');

      expect(result).toBeNull();
    });

    it('throws when DAL fails', async () => {
      getRecipeBySlugMock.mockResolvedValue({
        success: false,
        error: new Error('fail') as any,
      });

      await expect(getRecipeBySlugWithImage('slug')).rejects.toBeInstanceOf(
        RecipeServiceError
      );
    });
  });

  describe('getRecipeByIdWithImage', () => {
    it('returns enriched recipe', async () => {
      const recipe = createRecipe({ id: 'id-1' });
      getRecipeByIdMock.mockResolvedValue({ success: true, data: recipe });

      const result = await getRecipeByIdWithImage('id-1');

      expect(result).toMatchObject({
        id: 'id-1',
        imageUrl: 'https://example.com/image.jpg',
      });
    });

    it('returns null when DAL returns null', async () => {
      getRecipeByIdMock.mockResolvedValue({ success: true, data: null });

      const result = await getRecipeByIdWithImage('missing');

      expect(result).toBeNull();
    });

    it('returns null when recipe not public', async () => {
      const recipe = createRecipe({ isPublic: false });
      getRecipeByIdMock.mockResolvedValue({ success: true, data: recipe });

      const result = await getRecipeByIdWithImage('id-1');

      expect(result).toBeNull();
    });

    it('throws when DAL fails', async () => {
      getRecipeByIdMock.mockResolvedValue({
        success: false,
        error: new Error('fail') as any,
      });

      await expect(getRecipeByIdWithImage('id')).rejects.toBeInstanceOf(
        RecipeServiceError
      );
    });
  });

  describe('enrichRecipeWithImage', () => {
    it('adds image URL to recipe', async () => {
      const recipe = createRecipe({ id: 'enrich' });

      const result = await enrichRecipeWithImage(recipe);

      expect(result).toMatchObject({
        id: 'enrich',
        imageUrl: 'https://example.com/image.jpg',
      });
    });
  });
});
