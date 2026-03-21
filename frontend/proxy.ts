import { withAuth } from 'next-auth/middleware';
import type { NextRequest } from 'next/server';

const authMiddleware = withAuth({
  pages: {
    signIn: '/login',
  },
});

export function proxy(req: NextRequest) {
  return (authMiddleware as unknown as (req: NextRequest) => unknown)(req);
}

export const config = {
  matcher: ['/(app)/:path*'],
};
