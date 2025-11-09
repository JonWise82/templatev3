'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChefHat, LogIn, LogOut } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

/**
 * Header Component
 *
 * Primary navigation header with:
 * - Logo/home link
 * - Navigation links (Recipes, Dashboard)
 * - Auth-aware actions (Sign In/Sign Out)
 *
 * Mobile-first responsive design.
 */
export function Header() {
  const { user, signOut, loading } = useAuth();
  const pathname = usePathname();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  };

  const navLinks = [
    { href: '/recipes', label: 'Recipes' },
    { href: '/dashboard', label: 'Dashboard' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-bold transition-colors hover:text-primary"
        >
          <ChefHat className="h-6 w-6" />
          <span className="hidden sm:inline">Meal Planner</span>
        </Link>

        {/* Navigation */}
        <nav className="flex items-center gap-2 md:gap-4">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'hidden px-3 py-2 text-sm font-medium transition-colors hover:text-primary md:inline-flex',
                pathname === link.href
                  ? 'text-foreground'
                  : 'text-muted-foreground'
              )}
            >
              {link.label}
            </Link>
          ))}

          {/* Mobile navigation links */}
          <Link
            href="/recipes"
            className={cn(
              'inline-flex px-2 py-2 text-sm font-medium transition-colors hover:text-primary md:hidden',
              pathname === '/recipes'
                ? 'text-foreground'
                : 'text-muted-foreground'
            )}
          >
            Recipes
          </Link>

          {/* Auth actions */}
          {loading ? (
            <div className="h-9 w-20 animate-pulse rounded-md bg-muted" />
          ) : user ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="hidden gap-2 md:inline-flex"
                onClick={handleSignOut}
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={handleSignOut}
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button
                  variant="default"
                  size="sm"
                  className="hidden gap-2 md:inline-flex"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Sign In</span>
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  variant="default"
                  size="icon"
                  className="md:hidden"
                  aria-label="Sign in"
                >
                  <LogIn className="h-4 w-4" />
                </Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
