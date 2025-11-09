'use client';

import { useAuth } from '@/hooks/useAuth';
import { Loading } from '@/components/ui/Loading';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Protected Layout
 *
 * Client-side layout that wraps all protected routes.
 * Redirects unauthenticated users to /login.
 */
export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [loading, user, router]);

  if (loading) {
    return <Loading fullScreen text="Loading..." />;
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}
