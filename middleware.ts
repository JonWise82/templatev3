import { NextRequest, NextResponse } from 'next/server';

/**
 * Middleware to protect authenticated routes
 *
 * Verifies Firebase session cookie and redirects unauthenticated users to /login
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const sessionCookie = request.cookies.get('__session');

  if (!sessionCookie) {
    // No session cookie found, redirect to login
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  const verifyUrl = new URL('/api/auth/session/verify', request.url);

  try {
    const cookieHeader = request.headers.get('cookie');
    const response = await fetch(verifyUrl, {
      method: 'GET',
      headers: {
        cookie: cookieHeader ?? `__session=${sessionCookie.value}`,
      },
      cache: 'no-store',
    });

    if (response.ok) {
      return NextResponse.next();
    }
  } catch (error) {
    console.error('Session verification failed:', error);
  }

  const loginUrl = new URL('/login', request.url);
  loginUrl.searchParams.set('redirect', pathname);
  return NextResponse.redirect(loginUrl);
}

/**
 * Configure which routes this middleware runs on
 */
export const config = {
  matcher: ['/recipes/:path*', '/dashboard/:path*'],
};
