import Link from 'next/link';
import { ChefHat, Info } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { getPublishedRecipes } from '@/services/recipes.service';
import { RecipeGridClient } from './RecipeGridClient';
import { RecipeWithImage } from '@/models/recipe';

/**
 * Recipes List Page
 *
 * Server component that displays grid of published recipes with:
 * - Responsive grid layout (1/2/3 columns)
 * - Recipe cards with images and metadata
 * - Favourite toggle on each card
 * - Pre-fetched recipes from server
 */
export default async function RecipesPage() {
  let recipes: RecipeWithImage[] = [];
  let error: Error | null = null;

  try {
    recipes = await getPublishedRecipes();
  } catch (err) {
    console.error('Failed to fetch recipes:', err);
    error = err instanceof Error ? err : new Error('Failed to fetch recipes');
  }

  if (error && recipes.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
          <h2 className="mb-4 text-2xl font-bold">Failed to Load Recipes</h2>
          <p className="mb-6 text-muted-foreground">{error.message}</p>
          <Link href="/">
            <Button>Go Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (recipes.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="flex items-center gap-2 text-3xl font-bold">
            <ChefHat className="h-8 w-8" />
            Recipes
          </h1>
        </div>
        <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
          <ChefHat className="mb-4 h-16 w-16 text-muted-foreground" />
          <h2 className="mb-2 text-2xl font-bold">No Recipes Yet</h2>
          <p className="text-muted-foreground">
            Check back soon for delicious recipes!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-3xl font-bold">
          <ChefHat className="h-8 w-8" />
          Recipes
        </h1>
        <p className="text-muted-foreground">
          {recipes.length} {recipes.length === 1 ? 'recipe' : 'recipes'}
        </p>
      </div>

      <RecipeGridClient recipes={recipes} />
    </div>
  );
}
