import Link from 'next/link';
import { ArrowLeft, ChefHat } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { RecipeDetailHeader } from '@/components/recipes/RecipeDetailHeader';
import { RecipeIngredientList } from '@/components/recipes/RecipeIngredientList';
import { RecipeStepList } from '@/components/recipes/RecipeStepList';
import { getRecipeBySlugWithImage } from '@/services/recipes.service';
import { FavouriteToggleWrapper } from './FavouriteToggleWrapper';

/**
 * Recipe Detail Page
 *
 * Server component that displays full recipe information:
 * - Hero image and metadata
 * - Ingredients list
 * - Step-by-step instructions
 * - Favourite toggle
 *
 * Responsive layout: stacks on mobile, multi-column on desktop
 */
type RecipePageParams = { slug: string } | Promise<{ slug: string }>;

export default async function RecipeDetailPage({
  params,
}: {
  params: RecipePageParams;
}) {
  const { slug } = await Promise.resolve(params);

  let recipe;
  try {
    recipe = await getRecipeBySlugWithImage(slug);
  } catch (error) {
    console.error('Failed to fetch recipe:', error);
    recipe = null;
  }

  if (!recipe) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/recipes">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Recipes
            </Button>
          </Link>
        </div>
        <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
          <ChefHat className="mb-4 h-16 w-16 text-muted-foreground" />
          <h2 className="mb-2 text-2xl font-bold">Recipe Not Found</h2>
          <p className="mb-6 text-muted-foreground">
            The recipe you&apos;re looking for doesn&apos;t exist.
          </p>
          <Link href="/recipes">
            <Button>Browse All Recipes</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link href="/recipes">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Recipes
          </Button>
        </Link>
      </div>

      <RecipeDetailHeader
        recipe={recipe}
        favouriteToggle={<FavouriteToggleWrapper recipeId={recipe.id} />}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <RecipeIngredientList ingredients={recipe.ingredients} />
        <RecipeStepList steps={recipe.steps} />
      </div>
    </div>
  );
}
