'use client';

import Link from 'next/link';
import { Clock, Users } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { FavouriteToggle } from '@/components/recipes/FavouriteToggle';
import { RecipeWithImage } from '@/models/recipe';
import { DIET_LABELS } from '@/constants/recipes';
import { cn } from '@/lib/utils';

interface RecipeCardProps {
  recipe: RecipeWithImage;
  isFavourite: boolean;
  onFavouriteToggle: () => void;
  isTogglingFavourite?: boolean;
}

/**
 * RecipeCard Component
 *
 * Displays recipe summary in a card format with:
 * - Recipe image
 * - Title and summary
 * - Diet badge
 * - Time and servings info
 * - Favourite toggle button
 *
 * Mobile-first responsive design.
 *
 * @param recipe - Recipe data with image URL
 * @param isFavourite - Whether recipe is favourited
 * @param onFavouriteToggle - Handler for favourite toggle
 * @param isTogglingFavourite - Loading state for favourite toggle
 *
 * @example
 * <RecipeCard
 *   recipe={recipe}
 *   isFavourite={true}
 *   onFavouriteToggle={handleToggle}
 * />
 */
export function RecipeCard({
  recipe,
  isFavourite,
  onFavouriteToggle,
  isTogglingFavourite = false,
}: RecipeCardProps) {
  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-all hover:shadow-lg">
      <Link href={`/recipes/${recipe.slug}`} className="relative block">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        </div>
      </Link>

      <CardHeader className="flex-grow pb-3">
        <div className="mb-2 flex items-start justify-between gap-2">
          <Link href={`/recipes/${recipe.slug}`} className="flex-1">
            <h3 className="line-clamp-2 text-xl font-semibold leading-tight transition-colors hover:text-primary">
              {recipe.title}
            </h3>
          </Link>
          <FavouriteToggle
            isFavourite={isFavourite}
            onToggle={onFavouriteToggle}
            isLoading={isTogglingFavourite}
          />
        </div>

        <Link href={`/recipes/${recipe.slug}`}>
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {recipe.summary}
          </p>
        </Link>
      </CardHeader>

      <CardContent className="pb-3">
        <div className="flex flex-wrap gap-2">
          <Badge
            variant="secondary"
            className={cn(
              'text-sm',
              // Diet-specific colors with higher contrast
              recipe.diet === 'vegetarian' && 'bg-green-200 text-green-900',
              recipe.diet === 'vegan' && 'bg-emerald-200 text-emerald-900',
              recipe.diet === 'pescatarian' && 'bg-blue-200 text-blue-900',
              recipe.diet === 'gluten-free' && 'bg-amber-200 text-amber-900'
            )}
          >
            {DIET_LABELS[recipe.diet]}
          </Badge>

          {recipe.tags.slice(0, 2).map((tag) => (
            <Badge key={tag} variant="outline" className="text-sm">
              {tag}
            </Badge>
          ))}

          {recipe.tags.length > 2 && (
            <Badge variant="outline" className="text-sm">
              +{recipe.tags.length - 2}
            </Badge>
          )}
        </div>
      </CardContent>

      <CardFooter className="flex items-center gap-4 pt-0 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <Clock className="h-4 w-4" />
          <span>{recipe.totalMinutes} min</span>
        </div>
        <div className="flex items-center gap-1">
          <Users className="h-4 w-4" />
          <span>{recipe.servings} servings</span>
        </div>
      </CardFooter>
    </Card>
  );
}
