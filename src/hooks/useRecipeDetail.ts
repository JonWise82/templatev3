'use client';

import { useState, useEffect } from 'react';

import { RecipeWithImage } from '@/models/recipe';

/**
 * Hook to fetch a single recipe by slug
 *
 * @param slug - Recipe slug
 * @returns Object with recipe data, loading state, and error
 *
 * @example
 * const { recipe, loading, error, refresh } = useRecipeDetail('classic-pizza');
 */
export function useRecipeDetail(slug: string | null) {
  const [recipe, setRecipe] = useState<RecipeWithImage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchRecipe = async () => {
    if (!slug) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/recipes/${encodeURIComponent(slug)}`);
      if (!response.ok) {
        if (response.status === 404) {
          setRecipe(null);
          setLoading(false);
          return;
        }
        throw new Error('Failed to fetch recipe');
      }

      const data = await response.json();
      setRecipe(data.recipe || null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  return {
    recipe,
    loading,
    error,
    refresh: fetchRecipe,
  };
}
