'use client';

import { useState, useEffect } from 'react';

import { RecipeWithImage } from '@/models/recipe';

/**
 * Hook to fetch and cache recipes list
 * Uses client-side state management
 *
 * @returns Object with recipes data, loading state, and error
 *
 * @example
 * const { recipes, loading, error, refresh } = useRecipes();
 */
export function useRecipes() {
  const [recipes, setRecipes] = useState<RecipeWithImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/recipes');
      if (!response.ok) {
        throw new Error('Failed to fetch recipes');
      }

      const data = await response.json();
      setRecipes(data.recipes || []);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipes();
  }, []);

  return {
    recipes,
    loading,
    error,
    refresh: fetchRecipes,
  };
}
