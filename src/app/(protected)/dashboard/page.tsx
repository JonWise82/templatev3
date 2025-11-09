'use client';

// Force runtime rendering for authenticated pages
export const runtime = 'edge';
export const dynamic = 'force-dynamic';

import { Button } from '@/components/ui/button';
import { Loading } from '@/components/ui/Loading';
import { useAuth } from '@/hooks';

/**
 * Protected Dashboard Page
 * Example of a page that requires authentication
 *
 * In production:
 * - Server-side auth check in middleware
 * - Server components for data fetching
 * - Proper error handling
 */
export default function DashboardPage() {
  const { user, loading, signOut } = useAuth();

  if (loading) {
    return <Loading fullScreen text="Loading dashboard..." />;
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="mb-4 text-2xl font-bold">Access Denied</h1>
          <p className="mb-4 text-gray-600">Please sign in to view this page</p>
          <Button onClick={() => (window.location.href = '/sign-in')}>
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <Button variant="secondary" onClick={signOut}>
            Sign Out
          </Button>
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-xl font-semibold">
            Welcome, {user.displayName || user.email}
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <p className="mt-1 text-gray-900">{user.email}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                User ID
              </label>
              <p className="mt-1 font-mono text-sm text-gray-600">{user.uid}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Email Verified
              </label>
              <p className="mt-1 text-gray-900">
                {user.emailVerified ? '✅ Yes' : '❌ No'}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-lg bg-blue-50 p-6">
          <h3 className="mb-2 font-semibold text-blue-900">🚀 Next Steps</h3>
          <ul className="list-inside list-disc space-y-1 text-sm text-blue-800">
            <li>
              Add your business logic in <code>/src/services</code>
            </li>
            <li>
              Create data models in <code>/src/models</code>
            </li>
            <li>
              Implement DAL operations in <code>/src/dal</code>
            </li>
            <li>
              Build UI components in <code>/src/components</code>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
