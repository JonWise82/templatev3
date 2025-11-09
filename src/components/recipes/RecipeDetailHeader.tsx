import { Clock, Users, ExternalLink } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { RecipeWithImage } from '@/models/recipe';
import { DIET_LABELS } from '@/constants/recipes';
import { cn } from '@/lib/utils';

interface RecipeDetailHeaderProps {
  recipe: RecipeWithImage;
  favouriteToggle: React.ReactNode;
}

/**
 * RecipeDetailHeader Component
 *
 * Displays recipe hero section with:
 * - Large recipe image
 * - Title and summary
 * - Metadata (diet, time, servings, tags)
 * - Favourite toggle button
 * - Optional source link
 *
 * Responsive layout: stacks on mobile, side-by-side on desktop.
 *
 * @param recipe - Recipe data with image URL
 * @param favouriteToggle - Favourite toggle button component
 *
 * @example
 * <RecipeDetailHeader
 *   recipe={recipe}
 *   favouriteToggle={<FavouriteToggle ... />}
 * />
 */
export function RecipeDetailHeader({
  recipe,
  favouriteToggle,
}: RecipeDetailHeaderProps) {
  return (
    <div className="mb-8">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recipe Image */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Recipe Info */}
        <div className="flex flex-col">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h1 className="text-3xl font-bold leading-tight lg:text-4xl">
              {recipe.title}
            </h1>
            {favouriteToggle}
          </div>

          <p className="mb-6 text-lg text-muted-foreground">{recipe.summary}</p>

          {/* Metadata */}
          <div className="mb-6 flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <div>
                <div className="text-sm text-muted-foreground">Total Time</div>
                <div className="font-semibold">{recipe.totalMinutes} min</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-muted-foreground" />
              <div>
                <div className="text-sm text-muted-foreground">Servings</div>
                <div className="font-semibold">{recipe.servings}</div>
              </div>
            </div>
          </div>

          {/* Diet and Tags */}
          <div className="mb-6">
            <div className="mb-2 text-sm font-medium text-muted-foreground">
              Diet & Tags
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge
                className={cn(
                  recipe.diet === 'vegetarian' && 'bg-green-100 text-green-800',
                  recipe.diet === 'vegan' && 'bg-emerald-100 text-emerald-800',
                  recipe.diet === 'pescatarian' && 'bg-blue-100 text-blue-800',
                  recipe.diet === 'gluten-free' && 'bg-amber-100 text-amber-800'
                )}
              >
                {DIET_LABELS[recipe.diet]}
              </Badge>

              {recipe.tags.map((tag) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>

          {/* Source URL */}
          {recipe.sourceUrl && (
            <div>
              <a
                href={recipe.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
              >
                View Original Recipe
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
