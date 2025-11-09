'use client';

import Link from 'next/link';
import { ChefHat, Heart, Shield, Users } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';

export default function Home() {
  const { user, loading } = useAuth();

  const ctaHref = user ? '/recipes' : '/login';

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col">
      {/* Hero Section */}
      <section className="flex flex-1 items-center bg-gradient-to-b from-gray-50 to-white px-4 py-12 md:py-20">
        <div className="container mx-auto max-w-4xl text-center">
          <ChefHat className="mx-auto mb-6 h-16 w-16 text-primary" />
          <h1 className="mb-4 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl md:text-6xl">
            Plan a Week of Meals Together
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-lg text-gray-600 md:text-xl">
            Keep your family&apos;s favourite recipes in sync. Coordinate meals
            with dietary needs in mind. Say goodbye to spreadsheets and
            scattered apps.
          </p>

          {loading ? (
            <div className="mx-auto h-12 w-48 animate-pulse rounded-md bg-muted" />
          ) : (
            <Link href={ctaHref}>
              <Button size="lg" className="px-8 py-6 text-lg">
                View Family Recipes
              </Button>
            </Link>
          )}

          {/* Feature Highlights */}
          <div className="mt-16 grid gap-8 sm:grid-cols-3">
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 font-semibold text-gray-900">
                Family Coordination
              </h3>
              <p className="text-sm text-gray-600">
                Share recipes and meal plans across your household
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Heart className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 font-semibold text-gray-900">
                Shared Favourites
              </h3>
              <p className="text-sm text-gray-600">
                Everyone can save family favourites to revisit later
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 font-semibold text-gray-900">
                Allergy-Safe Planning
              </h3>
              <p className="text-sm text-gray-600">
                Track dietary restrictions and allergies for peace of mind
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
