'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { getAuth } from '@/dal/client';

/**
 * Status of favourite toggle operation
 */
type ToggleStatus = 'idle' | 'loading' | 'success' | 'error';

/**
 * Hook to manage recipe favourite toggling with optimistic updates
 *
 * @param recipeId - Recipe ID
 * @param initialIsFavourite - Initial favourite state
 * @param onToggle - Optional callback when toggle completes successfully
 * @returns Object with favourite state, toggle function, status, and error
 *
 * @example
 * const { isFavourite, toggle, status, error } = useFavouriteToggle('rec_123', false);
 */
export function useFavouriteToggle(
  recipeId: string,
  initialIsFavourite: boolean,
  onToggle?: (newState: boolean) => void
) {
  const [isFavourite, setIsFavourite] = useState(initialIsFavourite);
  const [status, setStatus] = useState<ToggleStatus>('idle');
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setIsFavourite((current) =>
      current === initialIsFavourite ? current : initialIsFavourite
    );
  }, [initialIsFavourite]);

  const toggle = async () => {
    // Optimistic update
    const previousState = isFavourite;
    const newState = !previousState;
    setIsFavourite(newState);
    setStatus('loading');
    setError(null);

    try {
      // Get ID token from current user
      const auth = getAuth();
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error('You must be signed in to manage favourites');
      }

      const idToken = await currentUser.getIdToken();

      const response = await fetch('/api/favourites/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ recipeId }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || 'Failed to update favourite status'
        );
      }

      const data = await response.json();
      const serverState = data.isFavourite;

      // Update with server state (should match optimistic update)
      setIsFavourite(serverState);
      setStatus('success');

      // Show success toast
      toast.success(
        serverState
          ? 'Added to family favourites'
          : 'Removed from family favourites'
      );

      // Call optional callback
      if (onToggle) {
        onToggle(serverState);
      }
    } catch (err) {
      // Rollback on error
      setIsFavourite(previousState);
      const errorObj = err instanceof Error ? err : new Error('Unknown error');
      setError(errorObj);
      setStatus('error');

      // Show error toast
      toast.error(
        errorObj.message || "We couldn't update your favourites. Try again."
      );
    }
  };

  return {
    isFavourite,
    toggle,
    status,
    error,
    isLoading: status === 'loading',
  };
}
