interface RecipeStepListProps {
  steps: string[];
}

/**
 * RecipeStepList Component
 *
 * Displays recipe cooking steps as a numbered list.
 * Each step is clearly numbered and formatted.
 *
 * @param steps - Array of step instruction strings
 *
 * @example
 * <RecipeStepList
 *   steps={['Mix ingredients', 'Knead dough', 'Let rise']}
 * />
 */
export function RecipeStepList({ steps }: RecipeStepListProps) {
  return (
    <div className="rounded-lg border bg-card p-6">
      <h2 className="mb-4 text-2xl font-semibold">Instructions</h2>
      <ol className="space-y-4">
        {steps.map((step, index) => (
          <li key={index} className="flex gap-4">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
              {index + 1}
            </div>
            <div className="flex-1 pt-1">
              <p className="text-base leading-relaxed">{step}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
