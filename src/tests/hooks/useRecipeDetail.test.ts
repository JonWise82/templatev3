import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useRecipeDetail } from '@/hooks/useRecipeDetail';
import { server } from '@/tests/msw/server';

const recipeDetailEndpoint = (slug: string) => `/api/recipes/${slug}`;

const recipeResponse = {
  id: 'rec_1',
  title: 'Test Recipe',
  slug: 'test-recipe',
  summary: 'Test summary',
  tags: ['test'],
  diet: 'vegetarian',
  totalMinutes: 30,
  servings: 4,
  imageUrl: 'https://example.com/test.jpg',
};

afterEach(() => {
  server.resetHandlers();
});

describe('useRecipeDetail', () => {
  it('fetches recipe detail by slug', async () => {
    server.use(
      http.get(recipeDetailEndpoint('test-recipe'), () =>
        HttpResponse.json({ recipe: recipeResponse })
      )
    );

    const { result } = renderHook(() => useRecipeDetail('test-recipe'));

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.recipe).toEqual(recipeResponse);
    expect(result.current.error).toBeNull();
  });

  it('handles 404 responses gracefully', async () => {
    server.use(
      http.get(recipeDetailEndpoint('missing-recipe'), () =>
        HttpResponse.json({ message: 'Not found' }, { status: 404 })
      )
    );

    const { result } = renderHook(() => useRecipeDetail('missing-recipe'));

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.recipe).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it('does not fetch when slug is null and supports rerender with slug', async () => {
    const fetchSpy = vi.spyOn(global, 'fetch');

    const { result, rerender } = renderHook(
      ({ slug }) => useRecipeDetail(slug),
      {
        initialProps: { slug: null as string | null },
      }
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(result.current.recipe).toBeNull();
    expect(result.current.error).toBeNull();

    server.use(
      http.get(recipeDetailEndpoint('test-recipe'), () =>
        HttpResponse.json({ recipe: recipeResponse })
      )
    );

    rerender({ slug: 'test-recipe' });

    await waitFor(() => expect(result.current.recipe).toEqual(recipeResponse));

    fetchSpy.mockRestore();
  });
});
