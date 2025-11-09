'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';

/**
 * Error state for recipe detail page
 */
export default function RecipeDetailError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Recipe detail page error:', error);
  }, [error]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link href="/recipes">
          <Button variant="ghost">Back to Recipes</Button>
        </Link>
      </div>
      <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
        <AlertCircle className="mb-4 h-16 w-16 text-destructive" />
        <h2 className="mb-2 text-2xl font-bold">Something Went Wrong</h2>
        <p className="mb-6 text-muted-foreground">
          {error.message || 'Failed to load recipe details. Please try again.'}
        </p>
        <div className="flex gap-4">
          <Button onClick={reset}>Try Again</Button>
          <Link href="/recipes">
            <Button variant="outline">Back to Recipes</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
