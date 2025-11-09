import type { Metadata } from 'next';
import './globals.css';

import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from '@/components/auth/AuthProvider';
import { FamilyProvider } from '@/components/auth/FamilyProvider';
import { Header } from '@/components/layout/Header';

export const metadata: Metadata = {
  title: 'Meal Planner',
  description: 'A simple meal planning application',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <ErrorBoundary>
          <AuthProvider>
            <FamilyProvider>
              <Header />
              <main>{children}</main>
            </FamilyProvider>
          </AuthProvider>
        </ErrorBoundary>
        <Toaster />
      </body>
    </html>
  );
}
