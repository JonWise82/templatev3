'use client';

import { Heart } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface FavouriteToggleProps {
  isFavourite: boolean;
  onToggle: () => void;
  isLoading?: boolean;
  className?: string;
}

/**
 * FavouriteToggle Component
 *
 * Accessible button for toggling recipe favourite status.
 * Shows filled heart when favourited, outline when not.
 * Implements optimistic updates with loading state.
 *
 * @param isFavourite - Current favourite state
 * @param onToggle - Toggle handler function
 * @param isLoading - Loading state (disables button)
 * @param className - Additional CSS classes
 *
 * @example
 * <FavouriteToggle
 *   isFavourite={true}
 *   onToggle={handleToggle}
 *   isLoading={false}
 * />
 */
export function FavouriteToggle({
  isFavourite,
  onToggle,
  isLoading = false,
  className,
}: FavouriteToggleProps) {
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={onToggle}
      disabled={isLoading}
      aria-pressed={isFavourite}
      aria-label={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
      className={cn('h-12 w-12', className)}
    >
      <Heart
        className={cn(
          'h-5 w-5 transition-all',
          isFavourite
            ? 'fill-red-500 text-red-500'
            : 'text-muted-foreground hover:text-red-500'
        )}
      />
    </Button>
  );
}
