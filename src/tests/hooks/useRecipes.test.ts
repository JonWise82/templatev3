import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { useRecipes } from '@/hooks/useRecipes';
import { server } from '@/tests/msw/server';

const recipesEndpoint = '/api/recipes';

const recipeResponse = {
  id: 'rec_1',
  title: 'Test Recipe',
  slug: 'test-recipe',
  summary: 'A delicious test recipe',
  tags: ['test'],
  diet: 'vegetarian',
  totalMinutes: 30,
  servings: 4,
  imageUrl: 'https://example.com/test.jpg',
};

describe('useRecipes', () => {
  beforeEach(() => {
    server.use(
      http.get(recipesEndpoint, () =>
        HttpResponse.json({ recipes: [recipeResponse] })
      )
    );
  });

  afterEach(() => {
    server.resetHandlers();
  });

  it('fetches recipes on mount and exposes data state', async () => {
    const { result } = renderHook(() => useRecipes());

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.recipes).toEqual([recipeResponse]);
    expect(result.current.error).toBeNull();
  });

  it('handles fetch errors and allows retry via refresh', async () => {
    server.use(
      http.get(recipesEndpoint, () =>
        HttpResponse.json({ message: 'error' }, { status: 500 })
      )
    );

    const { result } = renderHook(() => useRecipes());

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.recipes).toEqual([]);
    expect(result.current.error).toBeInstanceOf(Error);

    server.use(
      http.get(recipesEndpoint, () =>
        HttpResponse.json({ recipes: [recipeResponse] })
      )
    );

    await act(async () => {
      await result.current.refresh();
    });

    expect(result.current.error).toBeNull();
    expect(result.current.recipes).toEqual([recipeResponse]);
  });
});
