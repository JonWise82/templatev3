import { NextRequest, NextResponse } from 'next/server';

import { getAdminAuth } from '@/dal/server';

export async function GET(request: NextRequest) {
  const sessionCookie = request.cookies.get('__session');

  if (!sessionCookie) {
    return NextResponse.json(
      { error: 'Session cookie missing' },
      { status: 401 }
    );
  }

  try {
    const decoded = await getAdminAuth().verifySessionCookie(
      sessionCookie.value,
      true
    );

    return NextResponse.json({
      uid: decoded.uid,
    });
  } catch (error) {
    console.error('Invalid session cookie:', error);
    return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
  }
}
