import { Check } from 'lucide-react';

interface RecipeIngredientListProps {
  ingredients: string[];
}

/**
 * RecipeIngredientList Component
 *
 * Displays recipe ingredients as a checklist.
 * Each ingredient is a separate list item with a checkmark icon.
 *
 * @param ingredients - Array of ingredient strings
 *
 * @example
 * <RecipeIngredientList
 *   ingredients={['2 cups flour', '1 cup water', '1 tsp salt']}
 * />
 */
export function RecipeIngredientList({
  ingredients,
}: RecipeIngredientListProps) {
  return (
    <div className="rounded-lg border bg-card p-6">
      <h2 className="mb-4 text-2xl font-semibold">Ingredients</h2>
      <ul className="space-y-3">
        {ingredients.map((ingredient, index) => (
          <li key={index} className="flex items-start gap-3">
            <Check className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
            <span className="text-base">{ingredient}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
