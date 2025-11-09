'use client';

import Link from 'next/link';
import { Info } from 'lucide-react';

import { RecipeCard } from '@/components/recipes/RecipeCard';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useFavouriteToggle } from '@/hooks/useFavouriteToggle';
import { useFamily } from '@/hooks';
import { RecipeWithImage } from '@/models/recipe';

interface RecipeGridClientProps {
  recipes: RecipeWithImage[];
}

/**
 * Client component for recipe grid with favourite toggle state
 *
 * Accepts pre-fetched recipes from server component and manages
 * client-side favourite state using family context.
 * Shows a banner when user needs to create or join a family.
 */
export function RecipeGridClient({ recipes }: RecipeGridClientProps) {
  const { requiresFamily } = useFamily();

  return (
    <>
      {requiresFamily && (
        <Alert className="mb-6">
          <Info className="h-4 w-4" />
          <AlertTitle>Family Setup Required</AlertTitle>
          <AlertDescription className="mt-2 space-y-2">
            <p>
              To save and share favourite recipes with your household, you need
              to create or join a family.
            </p>
            <div className="flex gap-2">
              <Link href="/dashboard">
                <Button size="sm" variant="default">
                  Set Up Family
                </Button>
              </Link>
            </div>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {recipes.map((recipe) => (
          <RecipeCardWithFavourite key={recipe.id} recipe={recipe} />
        ))}
      </div>
    </>
  );
}

/**
 * Wrapper component to manage favourite toggle state for each recipe card
 */
function RecipeCardWithFavourite({ recipe }: { recipe: RecipeWithImage }) {
  const { favouriteIds, refreshFavourites } = useFamily();
  const initialIsFavourite = favouriteIds.includes(recipe.id);

  const { isFavourite, toggle, isLoading } = useFavouriteToggle(
    recipe.id,
    initialIsFavourite,
    async () => {
      // Refresh favourites after toggle
      await refreshFavourites();
    }
  );

  return (
    <RecipeCard
      recipe={recipe}
      isFavourite={isFavourite}
      onFavouriteToggle={toggle}
      isTogglingFavourite={isLoading}
    />
  );
}
