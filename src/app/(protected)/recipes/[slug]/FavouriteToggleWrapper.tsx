'use client';

import { FavouriteToggle } from '@/components/recipes/FavouriteToggle';
import { useFavouriteToggle } from '@/hooks/useFavouriteToggle';
import { useFamily } from '@/hooks';

/**
 * Wrapper component to manage favourite toggle state
 * Client component that can be used in server components
 */
export function FavouriteToggleWrapper({ recipeId }: { recipeId: string }) {
  const { favouriteIds, refreshFavourites } = useFamily();
  const initialIsFavourite = favouriteIds.includes(recipeId);

  const { isFavourite, toggle, isLoading } = useFavouriteToggle(
    recipeId,
    initialIsFavourite,
    async () => {
      // Refresh favourites after toggle
      await refreshFavourites();
    }
  );

  return (
    <FavouriteToggle
      isFavourite={isFavourite}
      onToggle={toggle}
      isLoading={isLoading}
      className="h-12 w-12"
    />
  );
}
