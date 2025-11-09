'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Timestamp } from 'firebase/firestore';

import { useAuth } from '@/hooks/useAuth';
import { getFavouriteIdsForUser } from '@/services/favourites.service';
import { BaseDocument, readDocument } from '@/dal/operations';
import { COLLECTIONS } from '@/constants/collections';

/**
 * Family context value
 */
interface FamilyContextValue {
  familyId: string | null;
  favouriteIds: string[];
  loading: boolean;
  error: string | null;
  requiresFamily: boolean;
  refreshFavourites: () => Promise<void>;
}

const FamilyContext = createContext<FamilyContextValue | undefined>(undefined);

/**
 * Family provider props
 */
interface FamilyProviderProps {
  children: React.ReactNode;
}

/**
 * User document type (minimal fields needed)
 */
interface UserDoc extends BaseDocument {
  familyId?: string;
}

/**
 * Family provider component
 * Manages family state and favourite IDs for the authenticated user
 *
 * @example
 * <FamilyProvider>
 *   <App />
 * </FamilyProvider>
 */
export function FamilyProvider({ children }: FamilyProviderProps) {
  const { user } = useAuth();
  const [familyId, setFamilyId] = useState<string | null>(null);
  const [favouriteIds, setFavouriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requiresFamily, setRequiresFamily] = useState(false);

  const fetchFamilyData = async () => {
    if (!user) {
      setFamilyId(null);
      setFavouriteIds([]);
      setRequiresFamily(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setRequiresFamily(false);

      // Fetch user's family ID from Firestore
      const userResult = await readDocument<UserDoc>(
        COLLECTIONS.USERS,
        user.uid
      );

      if (userResult.success && userResult.data) {
        const userFamilyId = userResult.data.familyId || null;
        setFamilyId(userFamilyId);

        // If user has a family, fetch their favourite IDs
        if (userFamilyId) {
          try {
            const favourites = await getFavouriteIdsForUser(user.uid);
            setFavouriteIds(favourites);
            setRequiresFamily(false);
          } catch (err) {
            // Check if error is NO_FAMILY error
            const errorMessage = err instanceof Error ? err.message : '';
            if (errorMessage.includes('NO_FAMILY')) {
              setRequiresFamily(true);
            }
            console.warn('Could not fetch favourites:', err);
            setFavouriteIds([]);
          }
        } else {
          // User exists but has no family ID
          setFavouriteIds([]);
          setRequiresFamily(true);
        }
      } else {
        setFamilyId(null);
        setFavouriteIds([]);
        setRequiresFamily(true);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to fetch family data';
      setError(message);
      console.error('Family data fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFamilyData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  const value: FamilyContextValue = {
    familyId,
    favouriteIds,
    loading,
    error,
    requiresFamily,
    refreshFavourites: fetchFamilyData,
  };

  return (
    <FamilyContext.Provider value={value}>{children}</FamilyContext.Provider>
  );
}

/**
 * Hook to access family context
 *
 * @throws Error if used outside FamilyProvider
 * @returns Family context value
 *
 * @example
 * function MyComponent() {
 *   const { familyId, favouriteIds } = useFamily();
 *   // ...
 * }
 */
export function useFamily() {
  const context = useContext(FamilyContext);

  if (context === undefined) {
    throw new Error('useFamily must be used within a FamilyProvider');
  }

  return context;
}
