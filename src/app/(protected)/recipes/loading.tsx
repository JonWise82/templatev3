/**
 * Loading state for recipes list page
 */
export default function RecipesLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="h-8 w-48 animate-pulse rounded bg-muted"></div>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="space-y-4 rounded-lg border p-4">
            <div className="aspect-[4/3] w-full animate-pulse rounded-lg bg-muted"></div>
            <div className="h-6 w-3/4 animate-pulse rounded bg-muted"></div>
            <div className="h-4 w-full animate-pulse rounded bg-muted"></div>
            <div className="flex gap-2">
              <div className="h-6 w-20 animate-pulse rounded-full bg-muted"></div>
              <div className="h-6 w-16 animate-pulse rounded-full bg-muted"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
