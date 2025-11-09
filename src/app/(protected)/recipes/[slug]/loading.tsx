/**
 * Loading state for recipe detail page
 */
export default function RecipeDetailLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <div className="h-10 w-32 animate-pulse rounded bg-muted"></div>
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        {/* Image skeleton */}
        <div className="aspect-[4/3] w-full animate-pulse rounded-lg bg-muted"></div>

        {/* Info skeleton */}
        <div className="space-y-4">
          <div className="h-10 w-3/4 animate-pulse rounded bg-muted"></div>
          <div className="h-24 w-full animate-pulse rounded bg-muted"></div>
          <div className="flex gap-4">
            <div className="h-16 w-24 animate-pulse rounded bg-muted"></div>
            <div className="h-16 w-24 animate-pulse rounded bg-muted"></div>
          </div>
          <div className="flex gap-2">
            <div className="h-6 w-20 animate-pulse rounded-full bg-muted"></div>
            <div className="h-6 w-16 animate-pulse rounded-full bg-muted"></div>
          </div>
        </div>
      </div>

      {/* Content skeleton */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-96 animate-pulse rounded-lg bg-muted"></div>
        <div className="h-96 animate-pulse rounded-lg bg-muted"></div>
      </div>
    </div>
  );
}
