import { Timestamp } from 'firebase/firestore';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MockInstance } from 'vitest';

import {
  getRecipeById,
  getRecipeBySlug,
  listPublishedRecipes,
} from '@/dal/recipes';
import { queryDocuments, readDocument, DALError } from '@/dal/operations';
import type { Recipe } from '@/models/recipe';

vi.mock('@/dal/operations', async () => {
  const actual =
    await vi.importActual<typeof import('@/dal/operations')>(
      '@/dal/operations'
    );
  return {
    ...actual,
    queryDocuments: vi.fn(),
    readDocument: vi.fn(),
  };
});
vi.mock('@/lib/env', () => ({
  firebaseConfig: {
    apiKey: 'key',
    authDomain: 'auth.domain',
    projectId: 'project',
    storageBucket: 'bucket',
    messagingSenderId: 'sender',
    appId: 'app',
    measurementId: 'measurement',
  },
  useFirebaseEmulators: false,
}));

const mockedQueryDocuments = vi.mocked(queryDocuments);
const mockedReadDocument = vi.mocked(readDocument);

const createTimestamp = () => Timestamp.fromMillis(1_700_000_000_000);

const baseRecipe: Recipe = {
  id: 'recipe-1',
  title: 'Test Recipe',
  slug: 'test-recipe',
  summary: 'Summary',
  tags: ['family'],
  diet: 'omnivore',
  totalMinutes: 45,
  servings: 4,
  storageImagePath: 'recipes/test.jpg',
  sourceUrl: 'https://example.com/recipe',
  ingredients: ['1 cup flour'],
  steps: ['Mix ingredients'],
  createdBy: 'user-1',
  createdAt: createTimestamp(),
  updatedAt: createTimestamp(),
  isPublished: true,
  isPublic: true,
};

const createRecipe = (overrides: Partial<Recipe> = {}): Recipe => ({
  ...baseRecipe,
  createdAt: createTimestamp(),
  updatedAt: createTimestamp(),
  ...overrides,
});

let warnSpy: MockInstance<typeof console.warn>;

const originalNodeEnv = process.env.NODE_ENV;

beforeEach(() => {
  vi.clearAllMocks();
  warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
  Reflect.set(process.env, 'NODE_ENV', 'test');
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY = 'key';
  process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = 'auth.domain';
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = 'project';
  process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET = 'bucket';
  process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID = 'sender';
  process.env.NEXT_PUBLIC_FIREBASE_APP_ID = 'app';
  process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID = 'measurement';
  process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS = 'false';
});

afterEach(() => {
  warnSpy.mockRestore();
  Reflect.set(process.env, 'NODE_ENV', originalNodeEnv);
});

describe('dal/recipes', () => {
  describe('listPublishedRecipes', () => {
    it('returns validated recipes and filters invalid data', async () => {
      const validRecipe = createRecipe();
      const invalidRecipe = { ...validRecipe, title: '' } as Recipe;
      mockedQueryDocuments.mockResolvedValue({
        success: true,
        data: [validRecipe, invalidRecipe],
      });

      const result = await listPublishedRecipes();

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(1);
        expect(result.data[0]).toMatchObject({ id: validRecipe.id });
      }
      expect(warnSpy).toHaveBeenCalled();
    });

    it('propagates DAL failure', async () => {
      const error = new DALError('boom', 'FAIL');
      mockedQueryDocuments.mockResolvedValue({ success: false, error });

      const result = await listPublishedRecipes();

      expect(result).toEqual({ success: false, error });
    });

    it('wraps unexpected errors', async () => {
      mockedQueryDocuments.mockRejectedValue(new Error('network'));

      const result = await listPublishedRecipes();

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('LIST_RECIPES_ERROR');
      }
    });
  });

  describe('getRecipeBySlug', () => {
    it('returns the first validated recipe', async () => {
      const recipe = createRecipe();
      mockedQueryDocuments.mockResolvedValue({
        success: true,
        data: [recipe],
      });

      const result = await getRecipeBySlug(recipe.slug);

      expect(result).toEqual({ success: true, data: recipe });
    });

    it('returns null when recipe is missing', async () => {
      mockedQueryDocuments.mockResolvedValue({ success: true, data: [] });

      const result = await getRecipeBySlug('missing');

      expect(result).toEqual({ success: true, data: null });
    });

    it('returns failure when validation fails', async () => {
      const recipe = {
        ...createRecipe(),
        isPublic: 'yes',
      } as unknown as Recipe;
      mockedQueryDocuments.mockResolvedValue({ success: true, data: [recipe] });

      const result = await getRecipeBySlug('broken');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('INVALID_RECIPE_DATA');
      }
    });

    it('warns when multiple recipes are returned', async () => {
      const recipes = [createRecipe({ id: 'a' }), createRecipe({ id: 'b' })];
      mockedQueryDocuments.mockResolvedValue({ success: true, data: recipes });

      const result = await getRecipeBySlug(recipes[0].slug);

      expect(result).toEqual({ success: true, data: recipes[0] });
      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining('Multiple recipes found with slug')
      );
    });

    it('propagates DAL failure', async () => {
      const error = new DALError('boom', 'FAIL');
      mockedQueryDocuments.mockResolvedValue({ success: false, error });

      const result = await getRecipeBySlug('slug');

      expect(result).toEqual({ success: false, error });
    });

    it('wraps unexpected errors', async () => {
      mockedQueryDocuments.mockRejectedValue(new Error('timeout'));

      const result = await getRecipeBySlug('slug');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('GET_RECIPE_ERROR');
      }
    });
  });

  describe('getRecipeById', () => {
    it('returns validated recipe when published and public', async () => {
      const recipe = createRecipe();
      mockedReadDocument.mockResolvedValue({
        success: true,
        data: recipe,
      });

      const result = await getRecipeById(recipe.id);

      expect(result).toEqual({ success: true, data: recipe });
    });

    it('returns null when recipe is not found', async () => {
      mockedReadDocument.mockResolvedValue({ success: true, data: null });

      const result = await getRecipeById('missing');

      expect(result).toEqual({ success: true, data: null });
    });

    it('returns null for unpublished recipes', async () => {
      const recipe = createRecipe({ isPublished: false });
      mockedReadDocument.mockResolvedValue({ success: true, data: recipe });

      const result = await getRecipeById(recipe.id);

      expect(result).toEqual({ success: true, data: null });
    });

    it('returns failure when validation fails', async () => {
      const recipe = { ...createRecipe(), title: '' } as Recipe;
      mockedReadDocument.mockResolvedValue({ success: true, data: recipe });

      const result = await getRecipeById('broken');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('INVALID_RECIPE_DATA');
      }
    });

    it('propagates DAL failure', async () => {
      const error = new DALError('boom', 'FAIL');
      mockedReadDocument.mockResolvedValue({ success: false, error });

      const result = await getRecipeById('slug');

      expect(result).toEqual({ success: false, error });
    });

    it('wraps unexpected errors', async () => {
      mockedReadDocument.mockRejectedValue(new Error('timeout'));

      const result = await getRecipeById('slug');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('GET_RECIPE_ERROR');
      }
    });
  });
});
